const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { db } = require("../database");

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

router.post("/register", (req, res) => {
  const { username, email, password, birthdate, height_cm, weight_kg, profile_image } = req.body;

  if (!username || !email || !password) {
    return res.status(400).json({ error: "Benutzername, E-Mail und Passwort sind Pflichtfelder." });
  }

  if (password.length < 6) {
    return res.status(400).json({ error: "Das Passwort muss mindestens 6 Zeichen lang sein." });
  }

  if (height_cm && Number(height_cm) <= 0) {
    return res.status(400).json({ error: "Die Größe muss größer als 0 sein." });
  }

  if (weight_kg && Number(weight_kg) <= 0) {
    return res.status(400).json({ error: "Das Gewicht muss größer als 0 sein." });
  }

  try {
    const hashed = bcrypt.hashSync(password, 10);

    const result = db
      .prepare(`
        INSERT INTO users (username, email, password, birthdate, height_cm, weight_kg, profile_image)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `)
      .run(
        username,
        email,
        hashed,
        birthdate || null,
        height_cm ? Number(height_cm) : null,
        weight_kg ? Number(weight_kg) : null,
        profile_image || null,
      );

    const token = jwt.sign({ userId: result.lastInsertRowid }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    const user = db
      .prepare(`
        SELECT id, username, email, points, level, created_at, birthdate, height_cm, weight_kg, profile_image,
               equipped_frame_id, equipped_title_id, equipped_crown_id
        FROM users
        WHERE id = ?
      `)
      .get(result.lastInsertRowid);

    res.status(201).json({ token, user: withCosmetics(user) });
  } catch (err) {
    if (err.message.includes("UNIQUE")) {
      return res.status(409).json({ error: "Benutzername oder E-Mail sind bereits vergeben." });
    }

    console.error(err);
    res.status(500).json({ error: "Serverfehler beim Registrieren." });
  }
});

router.post("/login", (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: "E-Mail und Passwort sind erforderlich." });
  }

  try {
    const user = db.prepare("SELECT * FROM users WHERE email = ?").get(email);

    if (!user || !bcrypt.compareSync(password, user.password)) {
      return res.status(401).json({ error: "E-Mail oder Passwort ist falsch." });
    }

    const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    const { password: _password, ...safeUser } = user;
    res.json({ token, user: withCosmetics(safeUser) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Serverfehler beim Login." });
  }
});

module.exports = router;
