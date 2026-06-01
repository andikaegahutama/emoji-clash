export type DailyQuestType = 'match' | 'spell' | 'kill';

export interface DailyQuest {
  id: string;
  description: string;
  target: number;
  reward: number;
  type: DailyQuestType;
}

export const DAILY_QUESTS: DailyQuest[] = [
  { id: 'dq1', description: 'Mainkan 3 Pertandingan', target: 3, reward: 50, type: 'match' },
  { id: 'dq2', description: 'Gunakan total 5 kartu Spell', target: 5, reward: 30, type: 'spell' },
  { id: 'dq3', description: 'Hancurkan 15 musuh apa saja', target: 15, reward: 40, type: 'kill' }
];

const STORAGE_KEY = 'emojiClash_dailyQuests';

export interface DailyProgress {
  [questId: string]: number;
}

export function getDailyProgress(): DailyProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to parse daily quests', e);
  }
  return {};
}

function saveDailyProgress(progress: DailyProgress) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  window.dispatchEvent(new Event('daily-quests-updated'));
}

export function trackDailyProgress(type: DailyQuestType, amount: number = 1) {
  const progress = getDailyProgress();
  let modified = false;

  for (const quest of DAILY_QUESTS) {
    if (quest.type === type) {
      const current = progress[quest.id] || 0;
      // Jika sudah diklaim (9999), lewati
      if (current >= 9999) continue;

      if (current < quest.target) {
        progress[quest.id] = Math.min(quest.target, current + amount);
        modified = true;
      }
    }
  }

  if (modified) {
    saveDailyProgress(progress);
  }
}

export function claimDailyReward(questId: string) {
  const progress = getDailyProgress();
  // Set ke 9999 untuk menandakan sudah diklaim
  progress[questId] = 9999;
  saveDailyProgress(progress);
}

export function useDailyQuestListener(callback: () => void) {
  window.addEventListener('daily-quests-updated', callback);
  return () => window.removeEventListener('daily-quests-updated', callback);
}
