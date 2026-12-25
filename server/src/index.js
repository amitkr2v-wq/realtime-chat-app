import "dotenv/config";
import express from "express";
import http from "http";
import cors from "cors";
import mongoose from "mongoose";
import { Server } from "socket.io";
import Message from "./models/Message.js";

const app = express();
const server = http.createServer(app);
const origin = process.env.CLIENT_ORIGIN || "http://localhost:5173";
app.use(cors({ origin }));
app.use(express.json());
app.get("/api/health", (_req, res) => res.json({ status: "ok" }));

const io = new Server(server, { cors: { origin, methods: ["GET", "POST"] } });
const onlineBySocket = new Map();

io.on("connection", socket => {
  socket.on("join-room", async ({ username, room }) => {
    username = String(username || "Guest").trim().slice(0, 30);
    room = String(room || "general").trim().slice(0, 40);
    if (!username || !room) return;
    socket.data.username = username;
    socket.data.room = room;
    socket.join(room);
    onlineBySocket.set(socket.id, { username, room });
    const history = await Message.find({ room }).sort({ createdAt: -1 }).limit(50).lean();
    socket.emit("chat-history", history.reverse());
    io.to(room).emit("presence", roomPresence(room));
    socket.to(room).emit("system-message", `${username} joined the room`);
  });

  socket.on("chat-message", async raw => {
    const info = onlineBySocket.get(socket.id);
    const text = String(raw || "").trim().slice(0, 1000);
    if (!info || !text) return;
    const saved = await Message.create({ ...info, text });
    io.to(info.room).emit("chat-message", saved);
  });

  socket.on("typing", isTyping => {
    const info = onlineBySocket.get(socket.id);
    if (info) socket.to(info.room).emit("typing", { username: info.username, isTyping: Boolean(isTyping) });
  });

  socket.on("disconnect", () => {
    const info = onlineBySocket.get(socket.id);
    onlineBySocket.delete(socket.id);
    if (info) io.to(info.room).emit("presence", roomPresence(info.room));
  });
});

function roomPresence(room) {
  return [...onlineBySocket.values()].filter(x => x.room === room).map(x => x.username);
}

const port = process.env.PORT || 5000;
try {
  await mongoose.connect(process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/realtime_chat");
  server.listen(port, () => console.log(`Chat server running on http://localhost:${port}`));
} catch (err) {
  console.error("MongoDB connection failed:", err.message);
  process.exit(1);
}
