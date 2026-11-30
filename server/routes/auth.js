import { Router } from "express";
import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { OAuth2Client } from "google-auth-library";
import Code from "../models/Code.js";
import { sendMail } from "../services/mailer.js";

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

const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

async function issueCode(email, purpose) {
  const recent = await Code.findOne({ email, purpose });
  if (recent && Date.now() - recent.createdAt.getTime() < 60 * 1000) {
    return "wait";
  }

  const code = String(crypto.randomInt(100000, 1000000));
  await Code.deleteMany({ email, purpose });
  await Code.create({
    email,
    purpose,
    codeHash: await bcrypt.hash(code, 10),
    expiresAt: new Date(Date.now() + 10 * 60 * 1000),
  });

  const subject = purpose === "login" ? "Your StudyRoom sign-in code" : "Your StudyRoom reset code";
  await sendMail(email, subject, `<p>Your code is <b>${code}</b>. It expires in 10 minutes.</p>`);
  return "sent";
}

async function checkCode(email, purpose, code) {
  const record = await Code.findOne({ email, purpose, expiresAt: { $gt: new Date() }, });
  if (!record || record.attempts >= 5) return false;

  const ok = await bcrypt.compare(String(code), record.codeHash);
  if (!ok) {
    record.attempts += 1;
    await record.save();
    return false;
  }
  await Code.deleteMany({ email, purpose });
  return true;
}

router.post("/email/send", async (req, res) => {
  const email = cleanEmail(req.body.email);
  if (!isEmail(email)) return res.status(400).json({ message: "Enter a valid email" });

  try {
    const result = await issueCode(email, "login");
    if (result === "wait") return res.status(429).json({ message: "Please wait a minute before asking for another code" });
    res.json({ ok: true });
  } catch (error) {
    console.error("Email send error:", error.message);
    res.status(503).json({ message: "Could not send the email, try again" });
  }
});

router.post("/email/verify", async (req, res) => {
  try {
    const email = cleanEmail(req.body.email);
    const code = req.body.code;
    if (!isEmail(email) || !code) return res.status(400).json({ message: "Email and code are required" });

    if (!(await checkCode(email, "login", code))) {
      return res.status(400).json({ message: "Invalid or expired code" });
    }

    let user = await User.findOne({ email });
    if (!user) {
      const passwordHash = await bcrypt.hash(crypto.randomBytes(32).toString("hex"), 10);
      user = await User.create({ name: email.split("@")[0], email, passwordHash });
    }
    res.json({ token: signToken(user), user: publicUser(user) });
  } catch (error) {
    console.error("Email verify error:", error.message);
    res.status(500).json({ message: "Could not sign in" });
  }
});

router.post("/forgot", async (req, res) => {
  const email = cleanEmail(req.body.email);
  if (!isEmail(email)) return res.status(400).json({ message: "Enter a valid email" });

  try {
    const user = await User.findOne({ email });
    if (user) {
      const result = await issueCode(email, "reset");
      if (result === "wait") return res.status(429).json({ message: "Please wait a minute before asking for another code" });
    }
    res.json({ ok: true });
  } catch (error) {
    console.error("Forgot error:", error.message);
    res.status(503).json({ message: "Could not send the email, try again" });
  }
});

router.post("/reset", async (req, res) => {
  try {
    const email = cleanEmail(req.body.email);
    const { code, password } = req.body;
    if (!isEmail(email) || !code || typeof password !== "string") {
      return res.status(400).json({ message: "All fields are required" });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }
    if (!(await checkCode(email, "reset", code))) {
      return res.status(400).json({ message: "Invalid or expired code" });
    }

    await User.updateOne({ email }, { passwordHash: await bcrypt.hash(password, 10) });
    res.json({ ok: true });
  } catch (error) {
    console.error("Reset error:", error.message);
    res.status(500).json({ message: "Could not reset password" });
  }
});

export default router;