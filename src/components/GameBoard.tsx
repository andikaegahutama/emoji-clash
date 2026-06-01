import type { GameState } from '../types/game';
import { BOARD_ROWS, BOARD_COLS, PLAYER_SPAWN_ROW, canMove, canAttack } from '../engine/gameEngine';
import GameCell from './GameCell';

interface GameBoardProps {
  state: GameState;
  onCellClick: (row: number, col: number) => void;
}

export default function GameBoard({ state, onCellClick }: GameBoardProps) {
  const { board, cursedCells, selectedCardId, selectedBoardUnit, phase } = state;

  const sUnit = selectedBoardUnit ? board[selectedBoardUnit.row][selectedBoardUnit.col] : null;

  const isCursed = (row: number, col: number) =>
    cursedCells.some((cc) => cc.row === row && cc.col === col);

  const isPlayerSpawn = (row: number) =>
    row >= PLAYER_SPAWN_ROW - 1 && row <= PLAYER_SPAWN_ROW;

  const isEnemySpawn = (row: number) => row <= 1;

  const sCard = selectedCardId ? state.playerHand.find(c => c.id === selectedCardId) : null;

  const isValidPlacement = (row: number, col: number) => {
    if (phase !== 'prep' || !sCard) return false;
    
    if (sCard.cardType === 'spell') {
      const target = sCard.spellTarget;
      const unit = board[row][col];
      
      if (target === 'any' || target === 'cell') return true;
      if (target === 'friendly' && unit?.owner === 'player') return true;
      if (target === 'enemy' && unit?.owner === 'enemy') return true;
      if (target === 'all_enemies' && (unit?.owner === 'enemy' || isEnemySpawn(row))) return true;
      if (target === 'all_friendly' && (unit?.owner === 'player' || isPlayerSpawn(row))) return true;
      
      return false;
    }

    return isPlayerSpawn(row) && !board[row][col];
  };

  return (
    <div className="game-board-wrapper">
      {/* Enemy label */}
      <div className="zone-label enemy-label" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', marginBottom: '8px' }}>
        <div style={{ fontSize: '2.5rem', textShadow: '0 0 15px rgba(239, 68, 68, 0.6)' }}>🏰</div>
        <span style={{ color: '#ef4444', fontWeight: 'bold', fontSize: '0.9rem', letterSpacing: '2px' }}>KERAJAAN MUSUH</span>
        <div className="zone-dots">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="zone-dot enemy-dot" />
          ))}
        </div>
      </div>

      <div className="game-board" id="game-board">
        {Array.from({ length: BOARD_ROWS }).map((_, row) => {
          if (row === 0 || row === BOARD_ROWS - 1) {
            const isEnemy = row === 0;
            let isAttackTarget = false;
            let isInAttackRange = false;
            
            if (sUnit && sUnit.owner === 'player' && isEnemy) {
              const distance = Math.abs(sUnit.row - row); // distance to row 0
              if (distance <= sUnit.attackRange) {
                isInAttackRange = true;
                if (!sUnit.hasAttacked) isAttackTarget = true;
              }
            }
            
            return (
              <div key={row} className="board-row">
                <div className="row-label"></div>
                <div 
                  className={`game-cell ${isAttackTarget ? 'attack-target' : ''} ${isInAttackRange ? 'in-attack-range' : ''}`}
                  style={{ 
                    flex: 1, 
                    margin: '0 4px', 
                    borderRadius: '8px', 
                    background: isEnemy ? 'rgba(239, 68, 68, 0.15)' : 'rgba(59, 130, 246, 0.15)',
                    border: `2px dashed ${isEnemy ? '#ef4444' : '#3b82f6'}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: isAttackTarget ? 'crosshair' : 'default',
                    minHeight: '60px'
                  }}
                  onClick={() => isEnemy && isAttackTarget && onCellClick(row, 2)}
                >
                  <span style={{ fontSize: '1.2rem', color: isEnemy ? '#ef4444' : '#3b82f6', fontWeight: 'bold', filter: isAttackTarget ? 'drop-shadow(0 0 8px #ef4444)' : 'none' }}>
                    {isEnemy ? '🏰 Tembok Musuh' : '🏰 Tembok Kamu'}
                  </span>
                </div>
                <div className="row-label"></div>
              </div>
            );
          }

          return (
            <div key={row} className="board-row">
              {/* Row label */}
              <div className="row-label">
              </div>

              {Array.from({ length: BOARD_COLS }).map((_, col) => {
                const isSelected = selectedBoardUnit?.row === row && selectedBoardUnit?.col === col;
                let isMoveTarget = false;
                let isAttackTarget = false;
                let isInAttackRange = false;

                if (sUnit && sUnit.owner === 'player') {
                  const distance = Math.abs(sUnit.row - row) + Math.abs(sUnit.col - col);
                  if (distance <= sUnit.attackRange) {
                    isInAttackRange = true;
                  }

                  if (!sUnit.hasMoved && !board[row][col] && canMove(sUnit, row, col, board)) {
                    isMoveTarget = true;
                  }
                  const targetUnit = board[row][col];
                  if (!sUnit.hasAttacked && targetUnit && targetUnit.owner === 'enemy' && canAttack(sUnit, targetUnit)) {
                    isAttackTarget = true;
                  }
                }

                return (
                  <GameCell
                    key={`${row}-${col}`}
                    unit={board[row][col]}
                    row={row}
                    col={col}
                    isPlayerZone={isPlayerSpawn(row)}
                    isEnemyZone={isEnemySpawn(row)}
                    isCursed={isCursed(row, col)}
                    isValidPlacement={isValidPlacement(row, col)}
                    isSelected={isSelected}
                    isMoveTarget={isMoveTarget}
                    isAttackTarget={isAttackTarget}
                    isInAttackRange={isInAttackRange}
                    onClick={() => onCellClick(row, col)}
                  />
                );
              })}

              {/* Row label right */}
              <div className="row-label">
                {isEnemySpawn(row) && <span className="spawn-tag enemy-spawn">Spawn</span>}
                {isPlayerSpawn(row) && <span className="spawn-tag player-spawn">Spawn</span>}
              </div>
            </div>
          );
        })}
      </div>

      {/* Player label */}
      <div className="zone-label player-label" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', marginTop: '8px' }}>
        <div className="zone-dots">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="zone-dot player-dot" />
          ))}
        </div>
        <span style={{ color: '#3b82f6', fontWeight: 'bold', fontSize: '0.9rem', letterSpacing: '2px' }}>KERAJAAN KAMU</span>
        <div style={{ fontSize: '2.5rem', textShadow: '0 0 15px rgba(59, 130, 246, 0.6)' }}>🏰</div>
      </div>
    </div>
  );
}
