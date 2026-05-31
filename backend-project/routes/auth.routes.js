import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import pool from "../config/db.js";

const router = express.Router();

// POST /api/auth/register  -> create a user account (username + password)
router.post("/register", async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ message: "username and password are required." });
  }
  try {
    const [exists] = await pool.query("SELECT userId FROM AppUser WHERE username = ?", [username]);
    if (exists.length) {
      return res.status(409).json({ message: "Username already taken." });
    }
    const hash = await bcrypt.hash(password, 10);
    const [result] = await pool.query(
      "INSERT INTO AppUser (username, password) VALUES (?, ?)",
      [username, hash]
    );
    return res.status(201).json({ userId: result.insertId, username });
  } catch (err) {
    return res.status(500).json({ message: "Server error", error: err.message });
  }
});

// POST /api/auth/login  -> returns a JWT token
router.post("/login", async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ message: "username and password are required." });
  }
  try {
    const [rows] = await pool.query("SELECT * FROM AppUser WHERE username = ?", [username]);
    if (!rows.length) {
      return res.status(401).json({ message: "Invalid username or password." });
    }
    const user = rows[0];
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) {
      return res.status(401).json({ message: "Invalid username or password." });
    }
    const token = jwt.sign(
      { userId: user.userId, username: user.username },
      process.env.JWT_SECRET || "dev_secret",
      { expiresIn: process.env.JWT_EXPIRES_IN || "8h" }
    );
    return res.json({ token, username: user.username });
  } catch (err) {
    return res.status(500).json({ message: "Server error", error: err.message });
  }
});

export default router;
