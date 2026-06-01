# PRODUCT REQUIREMENTS DOCUMENT (PRD) - Vibecoding: Emoji Clash

## 1. PENDAHULUAN
*   **Nama Produk:** Emoji Clash
*   **Tujuan:** Menciptakan game strategi taktis berbasis papan (grid-based turn-based) yang ringan, kompetitif, dan jenaka menggunakan aset Emoji bawaan sistem. Game ini menggabungkan kedalaman strategi catur dengan keseruan sinergi deck ala Auto-Battler (TFT) dan sistem progresi Clash Royale.

## 2. FITUR & MEKANIK UTAMA

### 2.1. Faksi dan Sinergi Deck (Emoji Synergy)
Pemain menyusun deck berisi 8 kartu Emoji. Jika membawa minimal 3 unit dari faksi yang sama ke arena, sinergi faksi akan aktif secara pasif.

*   **Faksi Klasik Medieval (Kerajaan):** 🛡️ (Knight - Tank), 🏹 (Archer - Jangkauan jauh), 🧙‍♂️ (Mage - Splash damage).
    *   *Sinergi (3 Unit):* Semua unit faksi ini mendapatkan +2 Armor (mengurangi damage fisik sebesar 2).
*   **Faksi Horror / Undead:** 💀 (Skeleton - Murah/lemah), 👻 (Ghost - Bisa menembus unit lain), 🧟 (Zombie - Lari lambat tapi attack tinggi).
    *   *Sinergi (3 Unit):* Saat unit faksi ini mati, mereka meninggalkan area "kutukan" yang menyerap 1 HP unit musuh di atasnya setiap giliran.
*   **Faksi Modern / Sci-Fi:** 🤖 (Robot - Kebal status debuff), 👽 (Alien - Bisa berpindah tempat/teleport), 🧬 (Cyborg - Lintah darah/Lifesteal).
    *   *Sinergi (3 Unit):* Setiap kali mengeluarkan skill, mengembalikan 1 poin Energi ke pemain.
*   **Faksi Alam / Beast:** 🐺 (Wolf - Serangan cepat), 🐻 (Bear - Menghentikan gerakan musuh/Stun), 🦅 (Eagle - Unit terbang, mengabaikan rintangan papan).
    *   *Sinergi (3 Unit):* Meningkatkan jarak pergerakan semua unit faksi ini sebanyak +1 petak.

### 2.2. Sistem Mekanik Unik (The "Emoji Vibe")

#### Sistem Status Emosi (Mood Mechanics)
Unit dapat terkena perubahan status emosi akibat serangan atau spell tertentu:
*   😡 **Enraged (Marah):** Dipicu saat HP unit di bawah 40%. Kecepatan gerak dan damage meningkat 50%, tetapi damage yang diterima juga naik 25%.
*   🥶 **Frozen (Beku):** Dipicu oleh spell es atau serangan Mage tertentu. Unit terkunci di petaknya, tidak bisa bergerak atau menyerang selama 2 giliran.
*   🤢 **Poisoned (Beracun):** Dipicu oleh jebakan atau faksi Undead. Unit kehilangan 5% dari HP maksimal mereka di setiap awal giliran mereka.

#### Mekanik Gabungan (Emoji Merge)
Jika pemain memiliki 2 kartu Emoji yang identik di tangan/deck bawah saat pertempuran, mereka dapat menggabungkannya di zona spawn dengan biaya Energi yang dikurangi 1 poin. Unit yang digabungkan akan naik ke **Bintang 2 (⭐⭐)**, mengubah tampilan emojinya (misal: 🗡️ menjadi ⚔️, atau 🧑‍ dapet mahkota 👑) dengan peningkatan stat HP dan Attack sebesar 40%.

---

## 3. STRUKTUR GAMEPLAY & ATURAN PERTEMPURAN (Gameplay Loop)

### 3.1. Aturan Pertempuran (Battle Rules)
*   **Sistem Pertempuran:**
    *   Pertempuran dilakukan di atas papan berpetak (grid-based board) ukuran 5x7 dalam sistem bergiliran (turn-based).
    *   Setiap giliran dibagi menjadi 2 fase: **Fase Persiapan** (panggil unit/pakai energi) dan **Fase Aksi** (unit bergerak dan menyerang otomatis berdasarkan pola mereka).
    *   Setiap Emoji di Deck adalah unit dengan pola pergerakan, jarak serang, dan kemampuan uniknya sendiri (seperti catur).
*   **Sistem Energi (🔋/💧):**
    *   Energi bertambah secara otomatis sebanyak +2 setiap awal giliran (Maksimal 10 Energi).
    *   Energi digunakan untuk memanggil unit baru ke zona spawn pemain (baris paling bawah papan) atau menggunakan kartu mantra (Spell).
*   **Kondisi Menang (Win Condition):**
    *   Setiap pemain memiliki Poin Kesehatan Utama (Player HP) sebesar 100 HP.
    *   Pertempuran berlangsung maksimal 20 giliran.
    *   Di akhir setiap giliran pertarungan, unit yang berhasil menembus baris paling belakang area musuh akan meledak dan memberikan damage langsung ke HP Pemain lawan berdasarkan bobot unit tersebut (Unit biasa = 5 damage, Unit besar/Bintang 2 = 15 damage).
    *   Pemenang ditentukan saat HP lawan mencapai nol. Jika waktu habis (20 giliran), pemenang adalah pemilik HP tertinggi.

### 3.2. Sistem Ekonomi & Perkembangan (Progress)
*   **Gold (💰):** Mata uang utama yang didapat dari memenangkan pertempuran dan membuka peti. Digunakan untuk membayar biaya *Level Up* kartu emoji.
*   **Gems (💎):** Mata uang premium untuk mempercepat waktu membuka peti atau membeli kartu spesifik di toko harian.
*   **Sistem Peti (📦):** Didapat setelah memenangkan pertandingan (menyimpan maksimal 4 peti). Memerlukan waktu tunggu (misal: Peti Kayu = 1 jam, Peti Emas = 4 jam) untuk dibuka dan mendapatkan pecahan kartu Emoji serta Gold.
*   **Sistem Level Up:** Mengumpulkan pecahan kartu Emoji yang sama (misal: butuh 10 kartu 🛡️ Knight untuk upgrade ke Level 2). *Level Up* secara permanen menaikkan status dasar HP/Attack unit untuk pertandingan berikutnya.
*   **Skins:** Mengubah gaya visual Emoji dasar ke versi platform lain (Contoh: Mengubah tampilan Emoji bawaan Android/Google menjadi gaya iOS/Apple atau Twitter/Twemoji) yang bisa dibeli menggunakan Gems atau hadiah pencapaian (Achievements).