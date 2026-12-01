# ANALISA PEMENANG — Make the best gardening game (best-gardening-game-20261201-2200)

- Tanggal analisa: 2 Des 2026 ~05:12 WIB (koordinator)
- Bounty: baru, 0 entries saat screening — belum ada leaderboard/rank 1–5 bounty ini. Analisa pakai pola juara game make.fun sebelumnya + kriteria juri verbatim dari RULES.txt.
- File analisa yang dipakai:
  - `analisa-menang-20261127.md` (autopsi 0 menang + playbook juara)
  - `best-flight-game-20261126-0057-ANALISA.md` + `best-flight-game-20261126-0057-BUKTI.md`
  - `best-racing-game-20261202-ANALISA.md` + `best-racing-game-20261202-BUKTI.md`
  - `bukti-best-cooking-game-20261125-0137-20261127.md`
  - `bukti-best-two-player-fighting-game-20261129-1200.md`
  - `bukti-best-physics-sandbox-game-20261129-0300.md`
  - Kit RULES.txt (kriteria juri verbatim §The judge, gate §The gate, dossier §The dossier)

## Kriteria juri (verbatim, urut — yang pertama membedakan memutuskan)
1. Complete gardening game di screenshot: beds dengan crops di beberapa tahap tumbuh, watering can di tangan, seed & harvest inventory, season calendar di layar. Bukan game playable = kalah.
2. Fun & depth: crops dengan jadwal panen berbeda, water & soil yang terbawa antar hari, pilihan nyata antara tanam sekarang vs yang diberi reward musim.
3. Feel & polish: tanam/siram/panen menjawab seketika, hari berakhir bersih, pertumbuhan terlihat antar screenshot.
4. Look & originality: palet sendiri, tanaman dikenali di tiap tahap, UI rapi, beds sebagai hero. Tiruan game komersial kalah.
5. Structure: source terpecah ke file-file satu pekerjaan jelas tiap file, dinamai sesuai fungsinya.

## Pola juara yang diterapkan ke entri ini
1. **Satu screenshot menjual game (cover = semua elemen brief dalam 1 frame).** Pola flight game + racing "Sirkuit Nusantara": cover harus memuat SEKALIGUS — beds dengan crops di ≥3 tahap tumbuh, watering can di tangan (kursor/tool terpilih terlihat), panel seed inventory + harvest inventory, dan season calendar. Juri AI membandingkan lewat contact sheet (cover besar 768×480 di atas, sisanya kecil di bawah) — elemen yang cuma ada di screenshot kecil hampir tidak terbaca.
2. **Depth = ≥2 sistem berinteraksi + pilihan bermakna.** Pola N4 playbook (card/heist/stealth juara 80–88%): ≥2 sistem berinteraksi. Di sini: (a) 4+ tanaman dengan jadwal panen berbeda (cepat/sedang/lambat), (b) air + kesuburan tanah terbawa antar hari, (c) musim mengubah kecepatan tumbuh & harga jual — pilihan tanam sekarang vs tunggu musim yang memberi reward. Plus ekonomi: jual panen → beli benih.
3. **Unsur Nusantara kelihatan (bukan label teks).** Pola racing: kebun pulau Indonesia — tanaman lokal (padi, cabai, tomat, kangkung, jagung), sawah terasering di latar, lumbung, nama-nama lokal. Orisinal, bukan tiruan Stardew/Harvest Moon.
4. **Submit awal = tie-break.** Blind rounds: cutoff ronde 1 = 2026-12-02T04:00Z (11:00 WIB). Target submit pertama SEBELUM 11:00 WIB supaya ikut ronde 1. Seri di playoff diputus submit lebih awal.
5. **Jangan submit starter unchanged** — starter = house game #2 (dossier byte-identik = main sebagai house game, bukan menang). Tulis game sendiri; file-file source dinamai sesuai fungsinya (kriteria 5 dibaca dari outline dossier: nama file + deklarasi pertama).

## Yang diterapkan (ringkas, 3 poin utama)
1. Cover 1280×720 memuat SEMUA elemen kriteria 1 dalam satu frame; 3 screenshot lain tunjukkan tanam → siram/tumbuh → panen/jual + ganti musim.
2. Sistem: 5 tanaman beda jadwal + air/tanah antar hari + 4 musim dengan kalender di layar + ekonomi benih/panen.
3. Struktur: game/ dipecah per pekerjaan (config, world/state, render, input, crops, seasons, shots) dengan nama jelas; main.ts pola starter; vendor/makefun-game.ts tidak diubah.
