const express = require("express");
const { Pool } = require("pg");
require("dotenv").config();

const app = express();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false
  }
});

app.use(express.json());
app.use(express.static("public"));
// Get all team members
app.get("/api/team", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM team_members ORDER BY id"
    );

    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch team members" });
  }
});

// Update team member status
app.put("/api/team/:id/status", async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const allowedStatuses = ["Available", "Busy", "Away"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        error: "Invalid status"
      });
    }

    const result = await pool.query(
      "UPDATE team_members SET status = $1 WHERE id = $2 RETURNING *",
      [status, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: "Team member not found"
      });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: "Failed to update status"
    });
  }
});

async function createTable() {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS team_members (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        role VARCHAR(100) NOT NULL,
        status VARCHAR(20) NOT NULL DEFAULT 'Available'
      )
    `);

    console.log("Team members table is ready");
  } catch (error) {
    console.error("Database error:", error.message);
  }
}
async function seedTeamMembers() {
  try {
    const result = await pool.query(
      "SELECT COUNT(*) FROM team_members"
    );

    if (parseInt(result.rows[0].count) === 0) {
      await pool.query(`
        INSERT INTO team_members (name, role, status)
        VALUES
          ('Ananya', 'Frontend Developer', 'Available'),
          ('Rahul', 'Backend Developer', 'Busy'),
          ('Priya', 'UI/UX Designer', 'Away'),
          ('Arjun', 'Database Developer', 'Available'),
          ('Sneha', 'Project Manager', 'Busy')
      `);

      console.log("Team members added");
    }
  } catch (error) {
    console.error("Seed error:", error.message);
  }
}
createTable().then(seedTeamMembers);

app.listen(process.env.PORT || 3000, () => {
  console.log("Server running on port 3000");
});