import { UNIT_DEFINITIONS } from '../data/units';
import { SPELL_DEFINITIONS } from '../data/spells';

const STORAGE_KEY = 'emojiClash_quests';

export interface QuestProgress {
  [cardId: string]: number;
}

export function getQuestProgress(): QuestProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to parse quest progress', e);
  }
  return {};
}

function saveQuestProgress(progress: QuestProgress) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
}

export function trackKill(killerTypeId: string, targetTypeId: string) {
  const progress = getQuestProgress();
  let modified = false;

  const allCards = [...UNIT_DEFINITIONS, ...SPELL_DEFINITIONS];

  for (const card of allCards) {
    if (!card.quest) continue;

    const req = card.quest;
    const current = progress[card.id] || 0;

    // Jika sudah diunlock penuh (9999), tidak perlu di-track lagi
    if (current >= 9999) continue;

    // Cek target
    const isTargetMatch = req.targetType === 'any' || req.targetType === targetTypeId;
    
    // Cek killer
    const isKillerMatch = !req.byUnitType || req.byUnitType === killerTypeId;

    if (isTargetMatch && isKillerMatch) {
      if (current < req.requiredCount) {
        progress[card.id] = current + 1;
        modified = true;
        console.log(`Quest Progress [${card.id}]: ${progress[card.id]} / ${req.requiredCount}`);
      }
    }
  }

  if (modified) {
    saveQuestProgress(progress);
  }
}

export function trackMatch() {
  const progress = getQuestProgress();
  let modified = false;
  const allCards = [...UNIT_DEFINITIONS, ...SPELL_DEFINITIONS];

  for (const card of allCards) {
    if (!card.quest) continue;
    
    const req = card.quest;
    if (req.targetType !== 'match') continue;

    const current = progress[card.id] || 0;
    if (current >= 9999) continue;

    if (current < req.requiredCount) {
      progress[card.id] = current + 1;
      modified = true;
    }
  }

  if (modified) {
    saveQuestProgress(progress);
  }
}

export function unlockCard(cardId: string) {
  const progress = getQuestProgress();
  const allCards = [...UNIT_DEFINITIONS, ...SPELL_DEFINITIONS];
  const card = allCards.find(c => c.id === cardId);
  
  if (card && card.quest) {
    // 9999 menandakan sudah di-unlock secara manual (diklik Beli/Unlock)
    progress[cardId] = 9999;
    saveQuestProgress(progress);
  }
}

export function isCardUnlocked(cardId: string): boolean {
  if (cardId === 'knight') return true; // Knight is the only default unlocked card
  
  const allCards = [...UNIT_DEFINITIONS, ...SPELL_DEFINITIONS];
  const card = allCards.find(c => c.id === cardId);
  if (!card) return false;

  const progress = getQuestProgress();
  return (progress[cardId] || 0) >= 9999;
}
