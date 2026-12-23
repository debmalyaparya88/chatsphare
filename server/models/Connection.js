
import mongoose from "mongoose";

const connectionSchema = new mongoose.Schema(
  {
    // User who sends the request
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    // User who receives the request
    receiver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    // Connection status
    status: {
      type: String,
      enum: ["pending", "accepted", "rejected"],
      default: "pending",
      required: true
    }
  },
  {
    timestamps: true
  }
);

// Prevent duplicate requests in the same direction
connectionSchema.index(
  {
    sender: 1,
    receiver: 1
  },
  {
    unique: true
  }
);

// Prevent duplicate relationships in either direction
connectionSchema.index(
  {
    sender: 1,
    receiver: 1
  },
  {
    unique: true,
    name: "unique_connection_pair",
    partialFilterExpression: {
      status: { $in: ["pending", "accepted"] }
    }
  }
);

// Prevent users from connecting with themselves
connectionSchema.pre("validate", function () {
  if (
    this.sender &&
    this.receiver &&
    this.sender.toString() === this.receiver.toString()
  ) {
    this.invalidate("receiver", "Users cannot connect with themselves");
  }
});

const Connection =
  mongoose.models.Connection ||
  mongoose.model("Connection", connectionSchema);

export default Connection;
