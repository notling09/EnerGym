import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api';
import { CosmeticAvatar } from '../components/CosmeticAvatar';
import { CosmeticTitleBadge } from '../components/CosmeticTitleBadge';
import { useAuth } from '../context/AuthContext';
import { readCosmeticInventory } from '../features/cosmetics';
import { PublicProfile } from '../types';
import styles from './PlayerProfilePage.module.css';

export function PlayerProfilePage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [profile, setProfile] = useState<PublicProfile | null>(null);

  useEffect(() => {
    const numericId = Number(id);

    if (!Number.isInteger(numericId) || numericId <= 0) {
      setProfile(null);
      return;
    }

    api.users.profile(numericId).then(setProfile).catch(() => setProfile(null));
  }, [id]);

  const activeRate = useMemo(() => {
    if (!profile) {
      return 0;
    }

    return Math.min(100, Math.round((profile.stats.workoutsLast7Days / 4) * 100));
  }, [profile]);

  if (!profile) {
    return (
      <div className="page">
        <div className={`card ${styles.emptyState}`}>Profil konnte nicht geladen werden.</div>
      </div>
    );
  }

  const localInventory = profile.id === user?.id ? readCosmeticInventory(user.id) : null;
  const frameId = profile.equippedFrameId ?? localInventory?.equippedFrameId ?? null;
  const titleId = profile.equippedTitleId ?? localInventory?.equippedTitleId ?? null;
  const crownId = profile.equippedCrownId ?? localInventory?.equippedCrownId ?? null;

  return (
    <div className="page">
      <section className={`${styles.hero} fade-up`}>
        <div className={styles.identityBlock}>
          <CosmeticAvatar
            imageUrl={profile.profile_image}
            name={profile.username}
            size={104}
            shape="rounded"
            frameId={frameId}
            crownId={crownId}
          />

          <div className={styles.identityCopy}>
            <span className={styles.eyebrow}>Profil</span>
            <h1 className="page-title">{profile.username}</h1>
            <p className={`page-subtitle ${styles.heroSubtitle}`}>
              Öffentliche Ansicht mit den wichtigsten Kennzahlen aus Training, Aktivität und Ranking.
            </p>

            <div className={styles.badges}>
              <span className={styles.badgeAccent}>#{profile.rank} im Ranking</span>
              <span className={styles.badge}>Level {profile.level}</span>
              <span className={styles.badge}>{profile.points} Punkte</span>
              <CosmeticTitleBadge titleId={titleId} />
            </div>
          </div>
        </div>

        <div className={styles.heroActions}>
          <Link to="/leaderboard" className="btn btn-ghost">
            Zurück zum Ranking
          </Link>
        </div>
      </section>

      <section className={`${styles.statsGrid} fade-up-2`}>
        <div className={`card ${styles.statCard}`}>
          <span className={styles.metaLabel}>Punkte</span>
          <strong>{profile.points}</strong>
          <p>Gesamtleistung, die aktuell im Ranking zählt.</p>
        </div>
        <div className={`card ${styles.statCard}`}>
          <span className={styles.metaLabel}>Workouts gesamt</span>
          <strong>{profile.stats.totalWorkouts}</strong>
          <p>Alle bisher gespeicherten Einheiten.</p>
        </div>
        <div className={`card ${styles.statCard}`}>
          <span className={styles.metaLabel}>Letzte 7 Tage</span>
          <strong>{profile.stats.pointsLast7Days}</strong>
          <p>Punkte in der letzten Woche.</p>
        </div>
      </section>

      <section className={`${styles.contentGrid} fade-up-3`}>
        <div className={`card ${styles.detailCard}`}>
          <div className={styles.cardHeader}>
            <div>
              <span className={styles.metaLabel}>Aktivität</span>
              <h2>Wochenfokus</h2>
            </div>
          </div>

          <div className={styles.progressPanel}>
            <div className={styles.progressHeader}>
              <span>Aktivität der Woche</span>
              <strong>{activeRate}%</strong>
            </div>
            <div className={styles.track}>
              <div className={styles.fill} style={{ width: `${activeRate}%` }} />
            </div>
            <p>{profile.stats.workoutsLast7Days} Workouts in den letzten sieben Tagen.</p>
          </div>

          <div className={styles.detailGrid}>
            <div className={styles.infoTile}>
              <span className={styles.metaLabel}>Zuletzt aktiv</span>
              <strong>
                {profile.stats.lastWorkoutAt
                  ? new Date(profile.stats.lastWorkoutAt).toLocaleDateString('de-CH', {
                      day: '2-digit',
                      month: 'long',
                      year: 'numeric',
                    })
                  : 'Noch kein Workout'}
              </strong>
              <p>Der letzte gespeicherte Trainingseintrag.</p>
            </div>

            <div className={styles.infoTile}>
              <span className={styles.metaLabel}>Mitglied seit</span>
              <strong>
                {new Date(profile.created_at).toLocaleDateString('de-CH', {
                  month: 'long',
                  year: 'numeric',
                })}
              </strong>
              <p>Seit diesem Zeitpunkt sammelt das Profil Punkte.</p>
            </div>
          </div>
        </div>

        <div className={`card ${styles.detailCard}`}>
          <div className={styles.cardHeader}>
            <div>
              <span className={styles.metaLabel}>Zusammenfassung</span>
              <h2>Kurzer Überblick</h2>
            </div>
          </div>

          <div className={styles.summaryList}>
            <div className={styles.summaryItem}>
              <strong>Ranking-Position</strong>
              <p>Aktuell auf Platz {profile.rank} der sichtbaren Top-Liste.</p>
            </div>
            <div className={styles.summaryItem}>
              <strong>Letzte 7 Tage</strong>
              <p>{profile.stats.pointsLast7Days} Punkte und {profile.stats.workoutsLast7Days} Workouts.</p>
            </div>
            <div className={styles.summaryItem}>
              <strong>Gesamthistorie</strong>
              <p>{profile.stats.totalWorkouts} absolvierte Workouts seit Start des Profils.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
