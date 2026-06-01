import type { GameState } from '../types/game';
import { MAX_TURNS, MAX_ENERGY } from '../engine/gameEngine';

interface PlayerHUDProps {
  state: GameState;
  onBattle: () => void;
}

function HpBar({
  hp,
  maxHp,
  owner,
}: {
  hp: number;
  maxHp: number;
  owner: 'player' | 'enemy';
}) {
  const pct = Math.max(0, (hp / maxHp) * 100);
  const color =
    pct > 60 ? '#22c55e' : pct > 30 ? '#f59e0b' : '#ef4444';

  return (
    <div className="hp-display">
      <div className="hp-label">
        {owner === 'player' ? '🛡️ HP Kerajaan Kamu' : '🏰 HP Kerajaan Musuh'}
      </div>
      <div className="hp-value" style={{ color }}>
        {hp}
        <span className="hp-max"> / 100</span>
      </div>
      <div className="hp-track">
        <div
          className="hp-track-fill"
          style={{
            width: `${pct}%`,
            background: `linear-gradient(90deg, ${color}, ${color}88)`,
            boxShadow: `0 0 8px ${color}`,
          }}
        />
      </div>
    </div>
  );
}

function EnergyOrbs({ current, max }: { current: number; max: number }) {
  return (
    <div className="energy-display">
      <div className="energy-label">🔋 Energi</div>
      <div className="energy-orbs">
        {Array.from({ length: max }).map((_, i) => (
          <div
            key={i}
            className={`energy-orb ${i < current ? 'orb-filled' : 'orb-empty'}`}
          />
        ))}
      </div>
      <div className="energy-value">
        {current}/{max}
      </div>
    </div>
  );
}

export default function PlayerHUD({ state, onBattle }: PlayerHUDProps) {
  const {
    playerHp,
    enemyHp,
    playerEnergy,
    currentTurn,
    phase,
  } = state;

  const canBattle = phase === 'prep';
  const turnsLeft = MAX_TURNS - currentTurn + 1;

  return (
    <div className="player-hud" id="player-hud">
      {/* Enemy HP (top of HUD) */}
      <div className="hud-section">
        <HpBar hp={enemyHp} maxHp={100} owner="enemy" />
      </div>

      {/* Turn counter + Battle button */}
      <div className="hud-center">
        <div className="turn-info">
          <div className="turn-badge">
            <span className="turn-label">Giliran</span>
            <span className="turn-number">{currentTurn}</span>
            <span className="turn-max">/ {MAX_TURNS}</span>
          </div>
          <div className="turn-remaining">
            {turnsLeft > 0 ? `${turnsLeft} giliran tersisa` : 'Giliran terakhir!'}
          </div>
        </div>

        <button
          id="battle-btn"
          className={`battle-btn ${!canBattle ? 'battle-btn-disabled' : ''}`}
          onClick={canBattle ? onBattle : undefined}
          disabled={!canBattle}
        >
          {phase === 'gameover' ? (
            <>🏁 Game Over</>
          ) : (
            <>⏳ Selesai Giliran ⏭️</>
          )}
        </button>

        <EnergyOrbs current={playerEnergy} max={MAX_ENERGY} />
      </div>

      {/* Player HP (bottom of HUD) */}
      <div className="hud-section">
        <HpBar hp={playerHp} maxHp={100} owner="player" />
      </div>
    </div>
  );
}
