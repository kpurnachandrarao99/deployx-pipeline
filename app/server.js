
const express = require("express");
const { Pool } = require("pg");

const app = express();

app.use(express.json());

// PostgreSQL connection
const pool = new Pool({
    connectionString: process.env.DATABASE_URL
});

// Create notes table automatically
async function initializeDatabase() {
    await pool.query(`
        CREATE TABLE IF NOT EXISTS notes (
            id SERIAL PRIMARY KEY,
            content TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    `);

    console.log("PostgreSQL connected and notes table ready");
}

// Health API
app.get("/health", (req, res) => {
    res.json({ status: "ok" });
});

// Get all notes from PostgreSQL
app.get("/notes", async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT * FROM notes ORDER BY id"
        );

        res.json(result.rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Failed to fetch notes" });
    }
});

// Create a new note in PostgreSQL
app.post("/notes", async (req, res) => {
    try {
        const content = req.body.content || req.body.text;

        if (!content) {
            return res.status(400).json({
                error: "Note content is required"
            });
        }

        const result = await pool.query(
            "INSERT INTO notes (content) VALUES ($1) RETURNING *",
            [content]
        );

        res.status(201).json(result.rows[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Failed to create note" });
    }
});

// Start server after database initialization
const PORT = process.env.PORT || 3000;

initializeDatabase()
    .then(() => {
        app.listen(PORT, "0.0.0.0", () => {
            console.log(`Server running on port ${PORT}`);
        });
    })
    .catch((error) => {
        console.error("Database initialization failed:", error);
        process.exit(1);
    });
