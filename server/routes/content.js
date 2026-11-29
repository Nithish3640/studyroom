import { Router } from "express";
import { protect } from "../middleware/auth.js";
import Room from "../models/Room.js";
import Task from "../models/Task.js";
import Note from "../models/Note.js";
import { askGemini } from "../services/gemini.js";

export default function contentRoutes(io) {
  const router = Router();

  router.post("/rooms/:roomId/tasks", protect, async (req, res) => {
    const room = await Room.findOne({ _id: req.params.roomId, members: req.userId});
  
    if (!room) {
      return res.status(403).json({ message: "You are not a member of this room" });
    }
  
    if (!req.body.title) {
      return res.status(400).json({ message: "Title is required" });
    }
  
    const task = await Task.create({
      room: room._id,
      title: req.body.title,
      createdBy: req.userId,
    });
    
    io.to(req.params.roomId).emit("task:created", task); 
  
    res.status(201).json(task);
  });
  
  router.get("/rooms/:roomId/tasks", protect, async (req, res) => {
    const room = await Room.findOne({ _id: req.params.roomId, members: req.userId });
    if (!room) {
      return res.status(403).json({ message: "You are not a member of this room" });
    }
  
    const tasks = await Task.find({ room: room._id }).sort({ createdAt: 1 });
    res.json(tasks);
  });
  
  router.patch("/tasks/:taskId", protect, async (req, res) => {
    const { status } = req.body;
  
    if (!["todo", "doing", "done"].includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }
  
    const task = await Task.findById(req.params.taskId);
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }
  
    const room = await Room.findOne({ _id: task.room, members: req.userId });
    if (!room) {
      return res.status(403).json({ message: "You are not a member of this room" });
    }
  
    task.status = status;
    await task.save();
  
    io.to(task.room.toString()).emit("task:updated", task);
  
    res.json(task);
  });
  
  router.get("/rooms/:roomId/note", protect, async (req, res) => {
    const room = await Room.findOne({ _id: req.params.roomId, members: req.userId });
    if (!room) {
      return res.status(403).json({ message: "You are not a member of this room" });
    }
  
    const note = await Note.findOne({ room: room._id });
    res.json(note || { content: "" });
  });
  
  router.put("/rooms/:roomId/note", protect, async (req, res) => {
    const room = await Room.findOne({ _id: req.params.roomId, members: req.userId });
    if (!room) {
      return res.status(403).json({ message: "You are not a member of this room" });
    }
  
    const note = await Note.findOneAndUpdate(
      { room: room._id },
      { content: req.body.content ?? "", updatedBy: req.userId },
      { new: true, upsert: true }
    );
  
    io.to(req.params.roomId).emit("note:updated", note);
    res.json(note);
  });
  
  router.post("/rooms/:roomId/summarize", protect, async (req, res) => {
    const room = await Room.findOne({ _id: req.params.roomId, members: req.userId });
    if (!room) {
      return res.status(403).json({ message: "You are not a member of this room" });
    }
  
    const note = await Note.findOne({ room: room._id });
    if (!note || !note.content.trim()) {
      return res.status(400).json({ message: "Write some notes first" });
    }
  
    try {
      console.log("NOTE CONTENT:", note.content);
      const summary = await askGemini(
        `Summarize these study notes in 5 short bullet points:\n\n${note.content}`
      );
      res.json({ summary });
    } catch (err) {
      res.status(503).json({ message: "AI is busy, try again in a moment" });
    }
  });
  
  router.post("/rooms/:roomId/generate-tasks", protect, async (req, res) => {
    const room = await Room.findOne({ _id: req.params.roomId, members: req.userId });
    if (!room) {
      return res.status(403).json({ message: "You are not a member of this room" });
    }
  
    const note = await Note.findOne({ room : room._id });
    if (!note || !note.content.trim()) {
      return res.status(400).json({ message: "Write some notes first" });
    }
  
    try{
      const reply = await askGemini(
        `Read these study notes and write 3 to 5 short study tasks. ` +
        `Reply with one task per line. No numbers, no bullets, no extra text.\n\n${note.content}`
      );
    
      const titles = reply
      .split("\n")
      .map((line) => line.replace(/^[-*\d.\s]+/, "").trim())
      .filter(Boolean)
      .slice(0, 5);
  
      if (titles.length === 0) {
        return res.status(502).json({ message: "AI returned no tasks, try again" });
      }
  
      const tasks = await Task.insertMany(
        titles.map((title) => ({
          room: room._id,
          title,
          createdBy: req.userId,
        }))
      );
    
      tasks.forEach((task) => {
        io.to(req.params.roomId).emit("task:created", task);
      });
    
      res.status(201).json(tasks);
    } catch (err) {
        res.status(503).json({ message: "AI is busy, try again in a moment" });
    }
  });

  return router;
}