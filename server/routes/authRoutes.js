
import express from "express";

import {
  register,
  login,
  getMe
} from "../controllers/authController.js";

import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// Register a new user
router.post("/register", register);

// Login existing user
router.post("/login", login);

// Get currently authenticated user
router.get("/me", authMiddleware, getMe);

export default router;
