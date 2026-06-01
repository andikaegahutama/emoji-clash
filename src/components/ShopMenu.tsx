import { useState, useEffect } from 'react';
import {
  getGold,
  subscribeToGoldUpdates,
  deductGold,
  getRerollQuota,
  getMaxHandSlot,
  upgradeReroll,
  upgradeHandSlot,
  getDeckSlot,
  upgradeDeckSlot,
  subscribeToUpgrades,
} from '../engine/economyEngine';

interface ShopMenuProps {
  onBack: () => void;
}

interface UpgradeItem {
  id: string;
  icon: string;
  title: string;
  subtitle: string;
  description: string;
  price: number;
  currentLevel: string;
  nextLevel: string;
  maxed: boolean;
  accentColor: string;
  glowColor: string;
  onBuy: () => void;
  canAfford: boolean;
}

export default function ShopMenu({ onBack }: ShopMenuProps) {
  const [gold, setGold] = useState(getGold());
  const [rerollQuota, setRerollQuota] = useState(getRerollQuota());
  const [maxHandSlot, setMaxHandSlot] = useState(getMaxHandSlot());
  const [deckSlot, setDeckSlot] = useState(getDeckSlot());
  const [notification, setNotification] = useState<string | null>(null);

  const refresh = () => {
    setGold(getGold());
    setRerollQuota(getRerollQuota());
    setMaxHandSlot(getMaxHandSlot());
    setDeckSlot(getDeckSlot());
  };

  useEffect(() => subscribeToGoldUpdates(refresh), []);
  useEffect(() => subscribeToUpgrades(refresh), []);

  const showNotif = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 2500);
  };

  const rerollPrice = rerollQuota < 10 ? (rerollQuota === 0 ? 100 : rerollQuota * 200) : 0;
  // Harga slot naik tiap level: 2→3: 100, 3→4: 200, dll
  const slotPrice = maxHandSlot < 10 ? (maxHandSlot - 1) * 100 : 0;

  const handleBuyReroll = () => {
    if (rerollQuota >= 10) return;
    if (!deductGold(rerollPrice)) { showNotif('❌ Koin tidak cukup!'); return; }
    upgradeReroll();
    refresh();
    showNotif(rerollQuota === 0 ? '✅ Reroll berhasil di-unlock!' : '✅ Kuota Reroll berhasil di-upgrade!');
  };

  const handleBuySlot = () => {
    if (maxHandSlot >= 10) return;
    if (!deductGold(slotPrice)) { showNotif('❌ Koin tidak cukup!'); return; }
    upgradeHandSlot();
    refresh();
    showNotif('✅ Slot Tangan berhasil di-upgrade!');
  };

  // Harga deck slot: slot ke-3 dan seterusnya dari shop
  // Slot 1 = default, Slot 2 = gratis setelah main 1x, Slot 3+ = beli
  // Harga: +100 per slot (Slot 3: 100, 4: 200, 5: 300, 6: 400, 7: 500, 8: 600, 9: 700, 10: 800)
  const deckSlotPrice = deckSlot < 10 ? deckSlot * 100 : 0;

  const handleBuyDeckSlot = () => {
    if (deckSlot >= 10) return;
    if (!deductGold(deckSlotPrice)) { showNotif('❌ Koin tidak cukup!'); return; }
    upgradeDeckSlot();
    refresh();
    showNotif('✅ Slot Deck berhasil di-upgrade!');
  };

  const items: UpgradeItem[] = [
    {
      id: 'reroll',
      icon: '🔄',
      title: rerollQuota >= 10 ? 'Reroll Kartu — MAXED' : (rerollQuota === 0 ? 'Unlock Reroll Kartu' : `Reroll Kartu — Lv.${rerollQuota}/${10}`),
      subtitle: rerollQuota >= 10 ? 'MAKSIMAL' : (rerollQuota === 0 ? 'BELUM DIBUKA' : `Kuota: ${rerollQuota}x per match`),
      description: rerollQuota >= 10
        ? 'Batas maksimal (10x reroll per pertandingan) sudah tercapai!'
        : (rerollQuota === 0
          ? 'Buka kemampuan eksklusif untuk mengocok ulang semua kartu di tangan kapan saja selama pertandingan. Gunakan saat kartu di tangan tidak menguntungkan!'
          : `Tingkatkan kuota reroll menjadi ${rerollQuota + 1}x per pertandingan. Semakin banyak kuota, semakin fleksibel strategi kamu!`),
      price: rerollPrice,
      currentLevel: rerollQuota === 0 ? 'Terkunci 🔒' : `${rerollQuota}x / match`,
      nextLevel: rerollQuota >= 10 ? 'Maxed!' : (rerollQuota === 0 ? '1x / match' : `${rerollQuota + 1}x / match`),
      maxed: rerollQuota >= 10,
      accentColor: '#3b82f6',
      glowColor: 'rgba(59,130,246,0.3)',
      onBuy: handleBuyReroll,
      canAfford: gold >= rerollPrice,
    },
    {
      id: 'slot',
      icon: '🃏',
      title: maxHandSlot >= 10 ? 'Slot Tangan — MAXED' : `Slot Tangan — Lv.${maxHandSlot - 1}/${9}`,
      subtitle: maxHandSlot >= 10 ? 'MAKSIMAL' : `Kapasitas: ${maxHandSlot} kartu`,
      description: maxHandSlot >= 10
        ? 'Kapasitas tangan kamu sudah mencapai batas maksimal 10 kartu. Nikmati fleksibilitas penuh dalam memilih strategi!'
        : `Perluas kapasitas tangan dari ${maxHandSlot} menjadi ${maxHandSlot + 1} slot. Lebih banyak pilihan kartu = lebih banyak opsi strategi tiap giliran!`,
      price: slotPrice,
      currentLevel: `${maxHandSlot} slot`,
      nextLevel: maxHandSlot >= 10 ? 'Maxed!' : `${maxHandSlot + 1} slot`,
      maxed: maxHandSlot >= 10,
      accentColor: '#fbbf24',
      glowColor: 'rgba(251,191,36,0.3)',
      onBuy: handleBuySlot,
      canAfford: gold >= slotPrice,
    },
    {
      id: 'deck',
      icon: '📚',
      title: deckSlot >= 10 ? 'Slot Deck — MAXED' : `Slot Deck — Lv.${deckSlot}/${10}`,
      subtitle: deckSlot >= 10 ? 'MAKSIMAL' : `Maks Deck: ${deckSlot} (+1 gratis setelah 1 match)`,
      description: deckSlot >= 10
        ? 'Kapasitas deck sudah mencapai maksimal 10 kartu!'
        : `Tambah kapasitas deck dari ${deckSlot} menjadi ${deckSlot + 1} slot. Slot ke-2 bisa di-unlock gratis setelah main 1 pertandingan!`,
      price: deckSlotPrice,
      currentLevel: `${deckSlot} slot (beli)`,
      nextLevel: deckSlot >= 10 ? 'Maxed!' : `${deckSlot + 1} slot`,
      maxed: deckSlot >= 10,
      accentColor: '#a855f7',
      glowColor: 'rgba(168,85,247,0.3)',
      onBuy: handleBuyDeckSlot,
      canAfford: gold >= deckSlotPrice,
    },
  ];

  return (
    <div style={{
      minHeight: '100vh',
      background: 'radial-gradient(ellipse at top, #0f172a 0%, #020617 60%)',
      color: '#e2e8f0',
      fontFamily: "'Outfit', 'Inter', sans-serif",
      position: 'relative',
      overflowY: 'auto',
      overflowX: 'hidden',
    }}>
      {/* Background glow orbs */}
      <div style={{ position: 'absolute', top: '-120px', left: '-120px', width: '400px', height: '400px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(251,191,36,0.08) 0%, transparent 70%)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', bottom: '-100px', right: '-100px', width: '350px', height: '350px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(59,130,246,0.08) 0%, transparent 70%)', pointerEvents: 'none' }} />

      {/* Notification Toast */}
      {notification && (
        <div style={{
          position: 'fixed', top: '24px', left: '50%', transform: 'translateX(-50%)',
          background: '#1e293b', border: '1px solid #334155', borderRadius: '12px',
          padding: '12px 24px', color: '#f1f5f9', fontWeight: 'bold', fontSize: '1rem',
          zIndex: 100, boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
          animation: 'fadeIn 0.2s ease',
        }}>
          {notification}
        </div>
      )}

      {/* Header */}
      <header style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '20px 32px', borderBottom: '1px solid rgba(255,255,255,0.07)',
        background: 'rgba(15,23,42,0.8)', backdropFilter: 'blur(12px)',
        position: 'sticky', top: 0, zIndex: 10,
      }}>
        <button
          onClick={onBack}
          style={{
            display: 'flex', alignItems: 'center', gap: '8px',
            background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
            color: '#94a3b8', padding: '8px 16px', borderRadius: '8px',
            cursor: 'pointer', fontWeight: '600', fontSize: '0.9rem', transition: 'all 0.2s',
          }}
          onMouseEnter={e => (e.currentTarget.style.color = '#fff')}
          onMouseLeave={e => (e.currentTarget.style.color = '#94a3b8')}
        >
          ⬅ Kembali
        </button>

        <div style={{ textAlign: 'center' }}>
          <h1 style={{ margin: 0, fontSize: '1.5rem', fontWeight: '800', letterSpacing: '-0.5px', background: 'linear-gradient(135deg, #fbbf24, #f59e0b)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            🛒 Upgrade Shop
          </h1>
          <p style={{ margin: 0, color: '#64748b', fontSize: '0.8rem' }}>Perkuat Kemampuan Bertarungmu</p>
        </div>

        {/* Gold Display */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: '8px',
          background: 'rgba(251,191,36,0.1)', border: '1px solid rgba(251,191,36,0.3)',
          padding: '8px 16px', borderRadius: '20px',
        }}>
          <span style={{ fontSize: '1.2rem' }}>🪙</span>
          <span style={{ fontWeight: '800', fontSize: '1.2rem', color: '#fbbf24' }}>{gold.toLocaleString()}</span>
        </div>
      </header>

      {/* Content */}
      <main style={{ maxWidth: '700px', margin: '0 auto', padding: '40px 24px' }}>
        {/* Section title */}
        <div style={{ marginBottom: '32px', textAlign: 'center' }}>
          <h2 style={{ margin: '0 0 8px 0', fontSize: '1.2rem', color: '#64748b', fontWeight: '500', textTransform: 'uppercase', letterSpacing: '2px' }}>Permanent Upgrades</h2>
          <p style={{ margin: 0, color: '#475569', fontSize: '0.9rem' }}>Upgrade berlaku permanen untuk semua pertandingan berikutnya</p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {items.map((item) => (
            <UpgradeCard key={item.id} item={item} />
          ))}
        </div>

        {/* Hand slot visual */}
        <div style={{ marginTop: '40px', background: 'rgba(15,23,42,0.6)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '16px', padding: '24px' }}>
          <h3 style={{ margin: '0 0 16px 0', color: '#94a3b8', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '2px' }}>
            Kapasitas Tangan Saat Ini
          </h3>
          <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
            {Array.from({ length: 7 }).map((_, i) => (
              <div key={i} style={{
                flex: 1, height: '48px', borderRadius: '8px',
                background: i < maxHandSlot ? 'linear-gradient(135deg, #fbbf24, #f59e0b)' : 'rgba(51,65,85,0.5)',
                border: i < maxHandSlot ? 'none' : '1px dashed #334155',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '1.2rem', transition: 'all 0.3s ease',
                boxShadow: i < maxHandSlot ? '0 4px 12px rgba(251,191,36,0.2)' : 'none',
                position: 'relative',
              }}>
                {i < maxHandSlot ? '🃏' : <span style={{ color: '#334155', fontSize: '0.9rem' }}>{i === 0 ? '' : `+${(i) * 100}`}</span>}
                {i < 2 && i < maxHandSlot && (
                  <span style={{ position: 'absolute', bottom: '-18px', left: '50%', transform: 'translateX(-50%)', fontSize: '0.6rem', color: '#64748b', whiteSpace: 'nowrap' }}>default</span>
                )}
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '24px' }}>
            <span style={{ color: '#475569', fontSize: '0.8rem' }}>Slot aktif: {maxHandSlot}/7</span>
            {maxHandSlot < 7 && (
              <span style={{ color: '#64748b', fontSize: '0.8rem' }}>
                {7 - maxHandSlot} slot tersisa untuk di-unlock
              </span>
            )}
          </div>
        </div>

        {/* Reroll quota visual */}
        <div style={{ marginTop: '16px', background: 'rgba(15,23,42,0.6)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '16px', padding: '24px' }}>
          <h3 style={{ margin: '0 0 16px 0', color: '#94a3b8', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '2px' }}>
            Kuota Reroll per Match
          </h3>
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
            {rerollQuota === 0 ? (
              <div style={{ color: '#475569', fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '1.5rem' }}>🔒</span> Belum di-unlock
              </div>
            ) : (
              Array.from({ length: rerollQuota < 10 ? rerollQuota + 1 : 10 }).map((_, i) => (
                <div key={i} style={{
                  width: '48px', height: '48px', borderRadius: '50%',
                  background: i < rerollQuota ? 'linear-gradient(135deg, #3b82f6, #1d4ed8)' : 'rgba(51,65,85,0.5)',
                  border: i < rerollQuota ? 'none' : '1px dashed #334155',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '1.3rem', boxShadow: i < rerollQuota ? '0 4px 12px rgba(59,130,246,0.3)' : 'none',
                }}>
                  {i < rerollQuota ? '🔄' : <span style={{ color: '#334155' }}>+</span>}
                </div>
              ))
            )}
          </div>
          <div style={{ marginTop: '8px', color: '#475569', fontSize: '0.8rem' }}>
            {rerollQuota === 0 ? 'Beli upgrade Reroll untuk mulai menggunakannya' : `${rerollQuota}x reroll tersedia setiap pertandingan baru`}
          </div>
        </div>

        {/* Deck slot visual */}
        <div style={{ marginTop: '16px', background: 'rgba(15,23,42,0.6)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '16px', padding: '24px' }}>
          <h3 style={{ margin: '0 0 16px 0', color: '#94a3b8', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '2px' }}>
            Kapasitas Deck Saat Ini
          </h3>
          <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={i} style={{
                flex: '1 0 18%', minWidth: '40px', height: '40px', borderRadius: '8px',
                background: i < deckSlot ? 'linear-gradient(135deg, #a855f7, #7e22ce)' : 'rgba(51,65,85,0.5)',
                border: i < deckSlot ? 'none' : '1px dashed #334155',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '1rem', transition: 'all 0.3s ease',
                boxShadow: i < deckSlot ? '0 4px 12px rgba(168,85,247,0.2)' : 'none',
                position: 'relative',
              }}>
                {i < deckSlot ? '📚' : <span style={{ color: '#334155', fontSize: '0.8rem' }}>{i === 1 ? 'Free' : `+${i * 100}`}</span>}
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '16px' }}>
            <span style={{ color: '#475569', fontSize: '0.8rem' }}>Slot dibeli: {deckSlot}/10</span>
            {deckSlot < 10 && (
              <span style={{ color: '#64748b', fontSize: '0.8rem' }}>
                {10 - deckSlot} slot tersisa untuk dibeli
              </span>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

function UpgradeCard({ item }: { item: UpgradeItem }) {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: hovered
          ? `linear-gradient(135deg, rgba(30,41,59,0.9), rgba(15,23,42,0.9))`
          : 'rgba(15,23,42,0.5)',
        border: `1px solid ${hovered ? item.accentColor + '66' : 'rgba(255,255,255,0.07)'}`,
        borderRadius: '20px',
        padding: '28px',
        transition: 'all 0.25s ease',
        boxShadow: hovered ? `0 8px 32px ${item.glowColor}` : 'none',
        cursor: 'default',
      }}
    >
      <div style={{ display: 'flex', gap: '20px', alignItems: 'flex-start' }}>
        {/* Icon */}
        <div style={{
          width: '72px', height: '72px', borderRadius: '16px', flexShrink: 0,
          background: `linear-gradient(135deg, ${item.accentColor}22, ${item.accentColor}11)`,
          border: `1px solid ${item.accentColor}44`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '2.2rem', transition: 'transform 0.2s',
          transform: hovered ? 'scale(1.05)' : 'scale(1)',
        }}>
          {item.icon}
        </div>

        {/* Info */}
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
            <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '700', color: '#f1f5f9' }}>
              {item.title}
            </h3>
            <span style={{
              background: item.maxed ? '#22c55e22' : `${item.accentColor}22`,
              color: item.maxed ? '#22c55e' : item.accentColor,
              border: `1px solid ${item.maxed ? '#22c55e44' : item.accentColor + '44'}`,
              padding: '2px 8px', borderRadius: '999px', fontSize: '0.7rem', fontWeight: '700',
              textTransform: 'uppercase', letterSpacing: '1px',
            }}>
              {item.subtitle}
            </span>
          </div>

          <p style={{ margin: '0 0 16px 0', color: '#94a3b8', fontSize: '0.9rem', lineHeight: '1.5' }}>
            {item.description}
          </p>

          {/* Level transition */}
          {!item.maxed && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
              <div style={{ background: 'rgba(51,65,85,0.8)', padding: '4px 12px', borderRadius: '6px', fontSize: '0.85rem', color: '#64748b' }}>
                {item.currentLevel}
              </div>
              <span style={{ color: item.accentColor, fontSize: '1rem' }}>→</span>
              <div style={{ background: `${item.accentColor}22`, border: `1px solid ${item.accentColor}44`, padding: '4px 12px', borderRadius: '6px', fontSize: '0.85rem', color: item.accentColor, fontWeight: '700' }}>
                {item.nextLevel}
              </div>
            </div>
          )}

          {/* Buy button */}
          {item.maxed ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#22c55e', fontWeight: '700' }}>
              <span>✅</span> Sudah Maksimal
            </div>
          ) : (
            <button
              onClick={item.onBuy}
              disabled={!item.canAfford}
              style={{
                display: 'flex', alignItems: 'center', gap: '10px',
                padding: '10px 24px', borderRadius: '10px',
                background: item.canAfford
                  ? `linear-gradient(135deg, ${item.accentColor}, ${item.accentColor}cc)`
                  : '#1e293b',
                color: item.canAfford ? (item.accentColor === '#fbbf24' ? '#000' : '#fff') : '#475569',
                fontWeight: '700', fontSize: '0.95rem',
                cursor: item.canAfford ? 'pointer' : 'not-allowed',
                transition: 'all 0.2s ease',
                boxShadow: item.canAfford ? `0 4px 16px ${item.glowColor}` : 'none',
                outline: item.canAfford ? 'none' : '1px solid #334155',
              } as React.CSSProperties}
              onMouseEnter={e => { if (item.canAfford) e.currentTarget.style.transform = 'translateY(-1px)'; }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; }}
            >
              <span style={{ fontSize: '1.1rem' }}>🪙</span>
              <span>{item.price.toLocaleString()}</span>
              <span style={{ opacity: 0.7, fontSize: '0.85rem' }}>
                {item.canAfford ? '— Beli Sekarang' : '— Koin Kurang'}
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
