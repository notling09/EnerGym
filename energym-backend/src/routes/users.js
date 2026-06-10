const express = require("express");
const { db } = require("../database");
const authMiddleware = require("../middleware/auth");

const router = express.Router();

function withCosmetics(row) {
  if (!row) {
    return row;
  }

  return {
    ...row,
    equippedFrameId: row.equipped_frame_id ?? null,
    equippedTitleId: row.equipped_title_id ?? null,
    equippedCrownId: row.equipped_crown_id ?? null,
  };
}

router.use(authMiddleware);

router.get("/me", (req, res) => {
  const user = db
    .prepare(`
      SELECT id, username, email, points, level, created_at, birthdate, height_cm, weight_kg, profile_image,
             equipped_frame_id, equipped_title_id, equipped_crown_id
      FROM users
      WHERE id = ?
    `)
    .get(req.userId);

  if (!user) {
    return res.status(404).json({ error: "Benutzer nicht gefunden." });
  }

  const pointsForNextLevel = user.level * 100;
  const pointsInCurrentLevel = user.points % 100;

  const badges = db
    .prepare(`
      SELECT b.name, b.icon, b.description, ub.earned_at
      FROM user_badges ub
      JOIN badges b ON b.id = ub.badge_id
      WHERE ub.user_id = ?
      ORDER BY ub.earned_at DESC
    `)
    .all(req.userId);

  const weeklyWorkouts = db
    .prepare(`
      SELECT COUNT(*) AS count
      FROM workouts
      WHERE user_id = ?
        AND completed_at >= datetime('now', '-7 days')
    `)
    .get(req.userId).count;

  const weeklyPoints = db
    .prepare(`
      SELECT COALESCE(SUM(total_points), 0) AS total
      FROM workouts
      WHERE user_id = ?
        AND completed_at >= datetime('now', '-7 days')
    `)
    .get(req.userId).total;

  res.json({
    ...withCosmetics(user),
    pointsForNextLevel,
    pointsInCurrentLevel,
    badges,
    stats: {
      workoutsThisWeek: weeklyWorkouts,
      pointsThisWeek: weeklyPoints,
    },
  });
});

router.put("/me", (req, res) => {
  const { username, email, birthdate, height_cm, weight_kg, profile_image } = req.body;

  if (!username || !email) {
    return res.status(400).json({ error: "Benutzername und E-Mail sind erforderlich." });
  }

  if (height_cm && Number(height_cm) <= 0) {
    return res.status(400).json({ error: "Die Größe muss größer als 0 sein." });
  }

  if (weight_kg && Number(weight_kg) <= 0) {
    return res.status(400).json({ error: "Das Gewicht muss größer als 0 sein." });
  }

  try {
    db.prepare(`
      UPDATE users
      SET username = ?, email = ?, birthdate = ?, height_cm = ?, weight_kg = ?, profile_image = ?
      WHERE id = ?
    `).run(
      username,
      email,
      birthdate || null,
      height_cm ? Number(height_cm) : null,
      weight_kg ? Number(weight_kg) : null,
      profile_image || null,
      req.userId,
    );

    const updatedUser = db
      .prepare(`
        SELECT id, username, email, points, level, created_at, birthdate, height_cm, weight_kg, profile_image,
               equipped_frame_id, equipped_title_id, equipped_crown_id
        FROM users
        WHERE id = ?
      `)
      .get(req.userId);

    res.json(withCosmetics(updatedUser));
  } catch (err) {
    if (err.message.includes("UNIQUE")) {
      return res.status(409).json({ error: "Benutzername oder E-Mail sind bereits vergeben." });
    }

    console.error(err);
    res.status(500).json({ error: "Profil konnte nicht gespeichert werden." });
  }
});

router.put("/me/cosmetics", (req, res) => {
  const { equippedFrameId, equippedTitleId, equippedCrownId } = req.body ?? {};

  const isValidValue = (value) => value === null || value === undefined || typeof value === "string";

  if (!isValidValue(equippedFrameId) || !isValidValue(equippedTitleId) || !isValidValue(equippedCrownId)) {
    return res.status(400).json({ error: "Ungültige Kosmetik-Daten." });
  }

  db.prepare(`
    UPDATE users
    SET equipped_frame_id = ?, equipped_title_id = ?, equipped_crown_id = ?
    WHERE id = ?
  `).run(
    equippedFrameId ?? null,
    equippedTitleId ?? null,
    equippedCrownId ?? null,
    req.userId,
  );

  const updatedUser = db
    .prepare(`
      SELECT id, username, email, points, level, created_at, birthdate, height_cm, weight_kg, profile_image,
             equipped_frame_id, equipped_title_id, equipped_crown_id
      FROM users
      WHERE id = ?
    `)
    .get(req.userId);

  res.json(withCosmetics(updatedUser));
});

router.get("/leaderboard", (req, res) => {
  const top = db
    .prepare(`
      SELECT id, username, points, level, profile_image,
             equipped_frame_id, equipped_title_id, equipped_crown_id
      FROM users
      ORDER BY points DESC
      LIMIT 10
    `)
    .all();

  res.json(top.map(withCosmetics));
});

router.get("/:id/profile", (req, res) => {
  const profileId = Number(req.params.id);

  if (!Number.isInteger(profileId) || profileId <= 0) {
    return res.status(400).json({ error: "Ungültige Profil-ID." });
  }

  const profile = db
    .prepare(`
      SELECT id, username, points, level, created_at, profile_image,
             equipped_frame_id, equipped_title_id, equipped_crown_id
      FROM users
      WHERE id = ?
    `)
    .get(profileId);

  if (!profile) {
    return res.status(404).json({ error: "Profil nicht gefunden." });
  }

  const rank = db
    .prepare(`
      SELECT COUNT(*) + 1 AS rank
      FROM users
      WHERE points > ?
    `)
    .get(profile.points).rank;

  const stats = db
    .prepare(`
      SELECT
        COUNT(*) AS totalWorkouts,
        SUM(CASE WHEN completed_at >= datetime('now', '-7 days') THEN 1 ELSE 0 END) AS workoutsLast7Days,
        COALESCE(SUM(CASE WHEN completed_at >= datetime('now', '-7 days') THEN total_points ELSE 0 END), 0) AS pointsLast7Days,
        MAX(completed_at) AS lastWorkoutAt
      FROM workouts
      WHERE user_id = ?
    `)
    .get(profileId);

  res.json({
    ...withCosmetics(profile),
    rank,
    stats: {
      totalWorkouts: stats.totalWorkouts ?? 0,
      workoutsLast7Days: stats.workoutsLast7Days ?? 0,
      pointsLast7Days: stats.pointsLast7Days ?? 0,
      lastWorkoutAt: stats.lastWorkoutAt ?? null,
    },
  });
});

router.get("/progress", (req, res) => {
  const rows = db
    .prepare(`
      SELECT
        strftime('%Y-%m-%d', completed_at) AS day,
        COUNT(*) AS workouts,
        SUM(total_points) AS points
      FROM workouts
      WHERE user_id = ?
        AND completed_at >= datetime('now', '-30 days')
      GROUP BY day
      ORDER BY day ASC
    `)
    .all(req.userId);

  res.json(rows);
});

module.exports = router;
