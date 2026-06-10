export type CosmeticKind = 'frame' | 'title' | 'crown';

export type CosmeticItem = {
  id: string;
  kind: CosmeticKind;
  title: string;
  description: string;
  cost: number;
  rarity: 'rare' | 'epic' | 'legendary';
  accent: string;
  glow: string;
  gradient: string;
  icon?: string;
};

export type CosmeticInventory = {
  ownedItemIds: string[];
  equippedFrameId: string | null;
  equippedTitleId: string | null;
  equippedCrownId: string | null;
  bonusPoints: number;
};

const STORAGE_PREFIX = 'energym_cosmetics';

export const COSMETIC_ITEMS: CosmeticItem[] = [
  {
    id: 'frame-neon-pulse',
    kind: 'frame',
    title: 'Neon Pulse',
    description: 'Leuchtender Rahmen mit modernem Neon-Glow für ein auffälliges Profil.',
    cost: 140,
    rarity: 'rare',
    accent: '#60a5fa',
    glow: 'rgba(96, 165, 250, 0.36)',
    gradient: 'linear-gradient(135deg, #60a5fa, #22d3ee)',
  },
  {
    id: 'frame-victory-gold',
    kind: 'frame',
    title: 'Victory Gold',
    description: 'Goldener Rahmen für konstante Punktesammler mit sichtbarem Status.',
    cost: 240,
    rarity: 'epic',
    accent: '#fbbf24',
    glow: 'rgba(251, 191, 36, 0.34)',
    gradient: 'linear-gradient(135deg, #fde68a, #f59e0b)',
  },
  {
    id: 'frame-carbon-steel',
    kind: 'frame',
    title: 'Carbon Steel',
    description: 'Dunkler Premium-Rahmen mit sportlichem Metall-Look.',
    cost: 180,
    rarity: 'rare',
    accent: '#94a3b8',
    glow: 'rgba(148, 163, 184, 0.24)',
    gradient: 'linear-gradient(135deg, #cbd5e1, #475569)',
  },
  {
    id: 'frame-toxic-lime',
    kind: 'frame',
    title: 'Toxic Lime',
    description: 'Greller Lime-Rahmen für Leute, die im Ranking sofort auffallen wollen.',
    cost: 280,
    rarity: 'epic',
    accent: '#84cc16',
    glow: 'rgba(132, 204, 22, 0.34)',
    gradient: 'linear-gradient(135deg, #bef264, #65a30d)',
  },
  {
    id: 'frame-inferno',
    kind: 'frame',
    title: 'Inferno',
    description: 'Warmer Flammen-Rahmen für starke Serien und aggressive Progression.',
    cost: 360,
    rarity: 'legendary',
    accent: '#fb7185',
    glow: 'rgba(251, 113, 133, 0.36)',
    gradient: 'linear-gradient(135deg, #fb7185, #f97316)',
  },
  {
    id: 'frame-royal-void',
    kind: 'frame',
    title: 'Royal Void',
    description: 'Satter Violett-Rahmen mit klarer Endgame-Optik zum Flexen.',
    cost: 420,
    rarity: 'legendary',
    accent: '#a78bfa',
    glow: 'rgba(167, 139, 250, 0.38)',
    gradient: 'linear-gradient(135deg, #c4b5fd, #7c3aed)',
  },
  {
    id: 'frame-emerald-rush',
    kind: 'frame',
    title: 'Emerald Rush',
    description: 'Frischer Grün-Rahmen mit schnellem, sportlichem Look.',
    cost: 210,
    rarity: 'epic',
    accent: '#10b981',
    glow: 'rgba(16, 185, 129, 0.32)',
    gradient: 'linear-gradient(135deg, #6ee7b7, #059669)',
  },
  {
    id: 'frame-crystal-ice',
    kind: 'frame',
    title: 'Crystal Ice',
    description: 'Kalter Eis-Rahmen mit hellem Kontrast und cleanem Finish.',
    cost: 260,
    rarity: 'epic',
    accent: '#67e8f9',
    glow: 'rgba(103, 232, 249, 0.34)',
    gradient: 'linear-gradient(135deg, #cffafe, #06b6d4)',
  },
  {
    id: 'title-streak-hunter',
    kind: 'title',
    title: 'Streak Hunter',
    description: 'Titel für Leute, die mehrere Tage am Stück trainieren und dranbleiben.',
    cost: 110,
    rarity: 'rare',
    accent: '#22c55e',
    glow: 'rgba(34, 197, 94, 0.26)',
    gradient: 'linear-gradient(135deg, #4ade80, #15803d)',
  },
  {
    id: 'title-night-grinder',
    kind: 'title',
    title: 'Night Grinder',
    description: 'Cleanes Tag für alle, die auch spät noch an ihrem Ziel arbeiten.',
    cost: 150,
    rarity: 'rare',
    accent: '#38bdf8',
    glow: 'rgba(56, 189, 248, 0.28)',
    gradient: 'linear-gradient(135deg, #38bdf8, #1d4ed8)',
  },
  {
    id: 'title-iron-mind',
    kind: 'title',
    title: 'Iron Mind',
    description: 'Starker Profil-Titel für Fokus, Disziplin und ruhige Konstanz.',
    cost: 220,
    rarity: 'epic',
    accent: '#f59e0b',
    glow: 'rgba(245, 158, 11, 0.28)',
    gradient: 'linear-gradient(135deg, #fbbf24, #d97706)',
  },
  {
    id: 'title-apex-mode',
    kind: 'title',
    title: 'Apex Mode',
    description: 'Knalliger Endgame-Titel, der direkt nach High-Level aussieht.',
    cost: 320,
    rarity: 'legendary',
    accent: '#ec4899',
    glow: 'rgba(236, 72, 153, 0.28)',
    gradient: 'linear-gradient(135deg, #f472b6, #7c3aed)',
  },
  {
    id: 'title-beast-phase',
    kind: 'title',
    title: 'Beast Phase',
    description: 'Aggressiver Titel für Tage, an denen du komplett im Tunnel bist.',
    cost: 180,
    rarity: 'epic',
    accent: '#ef4444',
    glow: 'rgba(239, 68, 68, 0.28)',
    gradient: 'linear-gradient(135deg, #fb7185, #b91c1c)',
  },
  {
    id: 'title-silent-engine',
    kind: 'title',
    title: 'Silent Engine',
    description: 'Ruhiger High-Discipline-Titel mit cleanem Understatement.',
    cost: 140,
    rarity: 'rare',
    accent: '#94a3b8',
    glow: 'rgba(148, 163, 184, 0.22)',
    gradient: 'linear-gradient(135deg, #cbd5e1, #475569)',
  },
  {
    id: 'crown-gold-peak',
    kind: 'crown',
    title: 'Gold Peak',
    description: 'Klassische goldene Krone direkt über dem Profilbild.',
    cost: 260,
    rarity: 'epic',
    accent: '#fbbf24',
    glow: 'rgba(251, 191, 36, 0.34)',
    gradient: 'linear-gradient(135deg, #fde68a, #f59e0b)',
    icon: '👑',
  },
  {
    id: 'crown-ice-king',
    kind: 'crown',
    title: 'Ice King',
    description: 'Kühle Königskrone mit eisigem Look und cleanem Glow.',
    cost: 300,
    rarity: 'legendary',
    accent: '#67e8f9',
    glow: 'rgba(103, 232, 249, 0.34)',
    gradient: 'linear-gradient(135deg, #cffafe, #06b6d4)',
    icon: '❄',
  },
  {
    id: 'crown-neon-star',
    kind: 'crown',
    title: 'Neon Star',
    description: 'Leichter Neon-Kopfschmuck für auffällige Profile.',
    cost: 190,
    rarity: 'epic',
    accent: '#a78bfa',
    glow: 'rgba(167, 139, 250, 0.32)',
    gradient: 'linear-gradient(135deg, #c4b5fd, #7c3aed)',
    icon: '✦',
  },
  {
    id: 'crown-toxic-king',
    kind: 'crown',
    title: 'Toxic King',
    description: 'Grell-grüne Krone für maximalen Flex im Ranking.',
    cost: 340,
    rarity: 'legendary',
    accent: '#84cc16',
    glow: 'rgba(132, 204, 22, 0.34)',
    gradient: 'linear-gradient(135deg, #d9f99d, #65a30d)',
    icon: '♛',
  },
  {
    id: 'crown-omega-supreme',
    kind: 'crown',
    title: 'Omega Supreme',
    description: 'Super-Item mit maximalem Prestige-Look fuer richtig viele Punkte.',
    cost: 1000,
    rarity: 'legendary',
    accent: '#f5d0fe',
    glow: 'rgba(245, 208, 254, 0.42)',
    gradient: 'linear-gradient(135deg, #fde68a, #e879f9 55%, #60a5fa)',
    icon: 'VIP',
  },
];

function getStorageKey(userId: number) {
  return `${STORAGE_PREFIX}_${userId}`;
}

export function getCosmeticItem(itemId?: string | null) {
  return COSMETIC_ITEMS.find((item) => item.id === itemId) ?? null;
}

export function getDefaultCosmeticInventory(): CosmeticInventory {
  return {
    ownedItemIds: [],
    equippedFrameId: null,
    equippedTitleId: null,
    equippedCrownId: null,
    bonusPoints: 0,
  };
}

export function readCosmeticInventory(userId?: number | null): CosmeticInventory {
  if (!userId) {
    return getDefaultCosmeticInventory();
  }

  try {
    const raw = localStorage.getItem(getStorageKey(userId));
    if (!raw) {
      return getDefaultCosmeticInventory();
    }

    const parsed = JSON.parse(raw) as Partial<CosmeticInventory>;
    return {
      ownedItemIds: Array.isArray(parsed.ownedItemIds)
        ? parsed.ownedItemIds.filter((value): value is string => typeof value === 'string')
        : [],
      equippedFrameId: typeof parsed.equippedFrameId === 'string' ? parsed.equippedFrameId : null,
      equippedTitleId: typeof parsed.equippedTitleId === 'string' ? parsed.equippedTitleId : null,
      equippedCrownId: typeof parsed.equippedCrownId === 'string' ? parsed.equippedCrownId : null,
      bonusPoints: typeof parsed.bonusPoints === 'number' ? Math.max(0, parsed.bonusPoints) : 0,
    };
  } catch {
    return getDefaultCosmeticInventory();
  }
}

export function writeCosmeticInventory(userId: number, inventory: CosmeticInventory) {
  localStorage.setItem(getStorageKey(userId), JSON.stringify(inventory));
}

export function getSpentCosmeticPoints(inventory: CosmeticInventory) {
  return inventory.ownedItemIds.reduce(
    (sum, itemId) => sum + (getCosmeticItem(itemId)?.cost ?? 0),
    0,
  );
}

export function getSpendableCosmeticPoints(totalPoints: number, inventory: CosmeticInventory) {
  return Math.max(0, totalPoints + inventory.bonusPoints - getSpentCosmeticPoints(inventory));
}

export function getOwnedCosmeticItems(inventory: CosmeticInventory) {
  return COSMETIC_ITEMS.filter((item) => inventory.ownedItemIds.includes(item.id));
}

export function getCosmeticItemsByKind(kind: CosmeticKind) {
  return COSMETIC_ITEMS.filter((item) => item.kind === kind);
}
