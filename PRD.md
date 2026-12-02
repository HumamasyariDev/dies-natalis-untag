# PRD, Arsitektur Flow Lengkap, & Referensi Esai Lomba — Stroop's Paradox

> **Tujuan Dokumen Ini:**
> 1. **Bahan Utama Esai Lomba**: Menyediakan latar belakang masalah, inovasi teknologi, alur kerja (*system flow*) terperinci, rumus psikometri objektif, serta landasan teori psikologi kognitif.
> 2. **Product Requirements Document (PRD) & AI Session Handoff**: Menjadi dokumen sumber kebenaran tunggal (*single source of truth*) agar sesi AI baru memahami **seluruh alur sistem, arsitektur kode, kontrak antar-modul, dan riwayat lengkap keputusan/perbaikan** dari awal hingga versi terkini (`v=142`).

---

## 1. Latar Belakang Masalah & Inovasi (Untuk Esai Lomba)

### Permasalahan pada Asesmen Gaya Belajar Konvensional
Selama ini, identifikasi gaya belajar **Visual–Auditori–Kinestetik (V-A-K)** di lingkungan pendidikan maupun pameran kampus umumnya hanya menggunakan **kuesioner/angket subjektif (*self-report*)**. Metode ini memiliki tiga kelemahan utama:
1. **Bias Subjektivitas**: Peserta menjawab berdasarkan *apa yang mereka kira mereka sukai*, bukan berdasarkan kecepatan kerja otak yang sesungguhnya.
2. **Tidak Mengukur Beban Kognitif Nyata**: Angket teks tidak mampu mengukur ketahanan seseorang saat menghadapi konflik atau distraksi sensorik di dunia nyata.
3. **Kurang Interaktif di Ruang Publik**: Pengisian formulir statis terasa membosankan untuk booth pameran seperti **Dies Natalis UNTAG Surabaya 2026**.

### Solusi: Stroop's Paradox (Objective Multimodal Cognitive Photobooth)
**Stroop's Paradox** mengubah tes psikologi kognitif klasik menjadi **arena gim arkade interaktif berbasis *Computer Vision* dan *Photobooth***. Alih-alih bertanya kepada peserta, sistem **menguji langsung** kecepatan reaksi (*Reaction Time / RT*), akurasi (*Accuracy*), dan ketahanan inhibisi kognitif otak pada tiga saluran indra (Visual, Auditori, Kinestetik) menggunakan stimulan jebakan (*Stroop interference*), lalu menghitung dominasi gaya belajar secara objektif melalui **Balanced Integration Score (BIS)**.

### Arah Framing Esai Lomba & Bukti Uji Lapangan (*Real-World Deployment*)
- **Konteks Penulis (WAJIB DIPERHATIKAN AI)**: Penulis adalah **Mahasiswa Baru (Maba) Semester 1**. Oleh karena itu, gaya bahasa esai **TIDAK BOLEH** sok berat dengan klaim riset psikometri klinis atau statistik tingkat lanjut yang berisiko menyulitkan penulis saat tanya-jawab juri.
- **Yang Dikuatkan (Fokus Utama Esai)**: **Inovasi Gim Edukatif & Interaksi Tanpa Sentuh (*Contactless Edutainment Booth*)** — bagaimana memanfaatkan kamera (*Computer Vision*) untuk membuat wahana *booth* kampus yang seru, higienis tanpa sentuh (tanda tangan di udara, foto otomatis, dan game lari 3D pakai gerakan badan), lalu mencetak kartu hasil personal (*Cognitive ID Pass*).
- **Tujuan Utama Proyek**:
  1. Membuat pengunjung acara kampus (Dies Natalis UNTAG Surabaya) **tertarik mengenal konsep fokus otak dan respons indra** (mata, telinga, dan gerak tubuh) lewat cara yang seru dan tidak membosankan.
  2. Memberikan **gambaran awal yang ringan dan menyenangkan** soal kecenderungan gaya respons belajar (Visual, Auditori, atau Kinestetik) sebagai nilai tambah edukatif—**bukan** sebagai alat tes psikologi resmi atau diagnosis mutlak.
- **Cara Menjelaskan Penilaian Skor (Pengganti Istilah Psikometri Berat)**: Jelaskan rumus **BIS** secara sederhana dan membumi sebagai **"sistem penilaian gim yang adil"**: skor menggabungkan **50% kecepatan reaksi** dan **50% ketepatan jawaban**, supaya pemain yang asal cepat menekan tombol tapi banyak salah tidak mendapat skor tinggi. Teori psikologi (Stroop, dominasi visual, gerak tubuh) cukup dijelaskan sebagai **inspirasi konsep permainannya**.
- **Sudah Diuji Langsung di Lapangan**: Aplikasi ini **bukan sekadar konsep di atas kertas**, melainkan sudah pernah **dioperasikan langsung pada *booth* acara Dies Natalis UNTAG Surabaya** dengan dokumentasi foto pengunjung nyata. Seluruh penyempurnaan teknis (seperti penyesuaian audio di keramaian, penghapusan QR agar antrean cepat, dan perbaikan orientasi tanda tangan udara) lahir dari pengalaman nyata di *booth* tersebut.
- **Keterbatasan Jujur (*Future Work*)**: Akurasi pelacakan gerak masih dipengaruhi pencahayaan ruangan dan kualitas kamera, model AI MediaPipe masih dimuat secara *online* melalui CDN (belum *offline bundling*), dan sebagai karya mahasiswa semester 1, ke depannya masih terbuka untuk dikolaborasikan dengan dosen/ahli psikologi jika ingin diuji validitasnya secara ilmiah.

---

## 2. Arsitektur Alur Utama (*End-to-End User & System Flow*)

Aplikasi dipisahkan menjadi dua halaman utama agar pemisahan beban *Computer Vision* kalibrasi dan arena gim tetap ringan, disertai halaman ringkasan hasil:
- **`index.html` (`js/main.js`)**: Halaman **Lobby (`boot`)** dan **Kalibrasi (`calib`, `calib-done`)**.
- **`game.html` (`js/game-main.js`)**: Halaman **Arena Uji Kognitif** (`intro-pad`, `intro-hand`, `count`, `fixation`, `stim-visual`, `stim-audio`, `stim-kin`, `feedback`, `stage-clear`, `result`).
- **`scan.html`**: Halaman **Ringkasan Hasil Mobile / Cloud Scan**.

### Diagram Alur Utama Sistem

```mermaid
flowchart TD
    START(["Pengunjung Datang ke Booth"]) --> BOOT["00 · LOBBY (index.html)<br/>Init Audio, Fullscreen, Aktivasi Webcam HD & MediaPipe"]
    BOOT --> CALIB["01 · KALIBRASI TANDA TANGAN UDARA<br/>MediaPipe Hands melacak Telunjuk (landmark[8])"]
    CALIB -->|"Tinta >= 45% (minInkToUnlockFist)"| FIST["Unlock Gestur Kepalan Tangan (Fist)"]
    FIST -->|"Tahan Kepalan 2.0 detik (3-2-1)"| SNAP["Ambil Foto Polaroid + Render Air Signature<br/>Simpan ke localStorage + Upload ke /api/upload-photo"]
    SNAP -->|"Konfirmasi Masuk Arena"| REDIRECT["Pindah ke game.html?bgm=1|0"]

    REDIRECT --> VIS_INTRO["02 · INTRO VISUAL (intro-pad)<br/>Aturan: Lihat Warna Tinta, Abaikan Kata<br/>Opsi: Uji Coba (Demo 3 Soal) atau Mulai Tes"]
    VIS_INTRO -->|"START / Klik Mulai"| VIS_RUN["Uji Visual (10 Soal Stroop)<br/>Adaptive Rush: 3.2s -> 2.5s -> 1.9s<br/>Heartbeat SFX + Panic Jitter + Hazard Bar"]
    VIS_RUN --> VIS_CLEAR["Stage Clear Visual (Rekap RT & Akurasi)"]

    VIS_CLEAR --> AUD_INTRO["03 · INTRO AUDITORI (intro-pad)<br/>Aturan: Dengar Suara, Abaikan Gambar Layar"]
    AUD_INTRO -->|"START / Klik Mulai"| AUD_RUN["Uji Auditori (10 Soal Cross-Modal)<br/>Adaptive Rush: 3.1s -> 2.4s -> 2.0s<br/>BGM Deep Ducking (0.04) + Vocal EQ (+7dB @ 3.2kHz)"]
    AUD_RUN --> AUD_CLEAR["Stage Clear Auditori (Rekap RT & Akurasi)"]

    AUD_CLEAR --> KIN_INTRO["04 · INTRO KINESTETIK (intro-hand)<br/>Preload Iframe 3D Subway Surfers<br/>Kalibrasi Bahu + Silangkan Tangan / START"]
    KIN_INTRO -->|"START / Cross Hands"| KIN_RUN["Uji Kinestetik (60s / 10 Rintangan 3D)<br/>MediaPipe Pose (Loncat, Nunduk, Kiri/Kanan)<br/>Official Subway Surfers BGM (-6.8 dB RMS)"]
    KIN_RUN --> KIN_CLEAR["Stage Clear Kinestetik (Target Cleared & Skor)"]

    KIN_CLEAR --> RESULT["05 · HASIL AKHIR (Cognitive ID Pass)<br/>Hitung Skor BIS 50% Kecepatan + 50% Akurasi<br/>Tentukan Gaya Belajar Dominan + Arketipe"]
    RESULT -->|"Unduh PNG"| PNG["Render Kartu Resolusi Tinggi + Logo Emblem UNTAG"]
    RESULT -->|"Swipe Kiri->Kanan / START / Peserta Baru"| BOOT
```

---

## 3. Rincian Flow Teknis Tiap Tahap

### Flow 1 · Inisialisasi Kamera, MediaPipe & Kalibrasi (`index.html`, `js/vision.js`, `js/calib.js`)
1. **Auto-Selection Kamera HD (`initVision` di `js/vision.js`)**:
   - Sistem meminta resolusi ideal `1920x1080 @ 60fps` (fallback `1280x720 @ 30fps`).
   - Melakukan enumerasi perangkat (`enumerateDevices`) untuk mendeteksi otomatis kamera **iPhone / Iriun Webcam** jika tersedia, lalu menampilkan badge status di HUD (`CAM 1080p ✓` / `CAM 720p ✓`).
2. **Pipeline Computer Vision**:
   - **MediaPipe Hands** (`modelComplexity: 1`, `minDetectionConfidence: 0.65`, `minTrackingConfidence: 0.55`) memproses frame webcam di *client-side* browser (WASM/WebGL).
   - Landmark X langsung di-mirror sekali saat penerimaan di `onHandResults`: `x: 1 - p.x` agar gerakan tangan di layar terasa alami seperti cermin.
3. **Gestur Kalibrasi (`updateCalibration` di `js/calib.js`)**:
   - **1 Telunjuk Terangkat (`draw`)**: Menyimpan jejak titik `calib.tip` ke `calib.currentShape` sebagai rangkaian stiker bintang (`STAR_STAMPS`), sekaligus menghitung panjang tinta (`calib.ink`).
   - **Cubit (`move`) / Jari Terbuka (`clear`)**: Menggeser bentuk atau menghapus coretan (`clearCalibrationInk`).
   - **Kepal Tangan (`fist`)**: Hanya aktif jika `hasValidDrawing()` terpenuhi (`ptCount >= 6` dan `calib.ink >= 0.45`). Menahan kepalan selama `2000 ms` (`CONFIG.fistHoldMs`) memicu hitungan mundur foto `3 - 2 - 1` dan memanggil `finishCalibration()`.
4. **Penyimpanan Identitas & Perbaikan Anti-Mirror (`js/identity.js`)**:
   - `captureWebcamPhoto($('webcam'))` mengambil potret polaroid.
   - `captureSignatureFromCalib` & `exportCompactSignature` merender tanda tangan udara menggunakan `pt.x` langsung (tanpa `1 - pt.x` ganda yang sebelumnya membuat tanda tangan terbalik horizontal).
   - Data disimpan ke `localStorage` (`saveIdentity`) dan foto diunggah ke `POST /api/upload-photo` di `server.js` (disimpan lokal di `uploads/` + *cloud mirror* Catbox).
   - Browser diarahkan ke `game.html?bgm=1` (atau `0` jika BGM dimatikan).

---

### Flow 2 · Siklus Permainan & Mode Uji Coba (`js/game.js`)

Setiap tahap (`visual`, `auditori`, `kinestetik`) mengikuti siklus kendali terstruktur:

```mermaid
sequenceDiagram
    participant User as Peserta
    participant Game as js/game.js
    participant Audio as js/audio.js
    participant UI as UI & Timer Loop

    Game->>UI: showIntro(key) -> Tampilkan aturan & contoh jebakan
    alt Mode Uji Coba
        User->>Game: Klik "UJI COBA (DEMO)"
        Game->>Game: state.isDemo = true (potong deck max 3 soal)
    else Tes Resmi
        User->>Game: Tekan START / Klik Mulai
        Game->>Game: state.isDemo = false (full 10 soal)
    end
    Game->>UI: startCountdown() -> "3 - 2 - 1 - GO!" (3.65s dengan audio / 2.58s fallback)
    Game->>Game: presentStimulus() -> Mulai soal ke-N
    loop Setiap Frame (tickTrial)
        UI->>UI: Hitung sisa waktu (left = timeoutAt - now)
        alt left <= 1800ms
            UI->>Audio: sfx.heartbeat(rushLevel) (600ms -> 440ms -> 320ms)
            UI->>UI: Aktifkan .stim-panic & #edge-danger.heartbeat-active
        end
    end
    alt Jawaban Benar
        Game->>Audio: sfx.good() / sfx.comboGood(combo)
        Game->>Game: recordResult() -> Simpan RT ke state.trialRts
    else Jawaban Salah / Jebakan
        Game->>Audio: sfx.bad()
        Game->>Game: Tambah state.trialErrors, beri pesan koreksi spesifik
    else Timeout
        Game->>Game: recordResult(..., timedOut=true)
    end
    Game->>Game: Setelah soal habis -> showStageClear() atau exitDemoMode(true)
```

- **Proteksi Premature Response**: Jika peserta menekan tombol pada fase `fixation` (`+`), sistem memanggil `prematureResponse()`, membatalkan timer, memberi flash merah, dan me-restart fiksasi agar tidak ada tebakan acak sebelum stimulus muncul.
- **Gamepad Auto-Preset (`js/gamepad.js`)**: Mendeteksi otomatis stik **DualShock 3 / PS3** (`ds3_raw_linux` atau `standard`), **Xbox**, maupun **Keyboard** (`1/2/3/4`, `A/S/W/D`).

---

### Flow 3 · Mekanik Detail 3 Tahap Uji Kognitif

#### A. Tahap 02 · Uji Visual (`js/games/visual.js` + `js/game.js`)
- **Bank Soal**: 10 soal (`VISUAL_QUESTIONS`) diacak menggunakan `shuffleDeck` dengan aturan anti-kembar berurutan (`a.inkLabel === b.inkLabel || a.word === b.word`).
- **Stimulus**: Menampilkan nama warna dengan warna tinta bertabrakan (contoh: teks `HIJAU` berwarna Merah `#ef4444` -> tombol benar `○ MERAH`).
- **Kecepatan Adaptif (`getQuestionLimitMs`)**:
  - Soal 1–3: `3200 ms`
  - Soal 4–6: `2500 ms`
  - Soal 7–10: `1900 ms`
- **Efek Adrenalin**:
  - Animasi masuk `.stim-pop-in` (`wordPopImpact 0.22s`).
  - Saat `left <= 1800 ms`: kata bergetar dan bergeser warna merah/biru (`.stim-panic`), border layar berkedip merah (`#edge-danger.heartbeat-active`), dan `sfx.heartbeat(rushLevel)` berbunyi (LUB-DUB sub-bass `64Hz/54Hz` + tension click yang makin tinggi dan cepat di `< 1250 ms` dan `< 750 ms`).
  - Saat `left <= 1500 ms`: bar waktu berubah menjadi pola garis bahaya bergerak (`.danger-striped`).

#### B. Tahap 03 · Uji Auditori (`js/games/auditori.js` + `js/audio.js`)
- **Bank Soal**: 10 soal (`AUDITORI_QUESTIONS`) dengan 3 fase intensitas berdasarkan indeks soal:
  - Soal 1–3: `FOCUS` (`voiceRate: 1.0`, batas waktu `3100 ms`)
  - Soal 4–7: `RUSH` (`voiceRate: 1.04`, batas waktu `2400 ms`)
  - Soal 8–10: `HYPER` (`voiceRate: 1.07`, batas waktu `2000 ms`)
- **Mekanik Cross-Modal Jebakan**:
  1. Setelah jeda antisipasi acak (`waitMs` antara `360–1050 ms`), layar menampilkan **gambar bentuk raksasa yang salah (`decoyKey`)** untuk memancing *visual capture*.
  2. Bersamaan dengan itu, speaker memutar instruksi suara asli (`voice-segitiga.ogg`, `voice-lingkaran.ogg`, `voice-silang.ogg`, `voice-kotak.ogg`).
  3. Di layar juga tampil visualisasi spektrum audio 24-bar (`#aud-wave-canvas`) yang bereaksi terhadap frekuensi BGM dan energi suara.
- **Pipeline Kejernihan Vokal (`voice.play` di `js/audio.js`)**:
  - `auditori-bgm.wav` dinormalisasi ke `0.98` dan diputar pada target volume `0.48`.
  - Tepat sebelum suara diputar, BGM di-*duck* sangat dalam ke `0.04` selama `980 ms` (`bgm.duck(0.04, 980, restoreVol)`).
  - Rantai WebAudio suara: `High-Pass 140Hz` -> `Body Peaking 280Hz (+4.5dB)` -> `Clarity Peaking 3200Hz (+7.0dB)` -> `Air High-Shelf 5500Hz (+4.0dB)` -> `DynamicsCompressor (threshold -18, ratio 8)` -> `vocalGain (4.2x)`.

#### C. Tahap 04 · Uji Kinestetik (`subway-surfers/src/main.ts` + `js/game.js` + `js/vision.js`)
- **Arsitektur Bridge Iframe**:
  - `game.html` memuat `subway-surfers/dist/index.html?assessment=1` di dalam `<iframe id="beatpose-frame">`.
  - Saat intro kinestetik (`intro-hand`), iframe di-*preload* (`preloadBeatPose()`) agar aset 3D (`core.glb`, `scenery.glb`) hangat dan siap tanpa lag.
  - Webcam muncul sebagai jendela PiP (`#cam-box`) di sisi kiri layar agar peserta melihat posisi tubuh & skeleton pose secara langsung.
- **Mekanik 10 Rintangan (`initAssessmentTargets` di `subway-surfers/src/main.ts`)**:
  - Simulasi berjalan dengan `sim.invincible = true` dan kecepatan konstan yang adil (`sim.speedOverride = 16.5`).
  - Terdapat **10 target rintangan berurutan** pada jarak `d = 40, 85, 130, 180, 225, 270, 325, 370, 415, 465` dengan kombinasi aksi `jump` (bahu naik), `slide` (bahu turun/nunduk), dan `dodge` (geser kiri/kanan).
  - Setiap rintangan mencatat `onset`, apakah peserta bereaksi tepat waktu, `reactionTime`, dan apakah menabrak (`hit`).
  - Progres dikirim *real-time* via `postMessage({ type: 'KINESTETIK_PROGRESS', evaluated, total: 10, score })`.
  - Setelah rintangan ke-10 selesai (atau timer lagu `60000 ms` / fallback `80000 ms` habis), `KINESTETIK_COMPLETE` mengirim `{ reactionTimes, errors, score, clearedCount, avgRt }` ke `js/game.js` untuk dihitung skor BIS-nya.
- **Audio & Musik Kinestetik**:
  - Musik internal sintetis di `subway-surfers/src/audio.ts` sengaja dikosongkan (`startMusic() {}`), dan digantikan penuh oleh parent `js/audio.js` agar sinkron dengan tombol `BGM: ON/OFF`.
  - Lagu yang diputar adalah **Official Subway Surfers Main Theme** yang sudah di-mastering menjadi `assets/kinestetik-bgm.wav?v=4` (103.99s seamless loop, `-6.8 dB RMS`, true-peak `0.985`, sub-bass `+4.2dB @ 65Hz`, whistle `+3.5dB @ 2.8kHz`) dengan `bgmCompressor` (`threshold -3`, `ratio 4`) dan target gain `1.30`.

---

### Flow 4 · Perhitungan Skor BIS, Layar Hasil & Ekspor PNG (`js/game.js`, `js/identity.js`)
1. **Perhitungan Skor per Modalitas (`computeModalityBis`)**:
   - **Median RT (`computeRobustRt`)**: Mengambil nilai tengah dari `trialRts` agar outlier tidak merusak skor.
   - **Norma (`VAK_NORMS`)**:
     - `visual`: `meanRt: 900`, `sdRt: 350`, `trials: 10`
     - `auditori`: `meanRt: 1050`, `sdRt: 380`, `trials: 10`
     - `kinestetik`: `meanRt: 560`, `sdRt: 200`, `trials: 10`
   - **Rumus**:
     - $z_{\text{speed}} = \text{clamp}((\text{meanRt} - \text{RT}) / \text{sdRt}, -2.2, 2.2)$
     - $\text{penaltyUnits} = \text{kinestetik} ? \text{errors} : (\text{errors} \times 0.75 + \text{timeouts})$
     - $P_c = \text{clamp}((\text{trials} - \text{penaltyUnits}) / \text{trials}, 0, 1)$
     - $z_{\text{acc}} = \text{clamp}((P_c - 0.80) / 0.16, -2.2, 2.2)$
     - $\text{BIS} = 0.50 \cdot z_{\text{speed}} + 0.50 \cdot z_{\text{acc}}$
     - $\text{Skor} = \text{round}(\text{clamp}(60 + \text{BIS} \times 18, 10, 99))$
2. **Tampilan Cognitive ID Pass (`showResult`)**:
   - **Kartu Kiri**: Foto polaroid, Tanda Tangan Udara (tegak non-mirror), Gaya Belajar Dominan, Arketipe, **Matriks 3 Ciri Kognitif** (`STYLE_INFO[win].traits`), deskripsi singkat (`sub`), dan **Catatan Cara Belajar** (`tip`).
   - **Kartu Kanan**: Skor BIS total, bar perbandingan 3 modalitas (`Skor`, `ms`, `% akurat`), **Segel Sertifikasi Kognitif V-A-K UNTAG 2026** (tanpa QR/barcode), tombol **UNDUH PNG**, dan **PESERTA BARU**.
3. **Ekspor PNG (`exportIdCardPng`)**:
   - Menggambar ulang seluruh kartu pada `<canvas>` resolusi tinggi.
   - Menggunakan `assets/logo-untag-emblem.png` (`320x320` persegi) dengan fallback source-crop `(160, 21, 320, 320)` agar logo UNTAG tetap proporsional sempurna (tidak gepeng).
4. **Auto-Reset Booth**:
   - Setelah `CONFIG.resetLockMs` (`3000 ms`), peserta dapat mengulang untuk peserta berikutnya dengan **Swipe tangan kiri ke kanan**, menekan `START` di Controller PS3, klik `PESERTA BARU`, atau otomatis setelah `90000 ms` (`CONFIG.autoResetMs`).

---

## 4. Landasan Teori Psikologi Kognitif (Untuk Bab Tinjauan Pustaka Esai)

1. **Teori Modalitas Sensori V-A-K** — *Walter Burke Barbe & Michael N. Swassing (1979)* (*Swassing-Barbe Modality Index*); *Neil D. Fleming (1987)* (*VARK Model*); *Howard Gardner (1983)* (*Multiple Intelligences*).
2. **Efek Stroop & Kontrol Inhibisi Kognitif** — *John Ridley Stroop (1935)* (*Studies of Interference in Serial Verbal Reactions*) & *Richard Shiffrin & Walter Schneider (1977)* (*Automatic vs. Controlled Processing*).
3. **Efek Dominasi Visual & Cross-Modal Stroop** — *Giuseppe Colavita (1974)* (*Colavita Visual Dominance Effect*), *Colin Cherry (1953)* (*Selective Attention*), & *Charles Spence & Jon Driver (2004)* (*Crossmodal Attention*).
4. **Waktu Reaksi Pilihan & Kognisi Bertubuh** — *William E. Hick (1952) & Ray Hyman (1953)* (*Hick-Hyman Law*), *Richard A. Schmidt (1988)* (*Motor Control*), & *Varela, Thompson, Rosch (1991)* (*Embodied Cognition*).
5. **Balanced Integration Score (BIS)** — *Christoph R. Liesefeld & Markus Janczyk (2019)* untuk mengatasi *Speed-Accuracy Trade-Off* (*Woodworth, 1899; Fitts, 1954*).

---

## 5. Riwayat Lengkap Pengembangan, Masalah & Solusi (*Project History*)

Catatan kronologis seluruh perbaikan yang telah dilalui proyek ini hingga kondisi final (`v=142`), penting untuk konteks teknis maupun bagian evaluasi/pengembangan pada esai:

1. **Pemulihan Mode Uji Coba (Demo Mode)**: Memastikan tombol `UJI COBA (DEMO)` di layar intro benar-benar memotong deck ke 3 soal latihan, menampilkan banner demo, dan tidak mencemari data penilaian peserta.
2. **Redesign Layar Hasil & Penghapusan Barcode (Anti-AI-Slop)**: Menghapus QR/barcode yang dinilai merepotkan saat operasional booth, menggantinya dengan desain **Neo-Brutalist Pop-Zine** yang bersih, tipografi tegas, dan **Segel Sertifikasi UNTAG 2026**.
3. **Keseimbangan Layout Kartu Kiri**: Mengatasi ruang kosong berlebih pada kartu hasil kiri dengan mengisi `STYLE_INFO.sub`, **Matriks Ciri Kognitif** (`res-traits-box`), serta perataan vertikal `justify-start`.
4. **Perbaikan Logo UNTAG Gepeng pada Ekspor PNG**: Logo asli `assets/logo-untag.png` (`640x360`) sebelumnya gepeng saat dipaksa ke kotak `84x84`. Diperbaiki dengan membuat `assets/logo-untag-emblem.png` (`320x320` persegi) dan crop koordinat `(160, 21, 320, 320)` di `exportIdCardPng`.
5. **Analisis Delay Tracking Online vs Offline**: Mengidentifikasi bahwa pemrosesan AI MediaPipe berjalan *client-side* di browser (WASM/WebGL), namun file model/WASM dimuat dari CDN jsDelivr sehingga membutuhkan internet saat pemuatan awal dan performa bergantung pada GPU/CPU lokal.
6. **Optimasi Volume & Kejernihan Uji Auditori**: Menormalisasi `auditori-bgm.wav` (`0.98`), menaikkan EQ vokal (`+7.0dB @ 3.2kHz`, high-pass `140Hz`, compressor, `4.2x` gain), dan melakukan *deep ducking* BGM ke `0.04` selama `980 ms` agar suara instruksi tembus di suasana booth ramai.
7. **Transformasi Adrenalin Uji Visual**: Mengubah batas waktu statis menjadi *Adaptive Rush* (`3.2s -> 2.5s -> 1.9s`), menambahkan audio *heartbeat* berakselerasi (`sfx.heartbeat`), animasi `.stim-pop-in`, getar `.stim-panic` + aberasi kromatik, vignette `#edge-danger.heartbeat-active`, dan timer `.danger-striped`.
8. **Penggunaan Lagu Asli Subway Surfers pada Uji Kinestetik**: Mengganti beat sintetis sebelumnya dengan **Official Subway Surfers Main Theme** yang di-mastering menjadi `assets/kinestetik-bgm.wav?v=4` (`-6.8 dB RMS`, 103.99s seamless loop) agar musik gameplay terdengar keras dan memacu adrenalin.
9. **Perbaikan Bug *Double-Mirror* Tanda Tangan Udara**: Menghapus pembalikan X ganda (`1 - pt.x`) di `captureSignatureFromCalib` & `exportCompactSignature` (`js/identity.js`) karena `js/vision.js` sudah mem-mirror koordinat tangan (`1 - p.x`). Tanda tangan kini tampil tegak dan sesuai tulisan asli peserta.
10. **Dokumentasi & Publikasi GitHub**: Membersihkan nested `.git` (`subway-surfers/.git` dan `pose_detection/.git`), membuat `.gitignore` dan `README.md`, lalu melakukan push ke `https://github.com/HumamasyariDev/dies-natalis-untag` (branch `main`).
