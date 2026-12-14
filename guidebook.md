# GUIDEBOOK LENGKAP PLATFORM **LISTENUP!**
### *Sistem Pembelajaran & Asesmen Bahasa Inggris Berbasis Confidence-Based Marking (CBM)*

---

## BAGIAN 1: DOKUMENTASI MENYELURUH PLATFORM (MEMAHAMI SISTEM DARI 0 SAMPAI 100%)

### 1.1 Apa Itu ListenUp!?
**ListenUp!** adalah aplikasi web pembelajaran dan evaluasi Bahasa Inggris modern yang menggabungkan tiga keterampilan berbahasa utama—**Listening** (Menyimak), **Reading** (Membaca), dan **Speaking** (Berbicara)—dalam satu platform terpadu.

Berbeda dari kuis Bahasa Inggris biasa yang hanya menilai *"Benar"* atau *"Salah"*, ListenUp! menerapkan metode evaluasi akademik bernama **Confidence-Based Marking (CBM)**. Melalui CBM, setiap pelajar diminta menyatakan seberapa yakin ia terhadap jawabannya **sebelum** nilai ditampilkan. Hasilnya bukan sekadar angka, melainkan **peta diagnosis belajar** yang dapat membedakan antara:
- Pelajar yang **benar-benar paham** (*Mastery*),
- Pelajar yang **benar tapi masih ragu/kebetulan** (*Underconfident*),
- Pelajar yang **sadar belum paham** (*Knowledge Gap*), dan
- Pelajar yang **salah namun sangat yakin dirinya benar** (*Misconception Alert* — area paling krusial untuk diperbaiki).

---

### 1.2 Peta Halaman & Peran Pengguna
ListenUp! memiliki **2 peran utama** (**Student** dan **Admin/Dosen**) serta **Mode Tamu (Guest Preview)** agar penguji/dosen bisa mencoba tampilan tanpa harus mendaftar terlebih dahulu.

#### A. Area Publik (Sebelum Login)
- **Landing Page (`/`):** Halaman pengenalan platform dengan header publik khusus (menu *Activities*, *CBM Method*, *About Us*, tombol *Log In* dan *Get Started*).
- **About Us (`/about`):** Halaman profil platform dan daftar anggota tim pembuat yang datanya diambil dinamis dari database (dapat diedit kapan saja oleh Admin).
- **Login (`/login`) & Register (`/register`):** Halaman masuk dan pendaftaran akun pelajar (dilengkapi tombol *Continue as Guest* untuk simulasi cepat).

#### B. Area Student (Setelah Login — Header Khusus + Menu Garis 3)
Saat login sebagai Student, tampilan header berubah menjadi ruang belajar yang tenang dan bebas distraksi (tanpa sidebar permanen agar mata tetap fokus membaca dan menyimak). Di pojok kanan atas terdapat **tombol Menu Garis 3 (Hamburger Drawer)** yang berisi akses ke **Home Dashboard**, **Progress**, **My Account**, **About Us**, dan **Log Out**.
- **Dashboard (`/dashboard`):** Menampilkan 3 kartu aktivitas besar (*Listening*, *Reading*, *Speaking*), ringkasan statistik belajar, dan panduan singkat CBM.
- **Listening (`/listening`):** Memutar audio Bahasa Inggris natural (Smart Neural Voice TTS dengan pemilih suara & kecepatan `0.75x / 0.92x / 1.05x`, atau audio MP3 unggahan Admin), mengetik ulang kalimat (*Listen & Type*), memilih tingkat keyakinan CBM, lalu melihat perbandingan salah/benar per kata.
- **Reading (`/reading`):** Membaca cerita Bahasa Inggris lintas level, menjawab 3 butir soal CBM per cerita (*Tokoh/Character*, *Amanat/Moral*, dan *Pemahaman/Comprehension*), lalu membaca pembahasan pedagogis tiap butir.
- **Speaking (`/speaking`):** Membaca kalimat target dengan panduan pelafalan (*Pronunciation Tip*) dan contoh suara model, merekam suara langsung dari mikrofon, memutar ulang rekaman sendiri, memilih keyakinan CBM, lalu mendapat skor kemiripan ucapan otomatis (atau mode *Self-Check* otomatis jika dibuka di browser tanpa fitur pengenalan suara).
- **Progress (`/progress`):** Rapor CBM pribadi lengkap berisi rata-rata akurasi, total skor CBM, profil kalibrasi, grafik distribusi 4 kuadran, daftar soal miskonsepsi prioritas, dan riwayat pengerjaan.
- **My Account (`/account`):** Mengubah nama lengkap, NIM, foto profil, dan kata sandi.

#### C. Area Admin / Dosen (`/admin/*` — Sidebar Khusus)
Khusus akun dengan role `admin`, tersedia **Admin Studio** dengan menu **Sidebar di sebelah kiri**:
1. **Overview (`/admin`):** Ringkasan total pelajar, total tes selesai, rata-rata akurasi, total peringatan miskonsepsi (C3 salah), dan daftar soal paling sering keliru.
2. **CBM Item Analytics (`/admin/analytics`):** Analisis mendalam **per butir soal**—menampilkan persentase kesalahan (*Error Rate*), rata-rata keyakinan pelajar, **Misconception Rate** (berapa persen pelajar menjawab salah dengan keyakinan tinggi C3), label diagnosis otomatis (*High Misconception Trap*, *High Difficulty Item*, *Students Underconfident*, *Healthy Mastery*), dan tombol **Export CSV** (bisa dibuka langsung di Microsoft Excel).
3. **Student Reports (`/admin/students`):** Daftar seluruh pelajar beserta akurasi, total skor CBM, profil kalibrasi, rincian jawaban tiap pelajar, pengaturan role, dan **Export CSV**.
4. **Question Bank — Full CRUD (`/admin/questions`):** Admin dapat **membuat soal baru, mengedit, menyembunyikan (Draft), mempublikasikan, menghapus soal** untuk ketiga aktivitas (*Listening, Reading, Speaking*), termasuk mengunggah file MP3 khusus untuk Listening. Secara bawaan sudah tersedia **48 unit latihan / 72 butir asesmen CBM** yang siap pakai (18 Listening, 12 cerita Reading × 3 soal = 36 butir, 18 Speaking).
5. **About Us / Team — Full CRUD (`/admin/team`):** Admin dapat menambah, mengedit, mengatur urutan, menghapus anggota tim tanpa batas (*unlimited*), serta mengunggah foto masing-masing anggota.

---

### 1.3 Rumus & Perhitungan Matematis di Balik Sistem

#### A. Rumus Akurasi Kata — Listening & Speaking (*Word-Level Levenshtein Alignment*)
Untuk menilai teks ketikan (*Listening*) dan hasil pengenalan suara (*Speaking*) secara adil:
1. **Normalisasi Teks:** Sistem otomatis mengabaikan huruf besar/kecil, menghapus tanda baca, dan menyamakan kontraksi baku Bahasa Inggris (misalnya `don't` otomatis disamakan dengan `do not`, `I'm` = `I am`, `can't` = `cannot`) sehingga pelajar tidak dirugikan hanya karena perbedaan gaya penulisan.
2. **Penyelarasan Kata (Levenshtein Edit Distance):** Sistem menghitung jarak perubahan minimum (*substitusi, penghapusan/terlewat, penambahan*) antara kalimat target dan jawaban pelajar.
3. **Rumus Persentase Akurasi:**
   $$\text{Akurasi (\%)} = \text{clamp}_{0..100}\left(\text{round}\left(\frac{\text{Jumlah Kata Benar} - (0.25 \times \text{Kata Tambahan Berlebih})}{\text{Total Kata Target}} \times 100\right)\right)$$
4. **Ambang Batas Benar untuk CBM:**
   - **Listening:** Akurasi kata **$\ge 80\%$** dihitung **Benar** pada perhitungan CBM.
   - **Speaking:** Akurasi kata **$\ge 75\%$** dihitung **Benar** pada perhitungan CBM.
   - **Reading:** Objektif **Benar ($100\%$)** atau **Salah ($0\%$)** pada masing-masing butir pilihan ganda.

#### B. Rumus Skor CBM — Standar Gardner-Medwin (Skala 3 Tingkat)
Sebelum hasil dinilai, pelajar wajib memilih salah satu dari 3 tingkat keyakinan (*Certainty Level*) sesuai skema Gardner-Medwin:

| Tingkat Keyakinan | Perkiraan Probabilitas Benar | Jika Jawaban **Benar** | Jika Jawaban **Salah** |
| :--- | :---: | :---: | :---: |
| **C1 — Low Confidence** *(Ragu / Menebak)* | $50\%$ | **+1** | **0** |
| **C2 — Medium Confidence** *(Cukup Yakin)* | $75\%$ | **+2** | **-2** |
| **C3 — High Confidence** *(Sangat Yakin)* | $92\%$ | **+3** | **-6** |

*Contoh Hitungan Nyata (1 Cerita Reading berisi 3 Soal):*
- Soal 1 (Tokoh): Jawaban **Benar**, pilih **C3** → **+3 poin** (*Mastery*)
- Soal 2 (Amanat): Jawaban **Salah**, pilih **C3** → **-6 poin** (*Misconception Alert!*)
- Soal 3 (Pemahaman): Jawaban **Benar**, pilih **C1** → **+1 poin** (*Underconfident*)
- **Akurasi Objektif:** $2/3 = \mathbf{67\%}$
- **Total Skor CBM:** $3 + (-6) + 1 = \mathbf{-2}$ dari skor maksimal $+9$ (menunjukkan adanya 1 miskonsepsi serius yang harus segera diperbaiki).

#### C. Pemetaan 4 Kuadran Diagnostik CBM
Setiap butir jawaban dikelompokkan otomatis ke dalam 4 kategori:
1. **Mastery:** Benar + C2 atau C3 → *Menguasai materi dengan percaya diri.*
2. **Underconfident:** Benar + C1 → *Sebenarnya mampu, namun masih ragu-ragu.*
3. **Knowledge Gap:** Salah + C1 atau C2 → *Belum paham, tetapi pelajar sadar akan ketidakpastiannya (risiko rendah).*
4. **Misconception Alert:** Salah + C3 → *Zona merah! Pelajar sangat yakin pada konsep yang keliru.*

#### D. Rumus Kalibrasi Keyakinan (*Calibration Bias*)
Untuk menilai apakah keyakinan pelajar sesuai dengan kemampuan nyatanya:
$$\text{Calibration Bias} = \text{Rata-rata Probabilitas Keyakinan} - \text{Akurasi Aktual (\%)}$$
- **Bias $> +12\%$** (atau miskonsepsi tinggi dengan akurasi rendah) → **Overconfident** *(terlalu percaya diri melebihi akurasi).*
- **Bias $< -12\%$** (tanpa miskonsepsi C3) → **Underconfident** *(kurang percaya diri dibanding kemampuan aslinya).*
- **Bias di antara $-12\%$ hingga $+12\%$** → **Well-Calibrated** *(keyakinan selaras dengan pemahaman nyata).*

---

### 1.4 Landasan & Bukti Ilmiah di Balik Desain ListenUp!
Seluruh fitur dan desain pada platform ini dibangun berdasarkan prinsip ilmiah yang dapat dipertanggungjawabkan dalam presentasi akademik:

1. **Mengapa Menggunakan Confidence-Based Marking (CBM)?**
   Metode CBM pertama kali dikembangkan dan diterapkan secara luas di *University College London (UCL)* oleh Tony Gardner-Medwin sejak 1994. Bukti empiris menunjukkan bahwa meminta pelajar menilai keyakinannya dengan skema poin $+1/+2/+3$ dan $0/-2/-6$ mendorong refleksi berpikir lebih dalam (*deeper learning*), mengurangi kontaminasi tebakan acak (*lucky guessing*), dan menghasilkan data asesmen yang lebih reliabel serta valid dibandingkan skor benar-salah konvensional.
2. **Melatih Metakognisi Pelajar (*Metacognitive Monitoring*)**
   John H. Flavell mendefinisikan **metakognisi** sebagai kemampuan seseorang memantau dan mengevaluasi proses berpikir serta pemahamannya sendiri. CBM melatih keterampilan metakognitif secara langsung karena pelajar dibiasakan membedakan mana pengetahuan yang sudah mantap dan mana yang masih ragu.
3. **Umpan Balik Formatif yang Spesifik (*Formative Feedback*)**
   Dalam sintesis meta-analisis terhadap 196 studi pendidikan oleh John Hattie dan Helen Timperley, umpan balik (*feedback*) terbukti merupakan salah satu faktor paling kuat terhadap pencapaian belajar (*effect size* $d = 0.79$, hampir dua kali lipat rata-rata pengaruh pembelajaran biasa sebesar $0.40$)—terutama umpan balik yang menjelaskan **apa yang keliru** dan **langkah perbaikan selanjutnya** (*Feed Up, Feed Back, Feed Forward*). Prinsip inilah yang diwujudkan melalui rincian per kata pada Listening/Speaking, pembahasan soal pada Reading, dan saran belajar personal di laporan CBM.
4. **Standarisasi Materi Menggunakan CEFR (A1–C1)**
   Seluruh 48 latihan di ListenUp! dibagi menjadi *Beginner (A1–A2)*, *Intermediate (B1–B2)*, dan *Advanced (C1)* mengacu pada **Common European Framework of Reference for Languages (CEFR)** yang menjadi acuan global kurikulum, pengajaran, dan asesmen bahasa modern.
5. **Desain Antarmuka Bersih, Lega & Pemilihan Warna Biru–Abu Muda**
   - **Beban Kognitif (*Cognitive Load Theory*):** John Sweller menjelaskan bahwa kapasitas memori kerja (*working memory*) manusia terbatas; antarmuka yang penuh elemen tidak perlu akan membebani memori kerja sehingga menghambat pemahaman materi. Oleh karena itu, ruang tes Student menggunakan *whitespace* yang lega dan menyembunyikan menu sekunder di dalam tombol Garis 3 (*Drawer*).
   - **Psikologi Warna:** Studi Ravi Mehta dan Rui Zhu menemukan bahwa warna biru cenderung memicu motivasi terbuka (*approach motivation*) dan mendukung tugas kognitif yang membutuhkan ketenangan/eksplorasi, sementara warna merah memicu kewaspadaan detail (*avoidance/alert*). Meskipun penelitian replikasi lanjutan menunjukkan efek priming warna dapat bervariasi antar konteks, kombinasi biru lembut dan abu-abu muda netral tetap sangat efektif secara ergonomis untuk menjaga kenyamanan baca jangka panjang, sedangkan warna merah lembut digunakan khusus sebagai penanda peringatan miskonsepsi (*Misconception Alert*).
6. **Algoritma Evaluasi Teks Objektif (*Levenshtein Edit Distance*)**
   Penilaian dikte Listening dan pelafalan Speaking menggunakan algoritma jarak edit yang diperkenalkan Vladimir I. Levenshtein untuk mengukur kesamaan dua urutan teks berdasarkan jumlah operasi penyisipan, penghapusan, dan penggantian minimum.

#### Daftar Pustaka Ilmiah (Format APA 7th Edition)
- Council of Europe. (2001). *Common European Framework of Reference for Languages: Learning, teaching, assessment*. Cambridge University Press.
- Council of Europe. (2020). *Common European Framework of Reference for Languages: Learning, teaching, assessment – Companion volume*. Council of Europe Publishing.
- Flavell, J. H. (1979). Metacognition and cognitive monitoring: A new area of cognitive–developmental inquiry. *American Psychologist*, 34(10), 906–911. https://doi.org/10.1037/0003-066X.34.10.906
- Gardner-Medwin, A. R. (1995). Confidence assessment in the teaching of basic science. *Association for Learning Technology Journal*, 3(1), 80–85.
- Gardner-Medwin, A. R. (2006). Confidence-based marking – towards deeper learning and better exams. In C. Bryan & K. Clegg (Eds.), *Innovative Assessment in Higher Education* (pp. 141–149). Routledge.
- Gardner-Medwin, A. R., & Gahan, M. (2003). Formative and summative confidence-based assessment. *Proceedings of the 7th International Computer-Aided Assessment Conference*, Loughborough, UK, 147–155.
- Hattie, J., & Timperley, H. (2007). The power of feedback. *Review of Educational Research*, 77(1), 81–112. https://doi.org/10.3102/003465430298487
- Levenshtein, V. I. (1966). Binary codes capable of correcting deletions, insertions, and reversals. *Soviet Physics Doklady*, 10(8), 707–710.
- Mehta, R., & Zhu, R. (2009). Blue or red? Exploring the effect of color on cognitive task performances. *Science*, 323(5918), 1226–1229. https://doi.org/10.1126/science.1169144
- Sweller, J. (1988). Cognitive load during problem solving: Effects on learning. *Cognitive Science*, 12(2), 257–285. https://doi.org/10.1207/s15516709cog1202_4

---

### 1.5 Mengenal Teknologi (*Tech Stack*) dengan Bahasa Sederhana
Kamu **tidak perlu** menjadi programmer untuk memahami komponen di balik ListenUp!. Bayangkan membangun sebuah perpustakaan digital:

| Teknologi | Peran dalam Proyek | Analogi Sehari-hari |
| :--- | :--- | :--- |
| **React + Vite (JavaScript)** | Membangun seluruh tampilan & interaksi cepat | Bangunan fisik & ruangan kelas interaktif |
| **Tailwind CSS & Lucide Icons** | Mengatur warna biru–abu, tata letak rapi & ikon besar | Desain interior, cat dinding, dan papan petunjuk |
| **Supabase** | Menyimpan akun login, bank soal, nilai CBM & foto tim | Lemari arsip digital + satpam keamanan (RLS) |
| **GitHub** | Tempat menyimpan kode proyek secara online | Google Drive khusus file proyek website |
| **Vercel** | Menerbitkan website ke internet dengan link `.vercel.app` | Penerbit yang membuat web bisa dibuka dari HP/laptop siapa saja |

---
---

## BAGIAN 2: PANDUAN INSTALASI & DEPLOYMENT LANGKAH DEMI LANGKAH (UNTUK NON-IT)

Ikuti langkah-langkah berikut **secara berurutan dari Langkah 0 sampai Langkah 7**. Tidak perlu terburu-buru—total waktu dari nol sampai website *online* biasanya hanya **20–30 menit**.

---

### Persiapan Awal (Langkah 0 — Software yang Perlu Terpasang di Laptop)
Pastikan 3 aplikasi gratis ini sudah terpasang di laptopmu:
1. **Visual Studio Code (VS Code)** — *(kamu sudah unduh!)*.
2. **Node.js (Versi LTS):**
   - Buka browser → kunjungi **`https://nodejs.org`** → klik tombol unduh **LTS** (tombol warna hijau/biru bertuliskan *Recommended / LTS*).
   - Buka file hasil download → klik **Next → Next → Install → Finish**.
3. **Git:**
   - Kunjungi **`https://git-scm.com/downloads`** → unduh versi Windows/Mac → install dengan klik **Next** terus sampai **Finish**.
4. **Browser yang disarankan:** Gunakan **Microsoft Edge** atau **Google Chrome** saat mengetes web agar fitur suara Listening (Neural TTS) dan pengenalan suara Speaking bekerja paling optimal.

---

### Langkah 1: Ekstrak File ZIP & Buka di VS Code
1. Cari file ZIP proyek **`listenup-cbm.zip`** yang kamu terima (biasanya di folder *Downloads*).
2. **Klik kanan** file ZIP tersebut → pilih **Extract All...** (atau *Extract Here*).
3. Pastikan di dalam folder **`listenup-cbm`** langsung terlihat file seperti `package.json`, `index.html`, folder `src`, dan folder `supabase`. *(Jangan sampai ada folder ganda `listenup-cbm/listenup-cbm`.)*
4. Buka aplikasi **Visual Studio Code (VS Code)**.
5. Di pojok kiri atas VS Code, klik menu **File** → klik **Open Folder...**.
6. Pilih folder **`listenup-cbm`** hasil ekstrak tadi → klik **Select Folder**.
7. Jika muncul pop-up *"Do you trust the authors of the files in this folder?"*, klik tombol biru **Yes, I trust the authors**.

---

### Langkah 2: Membuat Database Supabase (Gratis)
Supabase adalah tempat menyimpan akun login, 48 soal (72 butir CBM), skor pelajar, dan foto tim *About Us*.

#### 2A. Daftar & Buat Project Baru
1. Buka browser → kunjungi **`https://supabase.com`**.
2. Klik tombol **Start your project** (di pojok kanan atas atau tengah halaman).
3. Klik **Continue with GitHub** (jika sudah punya akun GitHub) atau daftar memakai **Email** pribadimu.
4. Setelah masuk dashboard, klik tombol hijau **+ New project**.
5. Isi formulir berikut:
   - **Project Name:** ketik `listenup-cbm`
   - **Database Password:** buat password yang kuat (catat di catatan pribadi, misal `ListenUp2026!`)
   - **Region:** pilih **Southeast Asia (Singapore)** agar cepat diakses dari Indonesia.
6. Klik tombol hijau **Create new project**, lalu tunggu sekitar **1–2 menit** sampai status project aktif.

#### 2B. Matikan *Email Confirmation* (Supaya Pendaftaran Siswa Langsung Berhasil)
1. Di menu sebelah kiri Supabase, klik ikon **Authentication** (gambar orang / gembok).
2. Pada submenu yang muncul, klik **Sign In / Providers** (atau **Providers** → klik baris **Email**).
3. Cari sakelar bertuliskan **Confirm email** → geser menjadi **MATI (OFF / abu-abu)**.
4. Gulir ke bawah lalu klik tombol hijau **Save**.
   *(Tujuan langkah ini: saat dosen atau mahasiswa mencoba mendaftar akun baru di webmu, mereka bisa langsung masuk ke Dashboard tanpa harus repot membuka inbox email.)*

#### 2C. Jalankan Script Pembuatan Tabel (`supabase_setup.sql`)
1. Kembali ke **VS Code** → di daftar file sebelah kiri, klik folder **`supabase`** → klik file **`supabase_setup.sql`**.
2. Tekan **`Ctrl + A`** (pilih semua teks) lalu tekan **`Ctrl + C`** (salin).
3. Kembali ke browser **Supabase** → di menu sebelah kiri, klik ikon **SQL Editor** (ikon kotak bertuliskan `>_`).
4. Klik tombol **+ New query** (atau klik area kosong di editor kanan).
5. Tekan **`Ctrl + V`** untuk menempelkan seluruh kode SQL.
6. Klik tombol hijau **Run** di pojok kanan bawah editor.
7. Tunggu 2 detik hingga muncul pesan **`Success. No rows returned`** (berarti semua tabel, keamanan, dan tempat upload foto sudah berhasil dibuat!).

#### 2D. Isi Otomatis 48 Latihan / 72 Butir Soal (`supabase_seed.sql`)
1. Kembali ke **VS Code** → buka file **`supabase/supabase_seed.sql`**.
2. Tekan **`Ctrl + A`** lalu **`Ctrl + C`**.
3. Kembali ke **Supabase → SQL Editor** → klik tombol **`+`** (*New query* baru agar bersih).
4. Tekan **`Ctrl + V`** lalu klik tombol hijau **Run**.
5. Pastikan muncul tulisan **`Success`**. Sekarang database-mu sudah otomatis terisi **18 Listening, 12 cerita Reading (36 soal CBM), 18 Speaking, dan placeholder Tim About Us!**

#### 2E. Salin 2 Kunci Koneksi Supabase (*Project URL* & *Anon Key*)
1. Di menu sebelah kiri paling bawah Supabase, klik ikon **Project Settings** (gambar gerigi roda ⚙️).
2. Di submenu sebelah kiri, klik **API** (atau **Data API** / **API Keys**).
3. Temukan dan **salin (Copy)** dua informasi penting ini ke Notepad sementara:
   - **Project URL** — bentuknya seperti `https://abcdefghijkl.supabase.co`
   - **anon / public key** (atau *Publishable Key*) — teks panjang diawali `eyJhbGci...` *(PASTIKAN pilih yang bertuliskan **anon / public**, BUKAN `service_role`!)*.

---

### Langkah 3: Menghubungkan Proyek & Mengetes di Laptop Lokal
1. Buka **VS Code** yang sudah memuat folder `listenup-cbm`.
2. Di daftar file sebelah kiri (bagian paling luar, sejajar dengan `package.json`), klik kanan area kosong → pilih **New File**.
3. Beri nama persis: **`.env`** *(diawali tanda titik, tanpa nama di depannya)* lalu tekan Enter.
4. Tempel 2 baris berikut ke dalam file `.env`, lalu ganti dengan kunci Supabase milikmu dari Langkah 2E:
   ```env
   VITE_SUPABASE_URL=https://TEMPEL_PROJECT_URL_KAMU_DI_SINI.supabase.co
   VITE_SUPABASE_ANON_KEY=TEMPEL_ANON_PUBLIC_KEY_KAMU_DI_SINI
   ```
   *(Jangan pakai tanda kutip dan jangan ada spasi di sekitar tanda `=`.)*
5. Simpan file dengan menekan **`Ctrl + S`**.
6. Buka Terminal di VS Code: klik menu atas **Terminal** → pilih **New Terminal**.
7. Di kotak terminal bagian bawah, ketik perintah ini lalu tekan **Enter** (cukup dilakukan 1 kali saja, butuh internet):
   ```bash
   npm install
   ```
   Tunggu 15–40 detik sampai selesai (kembali muncul kursor berkedip).
8. Sekarang jalankan website secara lokal dengan mengetik:
   ```bash
   npm run dev
   ```
9. Akan muncul alamat **`http://localhost:5173/`**. Tahan tombol **`Ctrl`** lalu klik alamat tersebut (atau ketik langsung di browser Chrome/Edge).
10. **Selamat!** Website ListenUp! sudah berjalan di laptopmu! Coba klik *Get Started* untuk mendaftar akun pertamamu.

---

### Langkah 4: Menjadikan Akunmu sebagai Admin (Untuk Akses Admin Studio)
Secara keamanan bawaan, setiap pendaftar baru otomatis menjadi **Student**. Begini cara mengubah akunmu sendiri menjadi **Admin**:

1. Di website lokalmu (`http://localhost:5173`), klik **Get Started** → daftar menggunakan email & password milikmu (misalnya `nama@email.com`).
2. Setelah berhasil masuk ke Dashboard Student, buka kembali tab **Supabase** di browser.
3. Di menu sebelah kiri Supabase, klik ikon **Table Editor** (gambar tabel kotak-kotak).
4. Pilih tabel bernama **`profiles`**.
5. Kamu akan melihat 1 baris berisi nama dan emailmu. Geser tabel ke kanan hingga menemukan kolom **`role`** yang bertuliskan `student`.
6. **Klik dua kali** pada kata **`student`** → ketik **`admin`** → tekan **Enter** (atau klik tombol hijau **Save** di pojok kanan bawah jika muncul).
7. Kembali ke website ListenUp! di browser lalu **Refresh halaman (`F5`)**.
8. Klik tombol **Menu Garis 3** di pojok kanan atas → sekarang muncul tombol biru **Open Admin Panel**! Klik tombol itu untuk masuk ke **Admin Studio** (dengan Sidebar gelap di kiri).

---

### Langkah 5: Cara Mengedit Tim *About Us* & Mengelola Soal (Tanpa Coding!)
Setelah masuk **Admin Studio**:
- **Mengisi Anggota Kelompok (*About Us*):**
  1. Klik menu sidebar kiri **About Us / Team**.
  2. Kamu bisa mengedit 3 *placeholder* bawaan (klik ikon pensil ✏️), menghapus (ikon tempat sampah 🗑️), atau klik **+ Add Team Member** untuk menambah anggota tanpa batas.
  3. Klik **Upload Photo** untuk mengunggah foto profil anggota (format JPG/PNG/WebP, maks 2MB), isi Nama, Peran, NIM/Prodi, dan Bio → klik **Save**. Perubahan langsung tampil otomatis di halaman *About Us*!
- **Mengelola Bank Soal (*Full CRUD*):**
  1. Klik menu sidebar kiri **Question Bank (CRUD)**.
  2. Klik **+ Add New Exercise** untuk menambah soal Listening (bisa pakai suara TTS otomatis atau klik **Upload MP3** untuk suara rekaman asli!), Reading (tulis cerita + tambah/edit soal Tokoh, Amanat, Pemahaman), atau Speaking.
- **Melihat Laporan CBM & Export Excel:**
  - Klik **CBM Item Analytics** untuk melihat soal mana yang paling banyak salah atau terkena jebakan miskonsepsi C3.
  - Klik **Student Reports** untuk melihat nilai & profil kalibrasi tiap mahasiswa, lalu klik **Export CSV** untuk mengunduh laporan ke Excel.

---

### Langkah 6: Upload (*Push*) Proyek ke GitHub

#### 6A. Buat Akun & Repository GitHub
1. Buka browser → kunjungi **`https://github.com`**.
2. Jika belum punya akun, klik **Sign up** dan ikuti langkah pendaftaran memakai emailmu. Jika sudah punya, klik **Sign in**.
3. Setelah masuk, klik tombol hijau **New** (di sebelah kiri tulisan *Top repositories*, atau klik tanda **`+`** di pojok kanan atas → pilih **New repository**).
4. Isi formulir:
   - **Repository name:** ketik `listenup-cbm`
   - Pilih **Public** (atau Private juga bisa untuk Vercel).
   - **JANGAN** centang *"Add a README file"* (biarkan kosong semua).
5. Klik tombol hijau **Create repository**.
6. Biarkan halaman GitHub tersebut terbuka—di sana ada alamat link repository-mu, bentuknya seperti:
   `https://github.com/USERNAME_KAMU/listenup-cbm.git`

#### 6B. Kirim (*Push*) Kode dari VS Code ke GitHub
1. Kembali ke **VS Code**. Jika server lokal masih jalan di terminal, hentikan dulu dengan menekan **`Ctrl + C`** di terminal.
2. Cek keamanan: file **`.env`** sudah otomatis diabaikan oleh `.gitignore`, jadi kunci rahasia Supabase-mu **tidak akan ikut ter-upload** ke publik (aman!).
3. Jalankan perintah di bawah ini **satu per satu** di Terminal VS Code (tekan Enter di setiap baris):

   *(Jika ini pertama kalinya kamu memakai Git di laptop, jalankan 2 baris identitas ini dulu, ganti dengan nama & email GitHub-mu):*
   ```bash
   git config --global user.name "Nama Kamu"
   git config --global user.email "emailgithub@kamu.com"
   ```

   Lalu jalankan 6 baris berikut berurutan *(ganti URL di baris ke-5 dengan URL repository GitHub milikmu tadi!)*:
   ```bash
   git init
   git add .
   git commit -m "Initial commit ListenUp CBM platform"
   git branch -M main
   git remote add origin https://github.com/USERNAME_KAMU/listenup-cbm.git
   git push -u origin main
   ```
4. Saat menjalankan `git push`, biasanya akan muncul jendela login GitHub (*Sign in with your browser*). Klik tombol biru tersebut lalu klik **Authorize** di browser.
5. Refresh halaman repository GitHub-mu di browser—semua folder dan file (`src`, `supabase`, `package.json`, dll.) kini sudah muncul di GitHub!

---

### Langkah 7: Deploy (Online-kan Gratis) di Vercel
Tahap terakhir agar website punya alamat internet resmi (contoh: `https://listenup-cbm.vercel.app`) yang bisa dibuka dosen & teman sekelas dari HP maupun laptop!

1. Buka browser → kunjungi **`https://vercel.com`**.
2. Klik **Sign Up** (atau **Log In**) → pilih **Continue with GitHub** → izinkan koneksi ke akun GitHub-mu.
3. Di halaman utama Vercel, klik tombol **Add New...** (pojok kanan atas) → pilih **Project**.
4. Di daftar repository GitHub yang muncul, cari **`listenup-cbm`** → klik tombol hitam **Import**.
5. Pada halaman konfigurasi proyek:
   - **Framework Preset** akan otomatis terdeteksi sebagai **`Vite`** *(biarkan saja, jangan diubah)*.
   - **PENTING — Klik tulisan `Environment Variables`** untuk membukanya, lalu masukkan **2 variabel** berikut persis seperti di file `.env`-mu:
     1. Key: **`VITE_SUPABASE_URL`** | Value: *(tempel Project URL Supabase-mu)* → klik **Add**
     2. Key: **`VITE_SUPABASE_ANON_KEY`** | Value: *(tempel Anon Public Key Supabase-mu)* → klik **Add**
6. Klik tombol hitam/biru **Deploy** di bagian bawah.
7. Tunggu sekitar **30–60 detik** hingga muncul animasi perayaan (*Congratulations!*).
8. Klik gambar pratinjau website atau tombol **Visit** — **SELESAI!** Link di address bar (`https://....vercel.app`) adalah alamat website resmimu yang siap dibagikan ke dosen dan mahasiswa!

---

### Lampiran: Troubleshooting Cepat (Jika Menemui Kendala)

| Masalah | Penyebab & Solusi 10 Detik |
| :--- | :--- |
| **Web di Vercel tampil tulisan *"Supabase not connected yet"*** | Lupa mengisi Environment Variables di Vercel. Buka Vercel → Project `listenup-cbm` → **Settings** → **Environment Variables** → tambahkan `VITE_SUPABASE_URL` & `VITE_SUPABASE_ANON_KEY` → buka tab **Deployments** → klik titik tiga (`...`) → **Redeploy**. |
| **Soal cuma muncul 3 buah / skor gagal disimpan (Error 403)** | Izin `GRANT` di Supabase belum dijalankan. Pastikan file `supabase_setup.sql` (termasuk bagian `GRANT` di baris bawah) sudah di-**Run** di Supabase SQL Editor, lalu jalankan `supabase_seed.sql`. |
| **Suara Listening terdengar kaku/robotik** | Buka website menggunakan **Microsoft Edge** (punya suara *Microsoft Aria/Jenny Online Natural* bawaan gratis) atau **Google Chrome** (*Google US/UK English*), lalu pilih suara di dropdown *Voice* pada pemutar Listening. |
| **Mikrofon Speaking tidak mau merekam** | Klik ikon gembok/pengaturan di sebelah kiri alamat URL browser → ubah **Microphone** menjadi **Allow**, lalu refresh halaman. *(Pada link Vercel `https://`, izin mikrofon berjalan lancar di semua perangkat.)* |
| **Ingin update kode di kemudian hari** | Cukup edit file di VS Code → jalankan `git add .` → `git commit -m "Update"` → `git push`. Vercel akan otomatis memperbarui website dalam 30 detik! |
