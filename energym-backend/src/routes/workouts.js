const express = require("express");
const { db } = require("../database");
const authMiddleware = require("../middleware/auth");

const router = express.Router();
router.use(authMiddleware);

// ─────────────────────────────────────────────────────────
// Hilfsfunktion: Punkte vergeben + Level prüfen + Badges
// ─────────────────────────────────────────────────────────
function awardPoints(userId, pointsToAdd) {
  const user = db.prepare("SELECT points, level FROM users WHERE id = ?").get(userId);
  const newPoints = user.points + pointsToAdd;

  // Level = alle 100 Punkte steigt man auf
  const newLevel = Math.floor(newPoints / 100) + 1;
  const leveledUp = newLevel > user.level;

  db.prepare("UPDATE users SET points = ?, level = ? WHERE id = ?")
    .run(newPoints, newLevel, userId);

  // Badges prüfen
  const earnedBadges = checkAndAwardBadges(userId, newPoints, newLevel);

  return { newPoints, newLevel, leveledUp, earnedBadges };
}

function checkAndAwardBadges(userId, totalPoints, currentLevel) {
  const earned = [];
  const allBadges = db.prepare("SELECT * FROM badges").all();
  const totalWorkouts = db.prepare("SELECT COUNT(*) as c FROM workouts WHERE user_id = ?").get(userId).c;
  const totalChallenges = db.prepare("SELECT COUNT(*) as c FROM user_challenges WHERE user_id = ?").get(userId).c;

  for (const badge of allBadges) {
    // Schon gewonnen?
    const alreadyHas = db.prepare(
      "SELECT 1 FROM user_badges WHERE user_id = ? AND badge_id = ?"
    ).get(userId, badge.id);
    if (alreadyHas) continue;

    let qualifies = false;
    const [type, value] = badge.condition.split("_");

    if (type === "workouts" && totalWorkouts >= parseInt(value)) qualifies = true;
    if (type === "points" && totalPoints >= parseInt(value)) qualifies = true;
    if (type === "level" && currentLevel >= parseInt(value)) qualifies = true;
    if (type === "challenges" && totalChallenges >= parseInt(value)) qualifies = true;

    if (qualifies) {
      db.prepare("INSERT INTO user_badges (user_id, badge_id) VALUES (?, ?)").run(userId, badge.id);
      earned.push({ name: badge.name, icon: badge.icon });
    }
  }

  return earned;
}

// ────────────────────────────────────
// POST /api/workouts  — Workout abschliessen
// Body: { exerciseIds: [1,3,5], notes: "..." }
// ────────────────────────────────────
router.post("/", (req, res) => {
  const { exerciseIds, notes } = req.body;

  if (!exerciseIds || !Array.isArray(exerciseIds) || exerciseIds.length === 0) {
    return res.status(400).json({ error: "Mindestens eine Übung muss ausgewählt sein." });
  }

  // Punkte der gewählten Übungen summieren
  const placeholders = exerciseIds.map(() => "?").join(",");
  const exercisesChosen = db
    .prepare(`SELECT * FROM exercises WHERE id IN (${placeholders})`)
    .all(...exerciseIds);

  if (exercisesChosen.length === 0) {
    return res.status(400).json({ error: "Keine gültigen Übungen gefunden." });
  }

  const totalPoints = exercisesChosen.reduce((sum, e) => sum + e.points, 0);

  // Workout speichern (in einer Transaktion)
  const saveWorkout = db.transaction(() => {
    const workout = db.prepare(
      "INSERT INTO workouts (user_id, total_points, notes) VALUES (?, ?, ?)"
    ).run(req.userId, totalPoints, notes || null);

    const insertWE = db.prepare(
      "INSERT INTO workout_exercises (workout_id, exercise_id) VALUES (?, ?)"
    );
    exercisesChosen.forEach((e) => insertWE.run(workout.lastInsertRowid, e.id));

    return workout.lastInsertRowid;
  });

  const workoutId = saveWorkout();
  const { newPoints, newLevel, leveledUp, earnedBadges } = awardPoints(req.userId, totalPoints);

  res.status(201).json({
    message: "Super! Workout abgeschlossen! 💪",
    workoutId,
    pointsEarned: totalPoints,
    totalPoints: newPoints,
    level: newLevel,
    leveledUp,
    earnedBadges,
    exercises: exercisesChosen.map((e) => ({ name: e.name, points: e.points })),
  });
});

// ────────────────────────────────────
// GET /api/workouts  — eigene Workout-History
// ────────────────────────────────────
router.get("/", (req, res) => {
  const workouts = db.prepare(`
    SELECT w.id, w.completed_at, w.total_points, w.notes,
           GROUP_CONCAT(e.name, ', ') as exercises
    FROM workouts w
    LEFT JOIN workout_exercises we ON we.workout_id = w.id
    LEFT JOIN exercises e ON e.id = we.exercise_id
    WHERE w.user_id = ?
    GROUP BY w.id
    ORDER BY w.completed_at DESC
    LIMIT 20
  `).all(req.userId);

  res.json(workouts);
});

module.exports = router;
