import type {
  GameState,
  BoardUnit,
  HandCard,
  Owner,
  BattleLogEntry,
  CursedCell,
  SynergyInfo,
  Rarity,
} from '../types/game';
import { getUnitDef } from '../data/units';
import { SPELL_DEFINITIONS } from '../data/spells';
import { calculateSynergies, isSynergyActive } from './synergy';
import { trackKill, trackMatch } from './questEngine';
import { trackDailyProgress } from './dailyQuestEngine';
import { addGold, getRerollQuota, getMaxHandSlot } from './economyEngine';

// ────────────────────────────── Constants ──────────────────────────────────
export const BOARD_ROWS = 9;
export const BOARD_COLS = 5;
export const MAX_TURNS = 20;
export const PLAYER_SPAWN_ROW = 7;
export const ENEMY_SPAWN_ROW = 1;
export const MAX_ENERGY = 10;
export const ENERGY_PER_TURN = 2;

// ────────────────────────────── ID Generator ───────────────────────────────
let _idCounter = 0;
export function genId(prefix = 'id'): string {
  return `${prefix}_${++_idCounter}_${Math.random().toString(36).slice(2, 7)}`;
}

// ────────────────────────────── Board Helpers ──────────────────────────────
export function cloneBoard(board: (BoardUnit | null)[][]): (BoardUnit | null)[][] {
  return board.map((row) => row.map((cell) => (cell ? { ...cell } : null)));
}



// ────────────────────────────── Rarity Generator ───────────────────────────
export function generateRandomRarity(): Rarity {
  const r = Math.random();
  // Probabilities: Common 60%, Rare 25%, Epic 10%, Legendary 4%, Mythic 1%
  if (r < 0.60) return 'common';
  if (r < 0.85) return 'rare';
  if (r < 0.95) return 'epic';
  if (r < 0.99) return 'legendary';
  return 'mythic';
}

export function getRarityMultiplier(rarity: Rarity): number {
  switch (rarity) {
    case 'common': return 1.0;
    case 'rare': return 1.10;
    case 'epic': return 1.25;
    case 'legendary': return 1.50;
    case 'mythic': return 1.75;
  }
}

export function castSpell(
  state: GameState,
  spellId: string,
  targetRow: number,
  targetCol: number,
  casterOwner: Owner
): GameState {
  const handCard = casterOwner === 'player'
    ? state.playerHand.find(c => c.id === spellId)
    : state.enemyHand.find(c => c.id === spellId);
    
  if (!handCard || handCard.cardType !== 'spell') return state;
  const spellDef = SPELL_DEFINITIONS.find(s => s.id === handCard.typeId);
  if (!spellDef) return state;

  const nextState = { ...state };
  nextState.board = cloneBoard(state.board);
  nextState.battleLog = [...state.battleLog];

  if (casterOwner === 'player') {
    nextState.playerEnergy -= handCard.cost;
    nextState.playerHand = nextState.playerHand.filter(c => c.id !== spellId);
    nextState.playerHand = fillHand(nextState.playerHand, nextState.playerDeckTypes, nextState.playerMaxHandSize);
    trackDailyProgress('spell', 1);
  } else {
    nextState.enemyEnergy -= handCard.cost;
    nextState.enemyHand = nextState.enemyHand.filter(c => c.id !== spellId);
    nextState.enemyHand = fillHand(nextState.enemyHand, nextState.enemyDeckTypes, 5);
  }

  const logMsg = (msg: string) => nextState.battleLog.push({ id: genId('log'), type: 'system', message: msg });
  logMsg(`${casterOwner === 'player' ? 'Kamu' : 'Musuh'} merapal mantra ${spellDef.name}!`);

  const applyEffect = (row: number, col: number) => {
    const unit = nextState.board[row]?.[col];
    if (!unit) return;
    if (spellDef.effectType === 'damage' && spellDef.effectValue) {
      const wasAlive = unit.hp > 0;
      unit.hp -= spellDef.effectValue;
      if (wasAlive && unit.hp <= 0) {
        trackKill(spellDef.id, unit.typeId);
        if (unit.owner === 'enemy') trackDailyProgress('kill', 1);
        nextState.board[row][col] = null;
      }
    } else if (spellDef.effectType === 'heal' && spellDef.effectValue) {
      unit.hp = Math.min(unit.maxHp, unit.hp + spellDef.effectValue);
    } else if (spellDef.effectType === 'status' && spellDef.statusEffect) {
      unit.statusEffect = spellDef.statusEffect;
      unit.statusTurnsLeft = 1;
    } else if (spellDef.effectType === 'buff' && spellDef.effectValue) {
      unit.armor += spellDef.effectValue;
    }
  };

  if (spellDef.id === 'sp_fireball') {
    for (let r = targetRow - 1; r <= targetRow + 1; r++) {
      for (let c = targetCol - 1; c <= targetCol + 1; c++) {
        if (r >= 0 && r < BOARD_ROWS && c >= 0 && c < BOARD_COLS) applyEffect(r, c);
      }
    }
  } else if (spellDef.id === 'sp_heal') {
    for (let r = 0; r < BOARD_ROWS; r++) {
      for (let c = 0; c < BOARD_COLS; c++) {
        if (nextState.board[r][c]?.owner === casterOwner) applyEffect(r, c);
      }
    }
  } else if (spellDef.id === 'sp_freeze') {
    const enemy = casterOwner === 'player' ? 'enemy' : 'player';
    for (let r = 0; r < BOARD_ROWS; r++) {
      for (let c = 0; c < BOARD_COLS; c++) {
        if (nextState.board[r][c]?.owner === enemy) applyEffect(r, c);
      }
    }
  } else if (spellDef.id === 'sp_shield' || spellDef.id === 'sp_meteor') {
    applyEffect(targetRow, targetCol);
  }

  nextState.selectedCardId = null;
  return nextState;
}

// ────────────────────────────── Unit Factory ───────────────────────────────
export function createBoardUnit(
  card: HandCard,
  owner: Owner,
  row: number,
  col: number,
): BoardUnit {
  const def = getUnitDef(card.typeId);
  if (!def) throw new Error(`Unknown unit type: ${card.typeId}`);

  const starMultiplier = card.stars === 2 ? 1.4 : 1;
  const rarityMultiplier = getRarityMultiplier(card.rarity);
  const totalMultiplier = starMultiplier * rarityMultiplier;

  const hp = Math.round((card.baseHp || def.hp) * totalMultiplier);
  const attack = Math.round((card.baseAttack || def.attack) * totalMultiplier);
  const emoji = card.stars === 2 ? def.emoji2 : def.emoji;

  return {
    id: genId('unit'),
    typeId: card.typeId,
    emoji,
    name: card.name + (card.stars === 2 ? ' ⭐⭐' : ''),
    faction: card.faction || 'medieval',
    hp,
    maxHp: hp,
    attack,
    armor: def.armor,
    moveRange: def.moveRange,
    attackRange: def.attackRange,
    attackType: card.attackType || def.attackType || 'melee',
    cost: card.cost,
    stars: card.stars || 1,
    rarity: card.rarity,
    statusEffect: 'none',
    statusTurnsLeft: 0,
    owner,
    row,
    col,
    canFly: def.canFly,
    canPhase: def.canPhase,
    immuneToDebuff: def.immuneToDebuff,
    canTeleport: def.canTeleport,
    hasLifesteal: def.hasLifesteal,
    hasMoved: true, // Exhausted on spawn
    hasAttacked: true,
  };
}

export function createHandCard(typeId: string, stars: 1 | 2 = 1, forceRarity?: Rarity): HandCard {
  const def = getUnitDef(typeId);
  if (def) {
    const rarity = forceRarity || generateRandomRarity();
    return {
      id: genId('card'),
      typeId: def.id,
      cardType: 'unit',
      emoji: stars === 2 ? def.emoji2 : def.emoji,
      name: def.name,
      faction: def.faction,
      cost: Math.max(1, def.cost - (stars === 2 ? 1 : 0)),
      stars,
      rarity,
      baseHp: def.hp,
      baseAttack: def.attack,
      attackType: def.attackType,
      description: def.description,
    };
  }

  const spellDef = SPELL_DEFINITIONS.find((s) => s.id === typeId);
  if (spellDef) {
    return {
      id: genId('card'),
      typeId: spellDef.id,
      cardType: 'spell',
      emoji: spellDef.emoji,
      name: spellDef.name,
      cost: spellDef.cost,
      rarity: spellDef.rarity,
      description: spellDef.description,
      spellTarget: spellDef.target,
    };
  }

  throw new Error(`Unknown card: ${typeId}`);
}

// ────────────────────────────── Init Game ──────────────────────────────────
export function drawRandomCard(deckTypes: string[]): HandCard {
  const index = Math.floor(Math.random() * deckTypes.length);
  return createHandCard(deckTypes[index]);
}

export function fillHand(hand: HandCard[], deckTypes: string[], maxHandSize: number): HandCard[] {
  const newHand = [...hand];
  while (newHand.length < maxHandSize) {
    newHand.push(drawRandomCard(deckTypes));
  }
  return newHand;
}

export function initGameState(customDeckIds?: string[]): GameState {
  const emptyBoard: (BoardUnit | null)[][] = Array.from({ length: BOARD_ROWS }, () =>
    Array(BOARD_COLS).fill(null),
  );

  const playerDeckTypes = customDeckIds && customDeckIds.length > 0 
    ? customDeckIds 
    : ['knight', 'archer', 'mage', 'skeleton', 'ghost', 'robot', 'wolf', 'bear'];
  const enemyDeckTypes = ['zombie', 'skeleton', 'ghost', 'alien', 'cyborg', 'wolf', 'eagle', 'robot'];

  const playerMaxHandSize = getMaxHandSlot();
  const playerRerollsLeft = getRerollQuota();

  const playerHand = fillHand([], playerDeckTypes, playerMaxHandSize);
  const enemyHand = fillHand([], enemyDeckTypes, 5);

  return {
    board: emptyBoard,
    playerHp: 100,
    enemyHp: 100,
    playerEnergy: ENERGY_PER_TURN,
    enemyEnergy: ENERGY_PER_TURN,
    currentTurn: 1,
    playerHand,
    playerDeckTypes,
    playerMaxHandSize,
    playerRerollsLeft,
    enemyHand,
    enemyDeckTypes,
    cursedCells: [],
    synergies: calculateSynergies(emptyBoard, 'player'),
    gameOver: false,
    winner: null,
    battleLog: [],
    selectedCardId: null,
    selectedBoardUnit: null,
    phase: 'prep',
  };
}

// ────────────────────────────── Combat Math ────────────────────────────────
export function chebyshevDist(r1: number, c1: number, r2: number, c2: number): number {
  return Math.max(Math.abs(r1 - r2), Math.abs(c1 - c2));
}

export function manhattanDist(r1: number, c1: number, r2: number, c2: number): number {
  return Math.abs(r1 - r2) + Math.abs(c1 - c2);
}

export function canAttack(attacker: BoardUnit, target: BoardUnit): boolean {
  return manhattanDist(attacker.row, attacker.col, target.row, target.col) <= attacker.attackRange;
}



export function calcDamage(
  attacker: BoardUnit,
  defender: BoardUnit,
  playerSynergies: SynergyInfo[],
  enemySynergies: SynergyInfo[],
): number {
  let dmg = attacker.attack;

  // Enraged bonus
  if (attacker.statusEffect === 'enraged') dmg = Math.round(dmg * 1.5);

  // Armor (base)
  let armor = defender.armor;

  // Medieval synergy: +2 armor for medieval units
  const defSynergies = defender.owner === 'player' ? playerSynergies : enemySynergies;
  if (defender.faction === 'medieval' && isSynergyActive(defSynergies, 'medieval')) {
    armor += 2;
  }

  dmg = Math.max(1, dmg - armor);

  // Enraged defender takes more damage
  if (defender.statusEffect === 'enraged') dmg = Math.round(dmg * 1.25);

  return dmg;
}

export function processTurnEffects(state: GameState, isPlayerTurnStart: boolean): GameState {
  const board = cloneBoard(state.board);
  const logs: BattleLogEntry[] = [...state.battleLog];
  const cursedCells = [...state.cursedCells];

  const addLog = (message: string, type: BattleLogEntry['type'] = 'system') => {
    logs.push({ id: genId('log'), message, type });
  };

  // Only apply poison/curses/status on player's turn start
  if (isPlayerTurnStart) {
    addLog(`━━ Giliran ${state.currentTurn} dimulai ━━`, 'system');

    // Cursed cell damage
    for (const cc of cursedCells) {
      const u = board[cc.row]?.[cc.col];
      if (u) {
        u.hp = Math.max(0, u.hp - 1);
        addLog(`☠️ ${u.name} terkena kutukan! (-1 HP)`, 'status');
      }
    }

    // Poison + status tick
    for (const row of board) {
      for (const u of row) {
        if (!u) continue;
        if (u.statusEffect === 'poisoned') {
          const dmg = Math.max(1, Math.round(u.maxHp * 0.05));
          u.hp = Math.max(0, u.hp - dmg);
          addLog(`🤢 ${u.name} keracunan! (-${dmg} HP)`, 'status');
        }

        if (u.statusEffect === 'frozen') {
          if (u.statusTurnsLeft > 0) {
            u.statusTurnsLeft--;
            if (u.statusTurnsLeft === 0) {
              u.statusEffect = 'none';
              addLog(`🌡️ ${u.name} sudah tidak beku`, 'status');
            }
          }
        }

        // Check enraged
        if (u.hp / u.maxHp < 0.4 && u.statusEffect === 'none' && !u.immuneToDebuff) {
          u.statusEffect = 'enraged';
          addLog(`😡 ${u.name} MENGAMUK! DMG +50%`, 'status');
        }
        
        // Refresh moves if it's the owner's turn
        if (u.owner === 'player') {
          u.hasMoved = false;
          u.hasAttacked = false;
        }
      }
    }
  } else {
    // Enemy turn start: refresh enemy moves
    for (const row of board) {
      for (const u of row) {
        if (u && u.owner === 'enemy') {
          u.hasMoved = false;
          u.hasAttacked = false;
        }
      }
    }
  }

  const { board: purgedBoard, logs: purgeLogs, cursedCells: newCursed } = purgeDeadUnits(board, cursedCells, state.synergies, state.synergies);
  
  return {
    ...state,
    board: purgedBoard,
    battleLog: [...logs, ...purgeLogs].slice(-60),
    cursedCells: newCursed,
  };
}

export function purgeDeadUnits(board: (BoardUnit | null)[][], cursedCells: CursedCell[], playerSyn: SynergyInfo[], enemySyn: SynergyInfo[]) {
  const logs: BattleLogEntry[] = [];
  const newCursed = [...cursedCells];
  const newBoard = cloneBoard(board);

  for (let r = 0; r < BOARD_ROWS; r++) {
    for (let c = 0; c < BOARD_COLS; c++) {
      const u = newBoard[r][c];
      if (u && u.hp <= 0) {
        logs.push({ id: genId('log'), message: `💀 ${u.name} gugur!`, type: 'death' });
        const syn = u.owner === 'player' ? playerSyn : enemySyn;
        if (u.faction === 'undead' && isSynergyActive(syn, 'undead')) {
          if (!newCursed.find((cc) => cc.row === r && cc.col === c)) {
            newCursed.push({ row: r, col: c });
            logs.push({ id: genId('log'), message: `☠️ Kutukan muncul di (${r},${c})!`, type: 'status' });
          }
        }
        newBoard[r][c] = null;
      }
    }
  }
  return { board: newBoard, logs, cursedCells: newCursed };
}

export function checkWinCondition(state: GameState): GameState {
  let gameOver = false;
  let winner: Owner | null = null;
  const logs = [...state.battleLog];
  
  const playerHp = state.playerHp;
  const enemyHp = state.enemyHp;
  const board = cloneBoard(state.board);

  if (playerHp <= 0 && enemyHp <= 0) {
    gameOver = true; winner = 'player';
    logs.push({ id: genId('log'), message: '🤝 Seri! Kamu dianggap menang!', type: 'system' });
  } else if (enemyHp <= 0) {
    gameOver = true; winner = 'player';
    logs.push({ id: genId('log'), message: '🎉 KAMU MENANG! HP musuh habis!', type: 'system' });
  } else if (playerHp <= 0) {
    gameOver = true; winner = 'enemy';
    logs.push({ id: genId('log'), message: '💀 KAMU KALAH! HP habis!', type: 'system' });
  } else if (state.currentTurn >= MAX_TURNS) {
    gameOver = true;
    winner = playerHp >= enemyHp ? 'player' : 'enemy';
    logs.push({ id: genId('log'), message: `⏱️ Waktu habis! ${winner === 'player' ? 'Kamu menang!' : 'Musuh menang!'}`, type: 'system' });
  }

  if (!state.gameOver && gameOver) {
    const reward = winner === 'player' ? 50 : 15;
    addGold(reward);
    trackDailyProgress('match', 1);
    trackMatch();
    // Track total matches for deck slot unlock
    try {
      const prev = parseInt(localStorage.getItem('emojiClash_totalMatches') || '0', 10);
      localStorage.setItem('emojiClash_totalMatches', (prev + 1).toString());
    } catch { /* noop */ }
    return {
      ...state,
      board,
      playerHp,
      enemyHp,
      gameOver,
      winner,
      goldEarned: reward,
      phase: 'gameover',
      battleLog: logs.slice(-60),
    };
  }

  return {
    ...state,
    board,
    playerHp,
    enemyHp,
    gameOver,
    winner,
    phase: gameOver ? 'gameover' : state.phase,
    battleLog: logs.slice(-60),
  };
}

// ────────────────────────────── Next Turn Prep ─────────────────────────────
export function applyNextTurnPrep(state: GameState): GameState {
  const newPlayerEnergy = Math.min(MAX_ENERGY, state.playerEnergy + ENERGY_PER_TURN);
  const newEnemyEnergy = Math.min(MAX_ENERGY, state.enemyEnergy + ENERGY_PER_TURN);

  const playerHand = fillHand(state.playerHand, state.playerDeckTypes, state.playerMaxHandSize);
  const enemyHand = fillHand(state.enemyHand, state.enemyDeckTypes, 5);

  return {
    ...state,
    playerEnergy: newPlayerEnergy,
    enemyEnergy: newEnemyEnergy,
    playerHand,
    enemyHand,
    // UI State
    selectedCardId: null,
    selectedBoardUnit: null,
    phase: 'prep',
  };
}

export function canMove(unit: BoardUnit, toR: number, toC: number, board: (BoardUnit | null)[][]): boolean {
  if (toR <= 0 || toR >= BOARD_ROWS - 1 || toC < 0 || toC >= BOARD_COLS) return false;
  if (board[toR][toC] !== null) return false;
  return chebyshevDist(unit.row, unit.col, toR, toC) <= unit.moveRange;
}

export function moveUnit(state: GameState, fromR: number, fromC: number, toR: number, toC: number): GameState {
  const board = cloneBoard(state.board);
  const unit = board[fromR][fromC];
  if (!unit || unit.hasMoved) return state;

  board[fromR][fromC] = null;
  unit.row = toR;
  unit.col = toC;
  unit.hasMoved = true;
  board[toR][toC] = unit;

  return { ...state, board };
}

export function attackCastle(state: GameState, attackerR: number, attackerC: number, isPlayerCastle: boolean): GameState {
  const board = cloneBoard(state.board);
  const attacker = board[attackerR][attackerC];
  if (!attacker || attacker.hasAttacked) return state;

  const targetRow = isPlayerCastle ? BOARD_ROWS - 1 : 0;
  const dist = Math.abs(attacker.row - targetRow);
  if (dist > attacker.attackRange) return state;

  const dmg = Math.max(1, attacker.stars === 2 ? Math.round(attacker.attack * 1.5) : attacker.attack);
  
  let newPlayerHp = state.playerHp;
  let newEnemyHp = state.enemyHp;
  
  if (isPlayerCastle) {
    newPlayerHp = Math.max(0, newPlayerHp - dmg);
  } else {
    newEnemyHp = Math.max(0, newEnemyHp - dmg);
  }

  attacker.hasAttacked = true;

  const logs = [...state.battleLog];
  logs.push({ 
    id: genId('log'), 
    message: `🏰 ${attacker.name} menyerang Kerajaan ${isPlayerCastle ? 'Kamu' : 'Musuh'}! (-${dmg} HP)`, 
    type: 'attack' 
  });

  return {
    ...state,
    board,
    playerHp: newPlayerHp,
    enemyHp: newEnemyHp,
    battleLog: logs.slice(-60)
  };
}

export function attackUnit(state: GameState, attackerR: number, attackerC: number, targetR: number, targetC: number): GameState {
  const board = cloneBoard(state.board);
  const attacker = board[attackerR][attackerC];
  const target = board[targetR][targetC];
  if (!attacker || !target || attacker.hasAttacked) return state;

  const playerSyn = calculateSynergies(board, 'player');
  const enemySyn = calculateSynergies(board, 'enemy');

  let dmg = calcDamage(attacker, target, playerSyn, enemySyn);
  const dist = manhattanDist(attacker.row, attacker.col, target.row, target.col);

  // Ranged Penalty
  if (attacker.attackType === 'ranged' && dist === 1) {
    dmg = Math.max(1, Math.floor(dmg / 2));
  }

  const wasAlive = target.hp > 0;
  target.hp = Math.max(0, target.hp - dmg);
  if (wasAlive && target.hp === 0) {
    trackKill(attacker.typeId, target.typeId);
    if (target.owner === 'enemy') trackDailyProgress('kill', 1);
  }

  attacker.hasAttacked = true;

  const logs = [...state.battleLog];
  logs.push({ id: genId('log'), message: `⚔️ ${attacker.name} menyerang ${target.name}! (-${dmg} HP)`, type: 'attack' });

  // AOE Splash (hanya musuh)
  if (attacker.attackType === 'aoe') {
    const splashDmg = Math.max(1, Math.floor(attacker.attack * 0.15));
    for (let r = target.row - 1; r <= target.row + 1; r++) {
      for (let c = target.col - 1; c <= target.col + 1; c++) {
        if (r === target.row && c === target.col) continue; // skip main target
        if (r >= 0 && r < BOARD_ROWS && c >= 0 && c < BOARD_COLS) {
          const splashTarget = board[r][c];
          if (splashTarget && splashTarget.owner !== attacker.owner) {
            const splWasAlive = splashTarget.hp > 0;
            splashTarget.hp = Math.max(0, splashTarget.hp - splashDmg);
            if (splWasAlive && splashTarget.hp === 0) {
              trackKill(attacker.typeId, splashTarget.typeId);
              if (splashTarget.owner === 'enemy') trackDailyProgress('kill', 1);
            }
            logs.push({ id: genId('log'), message: `💥 ${splashTarget.name} kena cipratan AOE! (-${splashDmg} HP)`, type: 'damage' });
          }
        }
      }
    }
  }

  if (attacker.hasLifesteal) {
    const heal = Math.max(1, Math.round(dmg * 0.3));
    attacker.hp = Math.min(attacker.maxHp, attacker.hp + heal);
    logs.push({ id: genId('log'), message: `💉 ${attacker.name} mencuri ${heal} HP!`, type: 'heal' });
  }

  if (attacker.typeId === 'mage' && !target.immuneToDebuff && Math.random() < 0.4) {
    target.statusEffect = 'frozen';
    target.statusTurnsLeft = 2;
    logs.push({ id: genId('log'), message: `🥶 ${target.name} dibekukan oleh sihir!`, type: 'status' });
  }

  if (attacker.typeId === 'bear' && !target.immuneToDebuff && Math.random() < 0.5) {
    target.statusEffect = 'frozen';
    target.statusTurnsLeft = 1;
    logs.push({ id: genId('log'), message: `🐻 ${target.name} di-stun oleh Bear!`, type: 'status' });
  }

  if (attacker.typeId === 'wolf' && manhattanDist(attacker.row, attacker.col, target.row, target.col) === 1) {
    const dmg2 = Math.max(1, Math.round(attacker.attack * 0.6));
    const wolfWasAlive = target.hp > 0;
    target.hp = Math.max(0, target.hp - dmg2);
    if (wolfWasAlive && target.hp === 0) {
      trackKill(attacker.typeId, target.typeId);
      if (target.owner === 'enemy') trackDailyProgress('kill', 1);
    }
    logs.push({ id: genId('log'), message: `🐺 ${attacker.name} serangan cepat! (-${dmg2} HP)`, type: 'attack' });
  }

  const purged = purgeDeadUnits(board, state.cursedCells, playerSyn, enemySyn);
  
  return { 
    ...state, 
    board: purged.board, 
    cursedCells: purged.cursedCells,
    battleLog: [...logs, ...purged.logs].slice(-60) 
  };
}
