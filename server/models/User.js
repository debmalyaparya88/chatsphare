
import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    // ======================================
    // ACCOUNT INFORMATION
    // ======================================
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 254
    },

    password: {
      type: String,
      required: [true, "Password is required"],
      select: false
    },

    // ======================================
    // PROFILE INFORMATION
    // ======================================
    name: {
      type: String,
      trim: true,
      default: "",
      maxlength: 50
    },

    username: {
      type: String,
      trim: true,
      lowercase: true,
      unique: true,
      sparse: true,
      minlength: 3,
      maxlength: 30,
      match: /^[a-z0-9_]+$/
    },

    profilePicture: {
      type: String,
      default: "",
      trim: true
    },

    bio: {
      type: String,
      default: "",
      trim: true,
      maxlength: 250
    },

    // ======================================
    // PROFILE COMPLETION
    // ======================================
    profileCompleted: {
      type: Boolean,
      default: false
    },

    // ======================================
    // ONLINE STATUS
    // ======================================
    isOnline: {
      type: Boolean,
      default: false
    },

    lastSeen: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);

// ======================================
// USER MODEL
// ======================================
const User =
  mongoose.models.User || mongoose.model("User", userSchema);

export default User;
