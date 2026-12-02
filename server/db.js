import sqljs from "sql.js";
import { Pool } from "pg";
import fs from "fs";
import path from "path";
import bcrypt from "bcryptjs";

let Database;
const sqlReady = sqljs.default().then((m) => {
  Database = m.Database;
});

const DB_PATH = path.resolve(process.env.DB_PATH || path.join(process.cwd(), "library.sqlite"));
const DATABASE_URL = process.env.DATABASE_URL;

let db = null;           // SQLite database handle
let pgPool = null;       // PostgreSQL pool
let usePostgres = false;

const SCHEMA_POSTGRES = `
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'member',
  phone TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS books (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  author TEXT NOT NULL,
  category TEXT NOT NULL,
  copies INTEGER NOT NULL DEFAULT 1,
  year INTEGER,
  description TEXT,
  cover_url TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS loans (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id),
  book_id INTEGER NOT NULL REFERENCES books(id),
  status TEXT NOT NULL DEFAULT 'Pending',
  requested_at TIMESTAMP DEFAULT NOW(),
  borrowed_at TIMESTAMP,
  due_date TIMESTAMP,
  returned_at TIMESTAMP,
  fine INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS messages (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  subject TEXT,
  message TEXT NOT NULL,
  sent_at TIMESTAMP DEFAULT NOW(),
  read INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS password_reset_tokens (
  token_hash TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS fine_payments (
  loan_id INTEGER PRIMARY KEY REFERENCES loans(id) ON DELETE CASCADE,
  paid_at TIMESTAMP NOT NULL,
  method TEXT NOT NULL DEFAULT 'demo'
);
`;

const SCHEMA_SQLITE = `
PRAGMA journal_mode = WAL;

CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'member',
  phone TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS books (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  author TEXT NOT NULL,
  category TEXT NOT NULL,
  copies INTEGER NOT NULL DEFAULT 1,
  year INTEGER,
  description TEXT,
  cover_url TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS loans (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  book_id INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'Pending',
  requested_at TEXT NOT NULL,
  borrowed_at TEXT,
  due_date TEXT,
  returned_at TEXT,
  fine INTEGER NOT NULL DEFAULT 0,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (book_id) REFERENCES books(id)
);

CREATE TABLE IF NOT EXISTS messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  subject TEXT,
  message TEXT NOT NULL,
  sent_at TEXT NOT NULL,
  read INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS password_reset_tokens (
  token_hash TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS fine_payments (
  loan_id INTEGER PRIMARY KEY,
  paid_at TEXT NOT NULL,
  method TEXT NOT NULL DEFAULT 'demo',
  FOREIGN KEY (loan_id) REFERENCES loans(id) ON DELETE CASCADE
);
`;

const SEED_BOOKS = [
  { title: "Clean Code", author: "Robert C. Martin", category: "Technology", copies: 3, year: 2008, description: "A handbook of agile software craftsmanship that shows how to write code that is easy to read and maintain.", coverUrl: "/book-covers/cover-clean-code.svg" },
  { title: "Atomic Habits", author: "James Clear", category: "Self-Help", copies: 4, year: 2018, description: "A practical guide to building good habits and breaking bad ones through small, steady changes.", coverUrl: "/book-covers/cover-atomic-habits.svg" },
  { title: "The Great Gatsby", author: "F. Scott Fitzgerald", category: "Fiction", copies: 2, year: 1925, description: "A story of wealth, love and the American dream in the Jazz Age.", coverUrl: "/book-covers/cover-great-gatsby.svg" },
  { title: "Dune", author: "Frank Herbert", category: "Science Fiction", copies: 2, year: 1965, description: "On the desert planet Arrakis, a young heir is drawn into a struggle over the most valuable resource in the universe.", coverUrl: "/book-covers/cover-dune.svg" },
  { title: "Project Hail Mary", author: "Andy Weir", category: "Science Fiction", copies: 1, year: 2021, description: "A lone astronaut wakes up on a spaceship with no memory and must save humanity.", coverUrl: "/book-covers/cover-project-hail-mary.svg" },
  { title: "1984", author: "George Orwell", category: "Fiction", copies: 3, year: 1949, description: "A classic novel about surveillance, propaganda and the loss of individual freedom.", coverUrl: "/book-covers/cover-1984.svg" },
  { title: "A Brief History of Time", author: "Stephen Hawking", category: "Science", copies: 2, year: 1988, description: "An accessible tour of black holes, the Big Bang and the nature of time.", coverUrl: "/book-covers/cover-brief-history-time.svg" },
  { title: "Sapiens", author: "Yuval Noah Harari", category: "History", copies: 3, year: 2011, description: "A sweeping history of humankind, from early humans to the modern age.", coverUrl: "/book-covers/cover-sapiens.svg" },
  { title: "The Pragmatic Programmer", author: "Andrew Hunt and David Thomas", category: "Technology", copies: 2, year: 1999, description: "Practical advice for developers on tools, habits and ways of thinking.", coverUrl: "/book-covers/cover-pragmatic-programmer.svg" },
  { title: "Noli Me Tangere", author: "Jose Rizal", category: "Fiction", copies: 5, year: 1887, description: "Rizal's novel about colonial Philippine society and the need for reform.", coverUrl: "/book-covers/cover-noli-me-tangere.svg" },
  { title: "Rich Dad Poor Dad", author: "Robert T. Kiyosaki", category: "Business", copies: 3, year: 1997, description: "Lessons on money and investing drawn from two very different father figures.", coverUrl: "/book-covers/cover-rich-dad-poor-dad.svg" },
  { title: "The Hobbit", author: "J.R.R. Tolkien", category: "Fantasy", copies: 3, year: 1937, description: "Bilbo Baggins leaves his quiet home for an adventure with dwarves and a dragon.", coverUrl: "/book-covers/cover-hobbit.svg" },
];

const PHILIPPINE_FOLKLORE_BOOKS = [
  {
    title: "Maria Makiling at ang Batis ng Bundok",
    author: "Kuwentong-bayan ng Laguna",
    category: "Philippine Legends",
    copies: 3,
    year: 2026,
    description: "Sa paanan ng Makiling, natuklasan ni Lina ang batis na natuyo matapos maputol ang matatandang puno. Sa tulong ng mahiwagang tagapagbantay, natutuhan ng baryo na ang gubat ay tahanan na dapat alagaan.",
    coverUrl: "/book-covers/ph-maria-makiling.svg",
  },
  {
    title: "Bakunawa at ang Pitong Buwan",
    author: "Mitolohiyang Bisaya",
    category: "Philippine Mythology",
    copies: 3,
    year: 2026,
    description: "Pitong gabi nang natatakpan ng dilim ang buwan. Sinundan ni Amaya ang awit sa dagat at kinausap ang Bakunawa upang maibalik ang liwanag sa kanilang pulo.",
    coverUrl: "/book-covers/ph-bakunawa.svg",
  },
  {
    title: "Mayari at ang Gabi ng mga Bituin",
    author: "Mitolohiyang Tagalog",
    category: "Philippine Mythology",
    copies: 3,
    year: 2026,
    description: "Nang mawala ang mga tala sa langit, tinawag ni Mayari ang mga bata upang buuin muli ang kanilang mga pangalan. Sa pag-asa at pagtutulungan, nagliwanag uli ang gabi.",
    coverUrl: "/book-covers/ph-mayari.svg",
  },
  {
    title: "Mariang Sinukuan at ang Punong Namumunga",
    author: "Kuwentong Kapampangan",
    category: "Philippine Legends",
    copies: 3,
    year: 2026,
    description: "Sa Bundok Arayat, hinanap ni Sinta ang punong nagbibigay ng pagkain sa panahon ng taggutom. Itinuro ni Mariang Sinukuan na mas nagiging masagana ang biyaya kapag pinagsasaluhan.",
    coverUrl: "/book-covers/ph-sinukuan.svg",
  },
  {
    title: "Bernardo Carpio at ang Lagusan ng Bato",
    author: "Alamat ng Gitnang Luzon",
    category: "Philippine Legends",
    copies: 3,
    year: 2026,
    description: "Nayanig ang lambak nang maghiwalay ang dalawang batong matagal nang magkadikit. Sa lakas at talino, tinulungan ni Bernardo Carpio ang mga tao na makauwi nang ligtas.",
    coverUrl: "/book-covers/ph-bernardo-carpio.svg",
  },
  {
    title: "Ang Sarimanok at ang Nawawalang Tubig",
    author: "Kuwentong-bayan ng Maranao",
    category: "Philippine Mythology",
    copies: 3,
    year: 2026,
    description: "Nawala ang tubig sa lawa at tumahimik ang mga ibon. Inakay ng Sarimanok si Luma sa pinagmumulan nito at itinuro ang paggalang sa bundok at kagubatan.",
    coverUrl: "/book-covers/ph-sarimanok.svg",
  },
  {
    title: "Lam-ang at ang Ilog na Nagising",
    author: "Epikong Ilokano",
    category: "Philippine Epics",
    copies: 3,
    year: 2026,
    description: "Sa paglalakbay sa ilog, nakatagpo ni Lam-ang ang mga pamayanang nangangailangan ng tulong. Ginamit niya ang tapang at talino upang muling pag-ugnayin ang magkabilang pampang.",
    coverUrl: "/book-covers/ph-lam-ang.svg",
  },
  {
    title: "Ang Tikbalang ng Lumang Tulay",
    author: "Kuwentong-bayan ng Pilipinas",
    category: "Philippine Legends",
    copies: 3,
    year: 2026,
    description: "Sa lumang tulay, narinig ni Nilo ang yabag ng Tikbalang sa gitna ng bagyo. Sa halip na tumakbo, nag-alok siya ng tulong at natutuhang huwag agad husgahan ang kakaiba.",
    coverUrl: "/book-covers/ph-tikbalang.svg",
  },
  {
    title: "Alamat ng Pinya: Mga Mata ng Pag-alala",
    author: "Alamat ng Pilipinas",
    category: "Philippine Legends",
    copies: 3,
    year: 2026,
    description: "Ninais ni Pina na lagi nang mahanap ang mga bagay na nawawala. Isang araw, may tumubong prutas na hitik sa mga mata—paalala tungkol sa pag-iingat, pagtutulungan at pag-unawa.",
    coverUrl: "/book-covers/ph-pinya.svg",
  },
  {
    title: "Ang Bantay ng Bundok Apo",
    author: "Kuwentong-bayan ng Mindanao",
    category: "Philippine Legends",
    copies: 3,
    year: 2026,
    description: "Sa paanan ng Apo, naghanap si Tala ng ligtas na landas para sa kanyang pamayanan. Ipinakita ng bantay ng bundok na ang tunay na yaman ay ang lupaing ipinagkakatiwala sa susunod na salinlahi.",
    coverUrl: "/book-covers/ph-bundok-apo.svg",
  },
];

const DEMO_MEMBERS = [
  { name: "Ana Reyes", email: "demo.member01@example.test", bookTitle: "Maria Makiling at ang Batis ng Bundok", status: "Pending", requestedDaysAgo: 1 },
  { name: "Ben Santos", email: "demo.member02@example.test", bookTitle: "Bakunawa at ang Pitong Buwan", status: "Borrowed", requestedDaysAgo: 12, borrowedDaysAgo: 10, dueDaysFromNow: 8 },
  { name: "Carla Flores", email: "demo.member03@example.test", bookTitle: "Mayari at ang Gabi ng mga Bituin", status: "Borrowed", requestedDaysAgo: 20, borrowedDaysAgo: 18, dueDaysFromNow: -6 },
  { name: "Diego Bautista", email: "demo.member04@example.test", bookTitle: "Bernardo Carpio at ang Lagusan ng Bato", status: "Returned", requestedDaysAgo: 40, borrowedDaysAgo: 35, dueDaysFromNow: -7, returnedDaysAgo: 3, fine: 25 },
  { name: "Elena Cruz", email: "demo.member05@example.test", bookTitle: "Ang Sarimanok at ang Nawawalang Tubig", status: "Returned", requestedDaysAgo: 30, borrowedDaysAgo: 25, dueDaysFromNow: -5, returnedDaysAgo: 2, fine: 15, paid: true },
  { name: "Felix Garcia", email: "demo.member06@example.test", bookTitle: "Mariang Sinukuan at ang Punong Namumunga", status: "Cancelled", requestedDaysAgo: 2 },
  { name: "Gia Mendoza", email: "demo.member07@example.test", bookTitle: "Lam-ang at ang Ilog na Nagising", status: "Rejected", requestedDaysAgo: 3 },
  { name: "Hugo Ramos", email: "demo.member08@example.test", bookTitle: "Ang Tikbalang ng Lumang Tulay", status: "Pending", requestedDaysAgo: 1 },
  { name: "Isabel Navarro", email: "demo.member09@example.test", bookTitle: "Alamat ng Pinya: Mga Mata ng Pag-alala", status: "Borrowed", requestedDaysAgo: 12, borrowedDaysAgo: 10, dueDaysFromNow: 2 },
  { name: "Jose Lim", email: "demo.member10@example.test", bookTitle: "Ang Bantay ng Bundok Apo", status: "Returned", requestedDaysAgo: 20, borrowedDaysAgo: 15, dueDaysFromNow: 1, returnedDaysAgo: 5, fine: 0 },
];

function nowISO() {
  return new Date().toISOString();
}

function demoDataEnabled() {
  if (process.env.ENABLE_DEMO_DATA === "true") return true;
  return process.env.ENABLE_DEMO_DATA !== "false" && process.env.NODE_ENV !== "production";
}

async function seedPhilippineFolkloreBooks() {
  if (!demoDataEnabled()) return;

  const now = nowISO();
  for (const book of PHILIPPINE_FOLKLORE_BOOKS) {
    const existing = await queryOne(
      "SELECT id FROM books WHERE title = ? AND author = ?",
      [book.title, book.author]
    );
    if (existing) continue;

    await queryRun(
      "INSERT INTO books (title, author, category, copies, year, description, cover_url, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
      [book.title, book.author, book.category, book.copies, book.year, book.description, book.coverUrl, now]
    );
  }
}

async function seedMissingBookCovers() {
  for (const book of [...SEED_BOOKS, ...PHILIPPINE_FOLKLORE_BOOKS]) {
    await queryRun(
      "UPDATE books SET cover_url = ? WHERE title = ? AND author = ? AND (cover_url IS NULL OR cover_url = '')",
      [book.coverUrl, book.title, book.author]
    );
  }
}

async function seedDemoMembers() {
  if (!demoDataEnabled()) return;

  const passwordHash = await hashPassword("DemoLibrary123!");
  const now = Date.now();
  const isoDaysFromNow = (days) => new Date(now + days * 86400000).toISOString();

  for (const member of DEMO_MEMBERS) {
    let user = await queryOne("SELECT id FROM users WHERE email = ?", [member.email]);
    if (!user) {
      await queryRun(
        "INSERT INTO users (name, email, password_hash, role, phone, created_at) VALUES (?, ?, ?, 'member', '', ?)",
        [member.name, member.email, passwordHash, isoDaysFromNow(-60)]
      );
      user = await queryOne("SELECT id FROM users WHERE email = ?", [member.email]);
    }

    const book = await queryOne("SELECT id FROM books WHERE title = ?", [member.bookTitle]);
    if (!book) throw new Error(`Demo book not found: ${member.bookTitle}`);

    const existingLoan = await queryOne(
      "SELECT id FROM loans WHERE user_id = ? AND book_id = ? ORDER BY requested_at DESC LIMIT 1",
      [user.id, book.id]
    );
    if (existingLoan) continue;

    const requestedAt = isoDaysFromNow(-member.requestedDaysAgo);
    const borrowedAt = member.borrowedDaysAgo == null ? null : isoDaysFromNow(-member.borrowedDaysAgo);
    const dueDate = member.dueDaysFromNow == null ? null : isoDaysFromNow(member.dueDaysFromNow);
    const returnedAt = member.returnedDaysAgo == null ? null : isoDaysFromNow(-member.returnedDaysAgo);
    const fine = member.fine || 0;
    const result = await queryRun(
      "INSERT INTO loans (user_id, book_id, status, requested_at, borrowed_at, due_date, returned_at, fine) VALUES (?, ?, ?, ?, ?, ?, ?, ?)" +
        (usePostgres ? " RETURNING id" : ""),
      [user.id, book.id, member.status, requestedAt, borrowedAt, dueDate, returnedAt, fine]
    );
    const loanId = usePostgres
      ? result.rows[0].id
      : result.lastInsertRowid;

    if (member.paid) {
      await queryRun(
        "INSERT INTO fine_payments (loan_id, paid_at, method) VALUES (?, ?, 'demo') ON CONFLICT (loan_id) DO NOTHING",
        [loanId, isoDaysFromNow(-1)]
      );
    }
  }
}

function rowToCamel(row) {
  if (!row) return row;
  const result = {};
  for (const [key, value] of Object.entries(row)) {
    const camelKey = key.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
    result[camelKey] = value;
  }
  return result;
}

export async function initDB() {
  await sqlReady;

  if (DATABASE_URL) {
    // Online mode: Supabase PostgreSQL
    const pgConfig = {
      connectionString: DATABASE_URL,
      ssl: { rejectUnauthorized: false },
    };
    // Force IPv4 only
    pgConfig.family = 4;
    // Connection timeout so it fails fast and falls back to SQLite
    pgConfig.connectionTimeoutMillis = 10000;

    try {
      pgPool = new Pool(pgConfig);
      await pgPool.query(SCHEMA_POSTGRES);

      // Seed admin if not exists (always check, never skip)
      try {
        const adminExists = await pgPool.query("SELECT id FROM users WHERE email = $1", ["admin@library.com"]);
        if (adminExists.rows.length === 0) {
          const hash = await bcrypt.hash("admin123", 10);
          await pgPool.query(
            "INSERT INTO users (name, email, password_hash, role, phone, created_at) VALUES ($1, $2, $3, $4, $5, $6)",
            ["Admin", "admin@library.com", hash, "admin", "", new Date().toISOString()]
          );
          console.log("Seeded admin user in PostgreSQL");
        }
      } catch (seedErr) {
        console.error("Admin seed error:", seedErr.message);
      }

      // Seed books if empty
      try {
        const bookCount = await pgPool.query("SELECT COUNT(*) FROM books");
        if (parseInt(bookCount.rows[0].count) === 0) {
          for (const b of SEED_BOOKS) {
            await pgPool.query(
              "INSERT INTO books (title, author, category, copies, year, description, cover_url, created_at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)",
                [b.title, b.author, b.category, b.copies, b.year, b.description, b.coverUrl, new Date().toISOString()]
            );
          }
          console.log("Seeded books in PostgreSQL");
        }
      } catch (seedErr) {
        console.error("Book seed error:", seedErr.message);
      }

      // Seed settings
      try {
        const settingsCount = await pgPool.query("SELECT COUNT(*) FROM settings");
        if (parseInt(settingsCount.rows[0].count) === 0) {
          await pgPool.query("INSERT INTO settings (key, value) VALUES ($1, $2)", ["loan_days", "14"]);
          await pgPool.query("INSERT INTO settings (key, value) VALUES ($1, $2)", ["fine_per_day", "5"]);
          console.log("Seeded settings in PostgreSQL");
        }
      } catch (seedErr) {
        console.error("Settings seed error:", seedErr.message);
      }

      usePostgres = true;
      console.log("PostgreSQL (Supabase) database initialized");
    } catch (err) {
      console.error("PostgreSQL connection failed:", err.message);
      console.error("Falling back to SQLite - data will reset on server restart");
      pgPool = null;
      usePostgres = false;
      // Fall through to SQLite
    }
  }

  if (!usePostgres) {
    // Offline mode: SQLite file
    usePostgres = false;
    const exists = fs.existsSync(DB_PATH);
    if (exists) {
      const buffer = fs.readFileSync(DB_PATH);
      db = new Database(buffer);
    } else {
      db = new Database();
    }

    db.exec(SCHEMA_SQLITE);

    // Always check if admin exists, seed if missing
    const adminCheck = await queryOne("SELECT id FROM users WHERE email = ?", ["admin@library.com"]);
    if (!adminCheck) {
      const hash = await bcrypt.hash("admin123", 10);
      const now = nowISO();

      await queryRun(
        "INSERT INTO users (name, email, password_hash, role, phone, created_at) VALUES (?, ?, ?, ?, ?, ?)",
        ["Admin", "admin@library.com", hash, "admin", "", now]
      );
      console.log("Seeded admin user in SQLite");
    }

    // Always seed books if empty (independent of admin)
    try {
      const bookCount = await queryOne("SELECT COUNT(*) AS c FROM books");
      if (parseInt(bookCount?.c || bookCount?.count || 0) === 0) {
        const now = nowISO();
        for (const b of SEED_BOOKS) {
          await queryRun(
            "INSERT INTO books (title, author, category, copies, year, description, cover_url, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
            [b.title, b.author, b.category, b.copies, b.year, b.description, b.coverUrl, now]
          );
        }
        console.log("Seeded books in SQLite");
      }
    } catch (seedErr) {
      console.error("Book seed error:", seedErr.message);
    }

    // Always seed settings if empty (independent of admin)
    try {
      const settingsCount = await queryOne("SELECT COUNT(*) AS c FROM settings");
      if (parseInt(settingsCount?.c || settingsCount?.count || 0) === 0) {
        await queryRun("INSERT INTO settings (key, value) VALUES (?, ?)", ["loan_days", "14"]);
        await queryRun("INSERT INTO settings (key, value) VALUES (?, ?)", ["fine_per_day", "5"]);
        console.log("Seeded settings in SQLite");
      }
    } catch (seedErr) {
      console.error("Settings seed error:", seedErr.message);
    }

    console.log("SQLite database initialized:", DB_PATH);
  }

  await seedMissingBookCovers();
  await seedPhilippineFolkloreBooks();
  await seedDemoMembers();
  if (!usePostgres) save();

  return { usePostgres, pgPool, db };
}

// Convert SQLite ? placeholders to PostgreSQL $1, $2, etc.
function pgParams(sql, params) {
  let paramIndex = 1;
  const convertedSql = sql.replace(/\?/g, () => `$${paramIndex++}`);
  return { sql: convertedSql, params };
}

// ---------- PostgreSQL query helpers ----------

export async function queryAll(sql, params = []) {
  if (usePostgres) {
    const { sql: convertedSql, params: pgParamsArr } = pgParams(sql, params);
    const result = await pgPool.query(convertedSql, pgParamsArr);
    return result.rows.map(rowToCamel);
  }
  const stmt = db.prepare(sql);
  stmt.bind(params);
  const rows = [];
  while (stmt.step()) rows.push(stmt.getAsObject());
  stmt.free();
  return rows;
}

export async function queryOne(sql, params = []) {
  if (usePostgres) {
    const { sql: convertedSql, params: pgParamsArr } = pgParams(sql, params);
    const result = await pgPool.query(convertedSql, pgParamsArr);
    return rowToCamel(result.rows[0] || null);
  }
  const stmt = db.prepare(sql);
  stmt.bind(params);
  let row = undefined;
  if (stmt.step()) row = stmt.getAsObject();
  stmt.free();
  return row;
}

export async function queryRun(sql, params = []) {
  if (usePostgres) {
    const { sql: convertedSql, params: pgParamsArr } = pgParams(sql, params);
    const result = await pgPool.query(convertedSql, pgParamsArr);
    return result;
  }
  const stmt = db.prepare(sql);
  stmt.run(params);
  const lastInsert = db.exec("SELECT last_insert_rowid() AS id");
  const result = {
    lastInsertRowid: lastInsert[0]?.values[0]?.[0],
    changes: db.getRowsModified(),
  };
  stmt.free();
  return result;
}

export async function save() {
  if (!usePostgres && db) {
    const buffer = db.export();
    fs.writeFileSync(DB_PATH, buffer);
  }
}

export { usePostgres };

export function getDB() {
  if (!db && !pgPool) throw new Error("Database not initialized");
  return { usePostgres, pgPool, db };
}

export async function getSetting(key, fallback) {
  const row = await queryOne("SELECT value FROM settings WHERE key = ?", [key]);
  return row ? row.value : fallback;
}

export async function hashPassword(password) {
  return bcrypt.hash(password, 10);
}

export async function comparePassword(plain, hash) {
  return bcrypt.compare(plain, hash);
}
