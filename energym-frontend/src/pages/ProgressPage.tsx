import { useEffect, useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { api } from '../api';
import { ProgressDay, Workout } from '../types';
import styles from './ProgressPage.module.css';

function buildLastSevenDays(progress: ProgressDay[]) {
  const map = new Map(progress.map((entry) => [entry.day, entry]));
  const days: Array<ProgressDay & { label: string }> = [];

  for (let offset = 6; offset >= 0; offset -= 1) {
    const date = new Date();
    date.setDate(date.getDate() - offset);
    const key = date.toISOString().slice(0, 10);
    const entry = map.get(key);

    days.push({
      day: key,
      label: date.toLocaleDateString('de-CH', { weekday: 'short' }),
      workouts: entry?.workouts ?? 0,
      points: entry?.points ?? 0,
    });
  }

  return days;
}

export function ProgressPage() {
  const [progress, setProgress] = useState<ProgressDay[]>([]);
  const [history, setHistory] = useState<Workout[]>([]);

  useEffect(() => {
    Promise.all([api.users.progress(), api.workouts.history()])
      .then(([progressData, historyData]) => {
        setProgress(progressData);
        setHistory(historyData);
      })
      .catch(() => {});
  }, []);

  const totalWorkouts = history.length;
  const totalPoints = history.reduce((sum, workout) => sum + workout.total_points, 0);
  const bestDay = progress.reduce<ProgressDay | null>(
    (best, day) => (!best || day.points > best.points ? day : best),
    null,
  );
  const activeDays = progress.filter((day) => day.workouts > 0).length;
  const lastSevenDays = useMemo(() => buildLastSevenDays(progress), [progress]);
  const weeklyPoints = lastSevenDays.reduce((sum, day) => sum + day.points, 0);
  const weeklyWorkouts = lastSevenDays.reduce((sum, day) => sum + day.workouts, 0);
  const workoutGoalProgress = Math.min(100, Math.round((weeklyWorkouts / 4) * 100));
  const pointGoalProgress = Math.min(100, Math.round((weeklyPoints / 220) * 100));

  const chartData = progress.map((entry) => ({
    day: entry.day.slice(5),
    Punkte: entry.points,
    Workouts: entry.workouts,
  }));

  return (
    <div className="page">
      <section className={`${styles.hero} fade-up`}>
        <div className={styles.heroPanel}>
          <span className={styles.eyebrow}>Fortschritt</span>
          <h1 className="page-title">Motivation sichtbar machen</h1>
          <p className={`page-subtitle ${styles.heroSubtitle}`}>
            Weniger Chaos, mehr Signal: deine Entwicklung, Trends und die wichtigsten Ziele an
            einem Ort.
          </p>

          <div className={styles.heroMetaRow}>
            <span>30-Tage-Übersicht</span>
            <span>{activeDays} aktive Tage</span>
          </div>
        </div>

        <div className={`card ${styles.heroPanel}`}>
          <span className={styles.metaLabel}>Momentum</span>
          <strong>{weeklyPoints}</strong>
          <p>Punkte in den letzten sieben Tagen. Je konstanter du trainierst, desto klarer steigt das hier.</p>
        </div>
      </section>

      <section className={`${styles.metricGrid} fade-up-2`}>
        <div className={`card ${styles.metricCard}`}>
          <span className={styles.metaLabel}>Gesamt-Workouts</span>
          <strong>{totalWorkouts}</strong>
          <p>Alle bisher gespeicherten Einheiten.</p>
        </div>
        <div className={`card ${styles.metricCard}`}>
          <span className={styles.metaLabel}>Gesamtpunkte</span>
          <strong>{totalPoints}</strong>
          <p>Deine gesammelte Leistung im System.</p>
        </div>
        <div className={`card ${styles.metricCard}`}>
          <span className={styles.metaLabel}>Bester Tag</span>
          <strong>{bestDay?.points ?? 0}</strong>
          <p>{bestDay ? `Am ${new Date(bestDay.day).toLocaleDateString('de-CH')}` : 'Noch kein Trainingstag'}</p>
        </div>
        <div className={`card ${styles.metricCard}`}>
          <span className={styles.metaLabel}>Diese Woche</span>
          <strong>{weeklyWorkouts}</strong>
          <p>Workouts in den letzten sieben Tagen.</p>
        </div>
      </section>

      <section className={`${styles.mainGrid} fade-up-3`}>
        <div>
          <div className={`card ${styles.chartCard}`}>
            <div className={styles.cardHeader}>
              <div>
                <span className={styles.metaLabel}>Trend</span>
                <h2>Punkteverlauf</h2>
              </div>
              <span className={styles.headerPill}>Letzte 30 Tage</span>
            </div>

            {chartData.length === 0 ? (
              <div className={styles.emptyState}>Noch keine Daten vorhanden. Starte zuerst ein Workout.</div>
            ) : (
              <>
                <div style={{ width: '100%', height: 280 }}>
                  <ResponsiveContainer>
                    <AreaChart data={chartData} margin={{ top: 18, right: 12, left: -22, bottom: 0 }}>
                      <defs>
                        <linearGradient id="progress-fill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.32} />
                          <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid stroke="rgba(148, 163, 184, 0.14)" vertical={false} />
                      <XAxis dataKey="day" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
                      <Tooltip
                        contentStyle={{
                          background: 'rgba(7, 11, 20, 0.92)',
                          border: '1px solid rgba(148, 163, 184, 0.16)',
                          borderRadius: '16px',
                          color: '#f8fafc',
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="Punkte"
                        stroke="#3b82f6"
                        strokeWidth={2.8}
                        fill="url(#progress-fill)"
                        dot={false}
                        activeDot={{ r: 5, fill: '#3b82f6' }}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>

                <div className={styles.chartStats}>
                  <div className={styles.chartStat}>
                    <span className={styles.metaLabel}>Wochenpunkte</span>
                    <strong>{weeklyPoints}</strong>
                    <p>Das ist dein aktueller Druck über die letzten sieben Tage.</p>
                  </div>
                  <div className={styles.chartStat}>
                    <span className={styles.metaLabel}>Aktive Tage</span>
                    <strong>{activeDays}</strong>
                    <p>Wie häufig du in den letzten 30 Tagen wirklich trainiert hast.</p>
                  </div>
                </div>
              </>
            )}
          </div>

          <div className={styles.weekSection}>
            <div className={`card ${styles.weekCard}`}>
              <div className={styles.cardHeader}>
                <div>
                  <span className={styles.metaLabel}>Letzte 7 Tage</span>
                  <h2>Wochenübersicht</h2>
                </div>
              </div>

              <div className={styles.weekGrid}>
                {lastSevenDays.map((day) => {
                  const fill = Math.min(100, Math.round((day.points / 60) * 100));
                  const isActive = day.workouts > 0;

                  return (
                    <div
                      key={day.day}
                      className={`${styles.dayCard} ${isActive ? styles.dayCardActive : ''}`}
                    >
                      <div className={styles.dayHeader}>
                        <strong>{day.label}</strong>
                        <span>{new Date(day.day).toLocaleDateString('de-CH', { day: '2-digit', month: '2-digit' })}</span>
                      </div>

                      <div>
                        <div className={styles.dayPoints}>{day.points}</div>
                        <p>{day.workouts} Workouts</p>
                      </div>

                      <div className={styles.dayMeter}>
                        <div className={styles.dayMeterFill} style={{ width: `${fill}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        <div>
          <div className={`card ${styles.goalCard}`}>
            <div className={styles.cardHeader}>
              <div>
                <span className={styles.metaLabel}>Ziele</span>
                <h2>Diese Woche</h2>
              </div>
            </div>

            <div className={styles.goalGrid}>
              <div className={styles.goalTile}>
                <div className={styles.goalRing} style={{ ['--progress' as string]: `${workoutGoalProgress}%` }}>
                  <div className={styles.goalRingInner}>
                    <strong>{workoutGoalProgress}%</strong>
                    <span>Workouts</span>
                  </div>
                </div>
                <div className={styles.goalCopy}>
                  <strong>4 Workouts als Wochenziel</strong>
                  <p>{weeklyWorkouts} von 4 Einheiten bereits geschafft.</p>
                </div>
              </div>

              <div className={styles.goalTile}>
                <div className={styles.goalRing} style={{ ['--progress' as string]: `${pointGoalProgress}%` }}>
                  <div className={styles.goalRingInner}>
                    <strong>{pointGoalProgress}%</strong>
                    <span>Punkte</span>
                  </div>
                </div>
                <div className={styles.goalCopy}>
                  <strong>220 Punkte als Wochenmarke</strong>
                  <p>{weeklyPoints} Punkte gesammelt. Gute Orientierung für konstanten Fortschritt.</p>
                </div>
              </div>
            </div>

            <div className={styles.summaryList}>
              <div className={styles.summaryRow}>
                <span>Stärkster Trainingstag</span>
                <strong>{bestDay?.points ?? 0} Punkte</strong>
              </div>
              <div className={styles.summaryRow}>
                <span>Aktive Tage in 30 Tagen</span>
                <strong>{activeDays}</strong>
              </div>
              <div className={styles.summaryRow}>
                <span>Letzte 7 Tage</span>
                <strong>{weeklyWorkouts} Workouts</strong>
              </div>
            </div>
          </div>

          <div className={styles.historySection}>
            <div className={`card ${styles.historyCard}`}>
              <div className={styles.cardHeader}>
                <div>
                  <span className={styles.metaLabel}>Verlauf</span>
                  <h2>Letzte Workouts</h2>
                </div>
              </div>

              {history.length === 0 ? (
                <div className={styles.emptyState}>Noch keine Workouts gespeichert.</div>
              ) : (
                <div className={styles.historyList}>
                  {history.slice(0, 5).map((workout) => (
                    <div key={workout.id} className={styles.historyRow}>
                      <div>
                        <strong>
                          {new Date(workout.completed_at).toLocaleDateString('de-CH', {
                            weekday: 'short',
                            day: '2-digit',
                            month: 'short',
                          })}
                        </strong>
                        <p>{workout.exercises || 'Keine Übungsliste gespeichert'}</p>
                      </div>
                      <span>+{workout.total_points}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
