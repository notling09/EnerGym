import { useMemo, useRef, useState } from 'react';
import { MuscleViewer3D } from '../components/MuscleViewer3D';
import styles from './ExercisesPage.module.css';
import {
  BodyView,
  CATEGORIES,
  CATEGORY_LABELS,
  DIFFICULTIES,
  DIFFICULTY_LABELS,
  DIFF_COLORS,
  MUSCLE_LABELS,
  MUSCLE_ZONES,
  MuscleId,
  getExerciseKey,
  getLibraryExercisesForMuscle,
  getYouTubeEmbedUrl,
  getYouTubeThumbnailUrl,
  withUmlauts,
} from './exerciseExplorerData';

export function ExercisesPage() {
  const [category, setCategory] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [selectedView, setSelectedView] = useState<BodyView>('front');
  const [selectedMuscleId, setSelectedMuscleId] = useState<MuscleId>('chest');
  const [activeExerciseKey, setActiveExerciseKey] = useState('');
  const [autoplayVideo, setAutoplayVideo] = useState(false);
  const [playerReloadKey, setPlayerReloadKey] = useState(0);
  const playerRef = useRef<HTMLDivElement | null>(null);

  const selectedMuscle =
    MUSCLE_ZONES.find((zone) => zone.id === selectedMuscleId && zone.view === selectedView) ??
    MUSCLE_ZONES[0];
  const visibleMuscles = MUSCLE_ZONES.filter((zone) => zone.view === selectedView);

  const suggestedExercises = useMemo(() => {
    return getLibraryExercisesForMuscle(selectedMuscle.id).filter((exercise) => {
      const categoryMatch = !category || exercise.category === category;
      const difficultyMatch = !difficulty || exercise.difficulty === difficulty;
      return categoryMatch && difficultyMatch;
    });
  }, [category, difficulty, selectedMuscle.id]);

  const activeExercise = useMemo(() => {
    const directMatch = suggestedExercises.find((exercise) => getExerciseKey(exercise) === activeExerciseKey);
    return directMatch ?? suggestedExercises[0] ?? null;
  }, [activeExerciseKey, suggestedExercises]);

  const activeMuscleLabels = (activeExercise?.targetMuscles ?? [selectedMuscle.id]).map(
    (muscle) => MUSCLE_LABELS[muscle],
  );

  const resetPlayerMode = () => {
    setAutoplayVideo(false);
  };

  const handleViewChange = (view: BodyView) => {
    setSelectedView(view);
    resetPlayerMode();

    const firstMuscle = MUSCLE_ZONES.find((zone) => zone.view === view);
    if (firstMuscle) {
      setSelectedMuscleId(firstMuscle.id);
      setActiveExerciseKey('');
    }
  };

  const handleMuscleSelection = (muscleId: MuscleId) => {
    setSelectedMuscleId(muscleId);
    setActiveExerciseKey('');
    resetPlayerMode();
  };

  const handleFilterChange = (type: 'category' | 'difficulty', value: string) => {
    if (type === 'category') {
      setCategory(value);
    } else {
      setDifficulty(value);
    }

    setActiveExerciseKey('');
    resetPlayerMode();
  };

  const focusPlayer = () => {
    playerRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  const handleExerciseSelection = (exerciseKey: string, shouldAutoplay = false) => {
    setActiveExerciseKey(exerciseKey);
    setAutoplayVideo(shouldAutoplay);
    setPlayerReloadKey((current) => current + 1);

    if (shouldAutoplay) {
      window.setTimeout(() => {
        focusPlayer();
      }, 80);
    }
  };

  const playerSrc = activeExercise ? getYouTubeEmbedUrl(activeExercise.videoUrl, autoplayVideo) : '';

  return (
    <div className="page">
      <section className={`${styles.hero} fade-up`}>
        <div className={styles.heroCopy}>
          <span className={styles.eyebrow}>Übungen</span>
          <h1 className="page-title">Passende Übungen</h1>
        </div>
      </section>

      <section className={`${styles.focusLayout} fade-up-2`}>
        <div className={`card ${styles.videoCard}`}>
          <div className={styles.videoHeader}>
            <div>
              <span className={styles.sectionEyebrow}>Übungsdarstellung</span>
              <h2 className={styles.videoTitle}>
                {activeExercise ? withUmlauts(activeExercise.name) : `Keine Übung für ${selectedMuscle.label}`}
              </h2>
            </div>

            {activeExercise ? (
              <div className={styles.focusBadges}>
                <span className={styles.focusBadge}>{CATEGORY_LABELS[activeExercise.category]}</span>
                <span
                  className={styles.focusBadge}
                  style={{ color: DIFF_COLORS[activeExercise.difficulty] }}
                >
                  {DIFFICULTY_LABELS[activeExercise.difficulty]}
                </span>
                <span className={styles.focusBadge}>{activeExercise.durationSec}s</span>
                <span className={styles.focusBadge}>ca. {activeExercise.caloriesBurned} kcal</span>
              </div>
            ) : null}
          </div>

          {activeExercise ? (
            <>
              <div ref={playerRef} className={styles.videoFrameShell}>
                <iframe
                  key={`${getExerciseKey(activeExercise)}-${autoplayVideo ? 'autoplay' : 'manual'}-${playerReloadKey}`}
                  className={styles.videoFrame}
                  src={playerSrc}
                  title={`${withUmlauts(activeExercise.name)} Video`}
                  loading="lazy"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>

              <div className={styles.playerActions}>
                <button
                  className="btn btn-primary"
                  onClick={() => handleExerciseSelection(getExerciseKey(activeExercise), true)}
                  type="button"
                >
                  Video direkt abspielen
                </button>
                <a
                  className={`btn btn-ghost ${styles.externalVideoLink}`}
                  href={activeExercise.videoUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  Auf YouTube öffnen
                </a>
              </div>

              <div className={styles.videoInfoGrid}>
                <div className={styles.infoCard}>
                  <span className={styles.metaLabel}>Zielmuskeln</span>
                  <div className={styles.muscleChips}>
                    {activeMuscleLabels.map((muscle) => (
                      <span key={muscle} className={styles.muscleChip}>
                        {muscle}
                      </span>
                    ))}
                  </div>
                </div>
                <div className={styles.infoCard}>
                  <span className={styles.metaLabel}>Setup</span>
                  <strong>{withUmlauts(activeExercise.equipment)}</strong>
                  <p>{withUmlauts(activeExercise.prescription)}</p>
                </div>
                <div className={styles.infoCard}>
                  <span className={styles.metaLabel}>Kalorien</span>
                  <strong>ca. {activeExercise.caloriesBurned} kcal</strong>
                  <p>Schätzung pro Durchgang bei normalem Trainingstempo.</p>
                </div>
              </div>

              <div className={styles.stepsCard}>
                <div>
                  <span className={styles.metaLabel}>Coach Cue</span>
                  <p className={styles.coaching}>{withUmlauts(activeExercise.coaching)}</p>
                </div>
                <div>
                  <span className={styles.metaLabel}>Ablauf in 3 Schritten</span>
                  <ol className={styles.stepsList}>
                    {activeExercise.steps.map((step) => (
                      <li key={step}>{withUmlauts(step)}</li>
                    ))}
                  </ol>
                </div>
              </div>
            </>
          ) : (
            <div className={styles.videoEmpty}>Keine passende Übung mit den aktuellen Filtern.</div>
          )}
        </div>

        <aside className={styles.supportColumn}>
          <div className={`card ${styles.modelCard}`}>
            <div className={styles.modelHeader}>
              <div>
                <span className={styles.sectionEyebrow}>Körper</span>
                <h2 className={styles.modelTitle}>Muskelkarte</h2>
              </div>

              <div className={styles.viewSwitch}>
                <button
                  className={`${styles.viewButton} ${selectedView === 'front' ? styles.activeView : ''}`}
                    onClick={() => handleViewChange('front')}
                    type="button"
                  >
                    Vorne
                  </button>
                <button
                  className={`${styles.viewButton} ${selectedView === 'back' ? styles.activeView : ''}`}
                  onClick={() => handleViewChange('back')}
                  type="button"
                >
                  Hinten
                </button>
              </div>
            </div>

            <MuscleViewer3D
              selectedView={selectedView}
              selectedMuscleId={selectedMuscle.id}
              visibleMuscles={visibleMuscles}
              onSelect={handleMuscleSelection}
            />
          </div>

          <div className={`card ${styles.muscleCard}`}>
            <span className={styles.sectionEyebrow}>Muskelgruppe</span>
            <h3 className={styles.muscleTitle}>{selectedMuscle.label}</h3>

            <div className={styles.metaGrid}>
              <div className={styles.metaCard}>
                <span className={styles.metaLabel}>Fokus</span>
                <strong>{withUmlauts(selectedMuscle.focus)}</strong>
              </div>
              <div className={styles.metaCard}>
                <span className={styles.metaLabel}>Vorschläge</span>
                <strong>{suggestedExercises.length} Übungen</strong>
              </div>
            </div>

            {activeExercise ? (
              <button
                className={`btn btn-primary ${styles.quickVideoButton}`}
                onClick={() => handleExerciseSelection(getExerciseKey(activeExercise), true)}
                type="button"
              >
                Passendes Video für {selectedMuscle.label} starten
              </button>
            ) : null}

            <div className={styles.filterBlock}>
              <span className={styles.metaLabel}>Kategorie</span>
              <div className={styles.filterGroup}>
                {CATEGORIES.map((item) => (
                  <button
                    key={item.value}
                    className={`${styles.filterButton} ${category === item.value ? styles.filterButtonActive : ''}`}
                    onClick={() => handleFilterChange('category', item.value)}
                    type="button"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className={styles.filterBlock}>
              <span className={styles.metaLabel}>Level</span>
              <div className={styles.filterGroup}>
                {DIFFICULTIES.map((item) => (
                  <button
                    key={item.value}
                    className={`${styles.filterButton} ${difficulty === item.value ? styles.filterButtonActive : ''}`}
                    onClick={() => handleFilterChange('difficulty', item.value)}
                    type="button"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className={styles.zoneList}>
              {visibleMuscles.map((muscle) => (
                <button
                  key={`${muscle.view}-${muscle.id}`}
                  className={`${styles.zoneButton} ${selectedMuscle.id === muscle.id ? styles.zoneButtonActive : ''}`}
                  onClick={() => handleMuscleSelection(muscle.id)}
                  type="button"
                >
                  <span className={styles.zoneDot} style={{ backgroundColor: muscle.color }} />
                  <span>{muscle.label}</span>
                </button>
              ))}
            </div>
          </div>
        </aside>
      </section>

      <section className={`${styles.librarySection} fade-up-3`}>
        <div className={styles.libraryHeader}>
          <div>
            <span className={styles.sectionEyebrow}>Vorschläge</span>
            <h2 className={styles.libraryTitle}>Passende Übungen für {selectedMuscle.label}</h2>
          </div>
        </div>

        {suggestedExercises.length === 0 ? (
          <div className={styles.emptyState}>
            Mit den aktuellen Filtern gibt es gerade keinen Vorschlag.
          </div>
        ) : (
          <div className={styles.exerciseGrid}>
            {suggestedExercises.map((exercise) => {
              const isActive = activeExercise ? getExerciseKey(exercise) === getExerciseKey(activeExercise) : false;

              return (
                <button
                  key={exercise.id}
                  className={`${styles.exerciseCard} ${isActive ? styles.exerciseCardActive : ''}`}
                  onClick={() => handleExerciseSelection(getExerciseKey(exercise), true)}
                  type="button"
                >
                  <div
                    className={styles.exercisePreview}
                    style={{ backgroundImage: `linear-gradient(180deg, rgba(7, 11, 20, 0.08), rgba(7, 11, 20, 0.58)), url(${getYouTubeThumbnailUrl(exercise.videoUrl)})` }}
                  >
                    <span className={styles.previewBadge}>Video</span>
                  </div>

                  <div className={styles.exerciseCardTop}>
                    <div>
                      <h3>{withUmlauts(exercise.name)}</h3>
                      <p>{withUmlauts(exercise.description)}</p>
                    </div>
                    <span className={styles.points}>+{exercise.points}</span>
                  </div>

                  <div className={styles.exerciseBadges}>
                    <span>{CATEGORY_LABELS[exercise.category]}</span>
                    <span>{DIFFICULTY_LABELS[exercise.difficulty]}</span>
                    <span>{exercise.durationSec}s</span>
                    <span>ca. {exercise.caloriesBurned} kcal</span>
                  </div>

                  <div className={styles.exerciseFooter}>
                    <span>{withUmlauts(exercise.equipment)}</span>
                    <span>{exercise.targetMuscles.map((muscle) => MUSCLE_LABELS[muscle]).join(', ')}</span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
