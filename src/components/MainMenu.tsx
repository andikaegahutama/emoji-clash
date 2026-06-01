import { useEffect, useState } from 'react';
import { getGold, subscribeToGoldUpdates } from '../engine/economyEngine';

interface MainMenuProps {
  onStartGame: () => void;
  onOpenUnlocks: () => void;
  onOpenDecks: () => void;
  onOpenQuests: () => void;
  onOpenShop: () => void;
}

export default function MainMenu({ onStartGame, onOpenUnlocks, onOpenDecks, onOpenQuests, onOpenShop }: MainMenuProps) {
  const [gold, setGold] = useState(getGold());
  useEffect(() => subscribeToGoldUpdates(() => setGold(getGold())), []);

  return (
    <div className="main-menu">
      <div style={{ position: 'absolute', top: '20px', right: '20px', background: 'rgba(0,0,0,0.5)', padding: '8px 16px', borderRadius: '20px', color: '#fbbf24', fontWeight: 'bold', fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '8px', border: '1px solid #fbbf24', zIndex: 10 }}>
        🪙 {gold}
      </div>
      <div className="main-menu-content">
        <h1 className="main-title">
          <span className="emoji-left">⚔️</span>
          <span className="title-text">Emoji Clash</span>
          <span className="emoji-right">🛡️</span>
        </h1>
        <p className="main-subtitle">Turn-Based Emoji Strategy</p>
        
        <div className="menu-features">
          <div className="feature-item">
            <span className="feature-icon">🃏</span>
            <span>Bangun Deck Unikmu</span>
          </div>
          <div className="feature-item">
            <span className="feature-icon">🧠</span>
            <span>Strategi Papan Catur</span>
          </div>
          <div className="feature-item">
            <span className="feature-icon">⚡</span>
            <span>Sinergi Faksi Otomatis</span>
          </div>
        </div>

        <div className="menu-actions">
          <button className="menu-btn play-btn" onClick={onStartGame}>
            🎮 Play
          </button>
          <div className="menu-grid">
            <button className="menu-btn secondary-btn" onClick={onOpenDecks}>🃏 Decks</button>
            <button className="menu-btn secondary-btn" onClick={onOpenUnlocks}>🔓 Unlocks</button>
            <button className="menu-btn secondary-btn" onClick={onOpenQuests}>📜 Quest</button>
            <button className="menu-btn secondary-btn" onClick={onOpenShop}>🛒 Shop</button>
          </div>
        </div>
      </div>
      
      {/* Background decorations */}
      <div className="bg-emoji emoji-1">💀</div>
      <div className="bg-emoji emoji-2">🤖</div>
      <div className="bg-emoji emoji-3">🐺</div>
      <div className="bg-emoji emoji-4">🧙‍♂️</div>
      <div className="bg-emoji emoji-5">👑</div>
    </div>
  );
}
