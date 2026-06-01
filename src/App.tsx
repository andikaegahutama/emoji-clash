import { useState } from 'react';
import { useGameState } from './hooks/useGameState';
import MainMenu from './components/MainMenu';
import UnlocksMenu from './components/UnlocksMenu';
import ShopMenu from './components/ShopMenu';
import DecksMenu from './components/DecksMenu';
import QuestMenu from './components/QuestMenu';
import { isCardUnlocked } from './engine/questEngine';
import GameBoard from './components/GameBoard';
import PlayerHUD from './components/PlayerHUD';
import DeckPanel from './components/DeckPanel';
import SynergyPanel from './components/SynergyPanel';
import BattleLog from './components/BattleLog';
import GameOverModal from './components/GameOverModal';
import './App.css';

const LOCAL_STORAGE_KEY = 'emojiClash_playerDeck';
const DEFAULT_DECK = ['knight'];

function getSavedDeck(): string[] {
  try {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved) as string[];
      // Filter out any cards that are locked
      const validDeck = parsed.filter(cardId => isCardUnlocked(cardId));
      if (validDeck.length > 0) return validDeck;
    }
  } catch (e) {
    console.error('Failed to parse saved deck', e);
  }
  return DEFAULT_DECK;
}

export default function App() {
  const [screen, setScreen] = useState<'menu' | 'game' | 'unlocks' | 'decks' | 'quests' | 'shop'>('menu');
  const [customDeck, setCustomDeck] = useState<string[]>(getSavedDeck());
  
  const {
    state,
    selectCard,
    placeCardOnCell,
    handleCellClick,
    mergeCards,
    endTurn,
    restartGame,
    quickPlaceCard,
    rerollHand,
  } = useGameState(customDeck);

  const handleSaveDeck = (newDeck: string[]) => {
    setCustomDeck(newDeck);
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(newDeck));
    setScreen('menu');
    // Restart game in the background so next time we play it uses the new deck
    setTimeout(() => restartGame(newDeck), 100); 
  };

  const onBoardCellClick = (row: number, col: number) => {
    if (state.selectedCardId) {
      placeCardOnCell(row, col);
    } else {
      handleCellClick(row, col);
    }
  };

  return (
    <div className="app" id="app-root">
      {screen === 'menu' ? (
        <MainMenu 
          onStartGame={() => setScreen('game')} 
          onOpenUnlocks={() => setScreen('unlocks')} 
          onOpenDecks={() => setScreen('decks')}
          onOpenQuests={() => setScreen('quests')}
          onOpenShop={() => setScreen('shop')}
        />
      ) : screen === 'unlocks' ? (
        <UnlocksMenu onBack={() => setScreen('menu')} />
      ) : screen === 'shop' ? (
        <ShopMenu onBack={() => setScreen('menu')} />
      ) : screen === 'decks' ? (
        <DecksMenu 
          currentDeck={customDeck}
          onSave={handleSaveDeck}
          onBack={() => setScreen('menu')}
        />
      ) : screen === 'quests' ? (
        <QuestMenu onBack={() => setScreen('menu')} />
      ) : (
        <>
          {/* ─── Header ─────────────────────────────────────────────── */}
      <header className="game-header">
        <div className="header-left">
          <h1 className="game-title">
            <span className="title-emoji">⚔️</span>
            Emoji Clash
            <span className="title-emoji">🛡️</span>
          </h1>
          <span className="game-subtitle">Turn-Based Emoji Strategy</span>
        </div>
        <div className="header-right">
          <button className="quit-btn" onClick={() => { restartGame(); setScreen('menu'); }} title="Kembali ke Menu Utama">
            🏠 Keluar
          </button>
          <div className="phase-badge" id="phase-badge">
            {state.phase === 'prep' && '♟️ Fase Pemain'}
            {state.phase === 'gameover' && '🏁 Game Selesai'}
          </div>
          <div className="turn-display">Giliran {state.currentTurn}</div>
        </div>
      </header>

      {/* ─── Main Layout ─────────────────────────────────────────── */}
      <main className="game-main">
        {/* Left: Synergy Panel */}
        <aside className="left-panel">
          <SynergyPanel synergies={state.synergies} />
        </aside>

        {/* Center: Board + HUD */}
        <section className="center-panel">
          <GameBoard state={state} onCellClick={onBoardCellClick} />
          <PlayerHUD state={state} onBattle={endTurn} />
        </section>

        {/* Right: Battle Log */}
        <aside className="right-panel">
          <BattleLog logs={state.battleLog} />
        </aside>
      </main>

      {/* ─── Bottom: Deck Panel ──────────────────────────────────── */}
      <footer className="game-footer">
        <DeckPanel
          state={state}
          onSelectCard={selectCard}
          onMerge={mergeCards}
          onQuickPlay={quickPlaceCard}
          onReroll={rerollHand}
        />
      </footer>

      {/* ─── Game Over Modal ─────────────────────────────────────── */}
      {state.gameOver && (
        <GameOverModal
          winner={state.winner}
          playerHp={state.playerHp}
          enemyHp={state.enemyHp}
          currentTurn={state.currentTurn}
          goldEarned={state.goldEarned}
          onRestart={restartGame}
        />
          )}
        </>
      )}
    </div>
  );
}
