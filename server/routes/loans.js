import { Router } from "express";
import { queryAll, queryOne, queryRun, getSetting, usePostgres } from "../db.js";
import { authenticateToken, requireRole } from "../middleware/auth.js";

const router = Router();

async function availableCopies(bookId) {
  const book = await queryOne("SELECT copies FROM books WHERE id = ?", [bookId]);
  if (!book) return 0;
  const taken = await queryOne(
    "SELECT COUNT(*) AS cnt FROM loans WHERE book_id = ? AND status IN ('Pending', 'Borrowed')",
    [bookId]
  );
  return Math.max(book.copies - (taken ? taken.cnt : 0), 0);
}

function daysOverdue(dueDate) {
  const DAY = 86400000;
  const days = Math.floor((Date.now() - new Date(dueDate).getTime()) / DAY);
  return days > 0 ? days : 0;
}

router.get("/", async (req, res) => {
  const userId = req.query.user_id;
  const status = req.query.status;

  let sql = "SELECT l.*, b.title, b.author, b.category, fp.paid_at AS fine_paid_at, fp.method AS fine_payment_method FROM loans l LEFT JOIN books b ON l.book_id = b.id LEFT JOIN fine_payments fp ON fp.loan_id = l.id";
  const params = [];
  const conditions = [];

  if (userId) {
    conditions.push("l.user_id = ?");
    params.push(userId);
  }
  if (status) {
    conditions.push("l.status = ?");
    params.push(status);
  }

  if (conditions.length) sql += " WHERE " + conditions.join(" AND ");
  sql += " ORDER BY l.requested_at DESC";

  const rows = await queryAll(sql, params);
  const loans = rows.map((l) => ({
    ...l,
    fine_paid: Boolean(l.fine_paid_at),
    status: daysOverdue(l.due_date) > 0 && l.status === "Borrowed" ? "Overdue" : l.status,
  }));
  res.json(loans);
});

router.post("/", async (req, res) => {
  const { user_id, book_id } = req.body || {};
  if (!user_id || !book_id) {
    return res.status(400).json({ ok: false, message: "User and book are required." });
  }

  const active = await queryOne(
    "SELECT id FROM loans WHERE user_id = ? AND book_id = ? AND status IN ('Pending', 'Borrowed')",
    [user_id, book_id]
  );
  if (active) {
    return res.status(400).json({ ok: false, message: "You already have this book." });
  }

  const avail = await availableCopies(book_id);
  if (avail === 0) {
    return res.status(400).json({ ok: false, message: "No copies are available right now." });
  }

  const now = new Date().toISOString();
  const book = await queryOne("SELECT title, author FROM books WHERE id = ?", [book_id]);
  const result = await queryRun(
    "INSERT INTO loans (user_id, book_id, status, requested_at, borrowed_at, due_date, returned_at, fine) VALUES (?, ?, 'Pending', ?, NULL, NULL, NULL, 0)" + (usePostgres ? " RETURNING id" : ""),
    [user_id, book_id, now]
  );
  const insertId = usePostgres ? result.rows[0].id : result.lastInsertRowid;
  const loan = await queryOne("SELECT l.*, b.title, b.author FROM loans l LEFT JOIN books b ON l.book_id = b.id WHERE l.id = ?", [insertId]);
  res.json({ ok: true, loan });
});

router.patch("/:id/cancel", authenticateToken, requireRole("member"), async (req, res) => {
  const loan = await queryOne(
    "SELECT id, status FROM loans WHERE id = ? AND user_id = ?",
    [req.params.id, req.user.id]
  );
  if (!loan) return res.status(404).json({ ok: false, message: "Borrow request not found." });
  if (loan.status !== "Pending") {
    return res.status(400).json({
      ok: false,
      message: "Only pending borrow requests can be cancelled.",
    });
  }

  const result = await queryRun(
    "UPDATE loans SET status = 'Cancelled' WHERE id = ? AND user_id = ? AND status = 'Pending'",
    [req.params.id, req.user.id]
  );
  const changedCount = usePostgres ? result.rowCount : result.changes;
  if (!changedCount) {
    return res.status(409).json({
      ok: false,
      message: "This request has already been updated. Refresh your loans and try again.",
    });
  }

  const updated = await queryOne(
    "SELECT l.*, b.title, b.author FROM loans l LEFT JOIN books b ON l.book_id = b.id WHERE l.id = ?",
    [req.params.id]
  );
  res.json({ ok: true, loan: updated });
});

router.patch("/:id/pay-fine", authenticateToken, requireRole("member"), async (req, res) => {
  const loan = await queryOne(
    "SELECT id, status, fine FROM loans WHERE id = ? AND user_id = ?",
    [req.params.id, req.user.id]
  );
  if (!loan) return res.status(404).json({ ok: false, message: "Loan not found." });
  if (loan.status !== "Returned" || loan.fine <= 0) {
    return res.status(400).json({ ok: false, message: "There is no outstanding fine to pay." });
  }

  const now = new Date().toISOString();
  await queryRun(
    "INSERT INTO fine_payments (loan_id, paid_at, method) VALUES (?, ?, 'demo') ON CONFLICT (loan_id) DO NOTHING",
    [req.params.id, now]
  );
  const updated = await queryOne(
    "SELECT l.*, b.title, b.author, fp.paid_at AS fine_paid_at, fp.method AS fine_payment_method FROM loans l LEFT JOIN books b ON l.book_id = b.id LEFT JOIN fine_payments fp ON fp.loan_id = l.id WHERE l.id = ?",
    [req.params.id]
  );
  res.json({
    ok: true,
    message: "Demo payment recorded. No real money was charged.",
    loan: { ...updated, fine_paid: Boolean(updated.fine_paid_at) },
  });
});

router.patch("/:id", async (req, res) => {
  const { status, due_date } = req.body || {};
  const loan = await queryOne("SELECT * FROM loans WHERE id = ?", [req.params.id]);
  if (!loan) return res.status(404).json({ message: "Loan not found" });

  if (status === "Borrowed") {
    const due = due_date || new Date(Date.now() + parseInt(await getSetting("loan_days", "14")) * 86400000).toISOString();
    await queryRun(
      "UPDATE loans SET status = 'Borrowed', borrowed_at = ?, due_date = ? WHERE id = ?",
      [new Date().toISOString(), due, req.params.id]
    );
  } else if (status === "Rejected") {
    await queryRun("UPDATE loans SET status = 'Rejected' WHERE id = ?", [req.params.id]);
  } else if (status) {
    await queryRun("UPDATE loans SET status = ? WHERE id = ?", [status, req.params.id]);
  } else if (due_date) {
    await queryRun("UPDATE loans SET due_date = ? WHERE id = ?", [due_date, req.params.id]);
  }

  const updated = await queryOne("SELECT l.*, b.title, b.author, fp.paid_at AS fine_paid_at, fp.method AS fine_payment_method FROM loans l LEFT JOIN books b ON l.book_id = b.id LEFT JOIN fine_payments fp ON fp.loan_id = l.id WHERE l.id = ?", [req.params.id]);
  res.json(updated);
});

router.patch("/:id/return", async (req, res) => {
  const loan = await queryOne("SELECT * FROM loans WHERE id = ?", [req.params.id]);
  if (!loan || loan.status !== "Borrowed") {
    return res.status(400).json({ ok: false, message: "Loan is not currently borrowed." });
  }

  const finePerDay = parseInt(await getSetting("fine_per_day", "5"));
  const overdueDays = daysOverdue(loan.due_date);
  const fine = overdueDays > 0 ? overdueDays * finePerDay : 0;

  await queryRun(
    "UPDATE loans SET status = 'Returned', returned_at = ?, fine = ? WHERE id = ?",
    [new Date().toISOString(), fine, req.params.id]
  );

  const updated = await queryOne("SELECT l.*, b.title, b.author FROM loans l LEFT JOIN books b ON l.book_id = b.id WHERE l.id = ?", [req.params.id]);
  res.json({ ok: true, fine, loan: updated });
});

export default router;
