# 🏋️ EnerGym – Backend

## Setup (einmalig)

```bash
cd energym-backend
npm install
cp .env.example .env
```

## Starten

```bash
npm run dev     # Mit automatischem Neustart bei Änderungen
# oder
npm start       # Normal
```

Der Server läuft auf: **http://localhost:3001**

---

## API Übersicht

### 🔐 Authentifizierung

| Methode | Route | Beschreibung |
|---------|-------|-------------|
| POST | `/api/auth/register` | Neuer Account |
| POST | `/api/auth/login` | Einloggen |

**Alle anderen Routen brauchen den JWT Token im Header:**
```
Authorization: Bearer <token>
```

---

### 👤 Benutzer

| Methode | Route | Beschreibung |
|---------|-------|-------------|
| GET | `/api/users/me` | Eigenes Profil + Stats + Badges |
| GET | `/api/users/progress` | Aktivität letzte 30 Tage |
| GET | `/api/users/leaderboard` | Top 10 Nutzer |

---

### 💪 Übungen

| Methode | Route | Beschreibung |
|---------|-------|-------------|
| GET | `/api/exercises` | Alle Übungen |
| GET | `/api/exercises?category=cardio` | Gefiltert nach Kategorie |
| GET | `/api/exercises?difficulty=beginner` | Gefiltert nach Schwierigkeit |
| GET | `/api/exercises/:id` | Eine Übung |

---

### 🏆 Workouts

| Methode | Route | Beschreibung |
|---------|-------|-------------|
| POST | `/api/workouts` | Workout abschliessen (Punkte bekommen!) |
| GET | `/api/workouts` | Eigene Workout-History |

**Workout abschliessen – Beispiel Body:**
```json
{
  "exerciseIds": [1, 3, 5],
  "notes": "Heute war es schwer aber ich hab's gemacht!"
}
```

**Antwort:**
```json
{
  "message": "Super! Workout abgeschlossen! 💪",
  "pointsEarned": 35,
  "totalPoints": 135,
  "level": 2,
  "leveledUp": true,
  "earnedBadges": [{ "name": "3 Trainings", "icon": "🔥" }]
}
```

---

### 🎯 Challenges & Ernährung

| Methode | Route | Beschreibung |
|---------|-------|-------------|
| GET | `/api/extras/challenge` | Heutige Daily Challenge |
| POST | `/api/extras/challenge/:id/complete` | Challenge abschliessen |
| GET | `/api/extras/nutrition` | Alle Ernährungstipps |
| GET | `/api/extras/nutrition/tip-of-day` | Tipp des Tages |

---

## Level-System

- Alle **100 Punkte** = 1 Level höher
- Level 1: 0–99 Punkte
- Level 2: 100–199 Punkte
- Level 3: 200–299 Punkte
- usw.

## Badges

| Abzeichen | Bedingung |
|-----------|-----------|
| 👟 Erster Schritt | 1. Workout abschliessen |
| 🔥 3 Trainings | 3 Workouts total |
| ⭐ Punktesammler | 100 Punkte total |
| 🚀 Auf Level 5! | Level 5 erreichen |
| 🎯 Challenge-Meister | 5 Challenges abschliessen |
