# Musik + tema warna per lagu (fugo.fm)

## Cara kerjanya (versi piringan hitam)
- Player-nya sekarang **piringan hitam di hero** (gantiin robot) — lihat bagian "vinyl
  record" di `how-this-portfolio-works.md`. Tekan **▶ START** di tengah label → lagu main,
  seluruh web ganti palet + efek latar. Tekan lagi → pause, tema balik normal.
- **Nggak ada daftar lagu.** Urutannya tetap, muter terus:
  **Space Day → Iwatodai Dorm -Reload- → It's Raining Somewhere Else → Space Day**.
  ‹ / › di samping piringan buat lompat; lagu selesai → otomatis lanjut ke berikutnya.
- **Pill "now playing"** (`now-playing-pill.tsx`): pas lagu main dan piringannya udah
  ke-scroll lewat, muncul pill kecil di kiri bawah (piringan mini muter + judul + ❚❚).
  Klik judul → scroll balik ke piringan. Pakai `IntersectionObserver` buat tahu piringannya
  kelihatan atau nggak. Panel "fugo.fm" yang lama sudah dihapus.
  Selama pill muncul, `<html>` dapat atribut `data-pill` dan footer dapat ruang ekstra di
  bawah, jadi teks footer (© …) nggak ketutupan pill. Footer **nggak** dipanjangin
  permanen — cuma pas pill ada, jadi nggak ada ruang kosong kalau musik mati. Posisi pill
  juga ditambah `env(safe-area-inset-bottom)` buat iPhone.
- Achievement baru: **Crate digger** — muncul setelah ketiga lagu pernah diputar.
- Pause terus play lagi → lanjut dari posisi terakhir, bukan dari awal.

| Lagu | File | Cover | Palet | Efek |
|---|---|---|---|---|
| Space Day | `Space Day.mp3` | `Terraria.jpeg` | biru-ungu gelap | bintang, bintang jatuh, **pulau melayang**, **wyvern** |
| Iwatodai Dorm -Reload- | `Iwatodai Dorm.mp3` | `Persona.jpeg` | biru & putih | partikel cahaya naik (5–9px) |
| It's Raining Somewhere Else | `It's Raining Somewhere Else.mp3` | `Undertale.jpeg` | biru-abu gelap + amber | **hujan** miring, cipratan, tulang jatuh, mata Sans |

Judul & credit diambil dari metadata MP3: Iwatodai itu versi **Reload**. YouTube sudah nggak
dipakai sama sekali — mesin YouTube-nya dihapus biar kodenya ramping.

### Kenapa file-nya bisa tetap di root repo (nggak dipindah ke `public/`)
Next cuma nyajiin file apa adanya dari `public/`. Tapi bundler (Turbopack) bisa "ngangkut"
file dari mana aja kalau di-*import*:
- Gambar: `import cover from "../../Terraria.jpeg"` → `cover.src` (fitur bawaan).
- Audio: `new URL("../../Space Day.mp3", import.meta.url).href` → pola standar bundler.
Pas build, dua-duanya disalin ke `out/_next/static/media/` dengan nama ber-hash. Kalau isi
file diganti, hash-nya ganti → browser pengunjung otomatis ambil yang baru.
**Kalau nama file-nya diubah, update juga path-nya di `src/data/music.ts`.**

Bug kecil yang sempat ketemu: buat ngecek "lagunya ganti nggak?", kode dulu ngebandingin
`audio.src` sama URL lagu. Tapi browser nge-*normalisasi* `audio.src` (spasi jadi `%20`),
jadi selalu dianggap beda → pause/play bikin lagu mulai dari 0. Sekarang yang dibandingin
itu URL yang terakhir *kita* pasang (disimpan di `useRef`).

### Tombol light/dark dikunci selama musik main
Selama lagu main, palet lagu = tema, jadi tombol light/dark di header **disabled**
(redup, tooltip "Theme follows the song while music plays"). Pause → tombolnya aktif lagi
dan tema kamu (light/dark yang tersimpan) balik. Dua hal yang dulu masih ngikutin tombol
dark mode — bukan lagunya — sekarang ngikutin `data-music-scheme` palet lagu:
- **Garis scanline**: dulu kalau kamu di dark mode, Iwatodai (palet terang) dapet garis
  gelap yang tebal. Sekarang garisnya ngikutin skema lagu.
- **Warna rarity skill** (legendary/epic/rare/common): sama, biar kontrasnya tetap pas.

### Transisi yang halus
Tiga hal yang dulu "loncat" sekarang memudar bareng:
- **Warna**: 1,6 detik `ease-in-out` (variabel `@property`). `<body>` punya transisi warna
  0,2 detik sendiri buat toggle dark mode — selama fade musik itu dimatikan
  (`:root[data-music-fade] body`), karena dia terus "ngejar" variabel yang lagi bergerak
  dan bikin fade-nya patah-patah.
- **Suara**: `fadeVolume()` di `music-provider.tsx`. Pause → volume turun 0,5 dtk, baru
  di-pause (posisi tetap). Ganti lagu → lagu lama turun 0,45 dtk, lagu baru naik 0,9 dtk.
  Tiap fade baru membatalkan fade sebelumnya, jadi klik cepat berkali-kali aman. Pakai
  `setTimeout`, bukan `requestAnimationFrame`, supaya tetap selesai walau tab-nya di
  background (rAF berhenti di tab yang nggak kelihatan → lagunya nggak jadi ke-pause).
- **Efek latar**: layer efek di-*key* per jenis efek di dalam `AnimatePresence`, jadi
  bintang memudar keluar sambil partikel/hujan memudar masuk (1,4 dtk).

### Pulau melayang & wyvern (Space Day)
- **Pulau**: SVG piksel (rumput, tanah, batu yang makin runcing ke bawah, pohon, rumah
  bata kecil) yang naik-turun pelan. Sengaja ditaruh di **margin kiri/kanan** di luar
  kolom konten 1024px biar nggak nutupin teks (layar ≥1280px, `xl:`). Di HP/tablet
  nggak ada margin, jadi ada **satu pulau sendiri** agak ke tengah (`left: 56%`) — dia
  diam di layar sementara halaman di-scroll, jadi kadang ngintip di antara section.
- **Danau langit**: pulau kanan (`lake: true` di `ISLANDS`) punya cekungan air yang
  dipotong ke rumput dan tanah, dengan air terjun kecil yang tumpah dari tepi kanannya.
- **Wyvern**: 16 potongan (kepala, badan, badan berkaki, badan tipis, ekor) yang semuanya
  jalan di **satu jalur bergelombang yang sama** pakai CSS `offset-path`, tiap potongan telat
  0,12 detik dari yang di depannya — jadi badannya ngikutin kepala kayak ular beneran.
  `offset-rotate: auto` bikin tiap potongan miring sesuai arah jalurnya. 0,12 dtk ≈ 24px antar
  potongan (potongannya 32px, jadi sedikit numpuk dan nggak bolong di tikungan).
- **Bentuk wyvern**: naga timur yang panjang dan ramping kayak di Terraria — putih dengan
  bayangan biru pucat di perut, sirip punggung biru di tiap ruas, kepala bermoncong dengan
  tanduk, kumis, jenggot dan mulut bergigi, dua pasang kaki bercakar, lalu tiga ruas `thin`
  yang mengecil sebelum sirip ekor. Pita badannya digambar **dari tepi ke tepi tanpa garis
  ujung**, jadi ruas yang numpuk kebaca sebagai satu badan panjang, bukan ulat beruas.
  Tiap sprite cuma daftar kotak `[x, y, w, h, warna]` di `SPRITES` (`music-fx.tsx`) — ubah
  angkanya kalau mau ngedit pikselnya.

### Hujan malam (It's Raining Somewhere Else)
Gantiin tema Sans yang lama (tulang + garis glitch, hitam-putih). Semuanya di `Rain()`:
- **Palet**: biru-abu gelap, aksen **amber** kayak cahaya lampu, warna kedua **cyan**.
- **Hujan**: 130 garis tipis, dua "kedalaman" — yang dekat lebih panjang, terang dan cepat;
  yang jauh pendek, redup dan lambat. Jatuhnya miring: keyframe `rain-fall` geser
  `-20vh` ke kiri sambil turun `115vh`, dan tiap garis dimiringin `10deg` biar searah.
  Posisi awalnya sampai 125% lebar layar, soalnya hujannya hanyut ke kiri.
- **Cipratan**: 16 garis 2px di tepi bawah yang melebar lalu hilang (`rain-splash`).
- **Jejak Sans**: (1) tiga **tulang** yang sesekali jatuh berputar bareng hujan
  (`bone-fall`: jatuh di 20% awal siklus, sisanya nunggu di luar layar); (2) satu **mata**
  kecil di kanan bawah yang tiap 16 detik nyala cyan → kuning → cyan → kuning lalu padam
  (`.sans-eye`). Kecil dan jarang, jadi nggak ganggu orang yang sensitif kedipan.
- File lama (`Song That Plays When Somebody Verses Sans.mp3` dan `Undertale.png`) sudah
  dihapus dari repo; cover-nya sekarang `Undertale.jpeg`.

### Kontrol OS
Media Session API: tombol media di keyboard (play/pause/next/prev) jalan, dan judul + cover
muncul di widget "now playing" OS / lock screen HP.

### Soal hak cipta
Lagu-lagu ini berhak cipta (Re-Logic, ATLUS, Toby Fox) dan ikut tersebar lewat repo +
GitHub Pages publik. Biasanya aman buat portfolio kecil; kalau ada DMCA, hapus file-nya.

## Bagian teknis yang menarik
- **Fade satu web**: warna-warna (`--paper`, `--ink`, `--lime`, …) didaftarkan pakai
  `@property` di `globals.css`. Variabel CSS biasa nggak bisa di-animasi; yang terdaftar
  sebagai `<color>` bisa. Transisinya cuma aktif ~1 detik (`data-music-fade`) biar toggle
  dark mode biasa tetap cepat.
- Palet ditimpa lewat inline style di `<html>` (menang lawan `.dark`). Atribut
  `data-music-scheme` bilang paletnya gelap/terang, dan varian Tailwind `dark:` sekarang
  ngikutin itu — makanya bintang di robot muncul di Space & Megalovania walau kamu di
  light mode.
- Teks di atas tombol aksen dulu hardcode `#26221a`; sekarang token `--on-lime`, biar
  palet biru-putih bisa pakai teks putih.
- Efek latar (`music-fx.tsx`) pakai PRNG ber-seed, bukan `Math.random()`, jadi posisinya
  stabil. Di belakang konten (`-z-10`), nggak bisa diklik, dan **mati total** kalau
  `prefers-reduced-motion` (paletnya tetap ganti).
