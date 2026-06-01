import type { BattleLogEntry } from '../types/game';
import { useEffect, useRef } from 'react';

interface BattleLogProps {
  logs: BattleLogEntry[];
}

const LOG_ICON: Record<BattleLogEntry['type'], string> = {
  attack: '⚔️',
  move: '👣',
  death: '💀',
  status: '✨',
  damage: '💔',
  heal: '💚',
  system: '📢',
  breakthrough: '💥',
};

const LOG_COLOR: Record<BattleLogEntry['type'], string> = {
  attack: '#f87171',
  move: '#94a3b8',
  death: '#8b5cf6',
  status: '#fbbf24',
  damage: '#ef4444',
  heal: '#22c55e',
  system: '#38bdf8',
  breakthrough: '#f97316',
};

export default function BattleLog({ logs }: BattleLogProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  if (logs.length === 0) {
    return (
      <div className="battle-log" id="battle-log">
        <div className="panel-title">📜 Battle Log</div>
        <div className="log-empty">
          <span>Pertempuran belum dimulai...</span>
          <span className="log-empty-sub">Letakkan unit lalu klik BATTLE!</span>
        </div>
      </div>
    );
  }

  return (
    <div className="battle-log" id="battle-log">
      <div className="panel-title">📜 Battle Log</div>
      <div className="log-entries">
        {logs.map((entry) => (
          <div
            key={entry.id}
            className={`log-entry log-${entry.type}`}
            style={{ borderLeftColor: LOG_COLOR[entry.type] }}
          >
            <span className="log-icon">{LOG_ICON[entry.type]}</span>
            <span className="log-msg">{entry.message}</span>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
