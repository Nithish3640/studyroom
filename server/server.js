import http from "http";
import { Server } from "socket.io";
import mongoose from "mongoose";
import express from "express";
import "dotenv/config";
import cors from "cors";
import jwt from "jsonwebtoken";
import Room from "./models/Room.js";
import authRoutes from "./routes/auth.js";
import roomRoutes from "./routes/rooms.js";
import contentRoutes from "./routes/content.js";
import supportRoutes from "./routes/support.js";

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: process.env.CLIENT_URL },
});

app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/rooms", roomRoutes);
app.use("/api/support", supportRoutes);
app.use("/api", contentRoutes(io));

io.use((socket, next) => {
  try {
    const decoded = jwt.verify(socket.handshake.auth.token, process.env.JWT_SECRET);
    socket.userId = decoded.id;
    next();
  } catch(err) {
    next(new Error("Not authorized"));
  }
})

io.on("connection", (socket) => {
  console.log("A user connected:", socket.id);
  socket.on("join-room", async (roomId) => {
    try {
      const room = await Room.findOne({ _id: roomId, members: socket.userId });
      if (!room) return;
      socket.join(roomId);
      } catch(err) {
        console.log("join-room failed:", err.message);
    }
  });
  socket.on("disconnect", () => console.log("A user left:", socket.id));
})

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");
    server.listen(process.env.PORT || 5000, () => {
      console.log("Server is running on port 5000");  
    });
  })
  .catch((err) => {
    console.log("MongoDB connection failed:", err.message);
  });