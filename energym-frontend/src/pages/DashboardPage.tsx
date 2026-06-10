import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { CosmeticAvatar } from '../components/CosmeticAvatar';
import { CosmeticTitleBadge } from '../components/CosmeticTitleBadge';
import { useAuth } from '../context/AuthContext';
import {
  CosmeticItem,
  getCosmeticItem,
  getSpendableCosmeticPoints,
  getSpentCosmeticPoints,
  readCosmeticInventory,
  writeCosmeticInventory,
} from '../features/cosmetics';
import { ProgressDay, Workout } from '../types';
import { withUmlauts } from './exerciseExplorerData';
import styles from './DashboardPage.module.css';

type WheelState = {
  usedSpins: number;
  lastResultLabel: string | null;
  rotation: number;
};

type WheelSegment = {
  shortLabel: string;
  fullLabel: string;
  accent: string;
  kind: 'none' | 'cosmetic' | 'points';
  cosmeticId?: string;
  pointsAmount?: number;
};

const LEVEL_WHEEL_SEGMENTS: WheelSegment[] = [
  { shortLabel: 'Neon', fullLabel: 'Neon Pulse', accent: '#38bdf8', kind: 'cosmetic', cosmeticId: 'frame-neon-pulse' },
  { shortLabel: '+80', fullLabel: '+80 Shop-Punkte', accent: '#f59e0b', kind: 'points', pointsAmount: 80 },
  { shortLabel: 'Streak', fullLabel: 'Streak Hunter', accent: '#22c55e', kind: 'cosmetic', cosmeticId: 'title-streak-hunter' },
  { shortLabel: 'Leer', fullLabel: 'Leeres Feld', accent: '#334155', kind: 'none' },
  { shortLabel: 'Carbon', fullLabel: 'Carbon Steel', accent: '#94a3b8', kind: 'cosmetic', cosmeticId: 'frame-carbon-steel' },
  { shortLabel: '+150', fullLabel: '+150 Shop-Punkte', accent: '#f97316', kind: 'points', pointsAmount: 150 },
  { shortLabel: 'Toxic', fullLabel: 'Toxic King', accent: '#84cc16', kind: 'cosmetic', cosmeticId: 'crown-toxic-king' },
  { shortLabel: 'Leer', fullLabel: 'Leeres Feld', accent: '#1e293b', kind: 'none' },
  { shortLabel: 'Apex', fullLabel: 'Apex Mode', accent: '#a855f7', kind: 'cosmetic', cosmeticId: 'title-apex-mode' },
  { shortLabel: 'Krone', fullLabel: 'Gold Peak', accent: '#fbbf24', kind: 'cosmetic', cosmeticId: 'crown-gold-peak' },
  { shortLabel: '+250', fullLabel: '+250 Shop-Punkte', accent: '#06b6d4', kind: 'points', pointsAmount: 250 },
];

function calculateStreak(progress: ProgressDay[]) {
  const activeDays = new Set(progress.filter((day) => day.workouts > 0).map((day) => day.day));

  if (activeDays.size === 0) {
    return 0;
  }

  let streak = 0;
  const cursor = new Date();

  for (let index = 0; index < 32; index += 1) {
    const dayKey = cursor.toISOString().slice(0, 10);

    if (activeDays.has(dayKey)) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
      continue;
    }

    if (index === 0) {
      cursor.setDate(cursor.getDate() - 1);
      continue;
    }

    break;
  }

  return streak;
}

function getWheelStorageKey(userId: number) {
  return `energym_level_wheel_${userId}`;
}

function readWheelState(userId: number): WheelState {
  try {
    const raw = localStorage.getItem(getWheelStorageKey(userId));
    if (!raw) {
      return { usedSpins: 0, lastResultLabel: null, rotation: 0 };
    }

    const parsed = JSON.parse(raw) as Partial<WheelState>;
    return {
      usedSpins: typeof parsed.usedSpins === 'number' ? parsed.usedSpins : 0,
      lastResultLabel: typeof parsed.lastResultLabel === 'string' ? parsed.lastResultLabel : null,
      rotation: typeof parsed.rotation === 'number' ? parsed.rotation : 0,
    };
  } catch {
    return { usedSpins: 0, lastResultLabel: null, rotation: 0 };
  }
}

function writeWheelState(userId: number, state: WheelState) {
  localStorage.setItem(getWheelStorageKey(userId), JSON.stringify(state));
}

function polarToCartesian(cx: number, cy: number, radius: number, angleInDegrees: number) {
  const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180.0;

  return {
    x: cx + radius * Math.cos(angleInRadians),
    y: cy + radius * Math.sin(angleInRadians),
  };
}

function describeDonutSlice(
  cx: number,
  cy: number,
  innerRadius: number,
  outerRadius: number,
  startAngle: number,
  endAngle: number,
) {
  const startOuter = polarToCartesian(cx, cy, outerRadius, endAngle);
  const endOuter = polarToCartesian(cx, cy, outerRadius, startAngle);
  const startInner = polarToCartesian(cx, cy, innerRadius, endAngle);
  const endInner = polarToCartesian(cx, cy, innerRadius, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';

  return [
    `M ${startOuter.x} ${startOuter.y}`,
    `A ${outerRadius} ${outerRadius} 0 ${largeArcFlag} 0 ${endOuter.x} ${endOuter.y}`,
    `L ${endInner.x} ${endInner.y}`,
    `A ${innerRadius} ${innerRadius} 0 ${largeArcFlag} 1 ${startInner.x} ${startInner.y}`,
    'Z',
  ].join(' ');
}

export function DashboardPage() {
  const { user, refreshUser } = useAuth();
  const [history, setHistory] = useState<Workout[]>([]);
  const [progress, setProgress] = useState<ProgressDay[]>([]);
  const [wheelState, setWheelState] = useState<WheelState>({
    usedSpins: 0,
    lastResultLabel: null,
    rotation: 0,
  });
  const [spinning, setSpinning] = useState(false);

  useEffect(() => {
    refreshUser();
    Promise.all([api.workouts.history(), api.users.progress()])
      .then(([historyData, progressData]) => {
        setHistory(historyData);
        setProgress(progressData);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!user) {
      return;
    }

    setWheelState(readWheelState(user.id));
  }, [user?.id]);

  if (!user) {
    return null;
  }

  const inventory = readCosmeticInventory(user.id);
  const streak = calculateStreak(progress);
  const weeklyGoal = 4;
  const levelProgress = Math.min(100, Math.round((user.pointsInCurrentLevel / 100) * 100));
  const weeklyGoalProgress = Math.min(100, Math.round((user.stats.workoutsThisWeek / weeklyGoal) * 100));
  const trainedToday = progress.some(
    (entry) => entry.day === new Date().toISOString().slice(0, 10) && entry.workouts > 0,
  );
  const completedExercises = history.reduce((sum, workout) => {
    const list = workout.exercises?.split(',').map((entry) => entry.trim()).filter(Boolean) ?? [];
    return sum + list.length;
  }, 0);
  const recentWorkouts = history.slice(0, 2);
  const equippedFrame = getCosmeticItem(inventory.equippedFrameId);
  const equippedTitle = getCosmeticItem(inventory.equippedTitleId);
  const spendablePoints = getSpendableCosmeticPoints(user.points, inventory);
  const spentPoints = getSpentCosmeticPoints(inventory);
  const bonusPoints = inventory.bonusPoints;
  const superItemOwned = inventory.ownedItemIds.includes('crown-omega-supreme');
  const totalUnlockedSpins = Math.max(0, user.level - 1);
  const availableSpins = Math.max(0, totalUnlockedSpins - wheelState.usedSpins);

  const handleSpin = () => {
    if (availableSpins <= 0 || spinning) {
      return;
    }

    const index = Math.floor(Math.random() * LEVEL_WHEEL_SEGMENTS.length);
    const segment = LEVEL_WHEEL_SEGMENTS[index];
    const segmentAngle = 360 / LEVEL_WHEEL_SEGMENTS.length;
    const nextRotation = wheelState.rotation + 1440 + (360 - index * segmentAngle - segmentAngle / 2);
    const nextState: WheelState = {
      usedSpins: wheelState.usedSpins + 1,
      lastResultLabel: segment.fullLabel,
      rotation: nextRotation,
    };

    setSpinning(true);
    setWheelState(nextState);
    writeWheelState(user.id, nextState);

    window.setTimeout(() => {
      const latestInventory = readCosmeticInventory(user.id);

      if (segment.kind === 'points' && segment.pointsAmount) {
        writeCosmeticInventory(user.id, {
          ...latestInventory,
          bonusPoints: latestInventory.bonusPoints + segment.pointsAmount,
        });
      }

      if (segment.kind === 'cosmetic' && segment.cosmeticId) {
        if (latestInventory.ownedItemIds.includes(segment.cosmeticId)) {
          writeCosmeticInventory(user.id, {
            ...latestInventory,
            bonusPoints: latestInventory.bonusPoints + 40,
          });
        } else {
          const rewardItem = getCosmeticItem(segment.cosmeticId) as CosmeticItem;
          const nextInventory = {
            ...latestInventory,
            ownedItemIds: [...latestInventory.ownedItemIds, rewardItem.id],
            equippedFrameId:
              rewardItem.kind === 'frame' && !latestInventory.equippedFrameId
                ? rewardItem.id
                : latestInventory.equippedFrameId,
            equippedTitleId:
              rewardItem.kind === 'title' && !latestInventory.equippedTitleId
                ? rewardItem.id
                : latestInventory.equippedTitleId,
            equippedCrownId:
              rewardItem.kind === 'crown' && !latestInventory.equippedCrownId
                ? rewardItem.id
                : latestInventory.equippedCrownId,
            bonusPoints: latestInventory.bonusPoints,
          };

          writeCosmeticInventory(user.id, nextInventory);
          api.users
            .updateCosmetics({
              equippedFrameId: nextInventory.equippedFrameId,
              equippedTitleId: nextInventory.equippedTitleId,
              equippedCrownId: nextInventory.equippedCrownId,
            })
            .then(() => refreshUser())
            .catch(() => {});
        }
      }

      setSpinning(false);
    }, 1550);
  };

  return (
    <div className="page">
      <section className={`${styles.hero} fade-up`}>
        <div className={styles.heroCopy}>
          <span className={styles.eyebrow}>Dashboard</span>
          <h1 className="page-title">Heute klar im Blick, {user.username}</h1>

          <div className={styles.heroActions}>
            <Link to={trainedToday ? '/progress' : '/workout'} className="btn btn-primary">
              {trainedToday ? 'Fortschritt ansehen' : 'Workout starten'}
            </Link>
            <Link to="/shop" className="btn btn-ghost">
              Shop öffnen
            </Link>
          </div>
        </div>

        <div className={styles.focusCard}>
          <div className={styles.focusTop}>
            <span className={styles.metaLabel}>Tagesstatus</span>
            <strong>{trainedToday ? 'Training erledigt' : 'Bereit für dein Workout'}</strong>
          </div>

          <div className={styles.progressStack}>
            <div className={styles.progressRow}>
              <div className={styles.progressHeader}>
                <span>Wochenziel</span>
                <strong>
                  {user.stats.workoutsThisWeek} / {weeklyGoal}
                </strong>
              </div>
              <div className={styles.track}>
                <div className={styles.fill} style={{ width: `${weeklyGoalProgress}%` }} />
              </div>
            </div>

            <div className={styles.progressRow}>
              <div className={styles.progressHeader}>
                <span>Level-Fortschritt</span>
                <strong>{levelProgress}%</strong>
              </div>
              <div className={styles.track}>
                <div className={styles.fill} style={{ width: `${levelProgress}%` }} />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className={`${styles.statsStrip} fade-up-2`}>
        <div className={`card ${styles.statCard}`}>
          <span className={styles.metaLabel}>Gesamtpunkte</span>
          <strong>{user.points}</strong>
        </div>

        <div className={`card ${styles.statCard}`}>
          <span className={styles.metaLabel}>Streak</span>
          <strong>{streak} Tage</strong>
        </div>

        <div className={`card ${styles.statCard}`}>
          <span className={styles.metaLabel}>Übungen gesamt</span>
          <strong>{completedExercises}</strong>
        </div>
      </section>

      <section className={`${styles.contentGrid} fade-up-3`}>
        <div className={styles.mainStack}>
          <div className={`card ${styles.mainCard}`}>
            <div className={styles.cardHeader}>
              <div>
                <span className={styles.metaLabel}>Verlauf</span>
                <h2>Letzte Workouts</h2>
              </div>
            </div>

            {recentWorkouts.length === 0 ? (
              <div className={styles.emptyState}>Noch keine gespeicherten Workouts vorhanden.</div>
            ) : (
              <div className={styles.historyList}>
                {recentWorkouts.map((workout) => (
                  <div key={workout.id} className={styles.historyRow}>
                    <div>
                      <strong>
                        {new Date(workout.completed_at).toLocaleDateString('de-CH', {
                          weekday: 'short',
                          day: '2-digit',
                          month: 'short',
                        })}
                      </strong>
                      <p>{workout.exercises ? withUmlauts(workout.exercises) : 'Keine Übungsliste gespeichert'}</p>
                    </div>
                    <span>+{workout.total_points}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className={`card ${styles.wheelCard}`}>
            <div className={styles.cardHeader}>
              <div>
                <span className={styles.metaLabel}>Level-Rad</span>
                <h2>Mehr Gewinne und mehr Style</h2>
              </div>
            </div>

            <div className={styles.wheelLayout}>
              <div className={styles.wheelWrap}>
                <div className={styles.wheelPointer} />
                <div
                  className={styles.wheelSvgWrap}
                  style={{ transform: `rotate(${wheelState.rotation}deg)` }}
                >
                  <svg viewBox="0 0 320 320" className={styles.wheelSvg} aria-hidden="true">
                    {LEVEL_WHEEL_SEGMENTS.map((segment, index) => {
                      const angle = 360 / LEVEL_WHEEL_SEGMENTS.length;
                      const startAngle = index * angle;
                      const endAngle = startAngle + angle;
                      const path = describeDonutSlice(160, 160, 54, 144, startAngle, endAngle);
                      const midAngle = startAngle + angle / 2;
                      const labelPosition = polarToCartesian(160, 160, 104, midAngle);

                      return (
                        <g key={`${segment.shortLabel}-${index}`}>
                          <path
                            d={path}
                            fill={segment.accent}
                            stroke="rgba(255,255,255,0.08)"
                            strokeWidth="2"
                          />
                          <text
                            x={labelPosition.x}
                            y={labelPosition.y}
                            fill="#ffffff"
                            fontSize="11"
                            fontWeight="800"
                            textAnchor="middle"
                            dominantBaseline="middle"
                            transform={`rotate(${midAngle - 90} ${labelPosition.x} ${labelPosition.y})`}
                          >
                            {segment.shortLabel}
                          </text>
                        </g>
                      );
                    })}
                    <circle cx="160" cy="160" r="48" fill="rgba(7, 17, 31, 0.96)" />
                    <circle cx="160" cy="160" r="16" fill="var(--accent)" opacity="0.9" />
                  </svg>
                </div>
              </div>

              <div className={styles.wheelInfo}>
                <div className={styles.wheelPills}>
                  <span className={styles.wheelPill}>Level {user.level}</span>
                  <span className={styles.wheelPill}>{availableSpins} Drehungen frei</span>
                </div>

                <div className={styles.wheelLegend}>
                  {LEVEL_WHEEL_SEGMENTS.filter((segment) => segment.kind !== 'none').map((segment) => (
                    <span key={segment.fullLabel} className={styles.legendItem}>
                      <span className={styles.legendDot} style={{ background: segment.accent }} />
                      {segment.fullLabel}
                    </span>
                  ))}
                </div>

                <p className={styles.wheelText}>
                  Das Rad kann jetzt Rahmen, Titel, Kronen und zusätzliche Shop-Punkte geben.
                  Leere Felder bleiben drin, aber echte Gewinne sind jetzt klar stärker vertreten.
                </p>
                <p className={styles.wheelResult}>
                  Letztes Feld: <strong>{wheelState.lastResultLabel ?? 'Noch nicht gedreht'}</strong>
                </p>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleSpin}
                  disabled={availableSpins <= 0 || spinning}
                >
                  {spinning ? 'Dreht...' : 'Glücksrad drehen'}
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className={styles.sideStack}>
          <div className={`card ${styles.sideCard}`}>
            <div className={styles.cardHeader}>
              <div>
                <span className={styles.metaLabel}>Nächster sinnvoller Schritt</span>
                <h2>Direkt weitermachen</h2>
              </div>
            </div>

            <div className={styles.quickList}>
              <Link to="/workout" className={styles.quickLink}>
                <strong>Workout bauen</strong>
              </Link>
              <Link to="/exercises" className={styles.quickLink}>
                <strong>Übungen verstehen</strong>
              </Link>
              <Link to="/shop" className={styles.quickLink}>
                <strong>Kosmetik freischalten</strong>
              </Link>
            </div>
          </div>

          <div className={`card ${styles.rewardCard}`}>
            <div className={styles.rewardHeader}>
              <div>
                <span className={styles.metaLabel}>Style-Shop</span>
                <h2>Nur der direkte Weg in den Shop</h2>
              </div>
              <div className={styles.rewardBalance}>
                <span>Verfügbar</span>
                <strong>{spendablePoints}</strong>
              </div>
            </div>

            <div className={styles.shopStatus}>
              <CosmeticAvatar
                imageUrl={user.profile_image}
                name={user.username}
                size={64}
                shape="rounded"
                frameId={inventory.equippedFrameId}
                crownId={inventory.equippedCrownId}
              />
              <div className={styles.shopStatusCopy}>
                <strong>{equippedFrame?.title ?? 'Kein Rahmen aktiv'}</strong>
                <CosmeticTitleBadge titleId={inventory.equippedTitleId} />
                <p>
                  {equippedFrame || equippedTitle
                    ? 'Dein aktueller Look ist schon im Ranking und Profil sichtbar.'
                    : 'Kaufe oder gewinne deinen ersten Look und zeige ihn direkt im Ranking.'}
                </p>
              </div>
            </div>

            <div className={styles.rewardSummaryGrid}>
              <div className={styles.rewardSummaryTile}>
                <span>Shop-Bonus</span>
                <strong>{bonusPoints}</strong>
              </div>
              <div className={styles.rewardSummaryTile}>
                <span>Freigeschaltet</span>
                <strong>{inventory.ownedItemIds.length}</strong>
              </div>
              <div className={styles.rewardSummaryTile}>
                <span>Investiert</span>
                <strong>{spentPoints}</strong>
              </div>
            </div>

            <div className={styles.rewardSummary}>
              <span>{superItemOwned ? 'Super-Item schon gesichert' : 'Im Shop wartet ein Super-Item für 1000 Punkte'}</span>
              <span>Öffne den Shop, wenn du deinen Look wirklich ändern willst</span>
            </div>

            <Link to="/shop" className="btn btn-primary">
              Zum Kosmetik-Shop
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
