const express = require("express");
const { db } = require("../database");
const authMiddleware = require("../middleware/auth");

const router = express.Router();
router.use(authMiddleware);

// ────────────────────────────────────
// GET /api/extras/challenge  — heutige Challenge
// ────────────────────────────────────
router.get("/challenge", (req, res) => {
  const today = new Date().toISOString().split("T")[0];

  let challenge = db.prepare("SELECT * FROM challenges WHERE date = ?").get(today);

  // Wenn keine Challenge für heute existiert, eine erstellen
  if (!challenge) {
    const templates = [
      { title: "Power-Tag!", description: "Mache heute 4 verschiedene Übungen und gewinne Bonus-Punkte!", points: 40 },
      { title: "Cardio-Challenge", description: "Mache 3 Cardio-Übungen heute. Dein Herz wird es dir danken!", points: 30 },
      { title: "Kraft-Training", description: "Fokus auf Stärke: 3 Kraft-Übungen heute erledigen.", points: 30 },
      { title: "Quick Workout", description: "Auch ein kurzes Training zählt! Mache heute mindestens 2 Übungen.", points: 20 },
    ];
    const template = templates[Math.floor(Math.random() * templates.length)];
    const result = db.prepare(
      "INSERT INTO challenges (title, description, points, date) VALUES (?, ?, ?, ?)"
    ).run(template.title, template.description, template.points, today);
    challenge = db.prepare("SELECT * FROM challenges WHERE id = ?").get(result.lastInsertRowid);
  }

  // Hat der User sie schon gemacht?
  const completed = db.prepare(
    "SELECT 1 FROM user_challenges WHERE user_id = ? AND challenge_id = ?"
  ).get(req.userId, challenge.id);

  res.json({ ...challenge, completedByUser: !!completed });
});

// ────────────────────────────────────
// POST /api/extras/challenge/:id/complete
// ────────────────────────────────────
router.post("/challenge/:id/complete", (req, res) => {
  const challenge = db.prepare("SELECT * FROM challenges WHERE id = ?").get(req.params.id);
  if (!challenge) return res.status(404).json({ error: "Challenge nicht gefunden." });

  const alreadyDone = db.prepare(
    "SELECT 1 FROM user_challenges WHERE user_id = ? AND challenge_id = ?"
  ).get(req.userId, challenge.id);

  if (alreadyDone) {
    return res.status(409).json({ error: "Diese Challenge hast du heute schon erledigt!" });
  }

  db.prepare("INSERT INTO user_challenges (user_id, challenge_id) VALUES (?, ?)").run(req.userId, challenge.id);

  // Punkte vergeben
  const user = db.prepare("SELECT points, level FROM users WHERE id = ?").get(req.userId);
  const newPoints = user.points + challenge.points;
  const newLevel = Math.floor(newPoints / 100) + 1;
  const leveledUp = newLevel > user.level;

  db.prepare("UPDATE users SET points = ?, level = ? WHERE id = ?").run(newPoints, newLevel, req.userId);

  res.json({
    message: "Challenge abgeschlossen! 🎯",
    pointsEarned: challenge.points,
    totalPoints: newPoints,
    level: newLevel,
    leveledUp,
  });
});

// ────────────────────────────────────
// GET /api/extras/nutrition  — alle Ernährungstipps
// ────────────────────────────────────
router.get("/nutrition", (req, res) => {
  const { category } = req.query;

  let tips;
  if (category) {
    tips = db.prepare("SELECT * FROM nutrition_tips WHERE category = ? ORDER BY RANDOM()").all(category);
  } else {
    tips = db.prepare("SELECT * FROM nutrition_tips ORDER BY RANDOM()").all();
  }

  res.json(tips);
});

// ────────────────────────────────────
// GET /api/extras/nutrition/tip-of-day  — ein zufälliger Tipp heute
// ────────────────────────────────────
router.get("/nutrition/tip-of-day", (req, res) => {
  const tip = db.prepare("SELECT * FROM nutrition_tips ORDER BY RANDOM() LIMIT 1").get();
  res.json(tip);
});

module.exports = router;
