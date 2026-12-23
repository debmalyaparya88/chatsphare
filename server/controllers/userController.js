
import User from "../models/User.js";

// ======================================
// UPDATE USER PROFILE
// ======================================
export const updateProfile = async (req, res) => {
  try {
    const { name, username, bio, profilePicture } = req.body ?? {};

    // Validate required fields
    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof username !== "string" ||
      !username.trim()
    ) {
      return res.status(400).json({
        message: "Name and username are required"
      });
    }

    // Normalize values
    const normalizedName = name.trim();
    const normalizedUsername = username.trim().toLowerCase();
    const normalizedBio = typeof bio === "string" ? bio.trim() : "";
    const normalizedProfilePicture =
      typeof profilePicture === "string" ? profilePicture.trim() : "";

    // Validate username
    if (!/^[a-z0-9_]{3,30}$/.test(normalizedUsername)) {
      return res.status(400).json({
        message:
          "Username must be 3–30 characters and contain only letters, numbers, or underscores"
      });
    }

    // Check username availability
    const existingUser = await User.findOne({
      username: normalizedUsername,
      _id: { $ne: req.user.id }
    });

    if (existingUser) {
      return res.status(409).json({
        message: "Username is already taken"
      });
    }

    // Update profile
    const user = await User.findByIdAndUpdate(
      req.user.id,
      {
        $set: {
          name: normalizedName,
          username: normalizedUsername,
          bio: normalizedBio,
          profilePicture: normalizedProfilePicture,
          profileCompleted: true
        }
      },
      {
        new: true,
        runValidators: true
      }
    ).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    return res.status(200).json({
      message: "Profile saved successfully",
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        username: user.username,
        bio: user.bio,
        profilePicture: user.profilePicture,
        profileCompleted: user.profileCompleted,
        isProfileComplete: user.profileCompleted
      }
    });

  } catch (error) {
    console.error("Profile update error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        message: "Username is already taken"
      });
    }

    return res.status(500).json({
      message: "Unable to update profile"
    });
  }
};


// ======================================
// SEARCH USERS
// ======================================
export const searchUsers = async (req, res) => {
  try {
    const query =
      typeof req.query.q === "string" ? req.query.q.trim() : "";

    // Require at least 2 characters
    if (query.length < 2) {
      return res.status(200).json({
        users: []
      });
    }

    // Escape regex special characters
    const safeQuery = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    // Find matching users
    const users = await User.find({
      _id: { $ne: req.user.id },
      profileCompleted: true,
      $or: [
        {
          name: {
            $regex: safeQuery,
            $options: "i"
          }
        },
        {
          username: {
            $regex: safeQuery,
            $options: "i"
          }
        }
      ]
    })
      .select("name username profilePicture bio isOnline lastSeen")
      .limit(20)
      .lean();

    return res.status(200).json({
      users
    });

  } catch (error) {
    console.error("User search error:", error);

    return res.status(500).json({
      message: "Unable to search users"
    });
  }
};
