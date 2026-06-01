import type { SynergyInfo } from '../types/game';
import { FACTION_META } from '../data/units';

interface SynergyPanelProps {
  synergies: SynergyInfo[];
}

export default function SynergyPanel({ synergies }: SynergyPanelProps) {
  return (
    <div className="synergy-panel" id="synergy-panel">
      <div className="panel-title">✨ Sinergi Faksi</div>

      <div className="synergy-list">
        {synergies.map((syn) => {
          const meta = FACTION_META[syn.faction];
          const progressPct = Math.min(100, (syn.count / syn.required) * 100);

          return (
            <div
              key={syn.faction}
              className={`synergy-item ${syn.active ? 'synergy-active' : ''}`}
              id={`synergy-${syn.faction}`}
            >
              {/* Header */}
              <div className="synergy-header">
                <span className="synergy-emoji">{meta.emoji}</span>
                <span
                  className="synergy-name"
                  style={{ color: syn.active ? meta.color : '#64748b' }}
                >
                  {syn.factionName}
                </span>
                <span
                  className={`synergy-count ${syn.active ? 'count-active' : ''}`}
                  style={{ color: syn.active ? meta.color : '#64748b' }}
                >
                  {syn.count}/{syn.required}
                </span>
              </div>

              {/* Progress bar */}
              <div className="synergy-progress-track">
                <div
                  className="synergy-progress-fill"
                  style={{
                    width: `${progressPct}%`,
                    background: syn.active
                      ? `linear-gradient(90deg, ${meta.color}, ${meta.color}aa)`
                      : '#334155',
                    boxShadow: syn.active ? `0 0 6px ${meta.color}` : 'none',
                  }}
                />
              </div>

              {/* Description */}
              <div className={`synergy-desc ${syn.active ? 'desc-active' : ''}`}>
                {syn.active && <span className="active-badge">AKTIF</span>}
                {syn.description}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
