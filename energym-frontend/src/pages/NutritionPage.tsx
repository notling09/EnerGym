import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import styles from './NutritionPage.module.css';

type GoalId = 'muscle' | 'weight' | 'bodyfat';
type ActivityId = 'rest' | 'strength' | 'cardio' | 'hybrid';

type GoalConfig = {
  id: GoalId;
  label: string;
  description: string;
  calorieDelta: number;
  proteinMultiplier: number;
  fatMultiplier: number;
  carbMultiplier: number;
};

type ActivityConfig = {
  id: ActivityId;
  label: string;
  description: string;
  extraCalories: number;
};

type MacroTargets = {
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  waterLiters: number;
};

type MealSuggestion = {
  id: string;
  title: string;
  timing: string;
  foods: string[];
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  imageUrl: string;
};

const GOALS: GoalConfig[] = [
  {
    id: 'muscle',
    label: 'Muskelaufbau',
    description: 'Mehr Energie und viel Protein für Wachstum und Regeneration.',
    calorieDelta: 260,
    proteinMultiplier: 2.05,
    fatMultiplier: 0.95,
    carbMultiplier: 3.8,
  },
  {
    id: 'weight',
    label: 'Weniger Gewicht',
    description: 'Leichtes Defizit mit genug Protein und guter Sättigung.',
    calorieDelta: -320,
    proteinMultiplier: 1.95,
    fatMultiplier: 0.75,
    carbMultiplier: 2.25,
  },
  {
    id: 'bodyfat',
    label: 'Weniger Körperfett',
    description: 'Sauberes Defizit mit Fokus auf Muskelerhalt.',
    calorieDelta: -220,
    proteinMultiplier: 2.1,
    fatMultiplier: 0.82,
    carbMultiplier: 2.65,
  },
];

const ACTIVITIES: ActivityConfig[] = [
  { id: 'rest', label: 'Ruhetag', description: 'Keine Extra-Kalorien.', extraCalories: 0 },
  { id: 'strength', label: 'Krafttraining', description: 'Mehr Energie für Belastung und Regeneration.', extraCalories: 220 },
  { id: 'cardio', label: 'Cardio', description: 'Zusatzenergie für Ausdauer und Belastung.', extraCalories: 180 },
  { id: 'hybrid', label: 'Kraft + Cardio', description: 'Der höchste Bedarf für volle Trainingstage.', extraCalories: 320 },
];

const MEAL_IMAGES: Record<GoalId, string[]> = {
  muscle: [
    'https://images.unsplash.com/photo-1517673400267-0251440c45dc?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1505253758473-96b7015fcd40?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1200&q=80',
  ],
  weight: [
    'https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1482049016688-2d3e1b311543?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1511690743698-d9d85f2fbf38?auto=format&fit=crop&w=1200&q=80',
  ],
  bodyfat: [
    'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1482049016688-2d3e1b311543?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=1200&q=80',
  ],
};

const GOAL_STORAGE_KEY = 'energym_nutrition_goal';
const ACTIVITY_STORAGE_KEY = 'energym_nutrition_activity';

function round(value: number) {
  return Math.round(value);
}

function createTargets(weightKg: number, goal: GoalConfig, activity: ActivityConfig): MacroTargets {
  const baseCalories = weightKg * 28;
  const calories = Math.max(1400, round(baseCalories + goal.calorieDelta + activity.extraCalories));
  const protein = round(weightKg * goal.proteinMultiplier);
  const fats = round(weightKg * goal.fatMultiplier);
  const carbs = round(weightKg * goal.carbMultiplier + activity.extraCalories / 6);
  const waterLiters = Math.max(2.2, Math.round((weightKg * 0.035 + activity.extraCalories / 500) * 10) / 10);

  return { calories, protein, carbs, fats, waterLiters };
}

function splitTargets(targets: MacroTargets, ratio: number) {
  return {
    calories: round(targets.calories * ratio),
    protein: round(targets.protein * ratio),
    carbs: round(targets.carbs * ratio),
    fats: round(targets.fats * ratio),
  };
}

function buildMeals(goal: GoalConfig, targets: MacroTargets): MealSuggestion[] {
  const images = MEAL_IMAGES[goal.id];
  const breakfast = splitTargets(targets, 0.27);
  const lunch = splitTargets(targets, 0.33);
  const snack = splitTargets(targets, 0.14);
  const dinner = splitTargets(targets, 0.26);

  if (goal.id === 'muscle') {
    return [
      {
        id: 'breakfast',
        title: 'Frühstück',
        timing: 'Morgens',
        foods: ['Haferflocken', 'Skyr oder Quark', 'Banane', 'Nüsse'],
        imageUrl: images[0],
        ...breakfast,
      },
      {
        id: 'lunch',
        title: 'Mittagessen',
        timing: 'Mittag',
        foods: ['Reis oder Kartoffeln', 'Hähnchen oder Tofu', 'Gemüse'],
        imageUrl: images[1],
        ...lunch,
      },
      {
        id: 'snack',
        title: 'Snack',
        timing: 'Training',
        foods: ['Proteinshake', 'Joghurt', 'Beeren'],
        imageUrl: images[2],
        ...snack,
      },
      {
        id: 'dinner',
        title: 'Abendessen',
        timing: 'Abends',
        foods: ['Lachs oder Rind', 'Quinoa oder Pasta', 'Gemüse'],
        imageUrl: images[3],
        ...dinner,
      },
    ];
  }

  if (goal.id === 'weight') {
    return [
      {
        id: 'breakfast',
        title: 'Frühstück',
        timing: 'Morgens',
        foods: ['Skyr', 'Beeren', 'Haferflocken'],
        imageUrl: images[0],
        ...breakfast,
      },
      {
        id: 'lunch',
        title: 'Mittagessen',
        timing: 'Mittag',
        foods: ['Kartoffeln', 'Hähnchen oder Tofu', 'Gemüse'],
        imageUrl: images[1],
        ...lunch,
      },
      {
        id: 'snack',
        title: 'Snack',
        timing: 'Training',
        foods: ['Apfel', 'Hüttenkäse', 'Mandeln'],
        imageUrl: images[2],
        ...snack,
      },
      {
        id: 'dinner',
        title: 'Abendessen',
        timing: 'Abends',
        foods: ['Lachs oder Ei', 'Salat', 'Ofengemüse'],
        imageUrl: images[3],
        ...dinner,
      },
    ];
  }

  return [
    {
      id: 'breakfast',
      title: 'Frühstück',
      timing: 'Morgens',
      foods: ['Eier', 'Vollkorntoast', 'Skyr'],
      imageUrl: images[0],
      ...breakfast,
    },
    {
      id: 'lunch',
      title: 'Mittagessen',
      timing: 'Mittag',
      foods: ['Reis', 'Putenbrust oder Tofu', 'Gemüse'],
      imageUrl: images[1],
      ...lunch,
    },
    {
      id: 'snack',
      title: 'Snack',
      timing: 'Training',
      foods: ['Proteinshake', 'Banane', 'Joghurt'],
      imageUrl: images[2],
      ...snack,
    },
    {
      id: 'dinner',
      title: 'Abendessen',
      timing: 'Abends',
      foods: ['Fisch oder Hähnchen', 'Quinoa', 'Salat'],
      imageUrl: images[3],
      ...dinner,
    },
  ];
}

export function NutritionPage() {
  const { user } = useAuth();
  const [weightInput, setWeightInput] = useState(() => String(user?.weight_kg ?? 75));
  const [goal, setGoal] = useState<GoalId>(() => (localStorage.getItem(GOAL_STORAGE_KEY) as GoalId) || 'muscle');
  const [activity, setActivity] = useState<ActivityId>(() => (localStorage.getItem(ACTIVITY_STORAGE_KEY) as ActivityId) || 'strength');

  useEffect(() => {
    if (user?.weight_kg && weightInput === '75') {
      setWeightInput(String(user.weight_kg));
    }
  }, [user?.weight_kg, weightInput]);

  useEffect(() => {
    localStorage.setItem(GOAL_STORAGE_KEY, goal);
  }, [goal]);

  useEffect(() => {
    localStorage.setItem(ACTIVITY_STORAGE_KEY, activity);
  }, [activity]);

  const weightKg = useMemo(() => {
    const numeric = Number(weightInput.replace(',', '.'));
    return Number.isFinite(numeric) && numeric > 0 ? numeric : 75;
  }, [weightInput]);

  const selectedGoal = GOALS.find((entry) => entry.id === goal) ?? GOALS[0];
  const selectedActivity = ACTIVITIES.find((entry) => entry.id === activity) ?? ACTIVITIES[1];
  const targets = useMemo(() => createTargets(weightKg, selectedGoal, selectedActivity), [weightKg, selectedGoal, selectedActivity]);
  const meals = useMemo(() => buildMeals(selectedGoal, targets), [selectedGoal, targets]);

  return (
    <div className="page">
      <section className={`${styles.hero} fade-up`}>
        <div>
          <span className={styles.eyebrow}>Ernährung</span>
          <h1 className="page-title">Einfacher Plan für dein Ziel</h1>
        </div>

        <div className={styles.heroCard}>
          <span className={styles.metaLabel}>Heute</span>
          <strong>{targets.calories} kcal</strong>
          <p>{selectedGoal.label} mit {selectedActivity.label.toLowerCase()}.</p>
          <div className={styles.quickStats}>
            <div className={styles.quickStat}>
              <strong>{targets.protein} g Protein</strong>
              <span>Wichtig für Regeneration und Muskelerhalt.</span>
            </div>
            <div className={styles.quickStat}>
              <strong>{targets.waterLiters.toFixed(1)} l Wasser</strong>
              <span>Mehr Training erhöht auch den Flüssigkeitsbedarf.</span>
            </div>
          </div>
        </div>
      </section>

      <section className={`${styles.controlSection} fade-up-2`}>
        <div className="card">
          <div className={styles.controlHeader}>
            <div>
              <span className={styles.metaLabel}>Steuerung</span>
              <h2>Gewicht, Ziel und Training</h2>
            </div>
            <Link to="/settings" className="btn btn-ghost">
              Profil öffnen
            </Link>
          </div>

          <div className={styles.controlGrid}>
            <label className={styles.field}>
              <span>Gewicht in kg</span>
              <input
                type="number"
                min="35"
                max="220"
                step="0.1"
                value={weightInput}
                onChange={(event) => setWeightInput(event.target.value)}
              />
            </label>

            <div className={styles.goalSelector}>
              {GOALS.map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  className={`${styles.goalButton} ${goal === entry.id ? styles.goalButtonActive : ''}`}
                  onClick={() => setGoal(entry.id)}
                >
                  <strong>{entry.label}</strong>
                  <span>{entry.description}</span>
                </button>
              ))}
            </div>
          </div>

          <div className={styles.activityRow}>
            {ACTIVITIES.map((entry) => (
              <button
                key={entry.id}
                type="button"
                className={`${styles.activityButton} ${activity === entry.id ? styles.activityButtonActive : ''}`}
                onClick={() => setActivity(entry.id)}
              >
                <strong>{entry.label}</strong>
                <span>{entry.description}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className={`${styles.macroGrid} fade-up-3`}>
        <div className={`card ${styles.macroCard}`}>
          <span className={styles.metaLabel}>Kalorien</span>
          <strong>{targets.calories}</strong>
          <p>Der Wert steigt automatisch an, wenn du trainierst.</p>
        </div>
        <div className={`card ${styles.macroCard}`}>
          <span className={styles.metaLabel}>Protein</span>
          <strong>{targets.protein} g</strong>
          <p>Orientierung für Erhalt, Aufbau und Sättigung.</p>
        </div>
        <div className={`card ${styles.macroCard}`}>
          <span className={styles.metaLabel}>Kohlenhydrate</span>
          <strong>{targets.carbs} g</strong>
          <p>Mehr Training bedeutet meist auch mehr Kohlenhydrate.</p>
        </div>
        <div className={`card ${styles.macroCard}`}>
          <span className={styles.metaLabel}>Fette</span>
          <strong>{targets.fats} g</strong>
          <p>Saubere Basis für Energie und Sättigung.</p>
        </div>
      </section>

      <section className={`${styles.contentGrid} fade-up-4`}>
        <div className={styles.sideColumn}>
          <div className={`card ${styles.planCard}`}>
            <div className={styles.sectionHeader}>
              <div>
                <span className={styles.metaLabel}>Mahlzeiten</span>
                <h2>Konkrete Vorschläge</h2>
              </div>
            </div>

            <div className={styles.mealGrid}>
              {meals.map((meal) => (
                <article key={meal.id} className={styles.mealCard}>
                  <div className={styles.mealVisual}>
                    <img src={meal.imageUrl} alt={meal.title} className={styles.mealImage} />
                    <span className={styles.mealTimingPill}>{meal.timing}</span>
                  </div>

                  <div className={styles.mealHeader}>
                    <div>
                      <strong>{meal.title}</strong>
                    </div>
                    <strong>{meal.calories} kcal</strong>
                  </div>

                  <div className={styles.mealMacros}>
                    <span>{meal.protein} g P</span>
                    <span>{meal.carbs} g KH</span>
                    <span>{meal.fats} g F</span>
                  </div>

                  <div className={styles.foodTags}>
                    {meal.foods.map((food) => (
                      <span key={food} className={styles.foodTag}>
                        {food}
                      </span>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>

        <div className={styles.sideColumn}>
          <div className={`card ${styles.tipCard}`}>
            <div className={styles.sectionHeader}>
              <div>
                <span className={styles.metaLabel}>Heute sinnvoll</span>
                <h2>Kurz & klar</h2>
              </div>
            </div>

            <div className={styles.tipList}>
              <div className={styles.tipItem}>
                <span className={styles.tipBadge}>Kalorien</span>
                <strong>{targets.calories} kcal</strong>
                <p>Das Ziel steigt automatisch, wenn du trainierst.</p>
              </div>
              <div className={styles.tipItem}>
                <span className={styles.tipBadge}>Training</span>
                <strong>{selectedActivity.label}</strong>
                <p>{selectedActivity.description}</p>
              </div>
              <div className={styles.tipItem}>
                <span className={styles.tipBadge}>Protein</span>
                <p>Halte dich ungefähr an {targets.protein} g pro Tag.</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
