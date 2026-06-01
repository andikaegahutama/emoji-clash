import type { BoardUnit, Faction, SynergyInfo } from '../types/game';

export const SYNERGY_DEFINITIONS: Record<
  Faction,
  Omit<SynergyInfo, 'count' | 'active'>
> = {
  medieval: {
    faction: 'medieval',
    factionName: 'Kerajaan',
    emoji: '🏰',
    required: 3,
    description: '+2 Armor untuk semua unit Medieval di papan',
  },
  undead: {
    faction: 'undead',
    factionName: 'Undead',
    emoji: '☠️',
    required: 3,
    description: 'Tinggalkan kutukan (drain 1 HP/turn) saat mati',
  },
  scifi: {
    faction: 'scifi',
    factionName: 'Sci-Fi',
    emoji: '🚀',
    required: 3,
    description: 'Kembalikan +1 Energi setiap pakai skill',
  },
  beast: {
    faction: 'beast',
    factionName: 'Beast',
    emoji: '🐾',
    required: 3,
    description: '+1 Move Range untuk semua unit Beast',
  },
};

export function calculateSynergies(
  board: (BoardUnit | null)[][],
  owner: 'player' | 'enemy',
): SynergyInfo[] {
  const counts: Record<Faction, number> = {
    medieval: 0,
    undead: 0,
    scifi: 0,
    beast: 0,
  };

  for (const row of board) {
    for (const cell of row) {
      if (cell && cell.owner === owner) {
        counts[cell.faction]++;
      }
    }
  }

  return (Object.keys(SYNERGY_DEFINITIONS) as Faction[]).map((faction) => {
    const def = SYNERGY_DEFINITIONS[faction];
    return {
      ...def,
      count: counts[faction],
      active: counts[faction] >= def.required,
    };
  });
}

export function isSynergyActive(
  synergies: SynergyInfo[],
  faction: Faction,
): boolean {
  return synergies.find((s) => s.faction === faction)?.active ?? false;
}
