
import jwt from "jsonwebtoken";
import mongoose from "mongoose";

import Conversation from "../models/Conversation.js";
import Message from "../models/message.js";
import User from "../models/User.js";
import Connection from "../models/Connection.js";

export default function registerMessageSocket(io) {
  const messaging = io.of("/messaging");

  const activeSocketsByUser = new Map();
  const presenceQueues = new Map();

  const activeCalls = new Map();
  const activeCallByUser = new Map();
  const callTimeouts = new Map();

  const RINGING_TIMEOUT = 30000;
  const MAX_FILE_SIZE = 25 * 1024 * 1024;
  const MAX_ATTACHMENTS = 5;

  const validId = (id) =>
    mongoose.Types.ObjectId.isValid(id);

  // =====================================
  // FRIEND HELPERS
  // =====================================

  const getFriendIds = async (userId) => {
    const connections = await Connection.find({
      status: "accepted",
      $or: [
        { sender: userId },
        { receiver: userId }
      ]
    });

    return connections.map((connection) =>
      connection.sender.toString() === userId.toString()
        ? connection.receiver.toString()
        : connection.sender.toString()
    );
  };

  const schedulePresenceSync = (userId) => {
    const previous =
      presenceQueues.get(userId) || Promise.resolve();

    const current = previous
      .catch(() => {})
      .then(async () => {
        try {
          const sockets = activeSocketsByUser.get(userId);
          const isOnline = Boolean(sockets?.size);
          const lastSeen = isOnline ? null : new Date();

          await User.findByIdAndUpdate(userId, {
            isOnline,
            lastSeen
          });

          const friendIds = await getFriendIds(userId);

          messaging
            .to(friendIds.map((id) => `user:${id}`))
            .emit("user_status", {
              userId,
              isOnline,
              lastSeen
            });

          console.log(
            `Presence updated: ${userId} - ${
              isOnline ? "ONLINE" : "OFFLINE"
            }`
          );
        } catch (error) {
          console.error("Presence update error:", error);
        }
      });

    presenceQueues.set(userId, current);
    return current;
  };

  const getMemberConversation = async (
    conversationId,
    userId
  ) => {
    if (!validId(conversationId)) return null;

    return Conversation.findOne({
      _id: conversationId,
      participants: userId
    });
  };

  const populateMessage = async (messageId) => {
    return Message.findById(messageId)
      .populate("sender", "name username profilePicture")
      .populate({
        path: "replyTo",
        populate: {
          path: "sender",
          select: "name username profilePicture"
        }
      });
  };

  const emitMessageUpdate = (
    conversationId,
    event,
    data
  ) => {
    messaging
      .to(`conversation:${conversationId}`)
      .emit(event, data);
  };

  // Emit a complete updated message to every participant.
  // The frontend can merge it into its existing message state.
  const broadcastUpdatedMessage = async (messageId) => {
    const updatedMessage = await populateMessage(messageId);

    if (!updatedMessage) return null;

    emitMessageUpdate(
      updatedMessage.conversation.toString(),
      "message_updated",
      updatedMessage
    );

    return updatedMessage;
  };

  // =====================================
  // ATTACHMENT HELPERS
  // =====================================

  const getAttachmentType = (mimeType) => {
    if (
      ["image/jpeg", "image/png", "image/webp", "image/gif"]
        .includes(mimeType)
    ) {
      return "image";
    }

    if (
      ["video/mp4", "video/webm", "video/quicktime"]
        .includes(mimeType)
    ) {
      return "video";
    }

    if (
      ["audio/mpeg", "audio/mp3", "audio/wav", "audio/ogg", "audio/webm"]
        .includes(mimeType)
    ) {
      return "audio";
    }

    const allowedDocuments = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "application/vnd.ms-excel",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "application/vnd.ms-powerpoint",
      "application/vnd.openxmlformats-officedocument.presentationml.presentation",
      "text/plain",
      "text/csv"
    ];

    if (allowedDocuments.includes(mimeType)) {
      return "document";
    }

    return null;
  };

  const validateAttachments = (attachments) => {
    if (!Array.isArray(attachments)) {
      return {
        success: false,
        message: "Invalid attachments"
      };
    }

    if (attachments.length > MAX_ATTACHMENTS) {
      return {
        success: false,
        message: `You can send a maximum of ${MAX_ATTACHMENTS} attachments`
      };
    }

    if (attachments.length === 0) {
      return {
        success: true,
        type: "text",
        attachments: []
      };
    }

    const firstType = getAttachmentType(
      attachments[0]?.mimeType || ""
    );

    if (!firstType) {
      return {
        success: false,
        message: "Unsupported attachment format"
      };
    }

    const validatedAttachments = [];

    for (const attachment of attachments) {
      if (
        !attachment ||
        typeof attachment.url !== "string" ||
        typeof attachment.fileName !== "string" ||
        typeof attachment.mimeType !== "string" ||
        typeof attachment.size !== "number"
      ) {
        return {
          success: false,
          message: "Invalid attachment information"
        };
      }

      const attachmentType = getAttachmentType(
        attachment.mimeType
      );

      if (!attachmentType || attachmentType !== firstType) {
        return {
          success: false,
          message: "Send the same type of files in one message"
        };
      }

      if (
        !attachment.fileName.trim() ||
        attachment.fileName.length > 255 ||
        !Number.isFinite(attachment.size) ||
        attachment.size <= 0 ||
        attachment.size > MAX_FILE_SIZE
      ) {
        return {
          success: false,
          message: "Each file must be smaller than 25 MB"
        };
      }

      let parsedUrl;

      try {
        parsedUrl = new URL(attachment.url);
      } catch {
        return {
          success: false,
          message: "Invalid attachment URL"
        };
      }

      if (
        !["http:", "https:"].includes(parsedUrl.protocol)
      ) {
        return {
          success: false,
          message: "Invalid attachment URL"
        };
      }

      validatedAttachments.push({
        url: attachment.url,
        fileName: attachment.fileName.trim(),
        mimeType: attachment.mimeType,
        size: attachment.size
      });
    }

    return {
      success: true,
      type: firstType,
      attachments: validatedAttachments
    };
  };

  // =====================================
  // CALL HELPERS
  // =====================================

  const getCallForUser = (callId, userId) => {
    const call = activeCalls.get(callId);

    if (!call) return null;

    if (
      call.callerId !== userId &&
      call.receiverId !== userId
    ) {
      return null;
    }

    return call;
  };

  const clearCallTimeout = (callId) => {
    const timeout = callTimeouts.get(callId);

    if (timeout) {
      clearTimeout(timeout);
      callTimeouts.delete(callId);
    }
  };

  const endCall = (
    callId,
    endedBy,
    reason = "ended"
  ) => {
    const call = activeCalls.get(callId);

    if (!call) return;

    clearCallTimeout(callId);

    const eventData = {
      callId,
      conversationId: call.conversationId,
      endedBy,
      reason
    };

    messaging
      .to(`user:${call.callerId}`)
      .emit("call:ended", eventData);

    messaging
      .to(`user:${call.receiverId}`)
      .emit("call:ended", eventData);

    if (reason === "timeout") {
      messaging
        .to(`user:${call.receiverId}`)
        .emit("call:missed", {
          callId,
          conversationId: call.conversationId,
          callType: call.callType,
          callerId: call.callerId,
          message: "You missed a call"
        });
    }

    activeCalls.delete(callId);

    if (activeCallByUser.get(call.callerId) === callId) {
      activeCallByUser.delete(call.callerId);
    }

    if (activeCallByUser.get(call.receiverId) === callId) {
      activeCallByUser.delete(call.receiverId);
    }

    console.log(
      `Call ${callId} ended. Reason: ${reason}`
    );
  };

  // =====================================
  // SOCKET AUTHENTICATION
  // =====================================

  messaging.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token;

      if (!token) {
        return next(new Error("Authentication required"));
      }

      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET
      );

      socket.userId = decoded.id;

      next();
    } catch (error) {
      next(new Error("Invalid or expired token"));
    }
  });

  // =====================================
  // SOCKET CONNECTION
  // =====================================

  messaging.on("connection", async (socket) => {
    const userId = socket.userId.toString();

    console.log("Messaging user connected:", userId);

    if (!activeSocketsByUser.has(userId)) {
      activeSocketsByUser.set(userId, new Set());
    }

    activeSocketsByUser.get(userId).add(socket.id);

    socket.join(`user:${userId}`);

    schedulePresenceSync(userId);

    try {
      const conversations = await Conversation.find({
        participants: userId
      }).select("_id");

      conversations.forEach((conversation) => {
        socket.join(`conversation:${conversation._id}`);
      });

      const friendIds = await getFriendIds(userId);

      const friends = await User.find({
        _id: { $in: friendIds }
      }).select("_id isOnline lastSeen");

      friends.forEach((friend) => {
        socket.emit("user_status", {
          userId: friend._id.toString(),
          isOnline: friend.isOnline,
          lastSeen: friend.lastSeen
        });
      });
    } catch (error) {
      console.error("Presence initialization error:", error);
    }

    // =====================================
    // GET PRESENCE
    // =====================================

    socket.on("get_presence", async (ack) => {
      try {
        const friendIds = await getFriendIds(userId);

        const friends = await User.find({
          _id: { $in: friendIds }
        }).select("_id isOnline lastSeen");

        socket.emit(
          "presence_list",
          friends.map((friend) => ({
            userId: friend._id.toString(),
            isOnline: friend.isOnline,
            lastSeen: friend.lastSeen
          }))
        );

        ack?.({ success: true });
      } catch (error) {
        console.error("Presence error:", error);

        ack?.({
          success: false,
          message: "Unable to fetch presence"
        });
      }
    });

    // =====================================
    // INITIATE AUDIO / VIDEO CALL
    // =====================================

    socket.on("call:initiate", async (payload, ack) => {
      try {
        const { conversationId, callType } = payload || {};

        if (!validId(conversationId)) {
          return ack?.({
            success: false,
            message: "Invalid conversation"
          });
        }

        if (!["audio", "video"].includes(callType)) {
          return ack?.({
            success: false,
            message: "Invalid call type"
          });
        }

        const conversation = await getMemberConversation(
          conversationId,
          userId
        );

        if (
          !conversation ||
          conversation.isGroup ||
          conversation.participants.length !== 2
        ) {
          return ack?.({
            success: false,
            message: "Calling is only available in private conversations"
          });
        }

        const participantIds = conversation.participants.map(
          (participant) => participant.toString()
        );

        const receiverId = participantIds.find(
          (id) => id !== userId
        );

        if (!receiverId) {
          return ack?.({
            success: false,
            message: "Receiver not found"
          });
        }

        const acceptedConnection = await Connection.findOne({
          status: "accepted",
          $or: [
            { sender: userId, receiver: receiverId },
            { sender: receiverId, receiver: userId }
          ]
        });

        if (!acceptedConnection) {
          return ack?.({
            success: false,
            message: "You are not connected with this user"
          });
        }

        if (!activeSocketsByUser.get(receiverId)?.size) {
          return ack?.({
            success: false,
            message: "User is currently offline"
          });
        }

        if (
          activeCallByUser.has(userId) ||
          activeCallByUser.has(receiverId)
        ) {
          return ack?.({
            success: false,
            message: "One of the users is already in a call"
          });
        }

        const callId = new mongoose.Types.ObjectId().toString();

        const caller = await User.findById(userId)
          .select("name username profilePicture");

        if (!caller) {
          return ack?.({
            success: false,
            message: "Caller not found"
          });
        }

        const call = {
          callId,
          conversationId: conversationId.toString(),
          callerId: userId,
          receiverId,
          callType,
          status: "ringing"
        };

        activeCalls.set(callId, call);

        activeCallByUser.set(userId, callId);
        activeCallByUser.set(receiverId, callId);

        messaging.to(`user:${receiverId}`).emit(
          "call:incoming",
          {
            callId,
            conversationId: call.conversationId,
            callType,
            caller: {
              _id: caller._id.toString(),
              name: caller.name,
              username: caller.username,
              profilePicture: caller.profilePicture
            }
          }
        );

        const timeout = setTimeout(() => {
          const currentCall = activeCalls.get(callId);

          if (
            currentCall &&
            currentCall.status === "ringing"
          ) {
            endCall(
              callId,
              currentCall.callerId,
              "timeout"
            );
          }
        }, RINGING_TIMEOUT);

        callTimeouts.set(callId, timeout);

        ack?.({
          success: true,
          callId,
          receiverId,
          message: "Calling user..."
        });
      } catch (error) {
        console.error("Call initiation error:", error);

        ack?.({
          success: false,
          message: "Unable to start call"
        });
      }
    });

    // =====================================
    // ACCEPT CALL
    // =====================================

    socket.on("call:accept", (payload, ack) => {
      try {
        const { callId } = payload || {};

        const call = getCallForUser(callId, userId);

        if (
          !call ||
          call.receiverId !== userId ||
          call.status !== "ringing"
        ) {
          return ack?.({
            success: false,
            message: "Call is no longer available"
          });
        }

        clearCallTimeout(callId);

        call.status = "accepted";

        messaging.to(`user:${call.callerId}`).emit(
          "call:accepted",
          {
            callId,
            conversationId: call.conversationId,
            callType: call.callType
          }
        );

        ack?.({
          success: true,
          message: "Call accepted"
        });
      } catch (error) {
        console.error("Accept call error:", error);

        ack?.({
          success: false,
          message: "Unable to accept call"
        });
      }
    });

    // =====================================
    // REJECT CALL
    // =====================================

    socket.on("call:reject", (payload, ack) => {
      try {
        const { callId } = payload || {};

        const call = getCallForUser(callId, userId);

        if (
          !call ||
          call.receiverId !== userId ||
          call.status !== "ringing"
        ) {
          return ack?.({
            success: false,
            message: "Call is no longer available"
          });
        }

        endCall(callId, userId, "rejected");

        ack?.({
          success: true,
          message: "Call rejected"
        });
      } catch (error) {
        console.error("Reject call error:", error);

        ack?.({
          success: false,
          message: "Unable to reject call"
        });
      }
    });

    // =====================================
    // WEBRTC OFFER
    // =====================================

    socket.on("call:offer", (payload, ack) => {
      const { callId, offer } = payload || {};

      const call = getCallForUser(callId, userId);

      if (
        !call ||
        call.status !== "accepted" ||
        !offer
      ) {
        return ack?.({
          success: false,
          message: "Invalid call offer"
        });
      }

      const receiverId =
        call.callerId === userId
          ? call.receiverId
          : call.callerId;

      messaging.to(`user:${receiverId}`).emit(
        "call:offer",
        {
          callId,
          offer
        }
      );

      ack?.({ success: true });
    });

    // =====================================
    // WEBRTC ANSWER
    // =====================================

    socket.on("call:answer", (payload, ack) => {
      const { callId, answer } = payload || {};

      const call = getCallForUser(callId, userId);

      if (
        !call ||
        call.status !== "accepted" ||
        !answer
      ) {
        return ack?.({
          success: false,
          message: "Invalid call answer"
        });
      }

      const receiverId =
        call.callerId === userId
          ? call.receiverId
          : call.callerId;

      messaging.to(`user:${receiverId}`).emit(
        "call:answer",
        {
          callId,
          answer
        }
      );

      ack?.({ success: true });
    });

    // =====================================
    // WEBRTC ICE CANDIDATE
    // =====================================

    socket.on("call:ice-candidate", (payload, ack) => {
      const { callId, candidate } = payload || {};

      const call = getCallForUser(callId, userId);

      if (
        !call ||
        call.status !== "accepted" ||
        !candidate
      ) {
        return ack?.({
          success: false,
          message: "Invalid ICE candidate"
        });
      }

      const receiverId =
        call.callerId === userId
          ? call.receiverId
          : call.callerId;

      messaging.to(`user:${receiverId}`).emit(
        "call:ice-candidate",
        {
          callId,
          candidate
        }
      );

      ack?.({ success: true });
    });

    // =====================================
    // END CALL
    // =====================================

    socket.on("call:end", (payload, ack) => {
      const { callId } = payload || {};

      const call = getCallForUser(callId, userId);

      if (!call) {
        return ack?.({
          success: false,
          message: "Call not found"
        });
      }

      endCall(callId, userId, "ended");

      ack?.({
        success: true,
        message: "Call ended"
      });
    });

    // =====================================
    // JOIN CONVERSATION
    // =====================================

    socket.on("join_conversation", async (payload, ack) => {
      try {
        const { conversationId } = payload || {};

        const conversation = await getMemberConversation(
          conversationId,
          userId
        );

        if (!conversation) {
          return ack?.({
            success: false,
            message: "Conversation not found or access denied"
          });
        }

        socket.join(`conversation:${conversationId}`);

        ack?.({ success: true });
      } catch (error) {
        console.error("Join conversation error:", error);

        ack?.({
          success: false,
          message: "Unable to join conversation"
        });
      }
    });

    // =====================================
    // TYPING INDICATOR
    // =====================================

    const handleTyping = async (payload, isTyping) => {
      try {
        const { conversationId } = payload || {};

        const conversation = await getMemberConversation(
          conversationId,
          userId
        );

        if (!conversation) return;

        const room = `conversation:${conversationId}`;

        socket.join(room);

        socket.to(room).emit("user_typing", {
          conversationId: conversationId.toString(),
          userId,
          isTyping
        });
      } catch (error) {
        console.error("Typing indicator error:", error);
      }
    };

    socket.on("typing_start", (payload) => {
      handleTyping(payload, true);
    });

    socket.on("typing_stop", (payload) => {
      handleTyping(payload, false);
    });

    // =====================================
    // SEND MESSAGE / REPLY / ATTACHMENTS
    // =====================================

    socket.on("send_message", async (payload, ack) => {
      try {
        const {
          conversationId,
          text = "",
          replyTo = null,
          attachments = []
        } = payload || {};

        if (!validId(conversationId)) {
          return ack?.({
            success: false,
            message: "Invalid conversation"
          });
        }

        if (
          typeof text !== "string" ||
          text.trim().length > 10000
        ) {
          return ack?.({
            success: false,
            message: "Message text is invalid"
          });
        }

        const attachmentResult = validateAttachments(
          attachments
        );

        if (!attachmentResult.success) {
          return ack?.({
            success: false,
            message: attachmentResult.message
          });
        }

        if (
          !text.trim() &&
          attachmentResult.attachments.length === 0
        ) {
          return ack?.({
            success: false,
            message: "Write a message or attach a file"
          });
        }

        const conversation = await getMemberConversation(
          conversationId,
          userId
        );

        if (!conversation) {
          return ack?.({
            success: false,
            message: "Conversation not found or access denied"
          });
        }

        if (replyTo) {
          if (!validId(replyTo)) {
            return ack?.({
              success: false,
              message: "Invalid reply message"
            });
          }

          const originalMessage = await Message.findOne({
            _id: replyTo,
            conversation: conversationId,
            isDeletedForEveryone: false
          });

          if (!originalMessage) {
            return ack?.({
              success: false,
              message: "Original message is unavailable"
            });
          }
        }

        const newMessage = await Message.create({
          conversation: conversationId,
          sender: userId,
          text: text.trim(),
          type: attachmentResult.type,
          attachments: attachmentResult.attachments,
          replyTo: replyTo || null
        });

        conversation.lastMessage = newMessage._id;
        conversation.lastMessageAt = new Date();

        await conversation.save();

        const populatedMessage = await populateMessage(
          newMessage._id
        );

        emitMessageUpdate(
          conversationId,
          "new_message",
          populatedMessage
        );

        ack?.({
          success: true,
          message: "Message sent",
          data: populatedMessage
        });
      } catch (error) {
        console.error("Send message error:", error);

        ack?.({
          success: false,
          message: "Failed to send message"
        });
      }
    });

    // =====================================
    // EDIT MESSAGE
    // =====================================

    socket.on("edit_message", async (payload, ack) => {
      try {
        const { messageId, text } = payload || {};

        if (!validId(messageId)) {
          return ack?.({
            success: false,
            message: "Invalid message ID"
          });
        }

        if (
          typeof text !== "string" ||
          !text.trim() ||
          text.trim().length > 10000
        ) {
          return ack?.({
            success: false,
            message: "Enter valid message text"
          });
        }

        const message = await Message.findById(messageId);

        if (!message) {
          return ack?.({
            success: false,
            message: "Message not found"
          });
        }

        if (message.sender.toString() !== userId) {
          return ack?.({
            success: false,
            message: "You can only edit your own messages"
          });
        }

        if (
          message.isDeletedForEveryone ||
          message.type !== "text"
        ) {
          return ack?.({
            success: false,
            message: "This message cannot be edited"
          });
        }

        const conversation = await getMemberConversation(
          message.conversation,
          userId
        );

        if (!conversation) {
          return ack?.({
            success: false,
            message: "Access denied"
          });
        }

        message.text = text.trim();
        message.isEdited = true;
        message.editedAt = new Date();

        await message.save();

        const updatedMessage = await populateMessage(
          message._id
        );

        emitMessageUpdate(
          message.conversation.toString(),
          "message_updated",
          updatedMessage
        );

        ack?.({
          success: true,
          message: "Message edited",
          data: updatedMessage
        });
      } catch (error) {
        console.error("Edit message error:", error);

        ack?.({
          success: false,
          message: "Unable to edit message"
        });
      }
    });

    // =====================================
    // DELETE MESSAGE
    // =====================================

    socket.on("delete_message", async (payload, ack) => {
      try {
        const {
          messageId,
          mode = "me"
        } = payload || {};

        if (!validId(messageId)) {
          return ack?.({
            success: false,
            message: "Invalid message ID"
          });
        }

        if (!["me", "everyone"].includes(mode)) {
          return ack?.({
            success: false,
            message: "Invalid deletion mode"
          });
        }

        const message = await Message.findById(messageId);

        if (!message) {
          return ack?.({
            success: false,
            message: "Message not found"
          });
        }

        const conversationId =
          message.conversation.toString();

        const conversation = await getMemberConversation(
          conversationId,
          userId
        );

        if (!conversation) {
          return ack?.({
            success: false,
            message: "Access denied"
          });
        }

        if (message.isDeletedForEveryone) {
          return ack?.({
            success: false,
            message: "Message was already deleted"
          });
        }

        if (mode === "everyone") {
          if (message.sender.toString() !== userId) {
            return ack?.({
              success: false,
              message: "Only the sender can delete for everyone"
            });
          }

          message.text = "";
          message.attachments = [];
          message.isDeletedForEveryone = true;

          await message.save();

          emitMessageUpdate(
            conversationId,
            "message_deleted",
            {
              messageId: message._id.toString(),
              conversationId,
              mode: "everyone",
              userId
            }
          );
        } else {
          await Message.updateOne(
            { _id: messageId },
            {
              $addToSet: {
                deletedFor: userId
              }
            }
          );

          messaging
            .to(`user:${userId}`)
            .emit("message_deleted", {
              messageId: message._id.toString(),
              conversationId,
              mode: "me",
              userId
            });
        }

        ack?.({
          success: true,
          message: mode === "everyone"
            ? "Message deleted for everyone"
            : "Message deleted for you"
        });
      } catch (error) {
        console.error("Delete message error:", error);

        ack?.({
          success: false,
          message: "Unable to delete message"
        });
      }
    });

    // =====================================
    // REACT TO MESSAGE
    // =====================================

    socket.on("react_message", async (payload, ack) => {
      try {
        const { messageId, emoji } = payload || {};

        if (!validId(messageId)) {
          return ack?.({
            success: false,
            message: "Invalid message ID"
          });
        }

        if (
          typeof emoji !== "string" ||
          !emoji.trim() ||
          emoji.length > 16
        ) {
          return ack?.({
            success: false,
            message: "Invalid emoji"
          });
        }

        const message = await Message.findById(messageId);

        if (!message || message.isDeletedForEveryone) {
          return ack?.({
            success: false,
            message: "Message is unavailable"
          });
        }

        const conversationId =
          message.conversation.toString();

        const conversation = await getMemberConversation(
          conversationId,
          userId
        );

        if (!conversation) {
          return ack?.({
            success: false,
            message: "Access denied"
          });
        }

        const existingIndex = message.reactions.findIndex(
          (reaction) =>
            reaction.user.toString() === userId
        );

        if (
          existingIndex !== -1 &&
          message.reactions[existingIndex].emoji === emoji
        ) {
          message.reactions.splice(existingIndex, 1);
        } else if (existingIndex !== -1) {
          message.reactions[existingIndex].emoji = emoji;
        } else {
          message.reactions.push({
            user: userId,
            emoji
          });
        }

        await message.save();

        emitMessageUpdate(
          conversationId,
          "message_reaction_updated",
          {
            messageId: message._id.toString(),
            conversationId,
            reactions: message.reactions
          }
        );

        ack?.({
          success: true,
          message: "Reaction updated",
          reactions: message.reactions
        });
      } catch (error) {
        console.error("Reaction error:", error);

        ack?.({
          success: false,
          message: "Unable to update reaction"
        });
      }
    });

    // =====================================
    // FORWARD MESSAGE
    // =====================================

    socket.on("forward_message", async (payload, ack) => {
      try {
        const {
          messageId,
          targetConversationId
        } = payload || {};

        if (
          !validId(messageId) ||
          !validId(targetConversationId)
        ) {
          return ack?.({
            success: false,
            message: "Invalid message or conversation ID"
          });
        }

        const originalMessage = await Message.findById(
          messageId
        );

        if (
          !originalMessage ||
          originalMessage.isDeletedForEveryone
        ) {
          return ack?.({
            success: false,
            message: "Original message is unavailable"
          });
        }

        const sourceConversation =
          await getMemberConversation(
            originalMessage.conversation,
            userId
          );

        if (!sourceConversation) {
          return ack?.({
            success: false,
            message: "You cannot access the original message"
          });
        }

        const targetConversation =
          await getMemberConversation(
            targetConversationId,
            userId
          );

        if (!targetConversation) {
          return ack?.({
            success: false,
            message: "You cannot forward to this conversation"
          });
        }

        const forwardedMessage = await Message.create({
          conversation: targetConversationId,
          sender: userId,
          text: originalMessage.text,
          type: originalMessage.type,
          attachments: originalMessage.attachments.map(
            (attachment) => ({
              url: attachment.url,
              fileName: attachment.fileName,
              mimeType: attachment.mimeType,
              size: attachment.size
            })
          ),
          isForwarded: true
        });

        targetConversation.lastMessage =
          forwardedMessage._id;

        targetConversation.lastMessageAt = new Date();

        await targetConversation.save();

        const populatedMessage = await populateMessage(
          forwardedMessage._id
        );

        emitMessageUpdate(
          targetConversationId,
          "new_message",
          populatedMessage
        );

        ack?.({
          success: true,
          message: "Message forwarded",
          data: populatedMessage
        });
      } catch (error) {
        console.error("Forward message error:", error);

        ack?.({
          success: false,
          message: "Unable to forward message"
        });
      }
    });

    // =====================================
    // MESSAGE DELIVERY RECEIPT
    // =====================================

    socket.on("message_delivered", async (payload, ack) => {
      try {
        const { messageId } = payload || {};

        if (!validId(messageId)) {
          return ack?.({
            success: false,
            message: "Invalid message ID"
          });
        }

        const message = await Message.findById(messageId);

        if (!message) {
          return ack?.({
            success: false,
            message: "Message not found"
          });
        }

        const conversationId =
          message.conversation.toString();

        const conversation = await getMemberConversation(
          conversationId,
          userId
        );

        if (!conversation) {
          return ack?.({
            success: false,
            message: "Access denied"
          });
        }

        if (message.sender.toString() === userId) {
          return ack?.({
            success: false,
            message: "Cannot deliver your own message"
          });
        }

        const result = await Message.updateOne(
          {
            _id: messageId,
            sender: { $ne: userId },
            deliveredTo: { $ne: userId }
          },
          {
            $addToSet: {
              deliveredTo: userId
            }
          }
        );

        if (result.modifiedCount > 0) {
          const updatedMessage =
            await broadcastUpdatedMessage(messageId);

          console.log(
            "Message delivered:",
            messageId,
            "to",
            userId
          );
        }

        ack?.({
          success: true,
          delivered: true
        });
      } catch (error) {
        console.error("Delivery receipt error:", error);

        ack?.({
          success: false,
          message: "Unable to update delivery receipt"
        });
      }
    });

    // =====================================
    // MESSAGE READ RECEIPT
    // =====================================

    socket.on("messages_read", async (payload, ack) => {
      try {
        const { conversationId } = payload || {};

        if (!validId(conversationId)) {
          return ack?.({
            success: false,
            message: "Invalid conversation ID"
          });
        }

        const conversation = await getMemberConversation(
          conversationId,
          userId
        );

        if (!conversation) {
          return ack?.({
            success: false,
            message: "Conversation not found or access denied"
          });
        }

        const unreadMessages = await Message.find({
          conversation: conversationId,
          sender: { $ne: userId },
          readBy: { $ne: userId },
          isDeletedForEveryone: false
        }).select("_id");

        const messageIds = unreadMessages.map((message) =>
          message._id
        );

        if (messageIds.length > 0) {
          await Message.updateMany(
            {
              _id: { $in: messageIds },
              readBy: { $ne: userId }
            },
            {
              $addToSet: {
                readBy: userId,
                deliveredTo: userId
              }
            }
          );

          // Fetch the complete updated documents.
          const updatedMessages = await Message.find({
            _id: { $in: messageIds }
          })
            .populate("sender", "name username profilePicture")
            .populate({
              path: "replyTo",
              populate: {
                path: "sender",
                select: "name username profilePicture"
              }
            });

          // Send one complete update per message.
          updatedMessages.forEach((updatedMessage) => {
            emitMessageUpdate(
              conversationId,
              "message_updated",
              updatedMessage
            );
          });

          console.log(
            `Read receipts updated: ${messageIds.length} messages by ${userId}`
          );
        }

        ack?.({
          success: true,
          count: messageIds.length
        });
      } catch (error) {
        console.error("Read receipt error:", error);

        ack?.({
          success: false,
          message: "Unable to update read receipts"
        });
      }
    });

    // =====================================
    // DISCONNECT
    // =====================================

    socket.on("disconnect", () => {
      console.log("Messaging user disconnected:", userId);

      const userSockets = activeSocketsByUser.get(userId);

      if (userSockets) {
        userSockets.delete(socket.id);

        if (userSockets.size === 0) {
          activeSocketsByUser.delete(userId);

          const callId = activeCallByUser.get(userId);

          if (callId) {
            endCall(callId, userId, "disconnected");
          }
        }
      }

      schedulePresenceSync(userId);
    });
  });
}
