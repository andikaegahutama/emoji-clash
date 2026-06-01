import { useState, useCallback } from 'react';
import type { GameState, HandCard } from '../types/game';
import {
  initGameState,
  createBoardUnit,
  applyNextTurnPrep,
  cloneBoard,
  genId,
  PLAYER_SPAWN_ROW,
  BOARD_COLS,
  moveUnit,
  attackUnit,
  attackCastle,
  processTurnEffects,
  checkWinCondition,
  castSpell,
  canMove,
  canAttack,
  fillHand,
} from '../engine/gameEngine';
import { runAITurn } from '../engine/aiEngine';
import { calculateSynergies } from '../engine/synergy';

export function useGameState(customDeckIds?: string[]) {
  const [state, setState] = useState<GameState>(() => initGameState(customDeckIds));

  // ── Select a card from hand ─────────────────────────────────────────────
  const selectCard = useCallback((cardId: string | null) => {
    setState((prev) => ({ ...prev, selectedCardId: cardId, selectedBoardUnit: null }));
  }, []);

  // ── Select a unit on the board ──────────────────────────────────────────
  const selectBoardUnit = useCallback((row: number, col: number) => {
    setState((prev) => {
      if (prev.selectedBoardUnit && prev.selectedBoardUnit.row === row && prev.selectedBoardUnit.col === col) {
        return { ...prev, selectedBoardUnit: null };
      }
      return { ...prev, selectedCardId: null, selectedBoardUnit: { row, col } };
    });
  }, []);

  // ── Place selected card on a specific cell ──────────────────────────────
  const placeCardOnCell = useCallback((row: number, col: number) => {
    setState((prev) => {
      if (!prev.selectedCardId) return prev;
      const card = prev.playerHand.find((c) => c.id === prev.selectedCardId);
      if (!card || prev.playerEnergy < card.cost) return { ...prev, selectedCardId: null };

      if (card.cardType === 'spell') {
        let nextState = castSpell(prev, card.id, row, col, 'player');
        nextState = checkWinCondition(nextState);
        return { ...nextState, selectedCardId: null };
      }

      // Validasi penempatan unit
      if (row < PLAYER_SPAWN_ROW - 1 || row > PLAYER_SPAWN_ROW || prev.board[row][col] !== null) {
        return { ...prev, selectedCardId: null }; // invalid placement
      }
      const unit = createBoardUnit(card, 'player', row, col);
      const newBoard = cloneBoard(prev.board);
      newBoard[row][col] = unit;

      const newHand = fillHand(prev.playerHand.filter((c) => c.id !== card.id), prev.playerDeckTypes, prev.playerMaxHandSize);
      const newSynergies = calculateSynergies(newBoard, 'player');

      return {
        ...prev,
        board: newBoard,
        playerHand: newHand,
        playerEnergy: prev.playerEnergy - card.cost,
        selectedCardId: null,
        synergies: newSynergies,
      };
    });
  }, []);

  // ── Handle general click on the board ───────────────────────────────────
  const handleCellClick = useCallback((row: number, col: number) => {
    setState((prev) => {
      if (prev.phase !== 'prep') return prev; // prep is now the unified player phase
      const clickedUnit = prev.board[row][col];

      if (prev.selectedBoardUnit) {
        const sr = prev.selectedBoardUnit.row;
        const sc = prev.selectedBoardUnit.col;
        const sUnit = prev.board[sr][sc];

        if (!sUnit || sUnit.owner !== 'player') {
          return { ...prev, selectedBoardUnit: null };
        }

        if (clickedUnit) {
          if (clickedUnit.owner === 'player') {
            return { ...prev, selectedBoardUnit: { row, col } }; // switch selection
          } else {
            if (!sUnit.hasAttacked && canAttack(sUnit, clickedUnit)) {
              const nextState = attackUnit(prev, sr, sc, row, col);
              return { ...checkWinCondition(nextState), selectedBoardUnit: null };
            }
          }
        } else {
          // Check if clicking enemy castle
          if (row === 0) {
            const nextState = attackCastle(prev, sr, sc, false);
            return { ...checkWinCondition(nextState), selectedBoardUnit: null };
          }
          if (!sUnit.hasMoved && canMove(sUnit, row, col, prev.board)) {
            const nextState = moveUnit(prev, sr, sc, row, col);
            return { ...nextState, selectedBoardUnit: { row, col } };
          }
        }
        return { ...prev, selectedBoardUnit: null };
      } else {
        if (clickedUnit && clickedUnit.owner === 'player') {
          return { ...prev, selectedBoardUnit: { row, col } };
        }
      }

      return prev;
    });
  }, []);

  // ── Merge two identical cards into a ⭐⭐ card ────────────────────────────
  const mergeCards = useCallback((cardId1: string, cardId2: string) => {
    setState((prev) => {
      const c1 = prev.playerHand.find((c) => c.id === cardId1);
      const c2 = prev.playerHand.find((c) => c.id === cardId2);
      if (!c1 || !c2 || c1.typeId !== c2.typeId || c1.stars !== 1 || c2.stars !== 1 || c1.rarity !== c2.rarity) return prev;
      if (prev.playerEnergy < 5) return prev; // butuh 5 energi untuk merge

      const merged: HandCard = {
        ...c1,
        id: genId('card'),
        stars: 2,
        cost: Math.max(1, c1.cost - 1),
      };

      const newHand = fillHand(prev.playerHand
        .filter((c) => c.id !== cardId1 && c.id !== cardId2)
        .concat(merged), prev.playerDeckTypes, prev.playerMaxHandSize);

      return { ...prev, playerHand: newHand, selectedCardId: null, playerEnergy: prev.playerEnergy - 5 };
    });
  }, []);

  // ── End Turn (Triggers AI Turn) ──────────────────────────────────────────
  const endTurn = useCallback(() => {
    setState((prev) => {
      if (prev.phase !== 'prep' || prev.gameOver) return prev;

      let afterAI = runAITurn(prev);
      afterAI = checkWinCondition(afterAI);

      if (afterAI.gameOver) return afterAI;

      let nextTurn = applyNextTurnPrep(afterAI);
      nextTurn.currentTurn += 1;
      nextTurn = processTurnEffects(nextTurn, true);
      nextTurn = checkWinCondition(nextTurn);

      return nextTurn;
    });
  }, []);

  // ── Restart the game ─────────────────────────────────────────────────────
  const restartGame = useCallback((deckIds?: string[] | unknown) => {
    const validDeckIds = Array.isArray(deckIds) ? deckIds : undefined;
    setState(initGameState(validDeckIds || customDeckIds));
  }, [customDeckIds]);

  // ── Quick-play: place card in first available spawn cell ─────────────────
  const quickPlaceCard = useCallback((cardId: string) => {
    setState((prev) => {
      const card = prev.playerHand.find((c) => c.id === cardId);
      if (!card || prev.playerEnergy < card.cost) return prev;
      
      if (card.cardType === 'spell') {
        // Quick play diabaikan untuk spell karena butuh target manual
        return prev;
      }

      // Cari slot kosong di zona spawn pemain (baris 5 dan 6)
      let placedRow = -1;
      let placedCol = -1;
      outer: for (let r = PLAYER_SPAWN_ROW; r >= PLAYER_SPAWN_ROW - 1; r--) {
        for (let c = 0; c < BOARD_COLS; c++) {
          if (!prev.board[r][c]) {
            placedRow = r;
            placedCol = c;
            break outer;
          }
        }
      }

      if (placedRow === -1) return prev; 

      const unit = createBoardUnit(card, 'player', placedRow, placedCol);
      const newBoard = cloneBoard(prev.board);
      newBoard[placedRow][placedCol] = unit;

      const newHand = fillHand(prev.playerHand.filter((c) => c.id !== card.id), prev.playerDeckTypes, prev.playerMaxHandSize);
      const newSynergies = calculateSynergies(newBoard, 'player');

      return {
        ...prev,
        board: newBoard,
        playerHand: newHand,
        playerEnergy: prev.playerEnergy - card.cost,
        selectedCardId: null,
        synergies: newSynergies,
      };
    });
  }, []);

  // ── Reroll Hand (berbasis kuota permanen) ─────────────────────────────────────
  const rerollHand = useCallback(() => {
    setState((prev) => {
      if (prev.playerRerollsLeft <= 0) return prev;
      return {
        ...prev,
        playerRerollsLeft: prev.playerRerollsLeft - 1,
        playerHand: fillHand([], prev.playerDeckTypes, prev.playerMaxHandSize)
      };
    });
  }, []);

  return {
    state,
    selectCard,
    selectBoardUnit,
    placeCardOnCell,
    handleCellClick,
    mergeCards,
    endTurn,
    restartGame,
    quickPlaceCard,
    rerollHand,
  };
}
