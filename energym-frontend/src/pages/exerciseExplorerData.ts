import { Exercise } from '../types';

export type MuscleId =
  | 'shoulders'
  | 'biceps'
  | 'chest'
  | 'core'
  | 'quads'
  | 'calves'
  | 'upper_back'
  | 'triceps'
  | 'lower_back'
  | 'glutes'
  | 'hamstrings';

export type BodyView = 'front' | 'back';

export type SuggestedExercise = {
  id: string;
  name: string;
  description: string;
  category: 'strength' | 'cardio' | 'flexibility';
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  points: number;
  durationSec: number;
  equipment: string;
  prescription: string;
  coaching: string;
  targetMuscles: MuscleId[];
  videoUrl: string;
  caloriesBurned: number;
  steps: string[];
  backendName?: string;
};

export type MuscleZone = {
  id: MuscleId;
  label: string;
  view: BodyView;
  summary: string;
  focus: string;
  color: string;
  position: string;
  normal: string;
};

export type WorkoutTemplate = {
  id: string;
  label: string;
  description: string;
  targetMuscles: MuscleId[];
};

export const CATEGORIES = [
  { value: '', label: 'Alle' },
  { value: 'strength', label: 'Kraft' },
  { value: 'cardio', label: 'Cardio' },
  { value: 'flexibility', label: 'Mobilität' },
];

export const DIFFICULTIES = [
  { value: '', label: 'Alle Level' },
  { value: 'beginner', label: 'Beginner' },
  { value: 'intermediate', label: 'Mittel' },
  { value: 'advanced', label: 'Advanced' },
];

export const DIFF_COLORS: Record<string, string> = {
  beginner: '#22c55e',
  intermediate: '#f59e0b',
  advanced: '#ef4444',
};

export const CATEGORY_LABELS: Record<string, string> = {
  strength: 'Kraft',
  cardio: 'Cardio',
  flexibility: 'Mobilität',
};

export const DIFFICULTY_LABELS: Record<string, string> = {
  beginner: 'Beginner',
  intermediate: 'Mittel',
  advanced: 'Advanced',
};

export const MUSCLE_LABELS: Record<MuscleId, string> = {
  shoulders: 'Schultern',
  biceps: 'Bizeps',
  chest: 'Brust',
  core: 'Core',
  quads: 'Quadrizeps',
  calves: 'Waden',
  upper_back: 'Oberer Rücken',
  triceps: 'Trizeps',
  lower_back: 'Unterer Rücken',
  glutes: 'Gesäss',
  hamstrings: 'Hamstrings',
};

export const MUSCLE_ZONES: MuscleZone[] = [
  {
    id: 'shoulders',
    label: 'Schultern',
    view: 'front',
    summary: 'Starke Schultern stabilisieren jede Druckbewegung und machen Ueberkopf-Arbeit sicherer.',
    focus: 'Push und Stabilitaet',
    color: '#7dd3fc',
    position: '0m 1.53m 0.18m',
    normal: '0m 0m 1m',
  },
  {
    id: 'biceps',
    label: 'Bizeps',
    view: 'front',
    summary: 'Der Bizeps unterstuetzt Ziehbewegungen, kontrollierte Curls und stabile Oberarme.',
    focus: 'Armbeugung und Zugkraft',
    color: '#f59e0b',
    position: '0m 1.18m 0.18m',
    normal: '0m 0m 1m',
  },
  {
    id: 'chest',
    label: 'Brust',
    view: 'front',
    summary: 'Die Brust ist der Hauptmotor bei Liegestuetzen, Dips und anderen Push-Uebungen.',
    focus: 'Push Power',
    color: '#fb7185',
    position: '0m 1.27m 0.22m',
    normal: '0m 0m 1m',
  },
  {
    id: 'core',
    label: 'Core',
    view: 'front',
    summary: 'Ein starker Core verbindet Ober- und Unterkoerper und haelt die Wirbelsaeule stabil.',
    focus: 'Spannung und Balance',
    color: '#facc15',
    position: '0m 0.99m 0.2m',
    normal: '0m 0m 1m',
  },
  {
    id: 'quads',
    label: 'Quadrizeps',
    view: 'front',
    summary: 'Quadrizeps treiben Kniebeugen, Spruenge und kraeftige Beinstreckung an.',
    focus: 'Beinkraft',
    color: '#4ade80',
    position: '0m 0.63m 0.14m',
    normal: '0m 0m 1m',
  },
  {
    id: 'calves',
    label: 'Waden',
    view: 'front',
    summary: 'Waden sorgen fuer Antritt, Fussstabilitaet, Sprungkraft und reaktive Schritte.',
    focus: 'Antritt und Reaktivitaet',
    color: '#c084fc',
    position: '0m 0.2m 0.1m',
    normal: '0m 0m 1m',
  },
  {
    id: 'upper_back',
    label: 'Oberer Rücken',
    view: 'back',
    summary: 'Der obere Ruecken verbessert Haltung, Schulterblattkontrolle und saubere Zugmuster.',
    focus: 'Haltung und Zug',
    color: '#60a5fa',
    position: '0m 1.3m -0.18m',
    normal: '0m 0m -1m',
  },
  {
    id: 'triceps',
    label: 'Trizeps',
    view: 'back',
    summary: 'Der Trizeps liefert Druckkraft, stabile Ellenbogen und starke Oberarme.',
    focus: 'Streckung und Push-Kraft',
    color: '#f43f5e',
    position: '0m 1.12m -0.16m',
    normal: '0m 0m -1m',
  },
  {
    id: 'lower_back',
    label: 'Unterer Rücken',
    view: 'back',
    summary: 'Der untere Ruecken stabilisiert Hinge-Bewegungen und schuetzt dich im Alltag und Training.',
    focus: 'Rumpfstabilitaet',
    color: '#2dd4bf',
    position: '0m 0.97m -0.14m',
    normal: '0m 0m -1m',
  },
  {
    id: 'glutes',
    label: 'Gesäss',
    view: 'back',
    summary: 'Das Gesaess ist zentral fuer Sprint, Hueftstreckung, Kniebeugen und stabile Beinachsen.',
    focus: 'Kraftuebertragung',
    color: '#f97316',
    position: '0m 0.73m -0.13m',
    normal: '0m 0m -1m',
  },
  {
    id: 'hamstrings',
    label: 'Hamstrings',
    view: 'back',
    summary: 'Die Beinrueckseite unterstuetzt Sprint, Landungen und alle guten Hinge-Bewegungen.',
    focus: 'Zug und Stabilitaet',
    color: '#a3e635',
    position: '0m 0.47m -0.12m',
    normal: '0m 0m -1m',
  },
  {
    id: 'calves',
    label: 'Waden',
    view: 'back',
    summary: 'Von hinten siehst du gut, wie wichtig Waden fuer Abdruck und Tempo sind.',
    focus: 'Dynamik',
    color: '#c084fc',
    position: '0m 0.22m -0.08m',
    normal: '0m 0m -1m',
  },
];

const REFERENCE_PUSH_UP_VIDEO = 'https://www.youtube.com/shorts/08rff63ZX7I';

function estimateCaloriesBurned(exercise: {
  category: SuggestedExercise['category'];
  difficulty: SuggestedExercise['difficulty'];
  durationSec: number;
}) {
  const metsByCategory: Record<SuggestedExercise['category'], Record<SuggestedExercise['difficulty'], number>> = {
    strength: {
      beginner: 4.8,
      intermediate: 5.7,
      advanced: 6.8,
    },
    cardio: {
      beginner: 7.5,
      intermediate: 9,
      advanced: 10.8,
    },
    flexibility: {
      beginner: 2.6,
      intermediate: 3,
      advanced: 3.4,
    },
  };

  const referenceWeightKg = 75;
  const durationHours = exercise.durationSec / 3600;
  const met = metsByCategory[exercise.category][exercise.difficulty];
  return Math.max(4, Math.round(met * referenceWeightKg * durationHours));
}

const RAW_EXERCISE_LIBRARY: Array<Omit<SuggestedExercise, 'caloriesBurned'>> = [
  {
    id: 'push-up',
    name: 'Liegestuetze',
    description: 'Klassische Druckuebung fuer Brust, Schultern und Core mit klarer Ganzkoerperspannung.',
    category: 'strength',
    difficulty: 'beginner',
    points: 10,
    durationSec: 60,
    equipment: 'Bodyweight',
    prescription: '4 Saetze × 8–12 Wiederholungen',
    coaching: 'Halte den Koerper wie ein Brett und druecke den Boden aktiv von dir weg.',
    targetMuscles: ['chest', 'shoulders', 'core'],
    videoUrl: REFERENCE_PUSH_UP_VIDEO,
    steps: [
      'Haende unter den Schultern platzieren.',
      'Brust kontrolliert absenken.',
      'Mit voller Koerperspannung hochdruecken.',
    ],
    backendName: 'Liegestuetze',
  },
  {
    id: 'wide-push-up',
    name: 'Breite Liegestuetze',
    description: 'Mehr Fokus auf die Brust durch breitere Armstellung und kontrollierte Tiefe.',
    category: 'strength',
    difficulty: 'intermediate',
    points: 14,
    durationSec: 50,
    equipment: 'Bodyweight',
    prescription: '3 Saetze × 10 Wiederholungen',
    coaching: 'Ellbogen sauber fuehren und die Rippen nicht nach vorne schieben.',
    targetMuscles: ['chest', 'shoulders', 'core'],
    videoUrl: 'https://www.youtube.com/watch?v=IODxDxX7oi4',
    steps: [
      'Etwas breiter als schulterbreit greifen.',
      'Spannung im Bauch halten.',
      'Explosiv, aber sauber hochdruecken.',
    ],
  },
  {
    id: 'incline-push-up',
    name: 'Incline Push-ups',
    description: 'Leichtere Push-up-Variante fuer Technik, Volumen und saubere Schulterlinie.',
    category: 'strength',
    difficulty: 'beginner',
    points: 9,
    durationSec: 45,
    equipment: 'Bank oder Box',
    prescription: '3 Saetze × 12 Wiederholungen',
    coaching: 'Je hoeher die Haende, desto leichter. Fokus bleibt auf einer geraden Koerperlinie.',
    targetMuscles: ['chest', 'shoulders', 'core'],
    videoUrl: 'https://www.youtube.com/watch?v=IODxDxX7oi4',
    steps: [
      'Haende erhoeht platzieren.',
      'Brust zur Kante fuehren.',
      'Druck ueber die Handballen aufbauen.',
    ],
  },
  {
    id: 'diamond-push-ups',
    name: 'Diamond Push-ups',
    description: 'Enge Liegestuetz-Variante mit klarer Betonung auf Trizeps und Druckspannung.',
    category: 'strength',
    difficulty: 'intermediate',
    points: 14,
    durationSec: 40,
    equipment: 'Bodyweight',
    prescription: '3 Saetze × 8–12 Wiederholungen',
    coaching: 'Haende eng zusammenfuehren, Ellbogen nah halten und den Rumpf stabil lassen.',
    targetMuscles: ['triceps', 'chest', 'core'],
    videoUrl: 'https://www.youtube.com/watch?v=J0DnG1_S92I',
    steps: [
      'Haende eng unter der Brust platzieren.',
      'Brust kontrolliert absenken.',
      'Ueber Trizeps und Brust wieder hochdruecken.',
    ],
  },
  {
    id: 'chair-dips',
    name: 'Chair Dips',
    description: 'Dips an einer Erhoehung mit Fokus auf Trizeps, Brust und Schulterstabilitaet.',
    category: 'strength',
    difficulty: 'intermediate',
    points: 13,
    durationSec: 45,
    equipment: 'Stuhl oder Bank',
    prescription: '3 Saetze × 10–12 Wiederholungen',
    coaching: 'Schultern tief halten und nur so weit absenken, wie du stabil bleibst.',
    targetMuscles: ['triceps', 'chest', 'shoulders'],
    videoUrl: 'https://www.youtube.com/watch?v=0326dy_-CzM',
    steps: [
      'Haende stabil aufsetzen.',
      'Ellbogen kontrolliert beugen.',
      'Ueber Brust und Arme wieder hochdruecken.',
    ],
    backendName: 'Trizeps-Dips (Stuhl)',
  },
  {
    id: 'pike-push-up',
    name: 'Pike Push-ups',
    description: 'Starke Schulteruebung mit vertikalerem Druckwinkel und hoher Koerperspannung.',
    category: 'strength',
    difficulty: 'advanced',
    points: 18,
    durationSec: 45,
    equipment: 'Bodyweight',
    prescription: '4 Saetze × 6–10 Wiederholungen',
    coaching: 'Huefte hochschieben und den Kopf zwischen den Haenden kontrolliert nach unten fuehren.',
    targetMuscles: ['shoulders', 'chest', 'core'],
    videoUrl: 'https://www.youtube.com/watch?v=qHQ_E-f5278',
    steps: [
      'In eine V-Position kommen.',
      'Scheitelpunkt Richtung Boden senken.',
      'Aus den Schultern wieder hochdruecken.',
    ],
  },
  {
    id: 'shoulder-taps',
    name: 'Shoulder Taps',
    description: 'Anti-Rotation im Stuetz mit zusaetzlicher Arbeit fuer Core und Schultern.',
    category: 'strength',
    difficulty: 'intermediate',
    points: 12,
    durationSec: 40,
    equipment: 'Bodyweight',
    prescription: '3 Saetze × 16 Taps',
    coaching: 'Huefte ruhig halten und den Druck sauber auf die Stuetzhand verlagern.',
    targetMuscles: ['shoulders', 'core', 'chest'],
    videoUrl: REFERENCE_PUSH_UP_VIDEO,
    steps: [
      'Stabile High-Plank einnehmen.',
      'Eine Schulter antippen.',
      'Seiten im ruhigen Rhythmus wechseln.',
    ],
  },
  {
    id: 'shoulder-circles',
    name: 'Shoulder Circles',
    description: 'Saubere Schulterkreise fuer Mobilitaet, Gelenkgefuehl und Aktivierung.',
    category: 'flexibility',
    difficulty: 'beginner',
    points: 6,
    durationSec: 35,
    equipment: 'Kein Equipment',
    prescription: '3 Durchgaenge × 20 Sekunden',
    coaching: 'Nacken lang lassen und die Kreise bewusst aus dem Schultergelenk fuehren.',
    targetMuscles: ['shoulders'],
    videoUrl: 'https://www.youtube.com/watch?v=-mrG8c0JhGM',
    steps: [
      'Aufrecht stehen.',
      'Arme locker heben.',
      'Grosse kontrollierte Kreise ausfuehren.',
    ],
  },
  {
    id: 'scapular-push-ups',
    name: 'Scapular Push-ups',
    description: 'Schulterblattkontrolle im Stuetz fuer oberen Ruecken und saubere Schultermechanik.',
    category: 'strength',
    difficulty: 'beginner',
    points: 9,
    durationSec: 30,
    equipment: 'Bodyweight',
    prescription: '3 Saetze × 12 Wiederholungen',
    coaching: 'Nur die Schulterblaetter bewegen und den restlichen Koerper stabil halten.',
    targetMuscles: ['upper_back', 'shoulders', 'core'],
    videoUrl: REFERENCE_PUSH_UP_VIDEO,
    steps: [
      'High-Plank aufbauen.',
      'Brust leicht einsinken lassen.',
      'Boden aktiv wegdruecken.',
    ],
  },
  {
    id: 'biceps-curls',
    name: 'Bizeps-Curls',
    description: 'Klassische Curl-Variante fuer saubere Armbeugung und kontrollierte Spannung im Oberarm.',
    category: 'strength',
    difficulty: 'beginner',
    points: 11,
    durationSec: 45,
    equipment: 'Kurzhanteln',
    prescription: '4 Saetze × 10–12 Wiederholungen',
    coaching: 'Ellbogen eng am Koerper halten und nur aus dem Unterarm sauber nach oben arbeiten.',
    targetMuscles: ['biceps'],
    videoUrl: 'https://www.youtube.com/watch?v=ykJmrZ5v0Oo',
    steps: [
      'Aufrecht stehen und Hanteln neutral halten.',
      'Unterarme kontrolliert nach oben beugen.',
      'Langsam wieder absenken und Spannung behalten.',
    ],
  },
  {
    id: 'hammer-curls',
    name: 'Hammer Curls',
    description: 'Neutraler Griff fuer starke Oberarme, Unterarme und stabile Curl-Technik.',
    category: 'strength',
    difficulty: 'intermediate',
    points: 12,
    durationSec: 40,
    equipment: 'Kurzhanteln',
    prescription: '3 Saetze × 10 Wiederholungen',
    coaching: 'Handflaechen zeigen zueinander und die Schultern bleiben komplett ruhig.',
    targetMuscles: ['biceps'],
    videoUrl: 'https://www.youtube.com/watch?v=zC3nLlEvin4',
    steps: [
      'Mit neutralem Griff starten.',
      'Hanteln parallel zum Koerper hochziehen.',
      'Ohne Schwung wieder kontrolliert senken.',
    ],
  },
  {
    id: 'incline-biceps-curl',
    name: 'Incline Bizeps-Curls',
    description: 'Curl auf schraeger Bank mit viel Dehnung und sauberem Fokus auf den Bizeps.',
    category: 'strength',
    difficulty: 'intermediate',
    points: 13,
    durationSec: 45,
    equipment: 'Schraegbank und Kurzhanteln',
    prescription: '3 Saetze × 8–10 Wiederholungen',
    coaching: 'Oberarme leicht hinter dem Koerper lassen und jede Wiederholung vollstaendig ausfuehren.',
    targetMuscles: ['biceps'],
    videoUrl: 'https://www.youtube.com/watch?v=soxrZlIl35U',
    steps: [
      'Auf eine schraege Bank setzen.',
      'Arme lang nach unten haengen lassen.',
      'Sauber hochcurlen und kontrolliert zurueckfuehren.',
    ],
  },
  {
    id: 'chin-ups',
    name: 'Chin-ups',
    description: 'Untergriff-Klimmzuege mit viel Arbeit fuer Bizeps, Ruecken und kontrollierte Zugkraft.',
    category: 'strength',
    difficulty: 'advanced',
    points: 18,
    durationSec: 40,
    equipment: 'Klimmzugstange',
    prescription: '4 Saetze × 5–8 Wiederholungen',
    coaching: 'Brust zur Stange ziehen und die Ellbogen aktiv nach unten fuehren.',
    targetMuscles: ['biceps', 'upper_back'],
    videoUrl: 'https://www.youtube.com/watch?v=brhRXlOhsAM',
    steps: [
      'Im Untergriff an die Stange haengen.',
      'Brust kontrolliert nach oben ziehen.',
      'Langsam und stabil wieder ablassen.',
    ],
  },
  {
    id: 'tricep-pushdown',
    name: 'Trizeps Pushdown',
    description: 'Kabelzug-Klassiker fuer konstante Spannung und klare Trizeps-Streckung.',
    category: 'strength',
    difficulty: 'beginner',
    points: 11,
    durationSec: 40,
    equipment: 'Kabelzug',
    prescription: '4 Saetze × 10–12 Wiederholungen',
    coaching: 'Ellbogen fest am Oberkoerper lassen und die Streckung unten kurz kontrollieren.',
    targetMuscles: ['triceps'],
    videoUrl: 'https://www.youtube.com/watch?v=2-LAMcpzODU',
    steps: [
      'Am Kabelzug stabil aufstellen.',
      'Griff nach unten strecken.',
      'Langsam bis kurz vor 90 Grad zurueckfuehren.',
    ],
  },
  {
    id: 'rope-pushdown',
    name: 'Rope Pushdown',
    description: 'Pushdown mit Seilgriff fuer mehr Bewegungsfreiheit und starke Endkontraktion.',
    category: 'strength',
    difficulty: 'intermediate',
    points: 12,
    durationSec: 40,
    equipment: 'Kabelzug mit Seil',
    prescription: '3 Saetze × 10 Wiederholungen',
    coaching: 'Am Ende leicht nach aussen ziehen und die Schultern tief halten.',
    targetMuscles: ['triceps'],
    videoUrl: 'https://www.youtube.com/watch?v=vB5OHsJ3EME',
    steps: [
      'Seilgriff greifen und Ellbogen fixieren.',
      'Griff nach unten und leicht auseinander druecken.',
      'Kontrolliert in die Ausgangsposition zurueckkehren.',
    ],
  },
  {
    id: 'tricep-kickback',
    name: 'Trizeps Kickbacks',
    description: 'Saubere Isolationsuebung fuer hintere Oberarme mit ruhigem Oberkoerper.',
    category: 'strength',
    difficulty: 'beginner',
    points: 10,
    durationSec: 35,
    equipment: 'Kurzhanteln',
    prescription: '3 Saetze × 12 Wiederholungen',
    coaching: 'Oberarme parallel zum Koerper halten und nur das Ellenbogengelenk bewegen.',
    targetMuscles: ['triceps'],
    videoUrl: 'https://www.youtube.com/watch?v=6SS6K3lAwZ8',
    steps: [
      'Oberkoerper leicht nach vorne neigen.',
      'Ellbogen hoch und eng halten.',
      'Unterarm nach hinten strecken und kontrolliert zurueckfuehren.',
    ],
  },
  {
    id: 'plank',
    name: 'Plank',
    description: 'Statische Ganzkoerperuebung fuer Core, Schultern und saubere Linie.',
    category: 'strength',
    difficulty: 'beginner',
    points: 11,
    durationSec: 40,
    equipment: 'Matte',
    prescription: '4 Saetze × 30–45 Sekunden',
    coaching: 'Rippen sanft einziehen, Bauch aktiv festhalten und nicht im Ruecken durchhaengen.',
    targetMuscles: ['core', 'shoulders', 'chest'],
    videoUrl: 'https://www.youtube.com/watch?v=pSHjTRCQxIw',
    steps: [
      'Ellbogen unter die Schultern setzen.',
      'Beine lang strecken.',
      'Spannung bis in die Fersen halten.',
    ],
    backendName: 'Plank',
  },
  {
    id: 'dead-bug',
    name: 'Dead Bug',
    description: 'Saubere Core-Uebung gegen Hohlkreuz und fuer tiefe Rumpfspannung.',
    category: 'strength',
    difficulty: 'beginner',
    points: 9,
    durationSec: 40,
    equipment: 'Matte',
    prescription: '3 Saetze × 10 pro Seite',
    coaching: 'Den unteren Ruecken sanft in den Boden druecken und die Bewegung langsam fuehren.',
    targetMuscles: ['core'],
    videoUrl: 'https://www.youtube.com/watch?v=BZYaCzbP09M',
    steps: [
      'Arme und Beine anheben.',
      'Diagonal strecken.',
      'Langsam zur Mitte zurueckkehren.',
    ],
  },
  {
    id: 'sit-ups',
    name: 'Sit-ups',
    description: 'Dynamische Bauchuebung mit Fokus auf kontrollierte Rumpfbeugung.',
    category: 'strength',
    difficulty: 'beginner',
    points: 10,
    durationSec: 45,
    equipment: 'Matte',
    prescription: '3 Saetze × 12–15 Wiederholungen',
    coaching: 'Mit Spannung hochrollen statt Schwung aus den Armen zu holen.',
    targetMuscles: ['core'],
    videoUrl: 'https://www.youtube.com/watch?v=1fbU_MkV7NE',
    steps: [
      'Fusssohlen stabil am Boden.',
      'Wirbel fuer Wirbel hochrollen.',
      'Kontrolliert wieder absenken.',
    ],
    backendName: 'Sit-ups',
  },
  {
    id: 'mountain-climbers',
    name: 'Mountain Climbers',
    description: 'Schnelle Core- und Cardio-Bewegung in stabiler Plank-Position.',
    category: 'cardio',
    difficulty: 'intermediate',
    points: 15,
    durationSec: 40,
    equipment: 'Bodyweight',
    prescription: '4 Saetze × 30 Sekunden',
    coaching: 'Schultern ueber den Haenden halten und die Knie aktiv nach vorne ziehen.',
    targetMuscles: ['core', 'shoulders', 'quads'],
    videoUrl: 'https://www.youtube.com/watch?v=nmwgirgXLYM',
    steps: [
      'Stuetzposition aufbauen.',
      'Knie abwechselnd Richtung Brust ziehen.',
      'Tempo nur so hoch wie sauber moeglich.',
    ],
    backendName: 'Mountain Climbers',
  },
  {
    id: 'bird-dog',
    name: 'Bird Dog',
    description: 'Stabile Ruecken- und Core-Uebung im Vierfuesslerstand.',
    category: 'strength',
    difficulty: 'beginner',
    points: 9,
    durationSec: 35,
    equipment: 'Matte',
    prescription: '3 Saetze × 10 pro Seite',
    coaching: 'Arm und Bein lang nach aussen schieben, ohne im Rumpf zu wackeln.',
    targetMuscles: ['lower_back', 'core', 'glutes'],
    videoUrl: 'https://www.youtube.com/watch?v=wiFNA3sqjCA',
    steps: [
      'Vierfuesslerstand stabil aufbauen.',
      'Diagonal strecken.',
      'Langsam und ohne Ausweichbewegung zurueckfuehren.',
    ],
  },
  {
    id: 'squats',
    name: 'Kniebeugen',
    description: 'Die Basisuebung fuer Quadrizeps, Gesaess und allgemeine Beinkraft.',
    category: 'strength',
    difficulty: 'beginner',
    points: 10,
    durationSec: 60,
    equipment: 'Bodyweight',
    prescription: '4 Saetze × 12 Wiederholungen',
    coaching: 'Brust stolz, Knie sauber nach aussen und Druck ueber den ganzen Fuss aufbauen.',
    targetMuscles: ['quads', 'glutes', 'core'],
    videoUrl: 'https://www.youtube.com/watch?v=YaXPRqUwItQ',
    steps: [
      'Stand schulterbreit einnehmen.',
      'Huefte und Knie gleichzeitig beugen.',
      'Kontrolliert und kraftvoll aufrichten.',
    ],
    backendName: 'Kniebeugen',
  },
  {
    id: 'pause-squats',
    name: 'Pause Squats',
    description: 'Kniebeugen mit Halt unten fuer mehr Spannung, Kontrolle und Bewegungsqualitaet.',
    category: 'strength',
    difficulty: 'intermediate',
    points: 14,
    durationSec: 50,
    equipment: 'Bodyweight',
    prescription: '3 Saetze × 8 Wiederholungen',
    coaching: 'Unten stabil bleiben und ohne nachzugeben wieder hochdruecken.',
    targetMuscles: ['quads', 'glutes', 'core'],
    videoUrl: 'https://www.youtube.com/watch?v=YaXPRqUwItQ',
    steps: [
      'Tief in die Kniebeuge gehen.',
      'Unten 1–2 Sekunden halten.',
      'Mit voller Koerperspannung aufstehen.',
    ],
  },
  {
    id: 'wall-sit',
    name: 'Wall Sit',
    description: 'Statische Halteuebung fuer Quadrizeps und Core mit klarer Beinspannung.',
    category: 'strength',
    difficulty: 'beginner',
    points: 10,
    durationSec: 45,
    equipment: 'Wand',
    prescription: '3 Durchgaenge × 30–45 Sekunden',
    coaching: 'Knie ungefaehr 90 Grad beugen und den Ruecken gleichmaessig an die Wand pressen.',
    targetMuscles: ['quads', 'core'],
    videoUrl: 'https://www.youtube.com/watch?v=-cdph8hv0O0',
    steps: [
      'Mit dem Ruecken an die Wand.',
      'In Sitzposition absenken.',
      'Spannung ueber die ganze Zeit halten.',
    ],
  },
  {
    id: 'lunges',
    name: 'Ausfallschritte',
    description: 'Unilaterale Beinuebung fuer Quadrizeps, Gesaess und Balance.',
    category: 'strength',
    difficulty: 'beginner',
    points: 10,
    durationSec: 55,
    equipment: 'Bodyweight',
    prescription: '3 Saetze × 10 pro Seite',
    coaching: 'Grosser Schritt, aufrechte Brust und Druck aus der vorderen Ferse.',
    targetMuscles: ['quads', 'glutes', 'hamstrings'],
    videoUrl: 'https://www.youtube.com/watch?v=QOVaHwm-Q6U',
    steps: [
      'Einen grossen Schritt nach vorne setzen.',
      'Beide Knie kontrolliert beugen.',
      'Ueber das vordere Bein zurueckdruecken.',
    ],
    backendName: 'Ausfallschritte',
  },
  {
    id: 'reverse-lunges',
    name: 'Reverse Lunges',
    description: 'Rueckwaertige Ausfallschritte mit mehr Kontrolle und deutlicher Hueftarbeit.',
    category: 'strength',
    difficulty: 'intermediate',
    points: 12,
    durationSec: 50,
    equipment: 'Bodyweight',
    prescription: '3 Saetze × 8 pro Seite',
    coaching: 'Das vordere Knie stabil halten und die Huefte ruhig fuehren.',
    targetMuscles: ['glutes', 'quads', 'hamstrings'],
    videoUrl: 'https://www.youtube.com/watch?v=QOVaHwm-Q6U',
    steps: [
      'Einen Schritt nach hinten setzen.',
      'Kontrolliert tief gehen.',
      'Sauber nach vorne zurueckkehren.',
    ],
  },
  {
    id: 'calf-raises',
    name: 'Wadenheben',
    description: 'Klassiker fuer Wadenkraft, Sprunggelenk und stabile Fussarbeit.',
    category: 'strength',
    difficulty: 'beginner',
    points: 8,
    durationSec: 35,
    equipment: 'Bodyweight',
    prescription: '4 Saetze × 18 Wiederholungen',
    coaching: 'Ganz nach oben rollen und die Ferse kontrolliert wieder absenken.',
    targetMuscles: ['calves'],
    videoUrl: 'https://www.youtube.com/watch?v=-M4-G8p8fmc',
    steps: [
      'Aufrecht stehen.',
      'Auf die Zehen druecken.',
      'Langsam zurueck in die Ausgangsposition.',
    ],
  },
  {
    id: 'jump-squats',
    name: 'Jump Squats',
    description: 'Explosive Kniebeuge fuer Beine, Gesaess und Sprungkraft.',
    category: 'cardio',
    difficulty: 'advanced',
    points: 18,
    durationSec: 35,
    equipment: 'Bodyweight',
    prescription: '4 Saetze × 10 Wiederholungen',
    coaching: 'Landung weich abfedern und direkt wieder Spannung aufbauen.',
    targetMuscles: ['quads', 'glutes', 'calves'],
    videoUrl: 'https://www.youtube.com/watch?v=A-cFYWvaHr0',
    steps: [
      'In die Kniebeuge absenken.',
      'Explosiv abspringen.',
      'Leise landen und stabil bleiben.',
    ],
  },
  {
    id: 'high-knees',
    name: 'High Knees',
    description: 'Lauftechnik und Cardio mit hoher Kniefuehrung und aktiven Armen.',
    category: 'cardio',
    difficulty: 'beginner',
    points: 10,
    durationSec: 35,
    equipment: 'Bodyweight',
    prescription: '4 Durchgaenge × 25 Sekunden',
    coaching: 'Knie aktiv heben, Fusskontakte kurz halten und mit den Armen mitarbeiten.',
    targetMuscles: ['quads', 'calves', 'core'],
    videoUrl: 'https://www.youtube.com/watch?v=OAJ_J3EZkdY',
    steps: [
      'Leicht nach vorne lehnen.',
      'Knie schnell nach oben ziehen.',
      'Rhythmisch und federnd laufen.',
    ],
    backendName: 'High Knees',
  },
  {
    id: 'jumping-jacks',
    name: 'Jumping Jacks',
    description: 'Ganzkoerper-Cardio mit Rhythmus, Fussarbeit und aktiver Schulterfuehrung.',
    category: 'cardio',
    difficulty: 'beginner',
    points: 10,
    durationSec: 60,
    equipment: 'Bodyweight',
    prescription: '3 Saetze × 45 Sekunden',
    coaching: 'Landung weich halten und die Arme sauber bis ueber den Kopf fuehren.',
    targetMuscles: ['calves', 'quads', 'shoulders'],
    videoUrl: 'https://www.youtube.com/watch?v=c4DAnQ6DtF8',
    steps: [
      'Aus dem Parallelstand starten.',
      'Beine oeffnen und Arme heben.',
      'Rhythmisch wieder zusammenfuehren.',
    ],
    backendName: 'Jumping Jacks',
  },
  {
    id: 'ankle-hops',
    name: 'Ankle Hops',
    description: 'Kurze federnde Spruenge mit Fokus auf Waden und reaktiven Abdruck.',
    category: 'cardio',
    difficulty: 'intermediate',
    points: 12,
    durationSec: 25,
    equipment: 'Bodyweight',
    prescription: '4 Saetze × 20 Sekunden',
    coaching: 'Kontakte kurz halten und die Spruenge klein und schnell machen.',
    targetMuscles: ['calves'],
    videoUrl: 'https://www.youtube.com/watch?v=c4DAnQ6DtF8',
    steps: [
      'Fussspannung aufbauen.',
      'Kleine Spruenge aus dem Sprunggelenk machen.',
      'Federnd und leicht landen.',
    ],
  },
  {
    id: 'reverse-snow-angels',
    name: 'Reverse Snow Angels',
    description: 'Feine Ruecken- und Schulterblattuebung in Bauchlage fuer Haltung und Kontrolle.',
    category: 'strength',
    difficulty: 'beginner',
    points: 10,
    durationSec: 30,
    equipment: 'Matte',
    prescription: '3 Saetze × 12 Wiederholungen',
    coaching: 'Brust leicht anheben und die Arme langsam wie einen Bogen nach aussen fuehren.',
    targetMuscles: ['upper_back', 'shoulders'],
    videoUrl: 'https://www.youtube.com/watch?v=z6PJMT2y8GQ',
    steps: [
      'Bauchlage einnehmen.',
      'Arme lang neben dem Koerper starten.',
      'Arme kontrolliert nach vorne und zurueck bewegen.',
    ],
  },
  {
    id: 'superman-pulls',
    name: 'Superman Pulls',
    description: 'Rueckenuebung in Bauchlage fuer oberen Ruecken, unteren Ruecken und Koerperspannung.',
    category: 'strength',
    difficulty: 'intermediate',
    points: 14,
    durationSec: 35,
    equipment: 'Matte',
    prescription: '3 Saetze × 12 Wiederholungen',
    coaching: 'Brust leicht anheben und die Ellbogen aktiv Richtung Rippen ziehen.',
    targetMuscles: ['upper_back', 'lower_back'],
    videoUrl: 'https://www.youtube.com/watch?v=z6PJMT2y8GQ',
    steps: [
      'In Bauchlage lang machen.',
      'Arme nach vorne strecken.',
      'Mit Spannung zurueckziehen und kurz halten.',
    ],
  },
  {
    id: 'good-mornings',
    name: 'Good Mornings',
    description: 'Saubere Hinge-Bewegung fuer Beinrueckseite und unteren Ruecken.',
    category: 'strength',
    difficulty: 'intermediate',
    points: 12,
    durationSec: 40,
    equipment: 'Bodyweight',
    prescription: '3 Saetze × 12 Wiederholungen',
    coaching: 'Huefte weit nach hinten schieben und Ruecken sowie Nacken neutral halten.',
    targetMuscles: ['hamstrings', 'lower_back', 'glutes'],
    videoUrl: 'https://www.youtube.com/watch?v=vKPGe8zb2S4',
    steps: [
      'Leichten Knieknick halten.',
      'Huefte nach hinten schieben.',
      'Mit Spannung wieder aufrichten.',
    ],
  },
  {
    id: 'superman-hold',
    name: 'Superman Hold',
    description: 'Statische Rueckenstreckung fuer unteren Ruecken und Gesaess mit klarer Haltearbeit.',
    category: 'strength',
    difficulty: 'beginner',
    points: 9,
    durationSec: 25,
    equipment: 'Matte',
    prescription: '4 Durchgaenge × 20–25 Sekunden',
    coaching: 'Nur leicht anheben und Laenge im Koerper halten statt maximal zu ueberstrecken.',
    targetMuscles: ['lower_back', 'glutes'],
    videoUrl: 'https://www.youtube.com/watch?v=z6PJMT2y8GQ',
    steps: [
      'Bauchlage vorbereiten.',
      'Arme und Beine leicht anheben.',
      'Position stabil halten und ruhig atmen.',
    ],
  },
  {
    id: 'glute-bridge',
    name: 'Glute Bridge',
    description: 'Hueftstreckung fuer Gesaess, Hamstrings und unteren Ruecken.',
    category: 'strength',
    difficulty: 'beginner',
    points: 11,
    durationSec: 40,
    equipment: 'Matte',
    prescription: '4 Saetze × 15 Wiederholungen',
    coaching: 'Fersen in den Boden druecken und die Huefte bewusst nach oben strecken.',
    targetMuscles: ['glutes', 'hamstrings', 'lower_back'],
    videoUrl: 'https://www.youtube.com/watch?v=wPM8icPu6H8',
    steps: [
      'Rueckenlage mit aufgestellten Fuessen.',
      'Huefte anheben.',
      'Gesaess oben bewusst anspannen.',
    ],
  },
  {
    id: 'bridge-walkout',
    name: 'Bridge Walkout',
    description: 'Anspruchsvolle Bridge-Variante fuer Hamstrings, Gesaess und tiefe Spannung.',
    category: 'strength',
    difficulty: 'advanced',
    points: 17,
    durationSec: 35,
    equipment: 'Matte',
    prescription: '3 Saetze × 8 Wiederholungen',
    coaching: 'Huefte oben halten und die Fuesse nur so weit wegsetzen, wie die Spannung bleibt.',
    targetMuscles: ['hamstrings', 'glutes', 'core'],
    videoUrl: 'https://www.youtube.com/watch?v=wPM8icPu6H8',
    steps: [
      'Glute Bridge aufbauen.',
      'Kleine Schritte nach vorne setzen.',
      'Kontrolliert wieder zuruecklaufen.',
    ],
  },
  {
    id: 'donkey-kicks',
    name: 'Donkey Kicks',
    description: 'Gezielte Gesaessaktivierung im Vierfuesslerstand.',
    category: 'strength',
    difficulty: 'beginner',
    points: 8,
    durationSec: 35,
    equipment: 'Matte',
    prescription: '3 Saetze × 15 pro Seite',
    coaching: 'Ferse aktiv nach oben schieben und das Becken ruhig halten.',
    targetMuscles: ['glutes'],
    videoUrl: 'https://www.youtube.com/watch?v=SJ1Xuz9D-ZQ',
    steps: [
      'Vierfuesslerstand einnehmen.',
      'Knie im 90-Grad-Winkel halten.',
      'Ferse nach oben druecken.',
    ],
  },
  {
    id: 'fire-hydrants',
    name: 'Fire Hydrants',
    description: 'Seitliche Gesaessuebung fuer Hueftstabilitaet und saubere Beinachsen.',
    category: 'strength',
    difficulty: 'beginner',
    points: 8,
    durationSec: 35,
    equipment: 'Matte',
    prescription: '3 Saetze × 12 pro Seite',
    coaching: 'Knie seitlich anheben, ohne die Huefte aufzudrehen oder auszuweichen.',
    targetMuscles: ['glutes'],
    videoUrl: 'https://www.youtube.com/watch?v=SJ1Xuz9D-ZQ',
    steps: [
      'Vierfuesslerstand aufbauen.',
      'Knie zur Seite oeffnen.',
      'Langsam und kontrolliert schliessen.',
    ],
  },
  {
    id: 'burpees',
    name: 'Burpees',
    description: 'Explosive Ganzkoerperuebung fuer Beine, Brust, Schultern, Core und Kondition.',
    category: 'cardio',
    difficulty: 'intermediate',
    points: 20,
    durationSec: 60,
    equipment: 'Bodyweight',
    prescription: '3 Saetze × 10 Wiederholungen',
    coaching: 'Fluessig arbeiten, weich landen und trotz Tempo eine saubere Linie im Rumpf behalten.',
    targetMuscles: ['quads', 'glutes', 'chest', 'shoulders', 'core', 'calves'],
    videoUrl: 'https://www.youtube.com/watch?v=TU8QYVW0gDU',
    steps: [
      'In die Hocke gehen.',
      'Haende aufsetzen und in den Stuetz springen.',
      'Zurueckspringen und explosiv hochspringen.',
    ],
    backendName: 'Burpees',
  },
];

export const EXERCISE_LIBRARY: SuggestedExercise[] = RAW_EXERCISE_LIBRARY.map((exercise) => ({
  ...exercise,
  caloriesBurned: estimateCaloriesBurned(exercise),
}));

export const WORKOUT_TEMPLATES: WorkoutTemplate[] = [
  {
    id: 'push-day',
    label: 'Push Day',
    description: 'Brust, Schultern, Trizeps und Core mit Druckbewegungen und sauberer Spannung.',
    targetMuscles: ['chest', 'shoulders', 'triceps', 'core'],
  },
  {
    id: 'pull-day',
    label: 'Pull Day',
    description: 'Ruecken, Bizeps, Hinge-Muster und hintere Kette mit Fokus auf Haltung.',
    targetMuscles: ['upper_back', 'biceps', 'lower_back', 'hamstrings'],
  },
  {
    id: 'legs-day',
    label: 'Leg Day',
    description: 'Quadrizeps, Gesaess, Hamstrings und Waden fuer ein komplettes Beintraining.',
    targetMuscles: ['quads', 'glutes', 'hamstrings', 'calves'],
  },
  {
    id: 'core-focus',
    label: 'Core Fokus',
    description: 'Rumpfspannung, Stabilitaet und saubere Haltung im Zentrum des Plans.',
    targetMuscles: ['core', 'lower_back'],
  },
  {
    id: 'full-body',
    label: 'Full Body',
    description: 'Ausgewogener Ganzkoerperplan mit Kraft, Kondition und klarer Struktur.',
    targetMuscles: ['chest', 'quads', 'glutes', 'core', 'shoulders', 'biceps', 'triceps'],
  },
];

export function normalizeName(value: string) {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '');
}

export function getExerciseKey(exercise: SuggestedExercise) {
  return `exercise-${exercise.id}`;
}

export function withUmlauts(value: string) {
  return value
    .replace(/Ae/g, 'Ä')
    .replace(/Oe/g, 'Ö')
    .replace(/Ue/g, 'Ü')
    .replace(/ae/g, 'ä')
    .replace(/oe/g, 'ö')
    .replace(/ue/g, 'ü');
}

export function getLibraryExercisesForMuscle(muscleId: MuscleId) {
  return EXERCISE_LIBRARY.filter((exercise) => exercise.targetMuscles.includes(muscleId)).slice(0, 5);
}

export function getYouTubeId(videoUrl: string) {
  try {
    const url = new URL(videoUrl);

    if (url.hostname.includes('youtu.be')) {
      return url.pathname.replace('/', '');
    }

    if (url.pathname.startsWith('/shorts/')) {
      return url.pathname.split('/')[2];
    }

    if (url.pathname.startsWith('/embed/')) {
      return url.pathname.split('/')[2];
    }

    return url.searchParams.get('v') ?? '';
  } catch {
    return '';
  }
}

export function getYouTubeEmbedUrl(videoUrl: string, autoplay = false) {
  const videoId = getYouTubeId(videoUrl);

  if (!videoId) {
    return videoUrl;
  }

  const params = new URLSearchParams({
    rel: '0',
    modestbranding: '1',
    playsinline: '1',
  });

  if (autoplay) {
    params.set('autoplay', '1');
  }

  return `https://www.youtube-nocookie.com/embed/${videoId}?${params.toString()}`;
}

export function getYouTubeThumbnailUrl(videoUrl: string) {
  const videoId = getYouTubeId(videoUrl);
  return videoId ? `https://img.youtube.com/vi/${videoId}/hqdefault.jpg` : '';
}

export function enrichExercise(exercise: Exercise): SuggestedExercise {
  const normalized = normalizeName(exercise.name);
  const match = EXERCISE_LIBRARY.find(
    (entry) => normalizeName(entry.backendName ?? entry.name) === normalized,
  );

  if (match) {
    return {
      ...match,
      points: exercise.points,
      durationSec: exercise.duration_sec,
      description: exercise.description,
    };
  }

  return {
    id: `backend-${exercise.id}`,
    name: exercise.name,
    description: exercise.description,
    category: exercise.category,
    difficulty: exercise.difficulty,
    points: exercise.points,
    durationSec: exercise.duration_sec,
    equipment: 'Bodyweight',
    prescription: '3 Saetze in sauberer Technik',
    coaching: 'Achte auf saubere Ausfuehrung und kontrollierte Wiederholungen.',
    targetMuscles: ['core'],
    videoUrl: REFERENCE_PUSH_UP_VIDEO,
    caloriesBurned: estimateCaloriesBurned({
      category: exercise.category,
      difficulty: exercise.difficulty,
      durationSec: exercise.duration_sec,
    }),
    steps: ['Starte stabil.', 'Bewege dich kontrolliert.', 'Beende jede Wiederholung bewusst.'],
  };
}
