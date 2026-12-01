import { Router } from "express";
import { authenticateToken, requireRole } from "../middleware/auth.js";
import { queryAll, queryOne, queryRun } from "../db.js";

const router = Router();

router.post("/", async (req, res) => {
  const { name, email, subject, message } = req.body || {};
  if (!name || !email || !message) {
    return res.status(400).json({ message: "Name, email and message are required." });
  }

  const now = new Date().toISOString();
  await queryRun(
    "INSERT INTO messages (name, email, subject, message, sent_at, read) VALUES (?, ?, ?, ?, ?, 0)",
    [name, email, subject || "", message, now]
  );
  res.json({ ok: true });
});

router.get("/", authenticateToken, requireRole("admin"), async (req, res) => {
  const rows = await queryAll("SELECT * FROM messages ORDER BY sent_at DESC");
  res.json(rows);
});

router.patch("/:id/read", authenticateToken, requireRole("admin"), async (req, res) => {
  await queryRun("UPDATE messages SET read = 1 WHERE id = ?", [req.params.id]);
  res.json({ ok: true });
});

export default router;
