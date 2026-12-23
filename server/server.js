
import express from "express";
import cors from "cors";
import { createServer } from "node:http";
import { Server } from "socket.io";
import mongoose from "mongoose";
import "dotenv/config";

import Message from "./models/message.js";

import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import connectionRoutes from "./routes/connectionRoutes.js";
import conversationRoutes from "./routes/conversationRoutes.js";
import uploadRoutes from "./routes/uploadRoutes.js";

import registerMessageSocket from "./sockets/messageSockets.js";

const app = express();
const httpServer = createServer(app);

// ---------------- CORS CONFIGURATION ----------------

const normalizeOrigin = (url) => url.trim().replace(/\/+$/, "");

const allowedOrigins = [
  "http://localhost:5173",
  "https://7wxkfrnv-5173.inc1.devtunnels.ms",
  ...(process.env.FRONTEND_URL || "")
    .split(",")
    .map(normalizeOrigin)
    .filter(Boolean)
].filter((origin, index, array) => array.indexOf(origin) === index);

const corsOptions = {
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(normalizeOrigin(origin))) {
      return callback(null, true);
    }

    console.error("Blocked CORS origin:", origin);
    return callback(new Error(`CORS blocked origin: ${origin}`));
  },
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true
};

app.use(cors(corsOptions));

// ---------------- MIDDLEWARE ----------------

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ---------------- API ROUTES ----------------

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/connections", connectionRoutes);
app.use("/api/conversations", conversationRoutes);
app.use("/api/uploads", uploadRoutes);

// ---------------- SOCKET.IO ----------------

const io = new Server(httpServer, {
  cors: corsOptions,
  transports: ["websocket", "polling"]
});

registerMessageSocket(io);

// ---------------- ORIGINAL CHAT SYSTEM ----------------

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  socket.on("send_message", async (data) => {
    try {
      const newMessage = await Message.create({
        sender: data.sender,
        text: data.text
      });

      io.emit("receive_message", newMessage);
    } catch (error) {
      console.error("Message save failed:", error.message);
    }
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});

// ---------------- OLD CHAT API ----------------

app.get("/messages", async (req, res) => {
  try {
    const messages = await Message.find().sort({ createdAt: 1 });
    res.json(messages);
  } catch (error) {
    console.error("Error fetching messages:", error);

    res.status(500).json({
      error: "Failed to fetch messages"
    });
  }
});

// ---------------- HEALTH CHECK ----------------

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "ChatSphere backend is running"
  });
});

// ---------------- DATABASE & SERVER ----------------

const PORT = process.env.PORT || 5000;

console.log("MongoDB URI loaded:", Boolean(process.env.MONGODB_URI));
console.log("Allowed frontend origins:", allowedOrigins);

mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log("MongoDB connected successfully!");

    httpServer.listen(PORT, "0.0.0.0", () => {
      console.log(`ChatSphere server running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  });
