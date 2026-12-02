import { Router } from "express";
import { queryAll, queryOne, queryRun, usePostgres } from "../db.js";

const router = Router();

router.get("/", async (req, res) => {
  const { q, category, available_only } = req.query;

  let sql = `SELECT books.*,
    CASE
      WHEN books.copies - COALESCE(active_loans.active_count, 0) < 0 THEN 0
      ELSE books.copies - COALESCE(active_loans.active_count, 0)
    END AS available
    FROM books
    LEFT JOIN (
      SELECT book_id, COUNT(*) AS active_count
      FROM loans
      WHERE status IN ('Pending', 'Borrowed')
      GROUP BY book_id
    ) AS active_loans ON active_loans.book_id = books.id`;
  const params = [];
  const conditions = [];

  if (q) {
    conditions.push("(LOWER(books.title) LIKE ? OR LOWER(books.author) LIKE ? OR LOWER(books.category) LIKE ?)");
    const like = `%${q.toLowerCase()}%`;
    params.push(like, like, like);
  }
  if (category && category !== "All") {
    conditions.push("books.category = ?");
    params.push(category);
  }

  if (conditions.length) sql += " WHERE " + conditions.join(" AND ");
  sql += " ORDER BY books.title ASC";

  const results = await queryAll(sql, params);

  if (available_only === "true") {
    return res.json(results.filter((b) => b.available > 0));
  }

  res.json(results);
});

router.post("/", async (req, res) => {
  const { title, author, category, copies, year, description, cover_url } = req.body || {};
  if (!title || !author || !category) {
    return res.status(400).json({ message: "Title, author and category are required." });
  }

  const now = new Date().toISOString();
  const result = await queryRun(
    "INSERT INTO books (title, author, category, copies, year, description, cover_url, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)" + (usePostgres ? " RETURNING id" : ""),
    [title, author, category, parseInt(copies) || 1, year || null, description || null, cover_url || null, now]
  );
  const insertId = usePostgres ? result.rows[0].id : result.lastInsertRowid;
  const book = await queryOne("SELECT * FROM books WHERE id = ?", [insertId]);
  res.status(201).json(book);
});

router.put("/:id", async (req, res) => {
  const existing = await queryOne("SELECT id FROM books WHERE id = ?", [req.params.id]);
  if (!existing) return res.status(404).json({ message: "Book not found" });

  const { title, author, category, copies, year, description, cover_url } = req.body || {};
  await queryRun(
    "UPDATE books SET title = ?, author = ?, category = ?, copies = ?, year = ?, description = ?, cover_url = ? WHERE id = ?",
    [title, author, category, parseInt(copies) || 1, year || null, description || null, cover_url || null, req.params.id]
  );
  const book = await queryOne("SELECT * FROM books WHERE id = ?", [req.params.id]);
  res.json(book);
});

router.delete("/:id", async (req, res) => {
  const existing = await queryOne("SELECT id FROM books WHERE id = ?", [req.params.id]);
  if (!existing) return res.status(404).json({ message: "Book not found" });

  await queryRun("DELETE FROM books WHERE id = ?", [req.params.id]);
  res.json({ message: "Book deleted" });
});

export default router;
