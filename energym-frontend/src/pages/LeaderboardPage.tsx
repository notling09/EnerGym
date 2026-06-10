import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { CosmeticAvatar } from '../components/CosmeticAvatar';
import { CosmeticTitleBadge } from '../components/CosmeticTitleBadge';
import { useAuth } from '../context/AuthContext';
import { getCosmeticItem, readCosmeticInventory } from '../features/cosmetics';
import { LeaderboardEntry } from '../types';
import styles from './LeaderboardPage.module.css';

export function LeaderboardPage() {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const { user } = useAuth();

  useEffect(() => {
    api.users.leaderboard().then(setEntries).catch(() => setEntries([]));
  }, [user?.equippedFrameId, user?.equippedTitleId, user?.equippedCrownId]);

  const localInventory = user ? readCosmeticInventory(user.id) : null;
  const hydratedEntries = useMemo(
    () =>
      entries.map((entry) =>
        entry.id === user?.id
          ? {
              ...entry,
              equippedFrameId: entry.equippedFrameId ?? user.equippedFrameId ?? localInventory?.equippedFrameId ?? null,
              equippedTitleId: entry.equippedTitleId ?? user.equippedTitleId ?? localInventory?.equippedTitleId ?? null,
              equippedCrownId: entry.equippedCrownId ?? user.equippedCrownId ?? localInventory?.equippedCrownId ?? null,
            }
          : entry,
      ),
    [
      entries,
      localInventory?.equippedCrownId,
      localInventory?.equippedFrameId,
      localInventory?.equippedTitleId,
      user?.equippedCrownId,
      user?.equippedFrameId,
      user?.equippedTitleId,
      user?.id,
    ],
  );

  const podium = useMemo(() => hydratedEntries.slice(0, 3), [hydratedEntries]);
  const myEntry = user ? hydratedEntries.find((entry) => entry.id === user.id) ?? null : null;
  const myRank = myEntry ? hydratedEntries.findIndex((entry) => entry.id === myEntry.id) + 1 : null;

  const renderCosmeticMeta = (entry: LeaderboardEntry) => {
    const frame = getCosmeticItem(entry.equippedFrameId ?? null);
    const crown = getCosmeticItem(entry.equippedCrownId ?? null);

    if (!entry.equippedTitleId && !frame && !crown) {
      return null;
    }

    return (
      <div className={styles.cosmeticRow}>
        <CosmeticTitleBadge titleId={entry.equippedTitleId ?? null} size="small" />
        {frame ? <span className={styles.cosmeticChip}>Rahmen: {frame.title}</span> : null}
        {crown ? <span className={styles.cosmeticChip}>Krone: {crown.title}</span> : null}
      </div>
    );
  };

  return (
    <div className="page">
      <section className={`${styles.hero} fade-up`}>
        <div>
          <span className={styles.eyebrow}>Ranking</span>
          <h1 className="page-title">Leaderboard mit Shop-Flex</h1>
          <p className={`page-subtitle ${styles.heroSubtitle}`}>
            Dein aktiver Rahmen, dein Titel und sogar deine Krone werden direkt im Ranking sichtbar.
          </p>
        </div>

        <div className={`card ${styles.heroCard}`}>
          <span className={styles.metaLabel}>Deine Position</span>
          <strong>{myRank ?? '--'}</strong>
          <p>
            {myEntry
              ? `${myEntry.points} Punkte · Level ${myEntry.level}`
              : 'Sobald du Punkte sammelst, tauchst du hier sichtbar auf.'}
          </p>
          {myEntry ? (
            <Link to={`/leaderboard/${myEntry.id}`} className={styles.profileLink}>
              Eigenes Profil öffnen
            </Link>
          ) : null}
        </div>
      </section>

      {podium.length > 0 ? (
        <section className={`${styles.podiumGrid} fade-up-2`}>
          {podium.map((entry, index) => {
            const isMe = entry.id === user?.id;

            return (
              <Link
                key={entry.id}
                to={`/leaderboard/${entry.id}`}
                className={`${styles.podiumCard} ${index === 0 ? styles.podiumFirst : ''} ${isMe ? styles.podiumMe : ''}`}
              >
                <span className={styles.podiumRank}>#{index + 1}</span>
                <div className={styles.podiumIdentity}>
                  <CosmeticAvatar
                    imageUrl={entry.profile_image}
                    name={entry.username}
                    size={52}
                    frameId={entry.equippedFrameId ?? null}
                    crownId={entry.equippedCrownId ?? null}
                  />
                  <div>
                    <strong>{entry.username}</strong>
                    <p>Level {entry.level}</p>
                    {renderCosmeticMeta(entry)}
                  </div>
                </div>
                <div className={styles.podiumPoints}>{entry.points}</div>
              </Link>
            );
          })}
        </section>
      ) : null}

      <section className={`${styles.listSection} fade-up-3`}>
        <div className={`card ${styles.listCard}`}>
          <div className={styles.listHeader}>
            <div>
              <span className={styles.metaLabel}>Gesamtliste</span>
              <h2>Alle Positionen</h2>
            </div>
          </div>

          {hydratedEntries.length === 0 ? (
            <div className={styles.emptyState}>Noch keine Nutzer im Ranking vorhanden.</div>
          ) : (
            <div className={styles.rows}>
              {hydratedEntries.map((entry, index) => {
                const isMe = entry.id === user?.id;

                return (
                  <Link
                    key={entry.id}
                    to={`/leaderboard/${entry.id}`}
                    className={`${styles.row} ${isMe ? styles.rowMe : ''}`}
                  >
                    <div className={styles.rankCell}>
                      <span className={styles.rankIndex}>#{index + 1}</span>
                    </div>

                    <div className={styles.nameCell}>
                      <CosmeticAvatar
                        imageUrl={entry.profile_image}
                        name={entry.username}
                        size={46}
                        frameId={entry.equippedFrameId ?? null}
                        crownId={entry.equippedCrownId ?? null}
                      />
                      <div>
                        <strong>{entry.username}</strong>
                        <span>Level {entry.level}</span>
                        {renderCosmeticMeta(entry)}
                      </div>
                    </div>

                    <div className={styles.pointsCell}>
                      <strong>{entry.points}</strong>
                      <span>Punkte</span>
                    </div>

                    <span className={isMe ? styles.youBadge : styles.openBadge}>
                      {isMe ? 'Du' : 'Profil öffnen'}
                    </span>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
