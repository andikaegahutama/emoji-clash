import type { BoardUnit } from '../types/game';
import { FACTION_META } from '../data/units';

interface GameCellProps {
  unit: BoardUnit | null;
  row: number;
  col: number;
  isPlayerZone: boolean;
  isEnemyZone: boolean;
  isCursed: boolean;
  isValidPlacement: boolean;
  isSelected?: boolean;
  isMoveTarget?: boolean;
  isAttackTarget?: boolean;
  isInAttackRange?: boolean;
  onClick: () => void;
}

const STATUS_GLOW: Record<string, string> = {
  enraged: 'cell-enraged',
  frozen: 'cell-frozen',
  poisoned: 'cell-poisoned',
  none: '',
};

export default function GameCell({
  unit,
  row,
  col,
  isPlayerZone,
  isEnemyZone,
  isCursed,
  isValidPlacement,
  isSelected,
  isMoveTarget,
  isAttackTarget,
  isInAttackRange,
  onClick,
}: GameCellProps) {
  const zoneClass = isPlayerZone
    ? 'player-zone'
    : isEnemyZone
    ? 'enemy-zone'
    : 'neutral-zone';

  const hpPct = unit ? Math.max(0, (unit.hp / unit.maxHp) * 100) : 0;
  const hpColor =
    hpPct > 60 ? '#22c55e' : hpPct > 30 ? '#f59e0b' : '#ef4444';

  const statusGlow = unit ? STATUS_GLOW[unit.statusEffect] || '' : '';

  return (
    <div
      className={`game-cell ${zoneClass} ${isCursed ? 'cursed' : ''} ${
        isValidPlacement ? 'valid-placement' : ''
      } ${isSelected ? 'selected-unit' : ''} ${isMoveTarget ? 'move-target' : ''} ${
        isAttackTarget ? 'attack-target' : ''
      } ${isInAttackRange ? 'in-attack-range' : ''} ${unit ? 'has-unit' : ''} ${statusGlow} ${unit && unit.hasMoved && unit.hasAttacked ? 'unit-exhausted' : ''}`}
      onClick={onClick}
      data-row={row}
      data-col={col}
      id={`cell-${row}-${col}`}
    >
      {/* Cursed overlay */}
      {isCursed && <div className="curse-overlay">☠️</div>}

      {/* Valid placement highlight */}
      {isValidPlacement && !unit && (
        <div className="placement-hint">+</div>
      )}

      {/* Tactical highlights */}
      {isMoveTarget && <div className="move-hint"></div>}
      {isAttackTarget && <div className="attack-hint">🎯</div>}

      {unit && (
        <div className={`unit-wrapper ${statusGlow} rarity-ring-${unit.rarity}`}>
          {/* Stars badge */}
          {unit.stars === 2 && <div className="star-badge">⭐⭐</div>}

          {/* Status effect badge */}
          {unit.statusEffect !== 'none' && (
            <div className="status-badge">
              {unit.statusEffect === 'enraged' && '😡'}
              {unit.statusEffect === 'frozen' && '🥶'}
              {unit.statusEffect === 'poisoned' && '🤢'}
            </div>
          )}

          {/* Faction indicator */}
          <div
            className="faction-dot"
            style={{ background: FACTION_META[unit.faction].color }}
            title={FACTION_META[unit.faction].name}
          />

          {/* Owner indicator */}
          <div className={`owner-ring ${unit.owner}`} />

          {/* Main emoji */}
          <div className="unit-emoji">{unit.emoji}</div>

          {/* HP bar */}
          <div className="hp-bar-track">
            <div
              className="hp-bar-fill"
              style={{ width: `${hpPct}%`, background: hpColor }}
            />
          </div>

          {/* HP text */}
          <div className="hp-text">
            {unit.hp}/{unit.maxHp}
          </div>
        </div>
      )}
    </div>
  );
}
