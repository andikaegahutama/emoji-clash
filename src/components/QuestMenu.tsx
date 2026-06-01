import { useState, useEffect } from 'react';
import { UNIT_DEFINITIONS } from '../data/units';
import { SPELL_DEFINITIONS } from '../data/spells';
import { getQuestProgress } from '../engine/questEngine';
import type { QuestProgress } from '../engine/questEngine';
import { DAILY_QUESTS, getDailyProgress, claimDailyReward, useDailyQuestListener } from '../engine/dailyQuestEngine';
import type { DailyProgress } from '../engine/dailyQuestEngine';
import { addGold } from '../engine/economyEngine';
import type { UnlockQuest } from '../types/game';

interface QuestMenuProps {
  onBack: () => void;
}

interface ActiveQuest {
  id: string;
  name: string;
  emoji: string;
  quest: UnlockQuest;
  progress: number;
}

export default function QuestMenu({ onBack }: QuestMenuProps) {
  const [activeTab, setActiveTab] = useState<'character' | 'daily'>('character');
  const [activeQuests, setActiveQuests] = useState<ActiveQuest[]>([]);
  const [dailyProgress, setDailyProgress] = useState<DailyProgress>({});

  useEffect(() => useDailyQuestListener(() => setDailyProgress(getDailyProgress())), []);

  useEffect(() => {
    const progressData: QuestProgress = getQuestProgress();
    const allCards = [...UNIT_DEFINITIONS, ...SPELL_DEFINITIONS];
    
    const quests: ActiveQuest[] = [];
    
    for (const card of allCards) {
      if (card.quest) {
        const currentProgress = progressData[card.id] || 0;
        // Hanya tampilkan quest yang belum selesai (belum 100% dan belum dibeli)
        if (currentProgress < card.quest.requiredCount && currentProgress < 9999) {
          quests.push({
            id: card.id,
            name: card.name,
            emoji: card.emoji,
            quest: card.quest,
            progress: currentProgress
          });
        }
      }
    }
    
    setActiveQuests(quests);
    setDailyProgress(getDailyProgress());
  }, []);

  const handleClaim = (questId: string, reward: number) => {
    claimDailyReward(questId);
    addGold(reward);
    setDailyProgress(getDailyProgress());
  };

  return (
    <div className="unlocks-menu">
      <header className="unlocks-header">
        <button className="back-btn" onClick={onBack}>⬅ Kembali ke Menu</button>
        <h2 className="unlocks-title">📜 Daftar Quest Aktif</h2>
      </header>

      <div className="unlocks-tabs" style={{ display: 'flex', gap: '8px', padding: '0 20px', maxWidth: '800px', margin: '20px auto 0' }}>
        <button 
          className={`tab-btn ${activeTab === 'character' ? 'active' : ''}`} 
          onClick={() => setActiveTab('character')}
          style={{ flex: 1 }}
        >
          🛡️ Quest Karakter
        </button>
        <button 
          className={`tab-btn ${activeTab === 'daily' ? 'active' : ''}`} 
          onClick={() => setActiveTab('daily')}
          style={{ flex: 1 }}
        >
          🪙 Quest Harian
        </button>
      </div>

      <div className="unlocks-content" style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
        {activeTab === 'character' && (
          activeQuests.length === 0 ? (
            <div style={{ textAlign: 'center', color: '#94a3b8', padding: '40px', background: 'rgba(30,41,59,0.5)', borderRadius: '12px' }}>
              <span style={{ fontSize: '3rem', display: 'block', marginBottom: '16px' }}>🏆</span>
              <h3>Tidak ada Quest yang sedang berjalan!</h3>
              <p>Mungkin kamu sudah menyelesaikan semuanya atau telah membuka semua kartu.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {activeQuests.map((q) => {
              const req = q.quest.requiredCount;
              const pct = Math.min(100, (q.progress / req) * 100);
              
              return (
                <div key={q.id} style={{ 
                  background: 'linear-gradient(to right, #1e293b, #0f172a)', 
                  border: '1px solid #334155', 
                  borderRadius: '12px', 
                  padding: '16px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '20px'
                }}>
                  <div style={{ fontSize: '3rem', background: '#334155', width: '80px', height: '80px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '12px' }}>
                    {q.emoji}
                  </div>
                  <div style={{ flex: 1 }}>
                    <h3 style={{ margin: '0 0 8px 0', color: '#fbbf24', fontSize: '1.2rem' }}>
                      Buka: {q.name}
                    </h3>
                    <p style={{ margin: '0 0 12px 0', color: '#cbd5e1', fontSize: '0.95rem' }}>
                      {q.quest.description}
                    </p>
                    <div style={{ width: '100%', height: '12px', background: '#334155', borderRadius: '6px', overflow: 'hidden' }}>
                      <div style={{ width: `${pct}%`, height: '100%', background: '#3b82f6', transition: 'width 0.3s ease' }}></div>
                    </div>
                    <div style={{ textAlign: 'right', fontSize: '0.8rem', color: '#94a3b8', marginTop: '4px', fontWeight: 'bold' }}>
                      {q.progress} / {req}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          )
        )}

        {activeTab === 'daily' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {DAILY_QUESTS.map((q) => {
              const current = dailyProgress[q.id] || 0;
              const isClaimed = current >= 9999;
              const progress = isClaimed ? q.target : current;
              const pct = Math.min(100, (progress / q.target) * 100);
              const isDone = progress >= q.target;
              
              return (
                <div key={q.id} style={{ 
                  background: 'linear-gradient(to right, #1e293b, #0f172a)', 
                  border: '1px solid #334155', 
                  borderRadius: '12px', 
                  padding: '16px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '20px'
                }}>
                  <div style={{ flex: 1 }}>
                    <h3 style={{ margin: '0 0 8px 0', color: '#fbbf24', fontSize: '1.2rem' }}>
                      {q.description}
                    </h3>
                    <div style={{ width: '100%', height: '12px', background: '#334155', borderRadius: '6px', overflow: 'hidden' }}>
                      <div style={{ width: `${pct}%`, height: '100%', background: isDone ? '#22c55e' : '#fbbf24', transition: 'width 0.3s ease' }}></div>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px' }}>
                      <span style={{ fontSize: '0.8rem', color: '#94a3b8', fontWeight: 'bold' }}>
                        {progress} / {q.target}
                      </span>
                      <span style={{ fontSize: '0.9rem', color: '#fbbf24', fontWeight: 'bold' }}>
                        Hadiah: 🪙 {q.reward}
                      </span>
                    </div>
                  </div>
                  <div>
                    {isClaimed ? (
                      <button disabled style={{ padding: '10px 20px', borderRadius: '8px', border: 'none', background: '#475569', color: '#cbd5e1', fontWeight: 'bold', cursor: 'not-allowed' }}>
                        SELESAI ✅
                      </button>
                    ) : isDone ? (
                      <button onClick={() => handleClaim(q.id, q.reward)} style={{ padding: '10px 20px', borderRadius: '8px', border: 'none', background: '#fbbf24', color: '#000', fontWeight: 'bold', cursor: 'pointer' }}>
                        KLAIM HADIAH 🪙
                      </button>
                    ) : (
                      <button disabled style={{ padding: '10px 20px', borderRadius: '8px', border: 'none', background: '#334155', color: '#94a3b8', fontWeight: 'bold', cursor: 'not-allowed' }}>
                        TETAP BERJUANG
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
