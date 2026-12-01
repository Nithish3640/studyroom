import { Router } from "express";
import crypto from "crypto";
import { protect } from "../middleware/auth.js";
import Room from "../models/Room.js";

const router = Router();

router.get("/", protect, async (req, res) => {
  const rooms = await Room.find({ members: req.userId });
  res.json(rooms);
});

router.post("/", protect, async (req, res) => {
  const joinCode = crypto.randomBytes(3).toString("hex").toUpperCase();
  const newRoom = await Room.create({
    name: req.body.name,
    joinCode,
    owner: req.userId,
    members: [req.userId],
  });
  res.status(201).json(newRoom);
});

router.post("/join", protect, async (req, res) => {
  const joinCode = req.body.joinCode?.toUpperCase();

  if (!joinCode) {
    return res.status(400).json({ message: "Join code is required" });
  }

  const room = await Room.findOneAndUpdate(
    { joinCode },
    { $addToSet: { members: req.userId } },
    { new: true }
  );

  if (!room) {
    return res.status(404).json({ message: "No room with that code" });
  }

  res.json(room);
});

router.patch("/:roomId/name", protect, async (req, res) => {
  const { roomId } = req.params;
  const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";

  if (!/^[a-f\d]{24}$/i.test(roomId)) {
    return res.status(400).json({ message: "Invalid room ID" });
  }

  if (!name) {
    return res.status(400).json({ message: "Room name is required" });
  }

  try {
    const room = await Room.findOneAndUpdate(
      {
        _id: roomId,
        $or: [
          { owner: req.userId },
          { members: req.userId, admins: req.userId },
        ],
      },
      { $set: { name } },
      { new: true },
    );

    if (!room) {
      return res.status(404).json({ message: "Room not found or rename not allowed" });
    }

    return res.json(room);
  } catch (error) {
    console.error("Rename room error:", error.message);
    return res.status(500).json({ message: "Could not rename room" });
  }
});

router.patch("/:roomId/members/:userId/role", protect, async (req, res) => {
  const { roomId, userId } = req.params;
  const role = req.body?.role;
  const isObjectId = (value) => /^[a-f\d]{24}$/i.test(value);

  if (!isObjectId(roomId) || !isObjectId(userId)) {
    return res.status(400).json({ message: "Invalid room or user ID" });
  }

  if (role !== "admin" && role !== "member") {
    return res.status(400).json({ message: "Role must be admin or member" });
  }

  if (userId.toLowerCase() === String(req.userId).toLowerCase()) {
    return res.status(400).json({ message: "You cannot change your own role" });
  }

  try {
    const update = role === "admin"
      ? { $addToSet: { admins: userId } }
      : { $pull: { admins: userId } };

    const room = await Room.findOneAndUpdate(
      { _id: roomId, owner: req.userId, members: userId },
      update,
      { new: true },
    );

    if (!room) {
      return res.status(404).json({
        message: "Room or member not found, or role change not allowed",
      });
    }

    return res.json(room);
  } catch (error) {
    console.error("Change room role error:", error.message);
    return res.status(500).json({ message: "Could not change member role" });
  }
});

router.get("/:roomId/members", protect, async (req, res) => {
  const { roomId } = req.params;

  if (!/^[a-f\d]{24}$/i.test(roomId)) {
    return res.status(400).json({ message: "Invalid room ID" });
  }

  try {
    const room = await Room.findOne({ _id: roomId, members: req.userId })
      .select("owner admins members")
      .populate("members", "name");

    if (!room) {
      return res.status(404).json({ message: "Room not found" });
    }

    const ownerId = String(room.owner);
    const adminIds = new Set((room.admins ?? []).map(String));

    const members = room.members.map((member) => {
      const id = String(member._id);
      let role = "member";

      if (id === ownerId) role = "owner";
      else if (adminIds.has(id)) role = "admin";

      return {
        _id: member._id,
        name: member.name,
        role,
        isYou: id === String(req.userId),
      };
    });

    return res.json(members);
  } catch (error) {
    console.error("List room members error:", error.message);
    return res.status(500).json({ message: "Could not load room members" });
  }
});

export default router;