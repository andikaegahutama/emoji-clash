import type { GameState, BoardUnit } from '../types/game';
import { 
  createBoardUnit, 
  cloneBoard, 
  ENEMY_SPAWN_ROW, 
  BOARD_COLS, 
  BOARD_ROWS,
  canAttack,
  canMove,
  moveUnit,
  attackUnit,
  attackCastle,
  manhattanDist,
  processTurnEffects,
  castSpell
} from './gameEngine';

function getEnemyUnits(board: (BoardUnit | null)[][]): BoardUnit[] {
  const units: BoardUnit[] = [];
  for (const row of board) {
    for (const cell of row) {
      if (cell && cell.owner === 'enemy') {
        units.push(cell);
      }
    }
  }
  return units;
}

function getPlayerUnits(board: (BoardUnit | null)[][]): BoardUnit[] {
  const units: BoardUnit[] = [];
  for (const row of board) {
    for (const cell of row) {
      if (cell && cell.owner === 'player') {
        units.push(cell);
      }
    }
  }
  return units;
}

function findNearestPlayer(unit: BoardUnit, board: (BoardUnit | null)[][]): BoardUnit | null {
  const players = getPlayerUnits(board);
  if (!players.length) return null;

  let nearest: BoardUnit | null = null;
  let minDist = Infinity;
  for (const p of players) {
    const d = manhattanDist(unit.row, unit.col, p.row, p.col);
    if (d < minDist) { minDist = d; nearest = p; }
  }
  return nearest;
}

export function runAITurn(initialState: GameState): GameState {
  let state = processTurnEffects(initialState, false);
  
  // 1. Spawning Phase
  let enemyHand = [...state.enemyHand];
  let enemyEnergy = state.enemyEnergy;

  const playable = enemyHand
    .filter((c) => c.cost <= enemyEnergy)
    .sort((a, b) => (b.baseAttack || 0) - (a.baseAttack || 0));

  for (const card of playable) {
    if (card.cost > enemyEnergy) continue;

    if (card.cardType === 'spell') {
      let targetRow = -1;
      let targetCol = -1;

      if (card.spellTarget === 'friendly' || card.spellTarget === 'all_friendly') {
        const friends = getEnemyUnits(state.board);
        if (friends.length) {
          const target = friends.sort((a, b) => a.hp - b.hp)[0];
          targetRow = target.row;
          targetCol = target.col;
        }
      } else {
        const players = getPlayerUnits(state.board);
        if (players.length) {
          const target = players.sort((a, b) => b.hp - a.hp)[0];
          targetRow = target.row;
          targetCol = target.col;
        }
      }

      if (targetRow !== -1 && targetCol !== -1) {
        state = castSpell(state, card.id, targetRow, targetCol, 'enemy');
        enemyEnergy = state.enemyEnergy;
        enemyHand = state.enemyHand;
      }
      continue;
    }

    let placed = false;
    outer: for (let spawnRow = ENEMY_SPAWN_ROW; spawnRow <= ENEMY_SPAWN_ROW + 1; spawnRow++) {
      for (let col = 0; col < BOARD_COLS; col++) {
        if (!state.board[spawnRow][col]) {
          const unit = createBoardUnit(card, 'enemy', spawnRow, col);
          const newBoard = cloneBoard(state.board);
          newBoard[spawnRow][col] = unit;
          state = { ...state, board: newBoard };
          
          enemyEnergy -= card.cost;
          enemyHand = enemyHand.filter((c) => c.id !== card.id);
          placed = true;
          break outer;
        }
      }
    }

    if (!placed) break;
    if (enemyEnergy <= 0) break;
  }
  
  state = { ...state, enemyHand, enemyEnergy };

  // 2. Tactical Movement and Attacking Phase
  // We re-fetch units after each action because board state changes.
  let hasActions = true;
  let safetyCounter = 0;
  
  while (hasActions && safetyCounter < 50) {
    safetyCounter++;
    hasActions = false;
    
    const enemies = getEnemyUnits(state.board).sort((a, b) => b.row - a.row); // Move front lines first
    
    for (const unit of enemies) {
      if (unit.hasMoved && unit.hasAttacked) continue;
      if (unit.statusEffect === 'frozen') {
        unit.hasMoved = true;
        unit.hasAttacked = true;
        continue;
      }
      
      const target = findNearestPlayer(unit, state.board);
      if (!target) {
        // No players, check if can attack castle
        if (!unit.hasAttacked && Math.abs(unit.row - (BOARD_ROWS - 1)) <= unit.attackRange) {
          state = attackCastle(state, unit.row, unit.col, true);
          hasActions = true;
          break;
        }

        // otherwise just move down if possible
        if (!unit.hasMoved) {
          if (canMove(unit, unit.row + 1, unit.col, state.board)) {
            state = moveUnit(state, unit.row, unit.col, unit.row + 1, unit.col);
            hasActions = true;
            break; // Board changed, restart loop
          }
          unit.hasMoved = true; // Mark done if can't move down
        }
        
        // Mark attack done if can't do anything else
        if (!unit.hasAttacked) {
           unit.hasAttacked = true;
           state.board[unit.row][unit.col]!.hasAttacked = true;
        }
        continue;
      }

      // If can attack player castle immediately, prefer that! (or attack player unit)
      if (!unit.hasAttacked && Math.abs(unit.row - (BOARD_ROWS - 1)) <= unit.attackRange) {
        state = attackCastle(state, unit.row, unit.col, true);
        hasActions = true;
        break;
      }

      // If can attack immediately, do so
      if (!unit.hasAttacked && canAttack(unit, target)) {
        state = attackUnit(state, unit.row, unit.col, target.row, target.col);
        hasActions = true;
        break;
      }

      // Otherwise try to move closer
      if (!unit.hasMoved) {
        let bestR = unit.row;
        let bestC = unit.col;
        let bestDist = manhattanDist(unit.row, unit.col, target.row, target.col);
        
        for (let r = Math.max(0, unit.row - unit.moveRange); r <= Math.min(BOARD_ROWS - 1, unit.row + unit.moveRange); r++) {
          for (let c = Math.max(0, unit.col - unit.moveRange); c <= Math.min(BOARD_COLS - 1, unit.col + unit.moveRange); c++) {
            if (canMove(unit, r, c, state.board)) {
              const d = manhattanDist(r, c, target.row, target.col);
              if (d < bestDist) {
                bestDist = d;
                bestR = r;
                bestC = c;
              }
            }
          }
        }
        
        if (bestR !== unit.row || bestC !== unit.col) {
          state = moveUnit(state, unit.row, unit.col, bestR, bestC);
          hasActions = true;
          break;
        } else {
          // Can't move closer
          unit.hasMoved = true;
          // Mutate the board directly just to avoid infinite loop
          state.board[unit.row][unit.col]!.hasMoved = true;
        }
      }
      
      // If moved but can't attack, mark attack as done to prevent looping
      if (unit.hasMoved && !unit.hasAttacked && !canAttack(unit, target)) {
        unit.hasAttacked = true;
        state.board[unit.row][unit.col]!.hasAttacked = true;
      }
    }
  }

  return state;
}
