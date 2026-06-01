import type { GameState, HandCard } from '../types/game';
import UnitCard from './UnitCard';

interface DeckPanelProps {
  state: GameState;
  onSelectCard: (cardId: string | null) => void;
  onMerge: (id1: string, id2: string) => void;
  onQuickPlay: (cardId: string) => void;
  onReroll: () => void;
}

export default function DeckPanel({
  state,
  onSelectCard,
  onMerge,
  onQuickPlay,
  onReroll,
}: DeckPanelProps) {
  const { playerHand, selectedCardId, playerEnergy, phase, playerRerollsLeft } = state;

  // Find mergeable pairs
  const typeCounts: Record<string, HandCard[]> = {};
  for (const card of playerHand) {
    if (card.stars === 1) {
      typeCounts[card.typeId] = typeCounts[card.typeId] || [];
      typeCounts[card.typeId].push(card);
    }
  }

  const mergeablePairs = Object.values(typeCounts).filter((g) => g.length >= 2);

  const isMergeableCard = (card: HandCard): HandCard | null => {
    if (card.stars !== 1) return null;
    const group = typeCounts[card.typeId];
    if (!group || group.length < 2) return null;
    return group.find((c) => c.id !== card.id) || null;
  };

  return (
    <div className="deck-panel" id="deck-panel">
      {/* Header */}
      <div className="deck-header">
        <div className="deck-title">
          <span className="deck-icon">🃏</span>
          <span>Tangan ({playerHand.length}/{state.playerMaxHandSize})</span>
        </div>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          {playerRerollsLeft > 0 && (
            <button
              onClick={onReroll}
              disabled={playerRerollsLeft <= 0 || phase !== 'prep'}
              style={{
                padding: '4px 10px', borderRadius: '6px', border: 'none', fontWeight: 'bold', fontSize: '0.8rem',
                background: playerRerollsLeft > 0 ? '#3b82f6' : '#475569',
                color: '#fff', cursor: playerRerollsLeft > 0 ? 'pointer' : 'not-allowed',
                opacity: phase !== 'prep' ? 0.5 : 1,
              }}
              title="Kocok ulang semua kartu di tangan"
            >
              🔄 Reroll ({playerRerollsLeft} sisa)
            </button>
          )}
          <div className="deck-remaining">
            📦 Deck: ∞
          </div>
        </div>
      </div>

      {/* Merge hint */}
      {mergeablePairs.length > 0 && (
        <div className="merge-hint">
          ✨ Kamu punya {mergeablePairs.length} pasang untuk di-Merge!
        </div>
      )}

      {/* Hand cards */}
      <div className="hand-cards" id="hand-cards">
        {playerHand.length === 0 ? (
          <div className="hand-empty">
            <span>Tangan kosong</span>
            <span className="hand-empty-sub">Menunggu giliran berikutnya...</span>
          </div>
        ) : (
          playerHand.map((card) => {
            const mergeTarget = isMergeableCard(card);
            return (
              <UnitCard
                key={card.id}
                card={card}
                isSelected={selectedCardId === card.id}
                playerEnergy={playerEnergy}
                onSelect={() =>
                  onSelectCard(selectedCardId === card.id ? null : card.id)
                }
                onQuickPlay={() => onQuickPlay(card.id)}
                mergeable={!!mergeTarget}
                mergeTarget={mergeTarget}
                onMerge={
                  mergeTarget
                    ? () => onMerge(card.id, mergeTarget.id)
                    : undefined
                }
              />
            );
          })
        )}
      </div>

      {/* Instructions */}
      <div className="deck-instructions">
        {phase === 'prep' ? (
          <>
            <span>💡 Klik kartu → klik petak biru untuk deploy</span>
            <span>⚡ Double-click untuk deploy otomatis</span>
          </>
        ) : (
          <span>⏳ Menunggu fase persiapan...</span>
        )}
      </div>
    </div>
  );
}
