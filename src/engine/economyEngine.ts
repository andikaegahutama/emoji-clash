const GOLD_STORAGE_KEY = 'emojiClash_playerGold';

export function getGold(): number {
  try {
    const raw = localStorage.getItem(GOLD_STORAGE_KEY);
    if (raw !== null) {
      return parseInt(raw, 10);
    }
  } catch (e) {
    console.error('Failed to parse gold', e);
  }
  return 100; // Default awal
}

export function addGold(amount: number): number {
  const current = getGold();
  const newAmount = current + amount;
  localStorage.setItem(GOLD_STORAGE_KEY, newAmount.toString());
  // Dispatch custom event for cross-component reactivity if needed
  window.dispatchEvent(new Event('gold-updated'));
  return newAmount;
}

export function deductGold(amount: number): boolean {
  const current = getGold();
  if (current >= amount) {
    const newAmount = current - amount;
    localStorage.setItem(GOLD_STORAGE_KEY, newAmount.toString());
    window.dispatchEvent(new Event('gold-updated'));
    return true;
  }
  return false;
}

export function useGoldListener(callback: () => void) {
  // Useful to bind to React component later
  window.addEventListener('gold-updated', callback);
  return () => window.removeEventListener('gold-updated', callback);
}

// ── Permanent Upgrades ────────────────────────────────────────────────────────

const REROLL_QUOTA_KEY = 'emojiClash_rerollQuota';
const MAX_HAND_SLOT_KEY = 'emojiClash_maxHandSlot';

export function getRerollQuota(): number {
  try {
    const raw = localStorage.getItem(REROLL_QUOTA_KEY);
    if (raw !== null) return parseInt(raw, 10);
  } catch (e) { /* noop */ }
  return 0;
}

export function getMaxHandSlot(): number {
  try {
    const raw = localStorage.getItem(MAX_HAND_SLOT_KEY);
    if (raw !== null) return parseInt(raw, 10);
  } catch (e) { /* noop */ }
  return 2; // Default awal: 2 slot
}

function dispatchUpgradeEvent() {
  window.dispatchEvent(new Event('upgrades-updated'));
}

export function upgradeReroll(): void {
  const current = getRerollQuota();
  localStorage.setItem(REROLL_QUOTA_KEY, (current + 1).toString());
  dispatchUpgradeEvent();
}

export function upgradeHandSlot(): void {
  const current = getMaxHandSlot();
  if (current < 7) {
    localStorage.setItem(MAX_HAND_SLOT_KEY, (current + 1).toString());
    dispatchUpgradeEvent();
  }
}

// ── Deck Slot ───────────────────────────────────────────────────────────────

const DECK_SLOT_KEY = 'emojiClash_maxDeckSlot';

export function getDeckSlot(): number {
  try {
    const raw = localStorage.getItem(DECK_SLOT_KEY);
    if (raw !== null) return parseInt(raw, 10);
  } catch (e) { /* noop */ }
  return 1; // Default awal: 1 slot deck
}

export function upgradeDeckSlot(): void {
  const current = getDeckSlot();
  if (current < 10) {
    localStorage.setItem(DECK_SLOT_KEY, (current + 1).toString());
    dispatchUpgradeEvent();
  }
}

export function useUpgradesListener(callback: () => void) {
  window.addEventListener('upgrades-updated', callback);
  return () => window.removeEventListener('upgrades-updated', callback);
}
