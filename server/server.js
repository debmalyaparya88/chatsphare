
import express from "express";
import cors from "cors";
import { createServer } from "node:http";
import { Server } from "socket.io";
import mongoose from "mongoose";
import "dotenv/config";
import Message from "./models/message.js";



const app = express();
const httpServer = createServer(app);

app.use(cors({
  origin: "http://localhost:5173"
}));

app.use(express.json());

const io = new Server(httpServer, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"]
  }
});


app.get("/messages", async (req, res) => {
  try {
    const messages = await Message.find()
      .sort({ createdAt: 1 });

    res.json(messages);
  } catch (error) {
    console.error("Error fetching messages:", error);
    res.status(500).json({
      error: "Failed to fetch messages"
    });
  }
});



io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  // Receive message from a client
 

socket.on("send_message", async (data) => {
  try {
    const newMessage = await Message.create({
      sender: data.sender,
      text: data.text,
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

console.log(
  "MONGODB_URI loaded:",
  Boolean(process.env.MONGODB_URI)
);
mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log("MongoDB connected successfully!");

    httpServer.listen(5000, () => {
      console.log("Server running at http://localhost:5000");
    });
  })
  .catch((error) => {
    console.error("MongoDB connection failed:", error.message);
  });
