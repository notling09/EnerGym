const Database = require("better-sqlite3");
const path = require("path");

const DB_PATH = path.join(__dirname, "../energym.db");
const db = new Database(DB_PATH);

db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

function ensureColumn(tableName, columnName, definition) {
  const columns = db.prepare(`PRAGMA table_info(${tableName})`).all();
  const exists = columns.some((column) => column.name === columnName);

  if (!exists) {
    db.exec(`ALTER TABLE ${tableName} ADD COLUMN ${columnName} ${definition}`);
  }
}

function initDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      username      TEXT    NOT NULL UNIQUE,
      email         TEXT    NOT NULL UNIQUE,
      password      TEXT    NOT NULL,
      points        INTEGER NOT NULL DEFAULT 0,
      level         INTEGER NOT NULL DEFAULT 1,
      created_at    TEXT    NOT NULL DEFAULT (datetime('now')),
      birthdate     TEXT,
      height_cm     REAL,
      weight_kg     REAL,
      profile_image TEXT,
      equipped_frame_id TEXT,
      equipped_title_id TEXT,
      equipped_crown_id TEXT
    );
  `);

  ensureColumn("users", "birthdate", "TEXT");
  ensureColumn("users", "height_cm", "REAL");
  ensureColumn("users", "weight_kg", "REAL");
  ensureColumn("users", "profile_image", "TEXT");
  ensureColumn("users", "equipped_frame_id", "TEXT");
  ensureColumn("users", "equipped_title_id", "TEXT");
  ensureColumn("users", "equipped_crown_id", "TEXT");

  db.exec(`
    CREATE TABLE IF NOT EXISTS exercises (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      name         TEXT    NOT NULL,
      description  TEXT    NOT NULL,
      category     TEXT    NOT NULL,
      difficulty   TEXT    NOT NULL,
      points       INTEGER NOT NULL DEFAULT 10,
      duration_sec INTEGER NOT NULL DEFAULT 60,
      image_url    TEXT
    );
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS workouts (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id      INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      completed_at TEXT    NOT NULL DEFAULT (datetime('now')),
      total_points INTEGER NOT NULL DEFAULT 0,
      notes        TEXT
    );
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS workout_exercises (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      workout_id   INTEGER NOT NULL REFERENCES workouts(id) ON DELETE CASCADE,
      exercise_id  INTEGER NOT NULL REFERENCES exercises(id),
      sets         INTEGER,
      reps         INTEGER,
      duration_sec INTEGER
    );
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS challenges (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      title       TEXT    NOT NULL,
      description TEXT    NOT NULL,
      points      INTEGER NOT NULL DEFAULT 20,
      date        TEXT    NOT NULL
    );
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS user_challenges (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id      INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      challenge_id INTEGER NOT NULL REFERENCES challenges(id),
      completed_at TEXT    NOT NULL DEFAULT (datetime('now')),
      UNIQUE(user_id, challenge_id)
    );
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS badges (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      name        TEXT    NOT NULL,
      description TEXT    NOT NULL,
      icon        TEXT    NOT NULL DEFAULT '🏅',
      condition   TEXT    NOT NULL
    );
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS user_badges (
      id        INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id   INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      badge_id  INTEGER NOT NULL REFERENCES badges(id),
      earned_at TEXT    NOT NULL DEFAULT (datetime('now')),
      UNIQUE(user_id, badge_id)
    );
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS nutrition_tips (
      id       INTEGER PRIMARY KEY AUTOINCREMENT,
      title    TEXT NOT NULL,
      content  TEXT NOT NULL,
      category TEXT NOT NULL
    );
  `);

  seedData();

  console.log("Datenbank bereit unter", DB_PATH);
}

function seedData() {
  const insertExercise = db.prepare(`
    INSERT INTO exercises (name, description, category, difficulty, points, duration_sec)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  const exercises = [
    ["Kniebeugen", "Füße schulterbreit, Brust aufrecht und kontrolliert tief gehen.", "strength", "beginner", 10, 60],
    ["Liegestütze", "Körper gerade halten und die Brust kontrolliert Richtung Boden führen.", "strength", "beginner", 10, 60],
    ["Plank", "Auf Unterarmen oder Händen stützen und den ganzen Körper stabil halten.", "strength", "beginner", 15, 30],
    ["Jumping Jacks", "Rhythmische Ganzkörperbewegung mit Arm- und Beinöffnung.", "cardio", "beginner", 10, 60],
    ["Burpees", "Kniebeuge, Stütz, Sprung und wieder hoch für viel Ganzkörperarbeit.", "cardio", "intermediate", 20, 60],
    ["Ausfallschritte", "Großer Schritt, tiefe Position und sauber aus dem vorderen Bein hochdrücken.", "strength", "beginner", 10, 60],
    ["Mountain Climbers", "In der Stützposition die Knie aktiv zur Brust ziehen.", "cardio", "intermediate", 15, 45],
    ["Sit-ups", "Auf dem Rücken liegen und den Oberkörper kontrolliert aufrichten.", "strength", "beginner", 10, 60],
    ["High Knees", "Schnelle Laufbewegung auf der Stelle mit hoher Knieführung.", "cardio", "beginner", 10, 45],
    ["Trizeps-Dips (Stuhl)", "Hände auf einer Erhöhung, Körper kontrolliert absenken und wieder hochdrücken.", "strength", "beginner", 12, 60],
    ["Wadenheben", "Aus dem Sprunggelenk hochdrücken und langsam wieder absenken.", "strength", "beginner", 8, 35],
    ["Good Mornings", "Hüfte nach hinten schieben und mit neutralem Rücken wieder aufrichten.", "strength", "intermediate", 12, 40],
    ["Glute Bridge", "Hüfte kraftvoll nach oben strecken und Gesäß bewusst anspannen.", "strength", "beginner", 11, 40],
    ["Bird Dog", "Im Vierfüßler diagonal strecken und den Rumpf stabil halten.", "strength", "beginner", 9, 35],
    ["Wall Sit", "Mit dem Rücken an die Wand und die Position statisch halten.", "strength", "beginner", 10, 45],
    ["Pike Push-ups", "Mehr vertikaler Druckwinkel für Schulterkraft.", "strength", "advanced", 18, 45],
    ["Shoulder Taps", "Stützposition mit kontrollierten Schulterberührungen.", "strength", "intermediate", 12, 40],
    ["Dead Bug", "Langsame diagonale Streckung in Rückenlage für tiefe Core-Spannung.", "strength", "beginner", 9, 40],
    ["Jump Squats", "Explosiv abspringen und weich wieder landen.", "cardio", "advanced", 18, 35],
    ["Reverse Lunges", "Rückwärtiger Ausfallschritt mit mehr Hüftkontrolle.", "strength", "intermediate", 12, 50],
    ["Single Leg Calf Raises", "Einbeiniges Wadenheben für Stabilität und Kraft.", "strength", "intermediate", 11, 35],
    ["Superman Pulls", "Bauchlage mit aktivem Rückenzug und Schulterblattkontrolle.", "strength", "intermediate", 14, 35],
    ["Reverse Snow Angels", "Langsame Armführung in Bauchlage für oberen Rücken und Schultern.", "strength", "beginner", 10, 30],
    ["Scapular Push-ups", "Nur die Schulterblätter im Stütz bewegen.", "strength", "beginner", 9, 30],
    ["Bridge Walkout", "Bridge-Hold mit kleinen Schritten nach außen.", "strength", "advanced", 17, 35],
    ["Donkey Kicks", "Ferse nach oben drücken und das Gesäß gezielt ansteuern.", "strength", "beginner", 8, 35],
    ["Fire Hydrants", "Seitliches Öffnen aus dem Vierfüßlerstand.", "strength", "beginner", 8, 35],
  ];

  db.transaction(() => {
    exercises.forEach((exercise) => {
      const exists = db.prepare("SELECT 1 FROM exercises WHERE name = ? LIMIT 1").get(exercise[0]);
      if (!exists) {
        insertExercise.run(...exercise);
      }
    });
  })();

  const insertBadge = db.prepare(`
    INSERT INTO badges (name, description, icon, condition)
    VALUES (?, ?, ?, ?)
  `);

  const badges = [
    ["Erster Schritt", "Erstes Training abgeschlossen.", "👟", "workouts_1"],
    ["3 Trainings", "Drei Workouts in einer Woche geschafft.", "🔥", "workouts_3"],
    ["Punktesammler", "100 Punkte gesammelt.", "⭐", "points_100"],
    ["Level 5", "Level 5 erreicht.", "🚀", "level_5"],
    ["Wochenkämpfer", "Sieben Tage in Folge aktiv.", "🏆", "streak_7"],
    ["Challenge-Meister", "Fünf Tages-Challenges abgeschlossen.", "🎯", "challenges_5"],
  ];

  db.transaction(() => {
    badges.forEach((badge) => {
      const exists = db.prepare("SELECT 1 FROM badges WHERE name = ? LIMIT 1").get(badge[0]);
      if (!exists) {
        insertBadge.run(...badge);
      }
    });
  })();

  const insertTip = db.prepare(`
    INSERT INTO nutrition_tips (title, content, category)
    VALUES (?, ?, ?)
  `);

  const tips = [
    ["Genug Protein essen", "Für Muskelaufbau helfen ungefähr 1.6 Gramm Protein pro Kilogramm Körpergewicht am Tag.", "protein"],
    ["Wasser trinken", "Trinke mindestens 2 bis 3 Liter Wasser pro Tag. Vor dem Training ein Glas extra hilft oft direkt.", "hydration"],
    ["Kohlenhydrate vor dem Training", "Haferflocken, Bananen oder Vollkornbrot liefern Energie für deine Einheit.", "carbs"],
    ["Nach dem Training essen", "Protein plus Kohlenhydrate nach dem Training unterstützen Regeneration und Leistung.", "general"],
    ["Nicht komplett nüchtern trainieren", "Ein kleiner Snack vor dem Sport verhindert Leistungsabfall und Schwindel.", "general"],
    ["Zucker reduzieren", "Softdrinks öfter durch Wasser oder ungesüßten Tee ersetzen spart viele Kalorien.", "general"],
  ];

  db.transaction(() => {
    tips.forEach((tip) => {
      const exists = db.prepare("SELECT 1 FROM nutrition_tips WHERE title = ? LIMIT 1").get(tip[0]);
      if (!exists) {
        insertTip.run(...tip);
      }
    });
  })();

  const today = new Date().toISOString().split("T")[0];
  const challengeExists = db
    .prepare("SELECT 1 FROM challenges WHERE title = ? AND date = ? LIMIT 1")
    .get("Tages-Challenge: 3 Übungen", today);

  if (!challengeExists) {
    db.prepare(`
      INSERT INTO challenges (title, description, points, date)
      VALUES (?, ?, ?, ?)
    `).run(
      "Tages-Challenge: 3 Übungen",
      "Mache heute mindestens drei verschiedene Übungen.",
      30,
      today,
    );
  }
}

module.exports = { db, initDatabase };
