import { Router } from "express";
import { createHash, randomBytes } from "crypto";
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

router.post("/forgot-password", async (req, res) => {
  const { email } = req.body || {};
  if (!email || typeof email !== "string") {
    return res.status(400).json({ ok: false, message: "Please enter your email address." });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;
  const frontendUrl = process.env.FRONTEND_URL || process.env.CORS_ORIGIN;
  if (!apiKey || !from || !frontendUrl) {
    return res.status(503).json({
      ok: false,
      message: "Password reset email is not configured. Please contact the library administrator.",
    });
  }

  try {
    const user = await queryOne(
      "SELECT id, email FROM users WHERE email = ?",
      [email.trim().toLowerCase()]
    );

    if (user) {
      const token = randomBytes(32).toString("hex");
      const tokenHash = createHash("sha256").update(token).digest("hex");
      const now = new Date();
      const expiresAt = new Date(now.getTime() + 60 * 60 * 1000).toISOString();
      await queryRun("DELETE FROM password_reset_tokens WHERE user_id = ?", [user.id]);
      await queryRun(
        "INSERT INTO password_reset_tokens (token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)",
        [tokenHash, user.id, expiresAt, now.toISOString()]
      );

      const resetUrl = new URL("/reset-password", frontendUrl);
      resetUrl.searchParams.set("token", token);
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from,
          to: [user.email],
          subject: "Reset your library account password",
          text: `Use this link to reset your password. It expires in one hour:\n\n${resetUrl.toString()}\n\nIf you did not request this, you can ignore this email.`,
        }),
      });

      if (!response.ok) {
        const detail = await response.text();
        console.error("Password reset email failed:", response.status, detail);
        await queryRun("DELETE FROM password_reset_tokens WHERE token_hash = ?", [tokenHash]);
        return res.status(503).json({
          ok: false,
          message: "Could not send the reset email right now. Please try again later.",
        });
      }
    }

    res.json({
      ok: true,
      message: "If an account exists for that email, a password reset link has been sent.",
    });
  } catch (err) {
    console.error("Forgot password error:", err);
    res.status(503).json({
      ok: false,
      message: "Could not process your password reset request right now. Please try again later.",
    });
  }
});

router.post("/reset-password", async (req, res) => {
  const { token, password } = req.body || {};
  if (!token || typeof token !== "string" || !password || typeof password !== "string") {
    return res.status(400).json({ ok: false, message: "A reset token and new password are required." });
  }
  if (password.length < 8) {
    return res.status(400).json({ ok: false, message: "Password must be at least 8 characters." });
  }

  try {
    const tokenHash = createHash("sha256").update(token).digest("hex");
    const now = new Date().toISOString();
    const reset = await queryOne(
      "SELECT user_id FROM password_reset_tokens WHERE token_hash = ? AND expires_at > ?",
      [tokenHash, now]
    );
    if (!reset) {
      return res.status(400).json({
        ok: false,
        message: "This reset link is invalid or expired. Please request a new one.",
      });
    }

    const consumed = await queryRun(
      "DELETE FROM password_reset_tokens WHERE token_hash = ? AND expires_at > ?",
      [tokenHash, now]
    );
    const deletedCount = usePostgres ? consumed.rowCount : consumed.changes;
    if (!deletedCount) {
      return res.status(400).json({
        ok: false,
        message: "This reset link is invalid or expired. Please request a new one.",
      });
    }

    const passwordHash = await hashPassword(password);
    await queryRun("UPDATE users SET password_hash = ? WHERE id = ?", [passwordHash, reset.user_id]);
    await queryRun("DELETE FROM password_reset_tokens WHERE user_id = ?", [reset.user_id]);
    res.json({ ok: true, message: "Your password has been reset. You can now sign in." });
  } catch (err) {
    console.error("Reset password error:", err);
    res.status(500).json({ ok: false, message: "Could not reset your password. Please try again." });
  }
});

router.get("/me", (req, res) => {
  res.json({ ok: true });
});

export default router;
