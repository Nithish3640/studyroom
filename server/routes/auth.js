import { Router } from "express";
import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { OAuth2Client } from "google-auth-library";

const router = Router();

const googleClient = new OAuth2Client(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  process.env.GOOGLE_POPUP_ORIGIN,
);

const cleanEmail = (value) =>
  typeof value === "string" ? value.trim().toLowerCase() : "";

const signToken = (user) =>
  jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" });

const publicUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
});

router.post("/register", async (req, res) => {
  try {
    const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
    const email = cleanEmail(req.body.email);
    const password = req.body.password;

    if (!name || !email || typeof password !== "string" || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({ message: "Email already registered" });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, passwordHash });

    res.status(201).json(publicUser(user));
  } catch (error) {
    console.error("Register error:", error.message);
    res.status(500).json({ message: "Could not create account" });
  }
});

router.post("/login", async (req, res) => {
  try {
    const email = cleanEmail(req.body.email);
    const password = req.body.password;

    if (!email || typeof password !== "string" || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    res.json({ token: signToken(user), user: publicUser(user) });
  } catch (error) {
    console.error("Login error:", error.message);
    res.status(500).json({ message: "Could not sign in" });
  }
});

router.post("/google", async (req, res) => {
  if (
    req.get("Origin") !== process.env.GOOGLE_POPUP_ORIGIN ||
    req.get("X-Requested-With") !== "XmlHttpRequest"
  ) {
    return res.status(403).json({ message: "Invalid Google sign-in request" });
  }

  const code = req.body?.code;

  if (typeof code !== "string" || !code.trim()) {
    return res.status(400).json({
      message: "Google authorization code required",
    });
  }

  let profile;
  let step = "exchange authorization code";

  try {
    const { tokens } = await googleClient.getToken(code);

    if (!tokens.id_token) {
      return res.status(401).json({ message: "Google did not return an ID token" });
    }

    step = "verify ID token";

    const ticket = await googleClient.verifyIdToken({
      idToken: tokens.id_token,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    profile = ticket.getPayload();
  } catch (error) {
    console.error("Google verification error:", {
      step,
      httpStatus: error.response?.status,
      googleError: error.response?.data?.error,
      errorCode: error.code,
      errorType: error.name,
    });

    return res.status(401).json({
      message: "Could not verify Google sign-in. Please try again.",
    });
  }

  if (!profile?.email || profile.email_verified !== true) {
    return res.status(401).json({ message: "Google email not verified" });
  }

  const email = profile.email.toLowerCase();
  step = "find user";

  try {
    let user = await User.findOne({ email });

    if (!user) {
      step = "hash generated password";
      const passwordHash = await bcrypt.hash(crypto.randomBytes(32).toString("hex"), 10);

      step = "create user";
      user = await User.create({
        name: profile.name || email.split("@")[0],
        email,
        passwordHash,
      });
    }

    step = "sign StudyRoom token";
    return res.json({ token: signToken(user), user: publicUser(user) });
  } catch (error) {
    console.error("StudyRoom session error:", {
      step,
      name: error.name,
      code: error.code,
      fields: Object.keys(error.errors ?? {}),
    });

    return res.status(500).json({
      message: "Could not complete Google sign-in",
    });
  }
});

export default router;