
import express from "express";

import {
  sendRequest,
  getReceivedRequests,
  acceptRequest,
  rejectRequest,
  getConnections,
  removeConnection
} from "../controllers/connectionController.js";

import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// ======================================
// CONNECTION REQUEST ROUTES
// ======================================

// Send a connection request
router.post("/send", authMiddleware, sendRequest);

// Get received pending requests
router.get("/requests", authMiddleware, getReceivedRequests);

// Accept a connection request
router.put("/accept/:requestId", authMiddleware, acceptRequest);

// Reject a connection request
router.put("/reject/:requestId", authMiddleware, rejectRequest);

// ======================================
// CONNECTION MANAGEMENT ROUTES
// ======================================

// Get all accepted connections
router.get("/", authMiddleware, getConnections);

// Remove an accepted connection
router.delete("/:userId", authMiddleware, removeConnection);

export default router;
