
import mongoose from "mongoose";
import Connection from "../models/Connection.js";
import User from "../models/User.js";

// ======================================
// 1. SEND CONNECTION REQUEST
// ======================================
export const sendRequest = async (req, res) => {
  try {
    const senderId = req.user.id;
    const { receiverId } = req.body ?? {};

    if (!mongoose.isValidObjectId(receiverId)) {
      return res.status(400).json({
        message: "Invalid user ID"
      });
    }

    if (senderId.toString() === receiverId.toString()) {
      return res.status(400).json({
        message: "You cannot connect with yourself"
      });
    }

    // Check whether receiver exists and has completed profile
    const receiver = await User.findOne({
      _id: receiverId,
      profileCompleted: true
    });

    if (!receiver) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    // Check existing request or connection in either direction
    const existing = await Connection.findOne({
      $or: [
        { sender: senderId, receiver: receiverId },
        { sender: receiverId, receiver: senderId }
      ]
    });

    if (existing) {
      return res.status(409).json({
        message: "A connection request or connection already exists",
        status: existing.status
      });
    }

    const request = await Connection.create({
      sender: senderId,
      receiver: receiverId,
      status: "pending"
    });

    return res.status(201).json({
      message: "Connection request sent",
      request
    });

  } catch (error) {
    console.error("Send request error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        message: "Connection request already exists"
      });
    }

    return res.status(500).json({
      message: "Unable to send request"
    });
  }
};


// ======================================
// 2. GET RECEIVED CONNECTION REQUESTS
// ======================================
export const getReceivedRequests = async (req, res) => {
  try {
    const requests = await Connection.find({
      receiver: req.user.id,
      status: "pending"
    })
      .populate(
        "sender",
        "name username profilePicture bio isOnline lastSeen"
      )
      .sort({ createdAt: -1 })
      .lean();

    // Ignore requests from deleted users
    const validRequests = requests.filter(
      (request) => request.sender !== null
    );

    return res.status(200).json({
      requests: validRequests
    });

  } catch (error) {
    console.error("Received requests error:", error);

    return res.status(500).json({
      message: "Unable to fetch requests"
    });
  }
};


// ======================================
// 3. ACCEPT CONNECTION REQUEST
// ======================================
export const acceptRequest = async (req, res) => {
  try {
    const { requestId } = req.params;

    if (!mongoose.isValidObjectId(requestId)) {
      return res.status(400).json({
        message: "Invalid request ID"
      });
    }

    const request = await Connection.findOneAndUpdate(
      {
        _id: requestId,
        receiver: req.user.id,
        status: "pending"
      },
      {
        $set: {
          status: "accepted"
        }
      },
      {
        new: true,
        runValidators: true
      }
    )
      .populate("sender", "name username profilePicture")
      .populate("receiver", "name username profilePicture");

    if (!request) {
      return res.status(404).json({
        message: "Pending request not found"
      });
    }

    return res.status(200).json({
      message: "Connection accepted",
      request
    });

  } catch (error) {
    console.error("Accept request error:", error);

    return res.status(500).json({
      message: "Unable to accept request"
    });
  }
};


// ======================================
// 4. REJECT CONNECTION REQUEST
// ======================================
export const rejectRequest = async (req, res) => {
  try {
    const { requestId } = req.params;

    if (!mongoose.isValidObjectId(requestId)) {
      return res.status(400).json({
        message: "Invalid request ID"
      });
    }

    const request = await Connection.findOneAndUpdate(
      {
        _id: requestId,
        receiver: req.user.id,
        status: "pending"
      },
      {
        $set: {
          status: "rejected"
        }
      },
      {
        new: true,
        runValidators: true
      }
    );

    if (!request) {
      return res.status(404).json({
        message: "Pending request not found"
      });
    }

    return res.status(200).json({
      message: "Connection request rejected",
      request
    });

  } catch (error) {
    console.error("Reject request error:", error);

    return res.status(500).json({
      message: "Unable to reject request"
    });
  }
};


// ======================================
// 5. GET ACCEPTED CONNECTIONS
// ======================================
export const getConnections = async (req, res) => {
  try {
    const userId = req.user.id.toString();

    const connections = await Connection.find({
      status: "accepted",
      $or: [
        { sender: userId },
        { receiver: userId }
      ]
    })
      .populate(
        "sender",
        "name username profilePicture bio isOnline lastSeen"
      )
      .populate(
        "receiver",
        "name username profilePicture bio isOnline lastSeen"
      )
      .sort({ updatedAt: -1 })
      .lean();

    const users = connections
      .map((connection) => {
        const sender = connection.sender;
        const receiver = connection.receiver;

        // Ignore connections involving deleted users
        if (!sender || !receiver) {
          return null;
        }

        if (sender._id.toString() === userId) {
          return receiver;
        }

        if (receiver._id.toString() === userId) {
          return sender;
        }

        return null;
      })
      .filter(Boolean);

    return res.status(200).json({
      connections: users
    });

  } catch (error) {
    console.error("Connections error:", error);

    return res.status(500).json({
      message: "Unable to fetch connections"
    });
  }
};


// ======================================
// 6. REMOVE ACCEPTED CONNECTION
// ======================================
export const removeConnection = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!mongoose.isValidObjectId(userId)) {
      return res.status(400).json({
        message: "Invalid user ID"
      });
    }

    if (req.user.id.toString() === userId.toString()) {
      return res.status(400).json({
        message: "Invalid connection"
      });
    }

    const deleted = await Connection.findOneAndDelete({
      status: "accepted",
      $or: [
        {
          sender: req.user.id,
          receiver: userId
        },
        {
          sender: userId,
          receiver: req.user.id
        }
      ]
    });

    if (!deleted) {
      return res.status(404).json({
        message: "Connection not found"
      });
    }

    return res.status(200).json({
      message: "Connection removed successfully"
    });

  } catch (error) {
    console.error("Remove connection error:", error);

    return res.status(500).json({
      message: "Unable to remove connection"
    });
  }
};
