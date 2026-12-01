import { Router } from "express";
import { authenticateToken, requireRole } from "../middleware/auth.js";
import { queryAll, queryOne, getSetting } from "../db.js";

const router = Router();

router.get("/", authenticateToken, requireRole("admin"), async (req, res) => {
  const totalBooks = (await queryOne("SELECT COUNT(*) AS c FROM books")).c;
  const totalUsers = (await queryOne("SELECT COUNT(*) AS c FROM users WHERE role = 'member'")).c;
  const activeLoans = (await queryOne("SELECT COUNT(*) AS c FROM loans WHERE status = 'Borrowed'")).c;
  const pendingRequests = (await queryOne("SELECT COUNT(*) AS c FROM loans WHERE status = 'Pending'")).c;
  const overdue = (await queryOne("SELECT COUNT(*) AS c FROM loans WHERE status = 'Borrowed' AND due_date < NOW()")).c;
  const totalFines = (await queryOne("SELECT COALESCE(SUM(fine), 0) AS c FROM loans WHERE status = 'Returned' AND fine > 0")).c;

  res.json({
    total_books: totalBooks,
    total_members: totalUsers,
    active_loans: activeLoans,
    pending_requests: pendingRequests,
    overdue_loans: overdue,
    total_fines: totalFines,
    loan_days: parseInt(await getSetting("loan_days", "14")),
    fine_per_day: parseInt(await getSetting("fine_per_day", "5")),
  });
});

export default router;
