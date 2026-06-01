import { useState, useEffect } from 'react';
import { UNIT_DEFINITIONS, FACTION_META } from '../data/units';
import { SPELL_DEFINITIONS } from '../data/spells';
import { SYNERGY_DEFINITIONS } from '../engine/synergy';
import { isCardUnlocked } from '../engine/questEngine';
import { getDeckSlot, subscribeToUpgrades } from '../engine/economyEngine';
import type { Faction } from '../types/game';

interface DecksMenuProps {
  currentDeck: string[];
  onSave: (newDeck: string[]) => void;
  onBack: () => void;
}

const ABSOLUTE_MAX_DECK = 10;

function getMatchesPlayed(): number {
  // Kumulatif total match: ambil dari localStorage terpisah
  try {
    const raw = localStorage.getItem('emojiClash_totalMatches');
    if (raw !== null) return parseInt(raw, 10);
  } catch { /* noop */ }
  return 0;
}

function getEffectiveMaxDeckSlot(): number {
  const purchased = getDeckSlot(); // dari shop (min 1)
  const matchesPlayed = getMatchesPlayed();
  // Slot ke-2 gratis setelah main 1x
  const freeBonus = matchesPlayed >= 1 ? 1 : 0;
  return Math.min(ABSOLUTE_MAX_DECK, purchased + freeBonus);
}

export default function DecksMenu({ currentDeck, onSave, onBack }: DecksMenuProps) {
  const [deck, setDeck] = useState<string[]>(currentDeck);
  const [activeTab, setActiveTab] = useState<'heroes' | 'spells'>('heroes');
  const [maxDeckSlot, setMaxDeckSlot] = useState(getEffectiveMaxDeckSlot());

  useEffect(() => subscribeToUpgrades(() => setMaxDeckSlot(getEffectiveMaxDeckSlot())), []);

  // Trim deck to current max if needed
  const effectiveDeck = deck.slice(0, maxDeckSlot);

  const handleAddCard = (unitId: string) => {
    if (deck.length < maxDeckSlot && !deck.includes(unitId)) {
      setDeck([...deck, unitId]);
    }
  };

  const handleRemoveCard = (index: number) => {
    const newDeck = [...deck];
    newDeck.splice(index, 1);
    setDeck(newDeck);
  };

  const availableUnits = UNIT_DEFINITIONS.filter(u => isCardUnlocked(u.id));
  const availableSpells = SPELL_DEFINITIONS.filter(s => isCardUnlocked(s.id));

  const factionCounts: Record<Faction, number> = {
    medieval: 0,
    undead: 0,
    scifi: 0,
    beast: 0,
  };

  effectiveDeck.forEach(unitId => {
    const unit = UNIT_DEFINITIONS.find(u => u.id === unitId);
    if (unit) {
      factionCounts[unit.faction]++;
    }
  });

  const activeSynergies = (Object.keys(SYNERGY_DEFINITIONS) as Faction[])
    .map(faction => {
      const def = SYNERGY_DEFINITIONS[faction];
      return {
        ...def,
        count: factionCounts[faction],
        active: factionCounts[faction] >= def.required,
      };
    })
    .filter(s => s.count > 0);

  const matchesPlayed = getMatchesPlayed();
  const purchasedDeckSlot = getDeckSlot();

  return (
    <div className="decks-menu">
      <header className="decks-header">
        <button className="back-btn" onClick={onBack}>⬅ Kembali</button>
        <h2 className="decks-title">🃏 Deck Builder</h2>
        <button 
          className="save-btn" 
          onClick={() => onSave(effectiveDeck)}
          disabled={effectiveDeck.length === 0}
        >
          💾 Simpan Deck
        </button>
      </header>

      <section className="deck-slots-section">
        <div className="deck-slots-header">
          <div className="deck-slots-title">
            <h3>Deck Saat Ini</h3>
            <div className="deck-synergies">
              {activeSynergies.map(s => (
                <span key={s.faction} className={`deck-synergy-badge ${s.active ? 'active' : ''}`} title={s.description}>
                  {s.emoji} {s.factionName} x{s.count} {s.active && '(Aktif)'}
                </span>
              ))}
            </div>
          </div>
          <span className={`deck-count ${effectiveDeck.length === maxDeckSlot ? 'full' : ''}`}>
            {effectiveDeck.length} / {maxDeckSlot}
          </span>
        </div>
        <div className="deck-slots">
          {Array.from({ length: ABSOLUTE_MAX_DECK }).map((_, i) => {
            const isUnlocked = i < maxDeckSlot;
            const cardId = isUnlocked ? effectiveDeck[i] : null;
            const unitDef = cardId ? UNIT_DEFINITIONS.find(u => u.id === cardId) : null;
            const spellDef = cardId ? SPELL_DEFINITIONS.find(s => s.id === cardId) : null;
            const hasCard = !!cardId;
            const emoji = unitDef ? unitDef.emoji : spellDef ? spellDef.emoji : '';

            // Info untuk slot terkunci
            const isSlot2 = i === 1;
            const slot2Unlocked = matchesPlayed >= 1;
            const isShopSlot = i >= 2;

            if (!isUnlocked) {
              return (
                <div
                  key={i}
                  className="deck-slot locked-slot"
                  title={isSlot2 && !slot2Unlocked ? 'Main 1 pertandingan untuk unlock!' : 'Beli di Shop untuk unlock'}
                  style={{
                    background: 'rgba(15,23,42,0.8)',
                    border: '1px dashed #334155',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '4px',
                    cursor: 'not-allowed',
                    opacity: 0.6,
                  }}
                >
                  <span style={{ fontSize: '1.2rem' }}>🔒</span>
                  <span style={{ fontSize: '0.55rem', color: '#64748b', textAlign: 'center', lineHeight: 1.2 }}>
                    {isSlot2 && !slot2Unlocked
                      ? 'Main 1x'
                      : isShopSlot
                      ? '🛒 Shop'
                      : '🔒'}
                  </span>
                </div>
              );
            }

            return (
              <div 
                key={i} 
                className={`deck-slot ${hasCard ? 'filled' : 'empty'}`}
                onClick={() => hasCard && handleRemoveCard(i)}
                title={hasCard ? 'Klik untuk menghapus' : 'Pilih kartu di bawah'}
              >
                {hasCard ? (
                  <>
                    <div className="slot-emoji">{emoji}</div>
                    <div className="slot-remove-icon">❌</div>
                  </>
                ) : (
                  <div className="slot-placeholder">+</div>
                )}
              </div>
            );
          })}
        </div>

        {/* Info unlock hint */}
        {maxDeckSlot < ABSOLUTE_MAX_DECK && (
          <div style={{
            marginTop: '10px', padding: '8px 12px', borderRadius: '8px',
            background: 'rgba(251,191,36,0.08)', border: '1px solid rgba(251,191,36,0.2)',
            fontSize: '0.8rem', color: '#94a3b8', display: 'flex', gap: '12px', flexWrap: 'wrap',
          }}>
            {matchesPlayed < 1 && purchasedDeckSlot < 2 && (
              <span>🎮 Main 1 pertandingan → unlock Slot ke-2 gratis!</span>
            )}
            {maxDeckSlot < ABSOLUTE_MAX_DECK && (
              <span>🛒 Beli upgrade Deck Slot di Shop untuk slot lebih banyak</span>
            )}
          </div>
        )}
      </section>

      <section className="collection-section">
        <div className="unlocks-tabs" style={{ marginBottom: '16px' }}>
          <button 
            className={`tab-btn ${activeTab === 'heroes' ? 'active' : ''}`} 
            onClick={() => setActiveTab('heroes')}
          >
            🦸 Heroes
          </button>
          <button 
            className={`tab-btn ${activeTab === 'spells' ? 'active' : ''}`} 
            onClick={() => setActiveTab('spells')}
          >
            ✨ Spells
          </button>
        </div>
        <p className="collection-hint" style={{ textAlign: 'center' }}>Klik kartu untuk menambahkannya ke deck. Setiap jenis kartu hanya bisa dimasukkan 1x.</p>
        <div className="collection-grid">
          {activeTab === 'heroes' && availableUnits.map(unit => {
            const isSelected = effectiveDeck.includes(unit.id);
            return (
              <div 
                key={unit.id} 
                className={`collection-card deck-builder-card ${(effectiveDeck.length >= maxDeckSlot || isSelected) ? 'disabled' : ''}`}
                onClick={() => !isSelected && effectiveDeck.length < maxDeckSlot && handleAddCard(unit.id)}
              >
                <div className="col-header" style={{ borderColor: FACTION_META[unit.faction].color, color: FACTION_META[unit.faction].color }}>
                  {FACTION_META[unit.faction].emoji} {FACTION_META[unit.faction].name}
                </div>
                <div className="col-emoji">{unit.emoji}</div>
                <div className="col-name" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                  {unit.name}
                  <span style={{ fontSize: '0.7rem', color: '#fbbf24', background: 'rgba(251,191,36,0.15)', padding: '2px 6px', borderRadius: '8px' }}>🔋 {unit.cost}</span>
                </div>
                <div className="col-stats">
                  <span>❤️ {unit.hp}</span>
                  <span title={`Tipe Serangan: ${unit.attackType}`}>
                    {unit.attackType === 'melee' ? '🗡️' : unit.attackType === 'ranged' ? '🎯' : '💥'} {unit.attack}
                  </span>
                </div>
                <div style={{ fontSize: '0.7rem', textAlign: 'center', color: '#94a3b8', marginTop: '2px', textTransform: 'capitalize' }}>
                  Type: {unit.attackType}
                </div>
                <div className="add-overlay">{isSelected ? '✔️ DI DECK' : '+ TAMBAH'}</div>
              </div>
            );
          })}
          {activeTab === 'spells' && availableSpells.map(spell => {
            const isSelected = effectiveDeck.includes(spell.id);
            return (
              <div 
                key={spell.id} 
                className={`collection-card deck-builder-card rarity-border-${spell.rarity} ${(effectiveDeck.length >= maxDeckSlot || isSelected) ? 'disabled' : ''}`}
                onClick={() => !isSelected && effectiveDeck.length < maxDeckSlot && handleAddCard(spell.id)}
              >
                <div className="col-header spell-header">
                  ⚡ {spell.cost} Mana
                </div>
                <div className="col-emoji">{spell.emoji}</div>
                <div className="col-name">{spell.name}</div>
                <div className="col-rarity" style={{marginTop: 8}}>{spell.rarity.toUpperCase()}</div>
                <div className="add-overlay">{isSelected ? '✔️ DI DECK' : '+ TAMBAH'}</div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
