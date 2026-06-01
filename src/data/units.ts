import type { Faction, UnlockQuest } from '../types/game';

export interface UnitDef {
  id: string;
  emoji: string;
  emoji2: string; // bintang 2
  name: string;
  faction: Faction;
  hp: number;
  attack: number;
  armor: number;
  moveRange: number;
  attackRange: number;
  attackType: 'melee' | 'ranged' | 'aoe';
  cost: number;
  canFly?: boolean;
  canPhase?: boolean;
  immuneToDebuff?: boolean;
  canTeleport?: boolean;
  hasLifesteal?: boolean;
  description: string;
  specialAbility: string;
  quest?: UnlockQuest;
  unlockPrice?: number;
}

export const UNIT_DEFINITIONS: UnitDef[] = [
  // ========== FAKSI MEDIEVAL 🏰 ==========
  {
    id: 'knight',
    emoji: '🛡️',
    emoji2: '⚔️',
    name: 'Knight',
    faction: 'medieval',
    hp: 20,
    attack: 7,
    armor: 3,
    moveRange: 1,
    attackRange: 1,
    attackType: 'melee',
    cost: 3,
    description: 'Tank kokoh dengan armor tinggi',
    specialAbility: 'Armor+3 mengurangi damage fisik',
  },
  {
    id: 'archer',
    emoji: '🏹',
    emoji2: '🎯',
    name: 'Archer',
    faction: 'medieval',
    hp: 12,
    attack: 8,
    armor: 0,
    moveRange: 1,
    attackRange: 3,
    attackType: 'ranged',
    cost: 3,
    description: 'Jangkauan serangan jauh',
    specialAbility: 'Range 2: Serang dari belakang garis',
    quest: {
      description: 'Main 1 Pertandingan',
      targetType: 'match',
      requiredCount: 1,
    },
    unlockPrice: 50,
  },
  {
    id: 'mage',
    emoji: '🧙',
    emoji2: '🔮',
    name: 'Mage',
    faction: 'medieval',
    hp: 10,
    attack: 10,
    armor: 0,
    moveRange: 1,
    attackRange: 2,
    attackType: 'aoe',
    cost: 4,
    description: 'Damage tinggi & bisa membekukan',
    specialAbility: '40% chance: Frozen target 2 turn',
    quest: {
      description: 'Kalahkan 10 musuh menggunakan Knight',
      targetType: 'any',
      requiredCount: 10,
      byUnitType: 'knight',
    },
    unlockPrice: 150,
  },

  // ========== FAKSI UNDEAD ☠️ ==========
  {
    id: 'skeleton',
    emoji: '💀',
    emoji2: '🦴',
    name: 'Skeleton',
    faction: 'undead',
    hp: 8,
    attack: 6,
    armor: 0,
    moveRange: 2,
    attackRange: 1,
    attackType: 'melee',
    cost: 2,
    description: 'Unit murah dan cepat bergerak',
    specialAbility: 'Tinggalkan kutukan saat mati',
    quest: {
      description: 'Main 3 Pertandingan',
      targetType: 'match',
      requiredCount: 3,
    },
    unlockPrice: 100,
  },
  {
    id: 'ghost',
    emoji: '👻',
    emoji2: '🌫️',
    name: 'Ghost',
    faction: 'undead',
    hp: 10,
    attack: 6,
    armor: 0,
    moveRange: 2,
    attackRange: 2,
    attackType: 'aoe',
    cost: 3,
    canPhase: true,
    description: 'Bisa menembus unit lain',
    specialAbility: 'Phase: Lewati unit, tinggalkan kutukan',
    quest: {
      description: 'Kalahkan 15 musuh apa saja',
      targetType: 'any',
      requiredCount: 15,
    },
    unlockPrice: 150,
  },
  {
    id: 'zombie',
    emoji: '🧟',
    emoji2: '🧟‍♂️',
    name: 'Zombie',
    faction: 'undead',
    hp: 18,
    attack: 14,
    armor: 0,
    moveRange: 1,
    attackRange: 1,
    attackType: 'melee',
    cost: 4,
    description: 'Lambat tapi damage sangat tinggi',
    specialAbility: 'Tinggalkan kutukan saat mati',
    quest: {
      description: 'Bunuh 10 Zombie menggunakan Knight',
      targetType: 'zombie',
      requiredCount: 10,
      byUnitType: 'knight',
    },
    unlockPrice: 200,
  },

  // ========== FAKSI SCI-FI 🚀 ==========
  {
    id: 'robot',
    emoji: '🤖',
    emoji2: '⚙️',
    name: 'Robot',
    faction: 'scifi',
    hp: 16,
    attack: 9,
    armor: 2,
    moveRange: 1,
    attackRange: 1,
    attackType: 'melee',
    cost: 3,
    immuneToDebuff: true,
    description: 'Kebal terhadap efek status negatif',
    specialAbility: 'Immune: Tidak bisa Frozen/Poisoned',
    quest: {
      description: 'Main 5 Pertandingan',
      targetType: 'match',
      requiredCount: 5,
    },
    unlockPrice: 200,
  },
  {
    id: 'alien',
    emoji: '👽',
    emoji2: '🛸',
    name: 'Alien',
    faction: 'scifi',
    hp: 12,
    attack: 8,
    armor: 0,
    moveRange: 3,
    attackRange: 3,
    attackType: 'ranged',
    cost: 4,
    canTeleport: true,
    description: 'Bisa teleport, jangkauan luas',
    specialAbility: 'Teleport: Loncat 3 petak sekaligus',
    quest: {
      description: 'Kalahkan 8 Alien dengan tembakan Archer',
      targetType: 'alien',
      requiredCount: 8,
      byUnitType: 'archer',
    },
    unlockPrice: 250,
  },
  {
    id: 'cyborg',
    emoji: '🦾',
    emoji2: '🧬',
    name: 'Cyborg',
    faction: 'scifi',
    hp: 14,
    attack: 11,
    armor: 1,
    moveRange: 1,
    attackRange: 1,
    attackType: 'melee',
    cost: 4,
    hasLifesteal: true,
    description: 'Mencuri HP dari setiap serangan',
    specialAbility: 'Lifesteal: Pulihkan 30% damage',
    quest: {
      description: 'Hancurkan 12 Cyborg menggunakan sihir Mage',
      targetType: 'cyborg',
      requiredCount: 12,
      byUnitType: 'mage',
    },
    unlockPrice: 300,
  },

  // ========== FAKSI BEAST 🐾 ==========
  {
    id: 'wolf',
    emoji: '🐺',
    emoji2: '🐺',
    name: 'Wolf',
    faction: 'beast',
    hp: 11,
    attack: 11,
    armor: 0,
    moveRange: 2,
    attackRange: 1,
    attackType: 'melee',
    cost: 3,
    description: 'Cepat dengan serangan ganda',
    specialAbility: 'Serangan 2x jika bersebelahan',
    quest: {
      description: 'Kalahkan 5 musuh menggunakan Archer',
      targetType: 'any',
      requiredCount: 5,
      byUnitType: 'archer',
    },
    unlockPrice: 200,
  },
  {
    id: 'bear',
    emoji: '🐻',
    emoji2: '🐻',
    name: 'Bear',
    faction: 'beast',
    hp: 22,
    attack: 10,
    armor: 1,
    moveRange: 1,
    attackRange: 1,
    attackType: 'melee',
    cost: 4,
    description: 'Tank beast dengan kemampuan stun',
    specialAbility: '50% chance: Stun target 1 turn',
    quest: {
      description: 'Kalahkan 10 Bear di arena',
      targetType: 'bear',
      requiredCount: 10,
    },
    unlockPrice: 250,
  },
  {
    id: 'eagle',
    emoji: '🦅',
    emoji2: '🦅',
    name: 'Eagle',
    faction: 'beast',
    hp: 10,
    attack: 9,
    armor: 0,
    moveRange: 3,
    attackRange: 1,
    attackType: 'melee',
    cost: 3,
    canFly: true,
    description: 'Terbang, abaikan semua rintangan',
    specialAbility: 'Fly: Lewati unit & rintangan papan',
    quest: {
      description: 'Jatuhkan 10 Eagle dari langit',
      targetType: 'eagle',
      requiredCount: 10,
    },
    unlockPrice: 200,
  },
];

export const getUnitDef = (id: string): UnitDef | undefined =>
  UNIT_DEFINITIONS.find((u) => u.id === id);

export const FACTION_META: Record<Faction, { name: string; emoji: string; color: string }> = {
  medieval: { name: 'Kerajaan', emoji: '🏰', color: '#f59e0b' },
  undead:   { name: 'Undead',   emoji: '☠️',  color: '#8b5cf6' },
  scifi:    { name: 'Sci-Fi',   emoji: '🚀',  color: '#06b6d4' },
  beast:    { name: 'Beast',    emoji: '🐾',  color: '#22c55e' },
};
