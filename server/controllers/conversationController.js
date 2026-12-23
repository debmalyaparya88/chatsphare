
import mongoose from "mongoose";
import Conversation from "../models/Conversation.js";
import Connection from "../models/Connection.js";
import Message from "../models/message.js";

// 1. Create or retrieve private conversation
export const createConversation = async (req, res) => {
  try {
    const userId = req.user.id;
    const { receiverId } = req.body;

    if (!mongoose.isValidObjectId(receiverId)) {
      return res.status(400).json({
        message: "Invalid receiver ID"
      });
    }

    if (userId === receiverId) {
      return res.status(400).json({
        message: "Cannot create conversation with yourself"
      });
    }

    // Verify accepted connection
    const connection = await Connection.findOne({
      status: "accepted",
      $or: [
        { sender: userId, receiver: receiverId },
        { sender: receiverId, receiver: userId }
      ]
    });

    if (!connection) {
      return res.status(403).json({
        message: "You can only message accepted connections"
      });
    }

    // Check existing conversation
    let conversation = await Conversation.findOne({
      isGroup: false,
      participants: {
        $all: [userId, receiverId],
        $size: 2
      }
    }).populate(
      "participants",
      "name username profilePicture isOnline"
    );

    // Create if it doesn't exist
    if (!conversation) {
      conversation = await Conversation.create({
        participants: [userId, receiverId],
        isGroup: false
      });

      conversation = await conversation.populate(
        "participants",
        "name username profilePicture isOnline"
      );
    }

    return res.status(200).json({
      message: "Conversation ready",
      conversation
    });

  } catch (error) {
    console.error("Create conversation error:", error);

    return res.status(500).json({
      message: "Unable to create conversation"
    });
  }
};


// 2. Get all conversations of logged-in user
export const getConversations = async (req, res) => {
  try {
    const conversations = await Conversation.find({
      participants: req.user.id
    })
      .populate(
        "participants",
        "name username profilePicture isOnline lastSeen"
      )
      .populate("lastMessage")
      .sort({ lastMessageAt: -1 });

    return res.status(200).json({
      conversations
    });

  } catch (error) {
    console.error("Get conversations error:", error);

    return res.status(500).json({
      message: "Unable to fetch conversations"
    });
  }
};


// 3. Get conversation message history

export const getMessages = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const userId = req.user.id;

    if (!mongoose.Types.ObjectId.isValid(conversationId)) {
      return res.status(400).json({
        message: "Invalid conversation ID"
      });
    }

    // Verify that the logged-in user belongs to this conversation.
    const conversation = await Conversation.findOne({
      _id: conversationId,
      participants: userId
    });

    if (!conversation) {
      return res.status(404).json({
        message: "Conversation not found or access denied"
      });
    }

    // Fetch latest 100 messages, then reverse into chronological order.
    const messages = await Message.find({
      conversation: conversationId,
      deletedFor: { $ne: userId }
    })
      .populate("sender", "name username profilePicture")
      .populate({
        path: "replyTo",
        populate: {
          path: "sender",
          select: "name username"
        }
      })
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    messages.reverse();

    res.status(200).json(messages);

  } catch (error) {
    console.error("Get messages error:", error);

    res.status(500).json({
      message: "Failed to fetch messages"
    });
  }
};


