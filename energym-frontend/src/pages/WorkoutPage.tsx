import { useEffect, useMemo, useState, type KeyboardEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  CATEGORY_LABELS,
  DIFFICULTY_LABELS,
  MUSCLE_LABELS,
  MuscleId,
  WORKOUT_TEMPLATES,
  WorkoutTemplate,
  enrichExercise,
  getYouTubeEmbedUrl,
  getYouTubeThumbnailUrl,
  withUmlauts,
} from './exerciseExplorerData';
import styles from './WorkoutPage.module.css';

type WorkoutMode = 'today' | 'build' | 'generate';
type CatalogExercise = ReturnType<typeof enrichExercise> & { backendExerciseId: number };

const MODES: Array<{ id: WorkoutMode; label: string }> = [
  { id: 'today', label: 'Heutiges Workout' },
  { id: 'build', label: 'Selbst erstellen' },
  { id: 'generate', label: 'Generator' },
];

const MUSCLE_FILTERS: Array<{ id: '' | MuscleId; label: string }> = [
  { id: '', label: 'Alle' },
  { id: 'chest', label: 'Brust' },
  { id: 'shoulders', label: 'Schultern' },
  { id: 'biceps', label: 'Bizeps' },
  { id: 'triceps', label: 'Trizeps' },
  { id: 'core', label: 'Core' },
  { id: 'upper_back', label: 'Oberer Rücken' },
  { id: 'quads', label: 'Quadrizeps' },
  { id: 'glutes', label: 'Gesäss' },
  { id: 'hamstrings', label: 'Hamstrings' },
  { id: 'calves', label: 'Waden' },
];

function scoreExerciseForTemplate(exercise: CatalogExercise, template: WorkoutTemplate) {
  return template.targetMuscles.reduce(
    (score, muscle) => score + (exercise.targetMuscles.includes(muscle) ? 1 : 0),
    0,
  );
}

function handleCardKeyDown(event: KeyboardEvent<HTMLDivElement>, action: () => void) {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    action();
  }
}

export function WorkoutPage() {
  const [mode, setMode] = useState<WorkoutMode>('today');
  const [catalog, setCatalog] = useState<CatalogExercise[]>([]);
  const [todayWorkout, setTodayWorkout] = useState<CatalogExercise[]>([]);
  const [completedExerciseIds, setCompletedExerciseIds] = useState<string[]>([]);
  const [selectedMuscleFilter, setSelectedMuscleFilter] = useState<'' | MuscleId>('');
  const [selectedTemplateId, setSelectedTemplateId] = useState(WORKOUT_TEMPLATES[0].id);
  const [previewExerciseId, setPreviewExerciseId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<null | {
    pointsEarned: number;
    totalPoints: number;
    level: number;
    leveledUp?: boolean;
    earnedBadges?: Array<{ name: string; icon: string }>;
  }>(null);
  const { refreshUser } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    api.exercises
      .list()
      .then((backendExercises) => {
        setCatalog(
          backendExercises.map((exercise) => ({
            ...enrichExercise(exercise),
            backendExerciseId: exercise.id,
          })),
        );
      })
      .catch(() => showToast('Die Übungsbibliothek konnte nicht geladen werden.', 'error'));
  }, []);

  const selectedTemplate = useMemo(
    () =>
      WORKOUT_TEMPLATES.find((template) => template.id === selectedTemplateId) ??
      WORKOUT_TEMPLATES[0],
    [selectedTemplateId],
  );

  const filteredCatalog = useMemo(() => {
    return catalog.filter((exercise) =>
      selectedMuscleFilter ? exercise.targetMuscles.includes(selectedMuscleFilter) : true,
    );
  }, [catalog, selectedMuscleFilter]);

  const generatedExercises = useMemo(() => {
    return [...catalog]
      .filter((exercise) =>
        selectedTemplate.targetMuscles.some((muscle) => exercise.targetMuscles.includes(muscle)),
      )
      .sort(
        (left, right) =>
          scoreExerciseForTemplate(right, selectedTemplate) -
          scoreExerciseForTemplate(left, selectedTemplate),
      )
      .slice(0, 5);
  }, [catalog, selectedTemplate]);

  const previewSource = useMemo(() => {
    if (mode === 'today') {
      return todayWorkout;
    }

    if (mode === 'build') {
      return filteredCatalog;
    }

    return generatedExercises;
  }, [filteredCatalog, generatedExercises, mode, todayWorkout]);

  useEffect(() => {
    if (previewSource.length === 0) {
      setPreviewExerciseId('');
      return;
    }

    if (!previewSource.some((exercise) => exercise.id === previewExerciseId)) {
      setPreviewExerciseId(previewSource[0].id);
    }
  }, [previewExerciseId, previewSource]);

  const previewExercise = useMemo(
    () => previewSource.find((exercise) => exercise.id === previewExerciseId) ?? previewSource[0] ?? null,
    [previewExerciseId, previewSource],
  );

  const totalPoints = todayWorkout.reduce((sum, exercise) => sum + exercise.points, 0);
  const totalCalories = todayWorkout.reduce((sum, exercise) => sum + exercise.caloriesBurned, 0);
  const completedCount = todayWorkout.filter((exercise) =>
    completedExerciseIds.includes(exercise.id),
  ).length;

  const addExercise = (exercise: CatalogExercise) => {
    setPreviewExerciseId(exercise.id);

    setTodayWorkout((current) => {
      if (current.some((entry) => entry.id === exercise.id)) {
        showToast('Diese Übung ist bereits im heutigen Workout.', 'error');
        return current;
      }

      showToast(`${withUmlauts(exercise.name)} wurde hinzugefügt.`, 'success');
      return [...current, exercise];
    });
  };

  const removeExercise = (exerciseId: string) => {
    setTodayWorkout((current) => current.filter((exercise) => exercise.id !== exerciseId));
    setCompletedExerciseIds((current) => current.filter((id) => id !== exerciseId));
  };

  const toggleExerciseCompleted = (exerciseId: string) => {
    setCompletedExerciseIds((current) =>
      current.includes(exerciseId)
        ? current.filter((id) => id !== exerciseId)
        : [...current, exerciseId],
    );
  };

  const applyTemplate = () => {
    setTodayWorkout(generatedExercises);
    setCompletedExerciseIds([]);
    setMode('today');

    if (generatedExercises[0]) {
      setPreviewExerciseId(generatedExercises[0].id);
    }

    showToast(`${selectedTemplate.label} wurde übernommen.`, 'success');
  };

  const submitWorkout = async () => {
    if (todayWorkout.length === 0) {
      showToast('Dein Workout ist noch leer. Füge zuerst Übungen hinzu.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const response = await api.workouts.complete(
        todayWorkout.map((exercise) => exercise.backendExerciseId),
      );
      setResult(response);
      await refreshUser();
    } catch (error: any) {
      showToast(error.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const renderPreviewCard = () => (
    <div className={`card ${styles.previewCard}`}>
      <div className={styles.panelHeader}>
        <div>
          <span className={styles.panelEyebrow}>Video</span>
          <h2 className={styles.panelTitle}>Vorschau</h2>
        </div>
      </div>

      {previewExercise ? (
        <>
          <div className={styles.previewFrameShell}>
            <iframe
              className={styles.previewFrame}
              src={getYouTubeEmbedUrl(previewExercise.videoUrl)}
              title={`${withUmlauts(previewExercise.name)} Video`}
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>

          <div className={styles.previewBody}>
            <strong className={styles.previewTitle}>{withUmlauts(previewExercise.name)}</strong>
            <div className={styles.previewMeta}>
              <span>{CATEGORY_LABELS[previewExercise.category]}</span>
              <span>{DIFFICULTY_LABELS[previewExercise.difficulty]}</span>
              <span>{previewExercise.durationSec}s</span>
              <span>ca. {previewExercise.caloriesBurned} kcal</span>
            </div>

            {mode === 'today' ? (
              <div className={styles.previewMeta}>
                <span
                  className={
                    completedExerciseIds.includes(previewExercise.id)
                      ? styles.doneBadge
                      : styles.openBadge
                  }
                >
                  {completedExerciseIds.includes(previewExercise.id) ? 'Erledigt' : 'Offen'}
                </span>
              </div>
            ) : null}

            <div className={styles.previewActions}>
              <a
                className="btn btn-ghost"
                href={previewExercise.videoUrl}
                target="_blank"
                rel="noreferrer"
              >
                Auf YouTube öffnen
              </a>
            </div>
          </div>
        </>
      ) : (
        <div className={styles.emptyStateCard}>
          <strong>Noch keine Videovorschau</strong>
        </div>
      )}
    </div>
  );

  if (result) {
    return (
      <div className="page">
        <div className={styles.success}>
          <div className={styles.successIcon}>Stark</div>
          <h1 className={styles.successTitle}>Workout abgeschlossen</h1>
          <p className={styles.successSub}>Dein Plan wurde gespeichert.</p>

          <div className={styles.resultGrid}>
            <div className={styles.resultStat}>
              <span className={styles.resultVal}>+{result.pointsEarned}</span>
              <span className={styles.resultLabel}>Punkte</span>
            </div>
            <div className={styles.resultStat}>
              <span className={styles.resultVal}>{result.totalPoints}</span>
              <span className={styles.resultLabel}>Gesamt</span>
            </div>
            <div className={styles.resultStat}>
              <span className={styles.resultVal}>Level {result.level}</span>
              <span className={styles.resultLabel}>Level</span>
            </div>
          </div>

          {result.leveledUp ? (
            <div className={styles.levelUp}>Level Up! Du bist jetzt auf Level {result.level}.</div>
          ) : null}

          {result.earnedBadges?.length ? (
            <div className={styles.newBadges}>
              <p className={styles.badgeTitle}>Neue Abzeichen</p>
              <div className={styles.badgeRow}>
                {result.earnedBadges.map((badge) => (
                  <span key={badge.name} className={styles.badgePill}>
                    {badge.icon} {badge.name}
                  </span>
                ))}
              </div>
            </div>
          ) : null}

          <div className={styles.resultActions}>
            <button
              className="btn btn-primary"
              onClick={() => {
                setResult(null);
                setTodayWorkout([]);
                setCompletedExerciseIds([]);
                setPreviewExerciseId('');
              }}
              type="button"
            >
              Neues Workout starten
            </button>
            <button className="btn btn-ghost" onClick={() => navigate('/')} type="button">
              Zum Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="fade-up">
        <h1 className="page-title">Workout</h1>
      </div>

      <div className={`${styles.tabBar} fade-up-2`}>
        {MODES.map((entry) => (
          <button
            key={entry.id}
            className={`${styles.tabButton} ${mode === entry.id ? styles.tabButtonActive : ''}`}
            onClick={() => setMode(entry.id)}
            type="button"
          >
            {entry.label}
          </button>
        ))}
      </div>

      <div className={`${styles.summaryBar} card fade-up-2`}>
        <div className={styles.summaryInfo}>
          <span className={styles.summaryCount}>
            Heute im Workout: {todayWorkout.length} {todayWorkout.length === 1 ? 'Übung' : 'Übungen'}
          </span>
          <span className={styles.summaryDone}>
            Erledigt: {completedCount} / {todayWorkout.length}
          </span>
          <span className={styles.summaryPts}>+{totalPoints} Punkte</span>
          <span className={styles.summaryCalories}>ca. {totalCalories} kcal</span>
        </div>
        <button
          className="btn btn-primary"
          onClick={submitWorkout}
          disabled={submitting || todayWorkout.length === 0}
          type="button"
        >
          {submitting ? 'Speichern...' : 'Workout abschliessen'}
        </button>
      </div>

      {mode === 'today' ? (
        <div className={`${styles.todayLayout} fade-up-3`}>
          <section className={`card ${styles.plannerPanel}`}>
            <div className={styles.panelHeader}>
              <div>
                <span className={styles.panelEyebrow}>Heute</span>
                <h2 className={styles.panelTitle}>Heute im Workout</h2>
              </div>
            </div>

            {todayWorkout.length === 0 ? (
              <div className={styles.emptyStateCard}>
                <strong>Noch keine Übungen ausgewählt</strong>
              </div>
            ) : (
              <div className={styles.planList}>
                {todayWorkout.map((exercise) => {
                  const isPreview = previewExercise?.id === exercise.id;
                  const isCompleted = completedExerciseIds.includes(exercise.id);

                  return (
                    <div
                      key={exercise.id}
                      role="button"
                      tabIndex={0}
                      className={`${styles.planItem} ${isPreview ? styles.planItemActive : ''} ${isCompleted ? styles.planItemDone : ''}`}
                      onClick={() => setPreviewExerciseId(exercise.id)}
                      onKeyDown={(event) =>
                        handleCardKeyDown(event, () => setPreviewExerciseId(exercise.id))
                      }
                    >
                      <div
                        className={styles.planPreview}
                        style={{
                          backgroundImage: `linear-gradient(180deg, rgba(7, 11, 20, 0.08), rgba(7, 11, 20, 0.58)), url(${getYouTubeThumbnailUrl(exercise.videoUrl)})`,
                        }}
                      >
                        <span className={styles.previewBadge}>Video</span>
                        {isCompleted ? <span className={styles.planDonePill}>Erledigt</span> : null}
                      </div>

                      <div className={styles.planItemTop}>
                        <strong>{withUmlauts(exercise.name)}</strong>
                        <span className={styles.pointsText}>+{exercise.points}</span>
                      </div>

                      <p className={styles.planText}>{withUmlauts(exercise.description)}</p>

                      <div className={styles.libraryMeta}>
                        <span>{withUmlauts(exercise.prescription)}</span>
                        <span>{withUmlauts(exercise.equipment)}</span>
                        <span>ca. {exercise.caloriesBurned} kcal</span>
                      </div>

                      <div className={styles.planActions}>
                        <button
                          className="btn btn-ghost"
                          onClick={(event) => {
                            event.stopPropagation();
                            setPreviewExerciseId(exercise.id);
                          }}
                          type="button"
                        >
                          Video ansehen
                        </button>
                        <button
                          className={`${styles.doneToggle} ${isCompleted ? styles.doneToggleActive : ''}`}
                          onClick={(event) => {
                            event.stopPropagation();
                            toggleExerciseCompleted(exercise.id);
                          }}
                          type="button"
                        >
                          {isCompleted ? 'Als offen markieren' : 'Erledigt'}
                        </button>
                        <button
                          className={styles.removeButton}
                          onClick={(event) => {
                            event.stopPropagation();
                            removeExercise(exercise.id);
                          }}
                          type="button"
                        >
                          Entfernen
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          <aside className={styles.sideStack}>{renderPreviewCard()}</aside>
        </div>
      ) : null}

      {mode === 'build' ? (
        <div className={`${styles.plannerLayout} fade-up-3`}>
          <section className={`card ${styles.plannerPanel}`}>
            <div className={styles.panelHeader}>
              <div>
                <span className={styles.panelEyebrow}>Bibliothek</span>
                <h2 className={styles.panelTitle}>Übungen auswählen</h2>
              </div>
            </div>

            <div className={styles.muscleFilterRow}>
              {MUSCLE_FILTERS.map((filter) => (
                <button
                  key={filter.label}
                  className={`${styles.muscleFilter} ${selectedMuscleFilter === filter.id ? styles.muscleFilterActive : ''}`}
                  onClick={() => setSelectedMuscleFilter(filter.id)}
                  type="button"
                >
                  {filter.label}
                </button>
              ))}
            </div>

            <div className={styles.libraryGrid}>
              {filteredCatalog.map((exercise) => {
                const isAdded = todayWorkout.some((entry) => entry.id === exercise.id);
                const isPreview = previewExercise?.id === exercise.id;

                return (
                  <div
                    key={exercise.id}
                    role="button"
                    tabIndex={0}
                    className={`${styles.libraryCard} ${isAdded ? styles.libraryCardActive : ''} ${isPreview ? styles.previewSelectedCard : ''}`}
                    onClick={() => setPreviewExerciseId(exercise.id)}
                    onKeyDown={(event) =>
                      handleCardKeyDown(event, () => setPreviewExerciseId(exercise.id))
                    }
                  >
                    <div
                      className={styles.videoPreview}
                      style={{
                        backgroundImage: `linear-gradient(180deg, rgba(7, 11, 20, 0.06), rgba(7, 11, 20, 0.52)), url(${getYouTubeThumbnailUrl(exercise.videoUrl)})`,
                      }}
                    >
                      <span className={styles.previewBadge}>Video</span>
                    </div>

                    <h3>{withUmlauts(exercise.name)}</h3>
                    <p>{withUmlauts(exercise.description)}</p>

                    <div className={styles.libraryMeta}>
                      <span>{CATEGORY_LABELS[exercise.category]}</span>
                      <span>{DIFFICULTY_LABELS[exercise.difficulty]}</span>
                      <span>ca. {exercise.caloriesBurned} kcal</span>
                    </div>

                    <div className={styles.cardActions}>
                      <button
                        className="btn btn-ghost"
                        onClick={(event) => {
                          event.stopPropagation();
                          setPreviewExerciseId(exercise.id);
                        }}
                        type="button"
                      >
                        Video ansehen
                      </button>
                      <button
                        className="btn btn-primary"
                        onClick={(event) => {
                          event.stopPropagation();
                          addExercise(exercise);
                        }}
                        disabled={isAdded}
                        type="button"
                      >
                        {isAdded ? 'Schon drin' : 'Hinzufügen'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <aside className={styles.sideStack}>{renderPreviewCard()}</aside>
        </div>
      ) : null}

      {mode === 'generate' ? (
        <div className={`${styles.plannerLayout} fade-up-3`}>
          <section className={`card ${styles.planCard}`}>
            <div className={styles.generatedHeader}>
              <div>
                <span className={styles.panelEyebrow}>Generator</span>
                <h2 className={styles.generatedTitle}>Push Day, Pull Day oder Full Body</h2>
              </div>
            </div>

            <div className={styles.templateGrid}>
              {WORKOUT_TEMPLATES.map((template) => (
                <button
                  key={template.id}
                  className={`${styles.templateCard} ${selectedTemplate.id === template.id ? styles.templateCardActive : ''}`}
                  onClick={() => setSelectedTemplateId(template.id)}
                  type="button"
                >
                  <h3>{template.label}</h3>
                  <p>{withUmlauts(template.description)}</p>
                  <div className={styles.targetTags}>
                    {template.targetMuscles.map((muscle) => (
                      <span key={muscle} className={styles.targetTag}>
                        {MUSCLE_LABELS[muscle]}
                      </span>
                    ))}
                  </div>
                </button>
              ))}
            </div>

            <div className={styles.generatedHeader}>
              <div>
                <span className={styles.panelEyebrow}>Übungen</span>
                <h2 className={styles.generatedTitle}>{selectedTemplate.label}</h2>
              </div>
              <span className={styles.generatedCount}>{generatedExercises.length} Übungen</span>
            </div>

            <div className={styles.generatedGrid}>
              {generatedExercises.map((exercise) => {
                const isPreview = previewExercise?.id === exercise.id;

                return (
                  <div
                    key={exercise.id}
                    role="button"
                    tabIndex={0}
                    className={`${styles.generatedCard} ${isPreview ? styles.previewSelectedCard : ''}`}
                    onClick={() => setPreviewExerciseId(exercise.id)}
                    onKeyDown={(event) =>
                      handleCardKeyDown(event, () => setPreviewExerciseId(exercise.id))
                    }
                  >
                    <div
                      className={styles.videoPreview}
                      style={{
                        backgroundImage: `linear-gradient(180deg, rgba(7, 11, 20, 0.06), rgba(7, 11, 20, 0.52)), url(${getYouTubeThumbnailUrl(exercise.videoUrl)})`,
                      }}
                    >
                      <span className={styles.previewBadge}>Video</span>
                    </div>

                    <strong>{withUmlauts(exercise.name)}</strong>
                    <p>{withUmlauts(exercise.prescription)}</p>

                    <div className={styles.libraryMeta}>
                      <span>{exercise.durationSec}s</span>
                      <span>ca. {exercise.caloriesBurned} kcal</span>
                    </div>

                    <div className={styles.cardActions}>
                      <button
                        className="btn btn-ghost"
                        onClick={(event) => {
                          event.stopPropagation();
                          setPreviewExerciseId(exercise.id);
                        }}
                        type="button"
                      >
                        Video ansehen
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <aside className={styles.sideStack}>
            {renderPreviewCard()}

            <div className={`card ${styles.planCard}`}>
              <div className={styles.generatedHeader}>
                <div>
                  <span className={styles.panelEyebrow}>Plan übernehmen</span>
                  <h2 className={styles.generatedTitle}>{selectedTemplate.label}</h2>
                </div>
              </div>

              <div className={styles.targetTags}>
                {selectedTemplate.targetMuscles.map((muscle) => (
                  <span key={muscle} className={styles.targetTag}>
                    {MUSCLE_LABELS[muscle]}
                  </span>
                ))}
              </div>

              <div className={styles.planActions}>
                <button className="btn btn-primary" onClick={applyTemplate} type="button">
                  Plan ins heutige Workout übernehmen
                </button>
              </div>
            </div>
          </aside>
        </div>
      ) : null}
    </div>
  );
}
