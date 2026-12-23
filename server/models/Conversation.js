
import mongoose from "mongoose";

const conversationSchema = new mongoose.Schema(
  {
    // Users participating in the conversation
    participants: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
      }
    ],

    // false = private chat, true = group chat
    isGroup: {
      type: Boolean,
      default: false
    },

    // Group information
    groupName: {
      type: String,
      trim: true,
      default: ""
    },

    groupAvatar: {
      type: String,
      default: ""
    },

    admins: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
      }
    ],

    // Latest message information
    lastMessage: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Message",
      default: null
    },

    lastMessageAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true
  }
);

// Useful for finding conversations belonging to a user
conversationSchema.index({ participants: 1, lastMessageAt: -1 });

const Conversation = mongoose.model(
  "Conversation",
  conversationSchema
);

export default Conversation;
