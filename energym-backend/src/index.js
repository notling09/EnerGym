require("dotenv").config();
const express = require("express");
const cors = require("cors");
const os = require("os");
const fs = require("fs");
const path = require("path");
const { initDatabase } = require("./database");

// Routes
const authRoutes      = require("./routes/auth");
const userRoutes      = require("./routes/users");
const exerciseRoutes  = require("./routes/exercises");
const workoutRoutes   = require("./routes/workouts");
const extrasRoutes    = require("./routes/extras");

// ── App Setup ──────────────────────────────────────────
const app = express();
const PORT = process.env.PORT || 3001;
const HOST = process.env.HOST || "0.0.0.0";

app.use(cors());
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// ── Datenbank initialisieren ───────────────────────────
initDatabase();

// ── API Routes ─────────────────────────────────────────
app.use("/api/auth",      authRoutes);
app.use("/api/users",     userRoutes);
app.use("/api/exercises", exerciseRoutes);
app.use("/api/workouts",  workoutRoutes);
app.use("/api/extras",    extrasRoutes);

// ── Health Check ───────────────────────────────────────
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", message: "EnerGym Backend läuft! 💪" });
});

// ── Frontend ausliefern (Production) ───────────────────
// Auf Render laufen Frontend und Backend im selben Service,
// darum liefert Express das gebaute React-Frontend gleich mit.
// Lokal existiert dist/ meist nicht – dann wird das übersprungen.
const distPath = path.join(__dirname, "../../energym-frontend/dist");

if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));

  // Alle nicht-API-Routen an React Router weitergeben (SPA-Fallback)
  app.get("*", (req, res, next) => {
    if (req.path.startsWith("/api")) return next();
    res.sendFile(path.join(distPath, "index.html"));
  });
}

// ── 404 Handler ────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({ error: "Route nicht gefunden." });
});

// ── Error Handler ──────────────────────────────────────
app.use((err, _req, res, _next) => {
  console.error("❌ Fehler:", err);
  res.status(500).json({ error: "Interner Serverfehler." });
});

// ── Start ──────────────────────────────────────────────
app.listen(PORT, HOST, () => {
  const networkUrls = Object.values(os.networkInterfaces())
    .flat()
    .filter((address) => address && address.family === "IPv4" && !address.internal)
    .map((address) => `http://${address.address}:${PORT}`);

  console.log(`\n🏋️  EnerGym Backend läuft auf http://localhost:${PORT}`);
  console.log(`📋  Alle Routen:`);
  if (networkUrls.length > 0) {
    console.log(`ðŸŒ  Im lokalen Netzwerk erreichbar Ã¼ber:`);
    networkUrls.forEach((url) => console.log(`    ${url}`));
  }
  console.log(`    POST  /api/auth/register`);
  console.log(`    POST  /api/auth/login`);
  console.log(`    GET   /api/users/me`);
  console.log(`    GET   /api/users/progress`);
  console.log(`    GET   /api/users/leaderboard`);
  console.log(`    GET   /api/exercises`);
  console.log(`    POST  /api/workouts`);
  console.log(`    GET   /api/workouts`);
  console.log(`    GET   /api/extras/challenge`);
  console.log(`    POST  /api/extras/challenge/:id/complete`);
  console.log(`    GET   /api/extras/nutrition`);
  console.log(`    GET   /api/extras/nutrition/tip-of-day\n`);
});
