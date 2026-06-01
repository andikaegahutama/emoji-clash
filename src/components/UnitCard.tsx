import type { HandCard } from '../types/game';
import { FACTION_META } from '../data/units';

interface UnitCardProps {
  card: HandCard;
  isSelected: boolean;
  playerEnergy: number;
  onSelect: () => void;
  onQuickPlay: () => void;
  mergeable?: boolean;
  mergeTarget?: HandCard | null;
  onMerge?: () => void;
}

export default function UnitCard({
  card,
  isSelected,
  playerEnergy,
  onSelect,
  onQuickPlay,
  mergeable,
  onMerge,
}: UnitCardProps) {
  const canAfford = card.cost <= playerEnergy;
  const factionMeta = card.faction ? FACTION_META[card.faction] : null;

  return (
    <div
      className={`unit-card rarity-${card.rarity} ${isSelected ? 'selected' : ''} ${!canAfford ? 'unaffordable' : ''} ${
        mergeable ? 'mergeable' : ''
      } ${card.cardType === 'spell' ? 'spell-card' : ''}`}
      id={`card-${card.id}`}
      onClick={onSelect}
      onDoubleClick={canAfford && card.cardType === 'unit' ? onQuickPlay : undefined}
      title={`${card.name}\n${card.description}\n${card.cardType === 'unit' ? 'Double-click untuk deploy cepat' : 'Klik petak target di papan'}`}
    >
      {/* Cost badge */}
      <div className={`card-cost ${!canAfford ? 'cost-unavailable' : ''}`}>
        {card.cardType === 'spell' ? '⚡' : '🔋'}{card.cost}
      </div>

      {/* Stars */}
      {card.stars === 2 && <div className="card-stars">⭐⭐</div>}

      {/* Faction badge */}
      {factionMeta && (
        <div
          className="card-faction"
          style={{ color: factionMeta.color, borderColor: factionMeta.color }}
        >
          {factionMeta.emoji} {factionMeta.name}
        </div>
      )}

      {/* Main emoji */}
      <div className="card-emoji">{card.emoji}</div>

      {/* Name and Rarity */}
      <div className="card-name-wrapper">
        <div className="card-name">{card.name}</div>
        <div className="card-rarity">{card.rarity.toUpperCase()}</div>
      </div>

      {/* Stats */}
      {card.cardType === 'unit' ? (
        <div className="card-stats">
          <span className="stat hp" title="HP">❤️ {card.baseHp}</span>
          <span className="stat atk" title="Attack">
            {card.attackType === 'melee' ? '🗡️' : card.attackType === 'ranged' ? '🎯' : '💥'} {card.baseAttack}
          </span>
        </div>
      ) : (
        <div className="card-desc-mini" style={{ fontSize: '0.65rem', padding: '0 4px', textAlign: 'center', color: '#cbd5e1', lineHeight: '1.2' }}>
          {card.description}
        </div>
      )}

      {/* Merge button */}
      {mergeable && onMerge && (
        <button
          className="merge-btn"
          disabled={playerEnergy < 5}
          onClick={(e) => {
            e.stopPropagation();
            if (playerEnergy >= 5) onMerge();
          }}
          title={playerEnergy < 5 ? "Butuh 5 Energi untuk merge!" : "Gabung jadi ⭐⭐! (Biaya: 5 Energi)"}
          style={{
            opacity: playerEnergy < 5 ? 0.5 : 1,
            cursor: playerEnergy < 5 ? 'not-allowed' : 'pointer',
          }}
        >
          ✨ Merge (⚡5)
        </button>
      )}

      {/* Selected indicator */}
      {isSelected && <div className="card-selected-ring" />}
    </div>
  );
}
