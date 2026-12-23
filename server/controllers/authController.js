
import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

// ======================================
// TOKEN GENERATION
// ======================================
const generateToken = (userId) => {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is missing in environment variables");
  }

  return jwt.sign(
    { id: userId.toString() },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
};


// ======================================
// FORMAT USER RESPONSE
// ======================================
const formatUser = (user) => {
  const completed = user.profileCompleted === true;

  return {
    id: user._id.toString(),
    email: user.email,
    name: user.name || "",
    username: user.username || "",
    profilePicture: user.profilePicture || "",
    bio: user.bio || "",
    profileCompleted: completed,
    isProfileComplete: completed,
    isOnline: user.isOnline || false,
    lastSeen: user.lastSeen || null
  };
};


// ======================================
// REGISTER USER
// ======================================
export const register = async (req, res) => {
  try {
    const { email, password } = req.body ?? {};

    // Validate input
    if (
      typeof email !== "string" ||
      !email.trim() ||
      typeof password !== "string" ||
      !password
    ) {
      return res.status(400).json({
        message: "Email and password are required"
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(normalizedEmail)) {
      return res.status(400).json({
        message: "Please enter a valid email address"
      });
    }

    // Password validation
    if (password.length < 8) {
      return res.status(400).json({
        message: "Password must contain at least 8 characters"
      });
    }

    if (password.length > 128) {
      return res.status(400).json({
        message: "Password is too long"
      });
    }

    // Check existing email
    const existingUser = await User.findOne({
      email: normalizedEmail
    });

    if (existingUser) {
      return res.status(409).json({
        message: "Email already registered"
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create user
    const user = await User.create({
      email: normalizedEmail,
      password: hashedPassword,
      profileCompleted: false
    });

    // Generate JWT
    const token = generateToken(user._id);

    return res.status(201).json({
      success: true,
      message: "Registration successful",
      token,
      user: formatUser(user)
    });

  } catch (error) {
    console.error("Registration error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        message: "Email or username already registered"
      });
    }

    return res.status(500).json({
      message: "Registration failed"
    });
  }
};


// ======================================
// LOGIN USER
// ======================================
export const login = async (req, res) => {
  try {
    const { email, password } = req.body ?? {};

    // Validate input
    if (
      typeof email !== "string" ||
      !email.trim() ||
      typeof password !== "string" ||
      !password
    ) {
      return res.status(400).json({
        message: "Email and password are required"
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Find user
    const user = await User.findOne({
      email: normalizedEmail
    }).select("+password");

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

    // Compare password
    const passwordCorrect = await bcrypt.compare(
      password,
      user.password
    );

    if (!passwordCorrect) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

    // Generate token
    const token = generateToken(user._id);

    return res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: formatUser(user)
    });

  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      message: "Login failed"
    });
  }
};


// ======================================
// GET CURRENT LOGGED-IN USER
// ======================================
export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    return res.status(200).json({
      success: true,
      user: formatUser(user)
    });

  } catch (error) {
    console.error("Get user error:", error);

    return res.status(500).json({
      message: "Unable to fetch user"
    });
  }
};
