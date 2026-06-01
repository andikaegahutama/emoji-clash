export type Faction = 'medieval' | 'undead' | 'scifi' | 'beast';
export type StatusEffect = 'none' | 'enraged' | 'frozen' | 'poisoned';
export type Owner = 'player' | 'enemy';
export type GamePhase = 'prep' | 'action' | 'gameover';
export type Rarity = 'common' | 'rare' | 'epic' | 'legendary' | 'mythic';
export type AttackType = 'melee' | 'ranged' | 'aoe';

export interface UnlockQuest {
  description: string;
  targetType: string; // Tipe unit yang harus dibunuh (misal: 'skeleton')
  requiredCount: number;
  byUnitType?: string; // Tipe unit yang harus membunuh (misal: 'mage' atau 'sp_meteor')
}

export interface BoardUnit {
  id: string;
  typeId: string;
  emoji: string;
  name: string;
  faction: Faction;
  hp: number;
  maxHp: number;
  attack: number;
  armor: number;
  moveRange: number;
  attackRange: number;
  attackType: AttackType;
  cost: number;
  stars: 1 | 2;
  rarity: Rarity;
  statusEffect: StatusEffect;
  statusTurnsLeft: number;
  owner: Owner;
  row: number;
  col: number;
  hasMoved: boolean;
  hasAttacked: boolean;
  // Special abilities
  canFly?: boolean;
  canPhase?: boolean;
  immuneToDebuff?: boolean;
  canTeleport?: boolean;
  hasLifesteal?: boolean;
}

export interface HandCard {
  id: string;
  typeId: string;
  cardType: 'unit' | 'spell'; // Ditambahkan
  emoji: string;
  name: string;
  cost: number;
  rarity: Rarity;
  description: string;
  
  // Unit specific fields
  faction?: Faction;
  stars?: 1 | 2;
  baseHp?: number;
  baseAttack?: number;
  attackType?: AttackType;
  quest?: UnlockQuest;
  
  // Spell specific fields
  spellTarget?: 'cell' | 'friendly' | 'enemy' | 'all_enemies' | 'all_friendly' | 'any';
}

export interface CursedCell {
  row: number;
  col: number;
}

export interface SynergyInfo {
  faction: Faction;
  factionName: string;
  emoji: string;
  count: number;
  required: number;
  active: boolean;
  description: string;
}

export interface BattleLogEntry {
  id: string;
  message: string;
  type: 'attack' | 'move' | 'death' | 'status' | 'damage' | 'heal' | 'system' | 'breakthrough';
}

export interface GameState {
  board: (BoardUnit | null)[][];
  playerHp: number;
  enemyHp: number;
  playerEnergy: number;
  enemyEnergy: number;
  currentTurn: number;
  phase: GamePhase;
  playerHand: HandCard[];
  playerDeckTypes: string[];
  playerMaxHandSize: number;
  playerRerollsLeft: number;
  enemyHand: HandCard[];
  enemyDeckTypes: string[];
  cursedCells: CursedCell[];
  synergies: SynergyInfo[];
  gameOver: boolean;
  winner: Owner | null;
  goldEarned?: number;
  battleLog: BattleLogEntry[];
  selectedCardId: string | null;
  selectedBoardUnit: { row: number; col: number } | null;
}
