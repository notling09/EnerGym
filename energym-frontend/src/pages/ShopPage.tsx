import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { CosmeticAvatar } from '../components/CosmeticAvatar';
import { CosmeticTitleBadge } from '../components/CosmeticTitleBadge';
import {
  COSMETIC_ITEMS,
  CosmeticInventory,
  getCosmeticItem,
  getOwnedCosmeticItems,
  getSpendableCosmeticPoints,
  getSpentCosmeticPoints,
  readCosmeticInventory,
  writeCosmeticInventory,
} from '../features/cosmetics';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import styles from './ShopPage.module.css';

export function ShopPage() {
  const { user, refreshUser } = useAuth();
  const { showToast } = useToast();
  const [inventory, setInventory] = useState<CosmeticInventory>({
    ownedItemIds: [],
    equippedFrameId: null,
    equippedTitleId: null,
    equippedCrownId: null,
    bonusPoints: 0,
  });

  useEffect(() => {
    setInventory(readCosmeticInventory(user?.id));
  }, [user?.id]);

  const ownedItems = useMemo(() => getOwnedCosmeticItems(inventory), [inventory]);
  const equippedFrame = useMemo(() => getCosmeticItem(inventory.equippedFrameId), [inventory]);
  const equippedTitle = useMemo(() => getCosmeticItem(inventory.equippedTitleId), [inventory]);
  const equippedCrown = useMemo(() => getCosmeticItem(inventory.equippedCrownId), [inventory]);
  const spentPoints = useMemo(() => getSpentCosmeticPoints(inventory), [inventory]);
  const spendablePoints = useMemo(
    () => getSpendableCosmeticPoints(user?.points ?? 0, inventory),
    [inventory, user?.points],
  );

  if (!user) {
    return null;
  }

  const saveInventory = async (nextInventory: CosmeticInventory) => {
    setInventory(nextInventory);
    writeCosmeticInventory(user.id, nextInventory);
    await api.users.updateCosmetics({
      equippedFrameId: nextInventory.equippedFrameId,
      equippedTitleId: nextInventory.equippedTitleId,
      equippedCrownId: nextInventory.equippedCrownId,
    });
    await refreshUser();
  };

  const handleBuy = async (itemId: string) => {
    const item = getCosmeticItem(itemId);
    if (!item) {
      return;
    }

    if (inventory.ownedItemIds.includes(item.id)) {
      showToast(`${item.title} gehört dir bereits.`, 'info');
      return;
    }

    if (spendablePoints < item.cost) {
      showToast(`Dir fehlen ${item.cost - spendablePoints} Punkte für ${item.title}.`, 'error');
      return;
    }

    const nextInventory = {
      ...inventory,
      ownedItemIds: [...inventory.ownedItemIds, item.id],
      equippedFrameId:
        item.kind === 'frame' && !inventory.equippedFrameId ? item.id : inventory.equippedFrameId,
      equippedTitleId:
        item.kind === 'title' && !inventory.equippedTitleId ? item.id : inventory.equippedTitleId,
      equippedCrownId:
        item.kind === 'crown' && !inventory.equippedCrownId ? item.id : inventory.equippedCrownId,
    };

    try {
      await saveInventory(nextInventory);
      showToast(`${item.title} wurde freigeschaltet.`, 'success');
    } catch {
      showToast('Kosmetik konnte nicht gespeichert werden.', 'error');
    }
  };

  const handleEquip = async (itemId: string) => {
    const item = getCosmeticItem(itemId);
    if (!item) {
      return;
    }

    if (!inventory.ownedItemIds.includes(item.id)) {
      showToast('Kaufe das Item zuerst im Shop.', 'error');
      return;
    }

    const nextInventory = {
      ...inventory,
      equippedFrameId: item.kind === 'frame' ? item.id : inventory.equippedFrameId,
      equippedTitleId: item.kind === 'title' ? item.id : inventory.equippedTitleId,
      equippedCrownId: item.kind === 'crown' ? item.id : inventory.equippedCrownId,
    };

    try {
      await saveInventory(nextInventory);
      showToast(`${item.title} ist jetzt aktiv.`, 'success');
    } catch {
      showToast('Kosmetik konnte nicht gespeichert werden.', 'error');
    }
  };

  return (
    <div className="page">
      <section className={`${styles.hero} fade-up`}>
        <div>
          <span className={styles.eyebrow}>Shop</span>
          <h1 className="page-title">Mehr kosmetische Belohnungen für deine Punkte</h1>
          <p className="page-subtitle">
            Jetzt gibt es Rahmen, Titel und Kronen, damit dein Profil noch auffälliger aussieht.
          </p>

          <div className={styles.heroStats}>
            <div className={`card ${styles.statCard}`}>
              <span className={styles.metaLabel}>Verfügbar</span>
              <strong>{spendablePoints}</strong>
              <p>Diese Punkte kannst du aktuell im Shop ausgeben.</p>
            </div>
            <div className={`card ${styles.statCard}`}>
              <span className={styles.metaLabel}>Schon investiert</span>
              <strong>{spentPoints}</strong>
              <p>In kosmetische Freischaltungen umgewandelt.</p>
            </div>
            <div className={`card ${styles.statCard}`}>
              <span className={styles.metaLabel}>Freigeschaltet</span>
              <strong>{ownedItems.length}</strong>
              <p>Rahmen, Titel und Kronen, die dir bereits gehören.</p>
            </div>
          </div>
        </div>

        <div className={`card ${styles.heroCard}`}>
          <span className={styles.metaLabel}>Aktiver Look</span>
          <strong>{equippedFrame?.title ?? 'Standard-Rahmen'}</strong>
          <p>Aktiver Titel: <strong>{equippedTitle?.title ?? 'Kein Titel aktiv'}</strong></p>
          <p>Aktive Krone: <strong>{equippedCrown?.title ?? 'Keine Krone aktiv'}</strong></p>
          <Link to="/leaderboard" className="btn btn-ghost">
            Im Ranking ansehen
          </Link>
        </div>
      </section>

      <section className={`${styles.equippedLayout} fade-up-2`}>
        <div className={`card ${styles.equippedCard}`}>
          <span className={styles.metaLabel}>Vorschau</span>
          <div className={styles.equippedPreview}>
            <CosmeticAvatar
              imageUrl={user.profile_image}
              name={user.username}
              size={112}
              shape="rounded"
              frameId={inventory.equippedFrameId}
              crownId={inventory.equippedCrownId}
            />
            <div className={styles.previewIdentity}>
              <strong className={styles.equipName}>{user.username}</strong>
              <CosmeticTitleBadge titleId={inventory.equippedTitleId} />
              <p className={styles.helperText}>So sehen Rahmen, Titel und Krone zusammen aus.</p>
            </div>
          </div>
        </div>

        <div className={`card ${styles.equippedCard}`}>
          <span className={styles.metaLabel}>Status</span>
          <div className={styles.equipMeta}>
            <div>
              <strong className={styles.equipName}>{equippedFrame?.title ?? 'Kein Rahmen aktiv'}</strong>
              <p>
                {equippedFrame
                  ? equippedFrame.description
                  : 'Kaufe im Shop deinen ersten Rahmen und rüste ihn direkt aus.'}
              </p>
            </div>
            <div>
              <strong className={styles.equipName}>{equippedTitle?.title ?? 'Kein Titel aktiv'}</strong>
              <p>
                {equippedTitle
                  ? equippedTitle.description
                  : 'Titel geben deinem Profil einen zusätzlichen Look ohne das Layout zu überladen.'}
              </p>
            </div>
            <div>
              <strong className={styles.equipName}>{equippedCrown?.title ?? 'Keine Krone aktiv'}</strong>
              <p>
                {equippedCrown
                  ? equippedCrown.description
                  : 'Kronen sitzen direkt auf dem Profilbild und sind im Ranking sofort sichtbar.'}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className={`${styles.grid} fade-up-3`}>
        {COSMETIC_ITEMS.map((item) => {
          const isOwned = inventory.ownedItemIds.includes(item.id);
          const isEquipped =
            (item.kind === 'frame' && inventory.equippedFrameId === item.id) ||
            (item.kind === 'title' && inventory.equippedTitleId === item.id) ||
            (item.kind === 'crown' && inventory.equippedCrownId === item.id);
          const canBuy = spendablePoints >= item.cost;

          return (
            <article
              key={item.id}
              className={`card ${styles.shopCard}`}
              style={{ ['--item-accent' as string]: item.accent }}
            >
              <div className={styles.itemHead}>
                <div>
                  <div className={styles.itemBadgeRow}>
                    <span className={styles.itemBadge}>{item.rarity}</span>
                    <span className={styles.kindBadge}>
                      {item.kind === 'frame' ? 'Rahmen' : item.kind === 'title' ? 'Titel' : 'Krone'}
                    </span>
                    {item.cost >= 1000 ? <span className={styles.itemBadge}>Super-Item</span> : null}
                  </div>
                  <h2>{item.title}</h2>
                </div>
                <span className={styles.itemPrice}>{item.cost}</span>
              </div>

              <div className={styles.itemPreview}>
                {item.kind === 'frame' ? (
                  <>
                    <CosmeticAvatar
                      imageUrl={user.profile_image}
                      name={user.username}
                      size={72}
                      shape="rounded"
                      frameId={item.id}
                    />
                    <div className={styles.previewCopy}>
                      <strong>{item.title}</strong>
                      <span>Profilrahmen für Ranking, Profil und Navbar</span>
                    </div>
                  </>
                ) : item.kind === 'title' ? (
                  <>
                    <div className={styles.titlePreviewWrap}>
                      <CosmeticTitleBadge titleId={item.id} />
                    </div>
                    <div className={styles.previewCopy}>
                      <strong>{item.title}</strong>
                      <span>Profil-Titel direkt unter deinem Namen</span>
                    </div>
                  </>
                ) : (
                  <>
                    <CosmeticAvatar
                      imageUrl={user.profile_image}
                      name={user.username}
                      size={72}
                      shape="rounded"
                      crownId={item.id}
                    />
                    <div className={styles.previewCopy}>
                      <strong>{item.title}</strong>
                      <span>Krone direkt über dem Profilbild</span>
                    </div>
                  </>
                )}
              </div>

              <p className={styles.itemDescription}>{item.description}</p>

              <div className={styles.shopActions}>
                {isOwned ? (
                  <button
                    type="button"
                    className={`btn ${isEquipped ? styles.equippedButton : styles.ghostButton}`}
                    onClick={() => handleEquip(item.id)}
                  >
                    {isEquipped ? 'Ausgerüstet' : 'Ausrüsten'}
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => handleBuy(item.id)}
                    disabled={!canBuy}
                  >
                    {canBuy ? 'Freischalten' : 'Zu teuer'}
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}
