import { useState, useEffect } from 'react';
import { UNIT_DEFINITIONS, FACTION_META } from '../data/units';
import type { UnitDef } from '../data/units';
import { SPELL_DEFINITIONS } from '../data/spells';
import type { SpellDef } from '../data/spells';
import { getQuestProgress, isCardUnlocked, unlockCard } from '../engine/questEngine';
import type { QuestProgress } from '../engine/questEngine';
import { getGold, subscribeToGoldUpdates, deductGold } from '../engine/economyEngine';

interface UnlocksMenuProps {
  onBack: () => void;
}

export default function UnlocksMenu({ onBack }: UnlocksMenuProps) {
  const [activeTab, setActiveTab] = useState<'hero' | 'spells'>('hero');
  const [progress, setProgress] = useState<QuestProgress>(getQuestProgress);
  const [gold, setGold] = useState(getGold());

  useEffect(() => subscribeToGoldUpdates(() => setGold(getGold())), []);

  const handleUnlock = (cardId: string, price: number) => {
    if (deductGold(price)) {
      unlockCard(cardId);
      setProgress(getQuestProgress());
    } else {
      alert('Koin tidak cukup!');
    }
  };

  return (
    <div className="unlocks-menu">
      <div style={{ position: 'absolute', top: '20px', right: '20px', background: 'rgba(0,0,0,0.5)', padding: '8px 16px', borderRadius: '20px', color: '#fbbf24', fontWeight: 'bold', fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '8px', border: '1px solid #fbbf24', zIndex: 10 }}>
        🪙 {gold}
      </div>
      <header className="unlocks-header">
        <button className="back-btn" onClick={onBack}>⬅ Kembali</button>
        <h2 className="unlocks-title">🔓 Unlocks Collection</h2>
      </header>

      <div className="unlocks-tabs">
        <button 
          className={`tab-btn ${activeTab === 'hero' ? 'active' : ''}`} 
          onClick={() => setActiveTab('hero')}
        >
          🦸‍♂️ Heroes
        </button>
        <button 
          className={`tab-btn ${activeTab === 'spells' ? 'active' : ''}`} 
          onClick={() => setActiveTab('spells')}
        >
          ✨ Spells
        </button>
      </div>

      <div className="unlocks-content">
        {activeTab === 'hero' && (
          <div className="collection-grid">
            {UNIT_DEFINITIONS.map((unit) => {
              const isLocked = !isCardUnlocked(unit.id);
              const current = progress[unit.id] || 0;
              return <HeroCard key={unit.id} unit={unit} isLocked={isLocked} currentProgress={current} playerGold={gold} onUnlock={(price) => handleUnlock(unit.id, price)} />;
            })}
          </div>
        )}

        {activeTab === 'spells' && (
          <div className="collection-grid">
            {SPELL_DEFINITIONS.map((spell) => {
              const isLocked = !isCardUnlocked(spell.id);
              const current = progress[spell.id] || 0;
              return <SpellCard key={spell.id} spell={spell} isLocked={isLocked} currentProgress={current} playerGold={gold} onUnlock={(price) => handleUnlock(spell.id, price)} />;
            })}
          </div>
        )}
      </div>
    </div>
  );
}

// ── Card Components ─────────────────────────────────────────────────────────

function HeroCard({ unit, isLocked, currentProgress, playerGold, onUnlock }: { unit: UnitDef, isLocked: boolean, currentProgress: number, playerGold: number, onUnlock: (price: number) => void }) {
  const faction = FACTION_META[unit.faction];
  const req = unit.quest?.requiredCount || 1;
  const isReadyToUnlock = currentProgress >= req;
  const price = unit.unlockPrice || 0;
  const canAfford = playerGold >= price;
  
  return (
    <div className={`collection-card ${isLocked && !isReadyToUnlock ? 'locked' : ''}`} style={isLocked ? { 
      height: 'auto', paddingBottom: '16px',
      borderColor: isReadyToUnlock ? '#fbbf24' : undefined,
      boxShadow: isReadyToUnlock ? '0 0 15px rgba(251, 191, 36, 0.3)' : undefined
    } : undefined}>
      {isLocked && !isReadyToUnlock && <div className="lock-overlay" style={{ opacity: 0.2 }}>🔒</div>}
      <div className="col-header" style={{ borderColor: faction.color, color: faction.color }}>
        {faction.emoji} {faction.name}
      </div>
      <div className="col-emoji">{isLocked && !isReadyToUnlock ? '❓' : unit.emoji}</div>
      <div className="col-name" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
        {isLocked && !isReadyToUnlock ? '???' : unit.name}
        {(!isLocked || isReadyToUnlock) && (
          <span style={{ fontSize: '0.7rem', color: '#fbbf24', background: 'rgba(251,191,36,0.15)', padding: '2px 6px', borderRadius: '8px' }}>🔋 {unit.cost}</span>
        )}
      </div>
      {(!isLocked || isReadyToUnlock) && (
        <>
          <div className="col-stats">
            <span>❤️ {unit.hp}</span>
            <span title={`Tipe Serangan: ${unit.attackType}`}>
              {unit.attackType === 'melee' ? '🗡️' : unit.attackType === 'ranged' ? '🎯' : '💥'} {unit.attack}
            </span>
          </div>
          <div style={{ fontSize: '0.7rem', textAlign: 'center', color: '#94a3b8', marginTop: '2px', textTransform: 'capitalize' }}>
            Type: {unit.attackType}
          </div>
          <div className="col-desc">{unit.specialAbility}</div>
        </>
      )}
      {isLocked && unit.quest && (
        <div className="quest-overlay" style={{ marginTop: '10px', position: 'relative', zIndex: 10 }}>
          <div style={{ fontSize: '0.8rem', color: '#cbd5e1', textAlign: 'center', marginBottom: '8px' }}>
            {unit.quest.description}
          </div>
          <div className="progress-bar-bg" style={{ width: '100%', height: '8px', background: '#334155', borderRadius: '4px', overflow: 'hidden', marginBottom: '4px' }}>
            <div className="progress-bar-fill" style={{ width: `${Math.min(100, (currentProgress / req) * 100)}%`, height: '100%', background: isReadyToUnlock ? '#22c55e' : '#3b82f6', transition: 'width 0.3s' }} />
          </div>
          <div style={{ fontSize: '0.7rem', textAlign: 'center', color: '#94a3b8', marginBottom: '8px' }}>
            {Math.min(currentProgress, req)} / {req}
          </div>
          <button 
            disabled={!isReadyToUnlock || !canAfford}
            onClick={() => onUnlock(price)}
            style={{ 
              width: '100%', padding: '8px', borderRadius: '4px', border: isReadyToUnlock ? '2px solid #fbbf24' : 'none', fontWeight: 'bold', cursor: isReadyToUnlock && canAfford ? 'pointer' : 'not-allowed',
              background: isReadyToUnlock ? (canAfford ? '#fbbf24' : 'transparent') : '#475569', 
              color: isReadyToUnlock ? (canAfford ? '#000' : '#fbbf24') : '#94a3b8'
            }}
          >
            {isReadyToUnlock ? (canAfford ? `✨ UNLOCK (🪙 ${price})` : `KURANG KOIN (🪙 ${price})`) : 'TERKUNCI 🔒'}
          </button>
        </div>
      )}
    </div>
  );
}

function SpellCard({ spell, isLocked, currentProgress, playerGold, onUnlock }: { spell: SpellDef, isLocked: boolean, currentProgress: number, playerGold: number, onUnlock: (price: number) => void }) {
  const req = spell.quest?.requiredCount || 1;
  const isReadyToUnlock = currentProgress >= req;
  const price = spell.unlockPrice || 0;
  const canAfford = playerGold >= price;

  return (
    <div className={`collection-card rarity-border-${spell.rarity} ${isLocked && !isReadyToUnlock ? 'locked' : ''}`} style={isLocked ? { 
      height: 'auto', paddingBottom: '16px',
      borderColor: isReadyToUnlock ? '#fbbf24' : undefined,
      boxShadow: isReadyToUnlock ? '0 0 15px rgba(251, 191, 36, 0.3)' : undefined
    } : undefined}>
      {isLocked && !isReadyToUnlock && <div className="lock-overlay" style={{ opacity: 0.2 }}>🔒</div>}
      <div className="col-header spell-header">
        ⚡ {spell.cost} Mana
      </div>
      <div className="col-emoji">{isLocked && !isReadyToUnlock ? '❓' : spell.emoji}</div>
      <div className="col-name">{isLocked && !isReadyToUnlock ? '???' : spell.name}</div>
      {(!isLocked || isReadyToUnlock) && (
        <>
          <div className="col-rarity">{spell.rarity.toUpperCase()}</div>
          <div className="col-desc">{spell.description}</div>
        </>
      )}
      {isLocked && spell.quest && (
        <div className="quest-overlay" style={{ marginTop: '10px', position: 'relative', zIndex: 10 }}>
          <div style={{ fontSize: '0.8rem', color: '#cbd5e1', textAlign: 'center', marginBottom: '8px' }}>
            {spell.quest.description}
          </div>
          <div className="progress-bar-bg" style={{ width: '100%', height: '8px', background: '#334155', borderRadius: '4px', overflow: 'hidden', marginBottom: '4px' }}>
            <div className="progress-bar-fill" style={{ width: `${Math.min(100, (currentProgress / req) * 100)}%`, height: '100%', background: isReadyToUnlock ? '#22c55e' : '#3b82f6', transition: 'width 0.3s' }} />
          </div>
          <div style={{ fontSize: '0.7rem', textAlign: 'center', color: '#94a3b8', marginBottom: '8px' }}>
            {Math.min(currentProgress, req)} / {req}
          </div>
          <button 
            disabled={!isReadyToUnlock || !canAfford}
            onClick={() => onUnlock(price)}
            style={{ 
              width: '100%', padding: '8px', borderRadius: '4px', border: isReadyToUnlock ? '2px solid #fbbf24' : 'none', fontWeight: 'bold', cursor: isReadyToUnlock && canAfford ? 'pointer' : 'not-allowed',
              background: isReadyToUnlock ? (canAfford ? '#fbbf24' : 'transparent') : '#475569', 
              color: isReadyToUnlock ? (canAfford ? '#000' : '#fbbf24') : '#94a3b8'
            }}
          >
            {isReadyToUnlock ? (canAfford ? `✨ UNLOCK (🪙 ${price})` : `KURANG KOIN (🪙 ${price})`) : 'TERKUNCI 🔒'}
          </button>
        </div>
      )}
    </div>
  );
}
