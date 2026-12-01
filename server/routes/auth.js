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
    const result = await queryRun(
      "INSERT INTO users (name, email, password_hash, role, phone, created_at) VALUES (?, ?, ?, ?, ?, ?)" + (usePostgres ? " RETURNING id" : ""),
      [name.trim(), email.toLowerCase(), password_hash, "member", "", now]
    );

    const insertId = usePostgres ? result.rows[0].id : result.lastInsertRowid;
    const user = await queryOne("SELECT id, name, email, role FROM users WHERE id = ?", [insertId]);
    res.json({ ok: true, user });
  } catch (err) {
    console.error("Register error:", err);
    res.status(500).json({ ok: false, message: err.message });
  }
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ ok: false, message: "Please enter your email and password." });
  }

  const user = await queryOne("SELECT * FROM users WHERE email = ?", [email.toLowerCase()]);
  if (!user || !(await comparePassword(password, user.password_hash))) {
    return res.status(400).json({ ok: false, message: "Invalid email or password." });
  }

  const token = signToken(user);
  const { password_hash: _pw, ...safeUser } = user;
  res.json({ ok: true, token, user: safeUser });
});

router.get("/me", (req, res) => {
  res.json({ ok: true });
});

export default router;
