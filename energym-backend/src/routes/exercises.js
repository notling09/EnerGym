const express = require("express");
const { db } = require("../database");
const authMiddleware = require("../middleware/auth");

const router = express.Router();
router.use(authMiddleware);

// ────────────────────────────────────
// GET /api/exercises  — alle Übungen, optional filtern
// ────────────────────────────────────
router.get("/", (req, res) => {
  const { category, difficulty } = req.query;

  let query = "SELECT * FROM exercises WHERE 1=1";
  const params = [];

  if (category) {
    query += " AND category = ?";
    params.push(category);
  }
  if (difficulty) {
    query += " AND difficulty = ?";
    params.push(difficulty);
  }

  query += " ORDER BY name ASC";

  const exercises = db.prepare(query).all(...params);
  res.json(exercises);
});

// ────────────────────────────────────
// GET /api/exercises/:id
// ────────────────────────────────────
router.get("/:id", (req, res) => {
  const exercise = db
    .prepare("SELECT * FROM exercises WHERE id = ?")
    .get(req.params.id);

  if (!exercise) return res.status(404).json({ error: "Übung nicht gefunden." });
  res.json(exercise);
});

module.exports = router;
