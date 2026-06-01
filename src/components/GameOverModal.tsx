import type { Owner } from '../types/game';

interface GameOverModalProps {
  winner: Owner | null;
  playerHp: number;
  enemyHp: number;
  currentTurn: number;
  goldEarned?: number;
  onRestart: () => void;
}

export default function GameOverModal({
  winner,
  playerHp,
  enemyHp,
  currentTurn,
  goldEarned,
  onRestart,
}: GameOverModalProps) {
  const isWin = winner === 'player';

  return (
    <div className="modal-overlay" id="gameover-modal">
      <div className={`modal-card ${isWin ? 'modal-win' : 'modal-lose'}`}>
        {/* Big emoji */}
        <div className="modal-emoji">{isWin ? '🏆' : '💀'}</div>

        {/* Title */}
        <h1 className={`modal-title ${isWin ? 'win-text' : 'lose-text'}`}>
          {isWin ? 'KAMU MENANG!' : 'KAMU KALAH!'}
        </h1>

        {goldEarned !== undefined && (
          <div style={{ textAlign: 'center', background: 'rgba(255,215,0,0.1)', padding: '10px', borderRadius: '8px', margin: '10px 0', border: '1px solid #fbbf24' }}>
            <span style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#fbbf24' }}>
              +🪙 {goldEarned} Gold
            </span>
          </div>
        )}

        {/* Subtitle */}
        <p className="modal-subtitle">
          {isWin
            ? 'Pasukan emoji-mu berhasil mengalahkan musuh! 🎉'
            : 'Pasukan musuh terlalu kuat kali ini. Coba lagi! 💪'}
        </p>

        {/* Stats */}
        <div className="modal-stats">
          <div className="stat-row">
            <span className="stat-label">Giliran berlangsung</span>
            <span className="stat-value">{currentTurn - 1}</span>
          </div>
          <div className="stat-row">
            <span className="stat-label">HP kamu tersisa</span>
            <span className="stat-value" style={{ color: '#22c55e' }}>{playerHp}</span>
          </div>
          <div className="stat-row">
            <span className="stat-label">HP musuh tersisa</span>
            <span className="stat-value" style={{ color: '#ef4444' }}>{enemyHp}</span>
          </div>
        </div>

        {/* Buttons */}
        <div className="modal-actions">
          <button id="restart-btn" className="restart-btn" onClick={() => onRestart()}>
            🔄 Main Lagi
          </button>
        </div>

        {/* Decorative particles */}
        {isWin && (
          <div className="confetti-wrapper" aria-hidden="true">
            {['🎊', '🎉', '⭐', '✨', '🏆', '🎊', '🎉'].map((e, i) => (
              <span key={i} className="confetti-item" style={{ animationDelay: `${i * 0.15}s` }}>
                {e}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
