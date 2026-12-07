
const express = require("express");
const { Pool } = require("pg");

const app = express();

app.use(express.json());

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

// Initialize database
async function initializeDatabase() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS notes (
      id SERIAL PRIMARY KEY,
      content TEXT NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);
}

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

// Get all notes
app.get("/notes", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM notes ORDER BY id"
    );
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Database error" });
  }
});

// Create a note
app.post("/notes", async (req, res) => {
  try {
    const { content } = req.body;

    if (!content) {
      return res.status(400).json({
        error: "Content is required",
      });
    }

    const result = await pool.query(
      "INSERT INTO notes (content) VALUES ($1) RETURNING *",
      [content]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Database error" });
  }
});

// Start server only when executed directly
if (require.main === module) {
  initializeDatabase()
    .then(() => {
      app.listen(3000, () => {
        console.log("Server running on port 3000");
      });
    })
    .catch((error) => {
      console.error("Database initialization failed:", error);
      process.exit(1);
    });
}

// Export app and database functions
module.exports = { app, pool, initializeDatabase };

app.get('/version', (req, res) => {
  res.json({
    version: '1.1'
  });
});
