
import express from "express";
import {
  updateProfile,
  searchUsers
} from "../controllers/userController.js";

import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// Update user profile
router.put("/profile", authMiddleware, updateProfile);

// Search users
router.get("/search", authMiddleware, searchUsers);

export default router;
