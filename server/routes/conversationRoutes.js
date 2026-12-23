
import express from "express";

import {
  createConversation,
  getConversations,
  getMessages
} from "../controllers/conversationController.js";

import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// Create or retrieve private conversation
router.post("/", authMiddleware, createConversation);

// Get all conversations
router.get("/", authMiddleware, getConversations);

// Get messages from a conversation
router.get("/:conversationId/messages", authMiddleware, getMessages);

export default router;
