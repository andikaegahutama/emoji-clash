import type { Rarity, UnlockQuest } from '../types/game';

export interface SpellDef {
  id: string;
  name: string;
  emoji: string;
  description: string;
  cost: number;
  rarity: Rarity;
  quest?: UnlockQuest;
  unlockPrice?: number;
  target: 'cell' | 'friendly' | 'enemy' | 'all_enemies' | 'all_friendly' | 'any';
  effectType: 'damage' | 'heal' | 'status' | 'buff';
  effectValue?: number;
  statusEffect?: 'frozen' | 'enraged' | 'poisoned';
}

export const SPELL_DEFINITIONS: SpellDef[] = [
  { 
    id: 'sp_fireball', 
    name: 'Fireball', 
    emoji: '🔥', 
    description: 'Bakar area 3x3 dengan 10 damage.', 
    cost: 3, 
    rarity: 'rare',
    target: 'cell',
    effectType: 'damage',
    effectValue: 10,
    quest: {
      description: 'Main 2 Pertandingan',
      targetType: 'match',
      requiredCount: 2,
    },
    unlockPrice: 100,
  },
  { 
    id: 'sp_heal', 
    name: 'Healing Rain', 
    emoji: '🌧️', 
    description: 'Pulihkan 15 HP ke semua unit kawan.', 
    cost: 4, 
    rarity: 'epic',
    target: 'all_friendly',
    effectType: 'heal',
    effectValue: 15,
    quest: {
      description: 'Main 4 Pertandingan',
      targetType: 'match',
      requiredCount: 4,
    },
    unlockPrice: 150,
  },
  { 
    id: 'sp_freeze', 
    name: 'Freeze Time', 
    emoji: '⏳', 
    description: 'Bekukan semua musuh selama 1 turn.', 
    cost: 5, 
    rarity: 'legendary',
    quest: {
      description: 'Bekukan 15 musuh menggunakan serangan Mage',
      targetType: 'any',
      requiredCount: 15,
      byUnitType: 'mage',
    },
    unlockPrice: 500,
    target: 'all_enemies',
    effectType: 'status',
    statusEffect: 'frozen'
  },
  { 
    id: 'sp_shield', 
    name: 'Divine Shield', 
    emoji: '🛡️', 
    description: 'Beri shield +5 armor ke satu target teman.', 
    cost: 2, 
    rarity: 'common',
    target: 'friendly',
    effectType: 'buff',
    effectValue: 5, // We use effectValue as armor buff
    quest: {
      description: 'Main 3 Pertandingan',
      targetType: 'match',
      requiredCount: 3,
    },
    unlockPrice: 120,
  },
  { 
    id: 'sp_meteor', 
    name: 'Meteor Strike', 
    emoji: '☄️', 
    description: 'Hancurkan 1 target dengan 50 damage!', 
    cost: 8, 
    rarity: 'mythic',
    quest: {
      description: 'Sapu bersih 20 musuh dengan Fireball',
      targetType: 'any',
      requiredCount: 20,
      byUnitType: 'sp_fireball',
    },
    unlockPrice: 600,
    target: 'any',
    effectType: 'damage',
    effectValue: 50
  },
];
