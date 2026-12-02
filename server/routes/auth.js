import { Router } from "express";
import jwt from "jsonwebtoken";
import { queryOne, queryRun, hashPassword, comparePassword, usePostgres } from "../db.js";

const router = Router();

function signToken(user) {
  return jwt.sign(
    { id: user.id, name: user.name, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
}

router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body || {};
    if (!name || !email || !password) {
      return res.status(400).json({ ok: false, message: "Please fill in all fields." });
    }
    if (password.length < 8) {
      return res.status(400).json({ ok: false, message: "Password must be at least 8 characters." });
    }

    const existing = await queryOne("SELECT id FROM users WHERE email = ?", [email.toLowerCase()]);
    if (existing) {
      return res.status(400).json({ ok: false, message: "This email is already registered." });
    }

    const password_hash = await hashPassword(password);
    const now = new Date().toISOString();
    await queryRun(
      "INSERT INTO users (name, email, password_hash, role, phone, created_at) VALUES (?, ?, ?, ?, ?, ?)" + (usePostgres ? " RETURNING id" : ""),
      [name.trim(), email.toLowerCase(), password_hash, "member", "", now]
    );

    const user = await queryOne("SELECT id, name, email, role FROM users WHERE email = ?", [email.toLowerCase()]);
    res.json({ ok: true, user });
  } catch (err) {
    console.error("Register error:", err);
    res.status(500).json({ ok: false, message: err.message || "Registration failed due to server error." });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ ok: false, message: "Please enter your email and password." });
    }

    const user = await queryOne("SELECT * FROM users WHERE email = ?", [email.toLowerCase()]);
    const passwordHash = user?.passwordHash ?? user?.password_hash;
    if (!user || !passwordHash || !(await comparePassword(password, passwordHash))) {
      return res.status(400).json({ ok: false, message: "Invalid email or password." });
    }

    const token = signToken(user);
    const { password_hash: _snakePasswordHash, passwordHash: _camelPasswordHash, ...safeUser } = user;
    res.json({ ok: true, token, user: safeUser });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ ok: false, message: "Login failed due to server error." });
  }
});

router.get("/me", (req, res) => {
  res.json({ ok: true });
});

export default router;
