import { Router } from "express";
import Support from "../models/Support.js";

const router = Router();

router.post("/", async (req, res) => {
    const { email, message } = req.body;

    if (!message || !message.trim()) {
        return res.status(400).json({ message: "Please write a message" });
    }

    if (message.length > 1000) {
        return res.status(400).json({ message: "Message is too long" });
    }

    await Support.create({ email, message });
    res.status(201).json({ ok: true });
});

export default router;