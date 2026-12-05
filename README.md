# Catat Oy! (COy!)

PWA pencatatan keuangan pribadi, jurnal double-entry basis kas, tanpa API AI. Navigasi: bar bawah 4 tab (Catat, Laporan, Jurnal, Kelola); Hutang, Cicilan, Tabungan, Atur ada di Kelola; Ekspor/Impor lewat tombol 🔄 di header. **Satu pintu**: tombol Pinjamkan/Pinjam/Bayar/Setor/Tarik/Bayar cicilan di tab lain hanya menyiapkan isian di Catat (periksa, ubah, lalu Simpan); jurnal tetap lahir dari Sinkron. Pembayaran cicilan memakai kode cicilan di teks catatan `(kode T-...)` agar progres cicilan terhitung saat impor. Semua transaksi dimasukkan hanya lewat tab **Catat** (teks).

Alur mingguan:
1. **Catat** – tulis kalimat baku, mis. `Membeli bakso seharga Rp12.000, dibayar dengan QRIS dari rekening bank.`
   - Pindah saldo: `Memindahkan Rp500.000 dari kas ke bank, biaya admin Rp2.500 dari kas.`
   - Valas (tulis kurs di catatan): `Membeli domain 15 USD dengan kurs 16200, dibayar kartu kredit.`
   - Cicilan: `Membeli ponsel Rp3.000.000 dengan cicilan 12 bulan, Rp300.000 per bulan, jatuh tempo pertama 5 Desember, dibayar dari bank 1.`
2. **Ekspor/Impor** (satu tab) – Ekspor: tombol 1 **Salin instruksi** (sekali di awal chat AI), tombol 2 **Salin catatan keuangan** (tiap kali ada catatan baru), tempel ke AI (tanpa file). Impor: salin balasan CSV AI, tekan **Tempel & Impor**; divalidasi ketat, duplikat dilewati. Bila ada error atau catatan yang tidak tercakup, tekan **Salin log + prompt perbaikan** dan tempel ke AI lagi.
4. **Laporan** – anggaran, beban per kategori, rincian Kategori > Sub kategori > Item, tren, Laba Rugi, Neraca, Buku Jurnal.
5. **Hutang** – pinjam/meminjamkan dan pelunasan juga lewat Catat (mis. `Meminjam uang Rp1.000.000 dari Budi, diterima di bank 1.` / `Membayar utang ke Budi Rp400.000 dari kas.`). Tab Hutang memantau sisa per pihak; tombolnya hanya mengisi kolom Catat. Pelunasan tidak boleh melebihi sisa.
6. **Cicilan** – rencana terdaftar otomatis saat impor; tombol bayar membuat jurnal pokok + bunga.

Tab **Atur**: Saldo Awal (sekali per akun), nama Bank (kartu penamaan baru muncul setelah ada akun yang dinamai, lewat tombol Ubah nama akun) 1–5 / E-Wallet 1–3, anggaran, backup. Tombol **Undo** dan **Redo** di header membatalkan/mengulang input terakhir (maks 20).

## Pembaruan (v20, lanjutan: standar akuntansi)
- **Penyusutan aset tetap** (garis lurus, nilai sisa 0, mulai bulan setelah perolehan; umur bawaan elektronik 48 bln, perabot/kendaraan 96 bln, dapat diubah per aset). Tombol di Laporan > Keuangan > "Aset & penyusutan" mencatat D 5-196 Beban Penyusutan, K 1-200; idempoten, bisa Undo. Beban ini non-tunai: tidak masuk Insight belanja, Kategori, Anggaran; tetap masuk Laba Rugi. File baru `akuntansi.js`.
- **Arisan**: selisih giliran = UTANG ARISAN (K 2-110), bukan pendapatan; iuran sesudah giliran membayar utang itu (D 2-110). Aturan 20, validasi `arisanCek`, contoh prompt diperbarui.
- **Selisih kurs tanpa akun disebut**: AI wajib bertanya, tidak lagi menebak Kas Tunai.
- **Bonus/THR/lembur/tunjangan** = 4-100 (perbaikan lokal + prompt).
- **Audit data baru**: liabilitas bersaldo debit, saldo utang/piutang per pihak negatif, utang cicilan melebihi rencana. Ringkasan memuat kartu "Kesehatan pembukuan".
- **Insight baru**: Arus uang (waterfall), Tren kategori 6 bulan, Kalender kewajiban 60 hari, Proyeksi bebas cicilan.
- **UX ponsel**: bar bulan menyingkir saat scroll turun, geser kiri/kanan pindah sub-tab Laporan, chip 40px.

## Pembaruan (v20)
- **Perbaikan "Hari paling boros"** (tab Laporan > Insight): sebelumnya semua hitungan memakai hari ini yang sungguhan, sehingga bulan yang dilihat tidak berisi hari "lampau" (mis. data bertanggal 2027) dan semua rata-rata 0. Kini memakai tanggal acuan bulan yang dilihat (`tglAcuan`). Grafik batang bisa diketuk, ada garis rata-rata, perbandingan akhir pekan vs hari kerja. Perkiraan "dana cukup N hari" ikut diperbaiki.
- **Insight baru**, dikelompokkan lewat chip (Semua, Belanja, Pola, Kekayaan, Kewajiban): Sorotan, Belanja kumulatif vs bulan lalu, Belanja per minggu, Kategori naik & turun, Dibayar pakai apa, Pengeluaran terbesar, Rasio tabungan 6 bulan, Komposisi aset, Kewajiban & cicilan, Tujuan tabungan.
- Bulan kosong menampilkan tombol "Lihat <bulan data terakhir>". Bar segmen Laporan diperbaiki menjadi 5 kolom (sebelumnya Jurnal turun ke baris kedua).
- **Saran AI 1**: "bayar/terima ... utang/piutang LAMA" kini dibaca pelunasan (BU/TP), bukan saldo lama (UL/PL); "terima sebagian piutang dari X" tidak lagi terbaca utang baru (kata "piutang" memuat "utang"). Aturan 14d prompt diperbarui.
- **Saran AI 2**: slang nominal seceng 1.000, gopek 500, goceng 5.000, ceban 10.000, noban 20.000, goban 50.000 (juga "2 goceng"); dikenali pembaca lokal, pemeriksa NOMINAL_BEDA, dan aturan 3 prompt.
- **Audit pembukuan (jurnal dummy 714 baris)**: semua baris AI kini lolos impor sekaligus (sebelumnya 26 ditolak). Penyebab yang diperbaiki: (1) pembayaran cicilan satu batch dengan pembukaannya tidak menemukan rencana (CIC_AMBIGU): kini rencana yang baru dibuka di batch ikut dicocokkan; (2) saldo awal tabungan `Setor ... D 1-140 K 3-100` ditolak KET_TRANSFER: K 3-100 dikecualikan; (3) "Rp45.250,75" dipotong jadi 45.250, kini dibulatkan 45.251; (4) kehilangan uang / ganti rugi tidak lagi ditebak ke kategori lain lewat kata "dompet"/"angkot" (selalu 5-900). Prompt: bonus/THR/lembur = 4-100.
- Instruksi AI berubah (sidik baru, banner kirim ulang muncul). Service worker `keu-v20`.

## Pembaruan (v19)
Berangkat dari eksperimen 700 catatan: putaran tinjau ulang v18 mengubah dua jurnal yang tadinya benar karena petunjuk dan pemeriksa lokal salah, dan AI mengarang jawaban bila pertanyaannya tidak dijawab.
- **Q0 Talangan untuk pembelian.** "Ditalangi/dibayarin/ditalangin X untuk pembelian/buat beli ..." = belanja berutang (D Beban, K 2-110, pihak X). "Ditalangi X uang tunai" tetap utang baru. Bila pembaca lokal membaca utang baru tetapi CSV berupa belanja berutang yang benar, hasilnya peringatan, bukan penolakan.
- **Q1 Kartu kredit dan pihak.** "dengan/pakai/pake/lewat/via/dibayar kartu kredit/kk/paylater" = akun sumber 2-100 untuk piutang baru dan bayar utang (akar penolakan di v18: `hpCek` hanya menerima kredit bertipe Aset untuk piutang). Pihak "menalangi tiket bioskop Tono" = Tono.
- **Q2 Ketidakpastian tidak hilang diam-diam.** Catatan yang ditutup oleh batas 1 putaran tetap membawa peringatan (`catatanApp`), tampil di ringkasan impor ("diterima setelah 1 putaran, peringatan masih ada"), kartu Catatan tertahan, dan audit `ulang_diterima`. AI yang mengulang jawaban sama ditandai (`sama`). `catatan_lain` berawalan "Asumsi" ditolak (`ASUMSI_AI`; audit `asumsi_ai` untuk data lama). Tujuan tabungan yang tidak disebut di catatan ditolak (`TUJUAN_TAK_DISEBUT`; tombol "Memang tujuan ini"). Instruksi AI diperbarui (sidik berubah, banner kirim ulang muncul).
- **Q3 Bunga tabungan.** "bunga tabungan ... masuk ke bank N" = D rekening itu, K 4-120, tanpa tujuan; CSV 1-140 ditolak `AKUN_BEDA`. Aturan pribadi opsional "Bunga tabungan masuk ke rekening yang disebut" (default mati) membuat kasus ambigu ikut keras.
- **Q4 Kamus kategori.** Kabel/charger/casing (5-120 Elektronik Kecil), earphone/headset/cetak foto (5-150 Hobi), toilet umum (5-110 Parkir Dan Tol), materai (5-130 Administrasi Dokumen).
- **Q5 Refund.** Refund yang dikreditkan ke 5-900 dialihkan ke akun Beban pembelian asal (`auto=refund`). Audit baru `beban_saldo_kredit`.
- **Q6** `cicilan_akun_bayar` ikut dicocokkan dengan akun yang disebut catatan (tidak berisik lagi).
- **Q7 Selisih kurs manual.** "rugi/untung selisih kurs sebesar Rp... atas ..." tanpa tukar/jual/lunas: nominal sudah ada, kurs tidak ditanyakan (aturan 19f).
- **Perbaiki data** (tombol di Periksa data, sebelumnya "Perbaiki data v17"): pratinjau + Undo, idempotent, tidak menyentuh apa pun tanpa konfirmasi. Tambahan v19: bunga 1-140 -> rekening yang disebut, refund 5-900 -> akun asal, talangan pembelian terbaca uang masuk -> belanja berutang, piutang berkartu kredit -> 2-100, catatan berisi "Asumsi" masuk antrean tinjau ulang.
- Format CSV 22 kolom, kode akun, dan skema backup tidak berubah; field baru (`catatanApp`, `sama`, `tujuanOk`) opsional. Service worker `keu-v19`. Tes: `node tests/v19.js`.

## Pembaruan (v18)
- **P0** Alasan penolakan impor disimpan di `inbox[].tolak` (maks 3, kode + pesan ≤200 + waktu): CIC_AMBIGU, CIC_LUNAS, CIC_KEMBAR, KET_TRANSFER, PIHAK_BEDA, AKUN_BEDA, NOMINAL_BEDA, SISA_KURANG, TERPOTONG, dll. Tampil di kartu "Catatan tertahan" (tab Catat) dan di log/prompt perbaikan. Dihapus saat selesai.
- **P1** Pembayaran cicilan tanpa kode tidak lagi ditolak bila ada rencana kembar: tie-break nominal → "sisa N bulan" → "ke-N" → jatuh tempo → FIFO (`auto='cic-fifo'` + peringatan). Lunas = `CIC_LUNAS`. Cicilan identik butuh konfirmasi "Memang dua". Nama rencana dinormalkan saat tampil/cocok (`cicNama`).
- **P2** Balasan `<id>: DILEWATI (alasan)` (juga SKIP / Tidak dibuat) menutup catatan jenis SELISIH KURS OTOMATIS; jenis lain menunggu Terima/Tolak. Aturan 19e di prompt (tetap 21 aturan). Audit baru `inbox_dilewati` (info), `selisih_kurs_ganda`.
- **P3** Awalan Transfer/Tarik/Setor pada baris Beban dirapikan jadi Kirim/Bayar (`auto='ket'`). Pembaca lokal: "nalangin ... diganti X", "X udah ganti ...", lembaga (Kantor dkk). Pertentangan pihak jadi peringatan bila nama AI tertulis di catatan.
- **P4** `PASTI_LAIN`: selisih kas / kehilangan / piutang diikhlaskan tetap 5-900 dan tidak memicu "Kategori belum pasti". Migrasi lewat Periksa data › "Perbaiki data v17" (pratinjau, Undo, idempotent; juga hapus catatan ganda yang aman).
- **P5** Aturan pribadi (Atur): Bonus/THR, Pajak bunga tabungan, PBB, Tip; ikut prompt dan `sidikInstruksi`. Tombol "Terima semua tinjau ulang". Tinjau ulang otomatis maks 1 putaran.
- **P6** Jenis lokal BAYAR TAGIHAN dan HAPUS PIUTANG/UTANG; bunga/biaya bukan SEBAGIAN; "dibebankan ke kartu kredit" = 2-100; "salah transfer ke X" = piutang.
- **P7** Catatan identik pada tanggal sama minta konfirmasi (jenis tak berulang: "Memang dua"). Audit cicilan_mirip memakai indeks.
- **P8** Impor dari file, unduh `.txt`, ukuran batch ekspor (100/200). Tidak dikerjakan: "Proses lokal" tanpa AI dan deteksi blok duplikat massal.
- Tes: `node tests/v18.js` (harness `tests/muat-app.js`, tanpa browser).

## Pembaruan (v17)
Berasal dari tiga saran AI + pemeriksaan backup JSON terhadap data dummy mentah dan CSV hasil AI.
- **Akun baru 1-105 Kas Valas** (Aset). Aturan prompt 19 (VALAS TUNAI): tukar rupiah → valas = D 1-105; belanja dengan valas tunai = K 1-105; jual valas = D akun terima, K 1-105. Aplikasi (`valasSelisih` di `app.js`) membukukan 1-105 pada **biaya rata-rata** per mata uang: belanja valas dicatat pada nilai buku; penjualan valas menambah baris otomatis **Laba Selisih Kurs (4-120)** atau **Rugi Selisih Kurs (5-198)**. Pemakaian valas melebihi stok ditolak; baris 1-105 tanpa mata uang asing ditolak; edit jurnal valas memakai validasi `lenient`. Likuiditas di Insight ikut menghitung 1-105.
- **Pembayaran cicilan tanpa kode** (aturan 15d): "Membayar cicilan <nama> Rp... dari bank 1" sah; `periksaCatatan` tidak lagi menanyakan tenor/per bulan/jatuh tempo (`BAYAR_CIC`), petunjuk ke AI "PEMBAYARAN CICILAN tanpa kode". Pencocokan nama + nominal tetap `cicCocok` (v15).
- **Arisan** (aturan 20): iuran = D 1-130 pihak "Arisan <nama>" (piutang arisan); giliran = dua baris, pelunasan piutang sebesar sisa piutang arisan + selisih ke 4-120. Petunjuk `ARISAN IURAN/GILIRAN` memuat sisa piutang; `arisanCek` menolak CSV yang pelunasannya tidak sama dengan sisa (atau total diterima bila lebih kecil).
- **Perbaikan penolakan impor** (9 catatan di backup tertahan karena kelemahan aplikasi, bukan salah data): (1) pihak pada baris non-utang/piutang (baris DP penjualan, bunga utang) kini dibuang otomatis oleh `rapikanBaris`, bukan ditolak; `tujuan` pada baris non-tabungan juga; (2) tarik tunai/top up dari kartu kredit (K 2-100 → akun Aset) diizinkan; (3) "menerima ganti uang talangan dari X" dibaca sebagai pelunasan piutang; (4) nama dalam kurung "(Dewi)" menang atas tebakan nama; (5) jenis baru **KOMPENSASI UTANG & PIUTANG** (`OF`: D 2-110, K 1-130, "dikompensasi/saling hapus/impas"); (6) "tanpa uang tunai" tidak lagi terbaca sebagai akun kas.
- **Contoh prompt** memakai id `T-990101-xxx` bertanggal 2099: contoh lama (T-261129-00x) bertabrakan dengan id catatan asli sehingga baris contoh "domain 15 USD" bisa masuk sebagai jurnal T-261129-003.
- **Periksa data** (audit) bertambah: `jurnal_tak_cocok_teks` (nominal jurnal tidak ada di catatan asal), `cicilan_mirip` (dua cicilan identik dalam 60 hari), `valas_negatif`.
- `triase` mengenali VALAS (aturan 19) dan ARISAN (aturan 20). Prompt kini 21 aturan (cara pakai = aturan 21).
- Tes: `node tests/tes-hutang.js` (75), `node tests/tes-sebagian.js` (37), `node tests/audit.js` (23), `node tests/e2e-v17.js` (butuh `python3 -m http.server 8765`; `NODE_PATH` ke playwright). `sw.js` → `keu-v17`.
- Fase 1–9 v16 belum dikerjakan. Belum dikerjakan: utang per pinjaman, pecah satu baris jurnal yang sudah diimpor lama ke skema valas (ubah lewat tinjau ulang).

## Pembaruan (v16)
- **Fase 0 selesai**: `audit.js` (fungsi murni `auditData`) + `tests/audit.js` (15 cek) + tombol **🩺 Periksa data** di Kelola › Data. Memeriksa: akun tak dikenal, debit=kredit, jumlah tak valid, total seimbang, inbox selesai tanpa jurnal, jurnal tanpa inbox, saldo Aset negatif per hari (+ saran saldo awal), `cicilan.paid` vs jurnal berkode, baris ganda, kemungkinan ganda (dua catatan identik sehari; `K.sahGanda` menyimpan jawaban "memang dua"), saldo tabungan negatif per tujuan.
- **Mode dummy**: panel dummy punya bagian 3 · **Hapus / reset**: 🗑️ Hapus data dummy (kosongkan) dan ♻️ Reset ke contoh (kosongkan lalu isi contoh + saldo awal). Hanya aktif di mode dummy, bisa di-Undo, data asli tidak tersentuh. Tes: `node tests/e2e-dummy.js`.
- `sw.js` → `keu-v16`. Fase 1–9 belum dikerjakan.
- Keputusan: backup uji `backup-keuangan-2026-12-01-diperbaiki.json` tidak ada di unggahan, jadi audit atas data nyata belum dijalankan.

## Pembaruan (v15)
- **Cicilan dibayar kartu kredit**: `cicilan_akun_bayar` boleh `2-100` (validasi + aturan 15 di prompt).
- **Pembayaran cicilan tanpa kode**: bila catatan tak memuat `(kode T-...)`, aplikasi mencocokkan nama cicilan + total pokok+bunga; dipakai hanya jika tepat satu cicilan cocok, selain itu tetap ditolak (`cicCocok` di `app.js`).
- **Peringatan saldo negatif** (kartu merah di Catat) untuk Kas/Bank/E-Wallet, tanda saldo awal belum diisi.
- **Tinjau ulang**: "Sub kategori belum cocok" tidak lagi memicu tinjau ulang (diklasifikasi lokal), memutus putaran tinjau tanpa akhir.
- Catat menampilkan "N menunggu balasan AI" untuk catatan berstatus `diekspor`.
- Belum dikerjakan (v15): akun kas valas, utang per pinjaman + offset, deteksi duplikat cicilan identik → kas valas, offset, dan deteksi cicilan mirip dikerjakan di v17.

## Pembaruan (v14)
- **Prompt kembali ke satu alur, dua tombol salin** (kartu Ekspor): **Salin instruksi** (peran, format CSV 22 kolom, 19 aturan, daftar akun, daftar rujukan, contoh; tanpa data catatan; kirim sekali di awal chat AI) dan **Salin catatan keuangan** (kalimat pengantar yang merujuk instruksi di chat yang sama + `# DATA` + baris `id|tanggal|catatan|petunjuk` + `# AKHIR DATA`). Hanya tombol kedua yang menandai catatan `diekspor`. Tiap tombol menampilkan jumlah karakter dan status ✓ Tersalin; bila clipboard gagal, teks ditampilkan lewat `manual()`.
- **Alur berlapis v13 dihapus**: Tahap 1/Tahap 2, kartu `#tahap2`, status `khusus`, field `kh`/`tahap`, `## KHUSUS`, `parseKhusus`/`terapKhusus`/`khBanner`, `modulDari`/`daftar1`/`daftar2`, pemecahan bagian prompt, dan opsi "Instruksi sudah ada". Status catatan: baru → diekspor → selesai/ulang.
- **Teks aturan**: `coa.js` (`promptInstruksi`, `dataSusun`; `promptSusun`/`buatPrompt` tetap ada). Aturan 1-13 = aturan dasar, 14 Hutang, 15 Cicilan, 16 Tabungan, 17 Pembayaran sebagian (dua baris, sisa ke 2-110 dengan pihak atau D 1-130 untuk penjualan; DP + cicilan), 18 Lain-lain, 19 cara pakai di chat. Teks disusun ulang dari v13 (zip v12 tidak tersedia saat pengerjaan), jadi bukan salinan persis v12; bandingkan dengan v12 bila perlu.
- **Pengembangan prompt 1 & turunannya**: (a) kolom ke-4 data memuat `KEMUNGKINAN JENIS=HUTANG+SEBAGIAN (aturan 14, 17)` dari `triase` lokal, menunjuk nomor aturan; (b) judul `# DATA (N catatan)` dan penutup `# AKHIR DATA`: AI diminta memastikan jumlah id_input balasan = N dan menandai pesan terpotong (aturan 13, 19); (c) pemberitahuan di kartu Ekspor bila bagian tetap instruksi (aturan, daftar akun) berubah sejak terakhir disalin (`sidikInstruksi`), supaya chat AI baru tidak memakai instruksi lama; (d) aturan 19: pesan DATA tanpa instruksi di chat = AI meminta instruksi, tidak menebak.
- `## PERTANYAAN` dan `## SARAN UPDATE` tetap ditangani.
- Tes: `node tests/tes-hutang.js`, `node tests/tes-sebagian.js`, `node tests/e2e4.js` (butuh `python3 -m http.server 8765`). `e2e.js` dan `e2e2.js` dihapus (usang sejak v11). Satu file: `python3 build.py`.

## Pembaruan (v13)
- **Sistem lokal diperkuat**: perapian otomatis (kode akun, angka, huruf kapital, panjang, koma, item/subkategori non-Beban) menggantikan aturan format di prompt; kategori 5-900 diperbaiki dari kata kunci; merek/tempat diisi dari kamus (`BRAND` di `coa.js`) bila AI mengosongkan; pemeriksa silang nominal & akun CSV terhadap catatan; sub kategori tidak lagi diminta dari AI.
- **Pembayaran sebagian**: beli/jual dengan DP, uang muka, atau sisa dibayar nanti. Pembaca lokal (`sebagianBaca`) menghitung harga/dibayar/sisa/pihak; jurnal = 2 baris (dibayar + sisa ke 2-110 dengan pihak, atau D 1-130 untuk penjualan); validator menolak CSV tanpa baris sisa. Pelunasan sisa lewat alur Hutang yang sudah ada. DP + cicilan didukung (modul CICILAN).
- **Kolom baru** (CSV 22 kolom, CSV lama 20/17/16/15/6 tetap terbaca): `merek` (produk/merek), `jatuh_tempo` (utang/piutang baru). Muncul di Jurnal, edit, pencarian.
- **Insight** (Laporan › Insight): laju belanja + jatah aman per hari, kekayaan bersih 6 bulan + berapa hari dana cukup, hari paling boros, kalender belanja, merek & tempat teratas, langganan rutin terdeteksi, jajan kecil, transaksi tak biasa.
- **Fitur praktis**: pengingat jatuh tempo (utang, piutang, cicilan) di Catat & Kelola; jatuh tempo per pihak di Hutang; chip *Sering dicatat*; pengingat backup (≥14 hari).
- Tes: lihat v14.

## Pembaruan (v12)
- **Catat**: daftar catatan dan banner cicilan di tab Catat diganti ringkasan satu baris ("N catatan belum diolah"); ketuk untuk membuka Proses dengan AI. Cicilan jatuh tempo tetap terlihat di Kelola.
- **Ekspor**: pemecahan bagian (Bagian 1/5, dst.) dan pilihan batas karakter dihapus; satu tombol *Salin prompt* menyalin seluruh teks. Opsi "Instruksi sudah ada di chat AI ini" tetap ada.
- **Data dummy**: kini panel terpisah bergaris putus-putus di bawah Proses dengan AI, dengan langkah 1 Buat data, 2 Masukkan data, dan Isi cepat.

## Pembaruan (v11)
- **Laporan tervisualisasi** (`visual.js`): 4 bagian dengan kontrol segmen, bulan tetap di atas saat digulir. *Ringkasan* (ring arus kas, anggaran vs realisasi berwarna, komposisi pengeluaran, grafik tren 6 bulan), *Kategori*, *Keuangan* (Laba Rugi + Neraca dengan batang proporsi), *Jurnal* (dikelompokkan per tanggal). Geser kiri/kanan untuk pindah bagian.
- **Kategori > Sub kategori > Item**: diagram donat, warna konsisten, persentase, selisih ▲▼ dibanding bulan lalu, jalur kembali (breadcrumb). `drOpen()` dan `#drl` tetap sama.
- **Navigasi**: posisi gulir tiap tab diingat, ketuk tab aktif = ke atas (di Laporan = kembali ke semua kategori), bar bawah disembunyikan saat keyboard terbuka, fokus keyboard terlihat.
- **Landscape ponsel**: menu jadi rail di kiri, header ringkas, kartu 2 kolom, area aman notch, dialog bisa digulir. Manifest `orientation: any`.
- **Kelola › Aplikasi**: tombol *Perbarui aplikasi* (cek versi `sw.js` di web, hapus cache + service worker lalu muat ulang; data tetap aman) dan *Pasang ke ponsel* (prompt instal Chrome/Edge, petunjuk untuk iOS). Service worker kini selalu memvalidasi ulang ke server (`cache:no-cache`). Naikkan `V` di `sw.js` setiap rilis.
- Tes: `lapTab('kategori')` ditambahkan sebelum cek `#drl` di `tests/e2e.js`.

## Pembaruan (v10)
- **Pertanyaan hanya dari AI**: kotak "Informasi yang kurang" dan penanda "perlu dilengkapi" dihapus dari Ekspor. Catatan yang kurang jelas tetap ikut diekspor dengan petunjuk `BELUM JELAS/KURANG`; AI yang menanyakannya di `## PERTANYAAN` sesudah blok CSV catatan yang sudah bisa diolah. Peringatan "pelunasan melebihi sisa" kini hanya `INFO APLIKASI` (sisa bisa Rp0 karena pinjaman awal belum diimpor); sisa tetap divalidasi saat impor.
- **Prompt dipecah: instruksi dan data terpisah**: bagian instruksi (sesi 1..n) tidak lagi dicampur data; setelah semua instruksi, tiap bagian berikutnya berisi DATA saja. Tiap bagian diakhiri `[AKHIR BAGIAN n/N]`; bila AI tidak melihat penanda itu (teks terpotong) ia membalas `TERPOTONG n/N` atau menulis `<id>: terpotong, kirim ulang` di PERTANYAAN (aturan 19).
- **Pengingat sisa data**: setelah Impor, bila masih ada catatan yang belum valid / belum tercakup / belum dibalas AI, muncul banner "N catatan belum selesai diolah" dengan tombol **Proses data sisa** (membuka Ekspor dengan instruksi dilewati, hanya bagian DATA).
- Tes: `node tests/e2e3.js` (server statis port 8765).

## Pembaruan (v9)
- **Saldo awal di awal Catat**: kartu Kas / Bank / E-Wallet muncul paling atas selama saldo awal belum diisi; setelah tersimpan kartu hilang dan Catat kembali seperti semula. Ubah atau tambah lewat Kelola › Pengaturan (daftar "Saldo awal tercatat" + tombol Ubah).
- **Lolos tapi tinjau ulang**: jurnal tetap masuk, tetapi catatan berstatus `ulang` dan ikut di salinan prompt berikutnya bila: AI menulis `RAGU:` di catatan_lain, kategori 5-900/bertanda "?", sub kategori belum cocok, arah hutang/piutang kurang yakin, atau AI bertanya sambil memberi baris. Juga bisa diminta manual dari Jurnal (✎ › Tinjau ulang dengan AI). Maks 2 putaran; ✓ di Catat = terima apa adanya.
- **Anti duplikat**: satu catatan = satu transaksi. Catatan selesai tidak pernah diimpor dua kali; hasil tinjau ulang MENGGANTIKAN baris lama (edit manual sub kategori/tempat/kegiatan dipertahankan). Kunci duplikat tidak memuat subkategori, keterangan, tempat, kegiatan, catatan_lain. Jurnal menampilkan banner bila ada baris ganda.
- **Kolom baru**: `tempat`, `kegiatan`, `catatan_lain` (informasi yang tidak cocok di kolom mana pun). CSV 20 kolom; CSV lama 17/16/15/6 kolom tetap terbaca.
- **Logo**: kini SVG inline (tidak bergantung file icon), lencana putih di header; ikon aplikasi baru.
- **Saran update**: prompt menyuruh AI menulis `## SARAN UPDATE` (kolom/akun/aturan/validasi/fitur yang perlu diperbarui). Saran tersimpan di Kelola › Pengaturan › Saran pembaruan; tombol *Salin saran update*, lalu *Sudah dikerjakan* atau *Tidak dikerjakan* (✕ per saran) menghilangkannya; yang ditolak tidak muncul lagi. Daftar yang sudah ditangani dikirim di prompt agar AI tidak mengulang.
- Tes: `node tests/e2e2.js` (server statis port 8765).

## Pembaruan (v8)
- **Catat**: chip kategori dihapus; tulis bebas. Tiap catatan menampilkan arah yang terbaca (🤝 Utang/Piutang · pihak · nominal) dan ⚠ informasi yang kurang. Ketuk ✎ untuk mengubah catatan (ada simulasi langsung + tombol "Salah arah? Balik").
- **Hutang › Simulasi kalimat**: ketik kalimat (mis. `meminjam 30k dari x`, `x meminjamkan 30K`, `meminjamkan 30k ke x`, `x meminjam 30k cash`) dan lihat arah, pihak, jurnal, dampak saldo. Tombol *Uji kalimat bawaan* menjalankan ±70 kalimat. Pembaca kalimat ada di `analisis.js`; tambah kalimat uji di array `UJI`. Perintah: `node tests/tes-hutang.js`.
- **Pengaman arah**: (1) prompt memuat aturan arah + PETUNJUK per catatan, (2) saat impor CSV AI dicocokkan dengan pembacaan lokal; arah/pihak/nominal/akun yang bertentangan ditolak dengan alasan.
- **Ekspor parsial**: Sinkron › pilih batas karakter (3.000–20.000 / tanpa batas). Prompt dipecah menjadi bagian instruksi + bagian data, salin satu per satu ke chat AI yang sama. Opsi "Instruksi sudah ada di chat ini" untuk batch berikutnya.
- **Impor parsial**: tempel potongan CSV berkali-kali (kolom menyimpan semuanya, tahan reload); baris menempel/terpotong dikenali; header ganda dibuang; beberapa blok ```csv dibaca. Impor per catatan: yang valid masuk, yang bermasalah ditolak sendiri (bisa diubah ke mode semua-atau-tidak).
- **Log & pertanyaan**: log memuat MASALAH + INFORMASI YANG KURANG + CSV yang ditolak + data yang perlu dibuat ulang saja. Prompt menyuruh AI **bertanya dulu**, menunggu jawaban, baru membuat ulang CSV. AI juga boleh menulis `## PERTANYAAN` (format `id: pertanyaan`) di balasannya; tersimpan di catatan terkait.
- **Laporan**: Pengeluaran per Kategori › ketuk kategori → sub kategori → ketuk sub → per item → transaksi.
- **Sub kategori**: ditentukan aplikasi dari kata kunci item/keterangan setelah impor (Kelola › Sub Kategori: ubah kata kunci, tambah sub, terapkan ulang, klasifikasi item yang belum cocok). Kolom `subkategori` dari AI kini opsional.
- Tes: `node tests/tes-hutang.js`; uji browser `node tests/e2e.js` (server statis di port 8765).

CSV: `id_input,tanggal,keterangan,akun_debit,akun_kredit,jumlah,subkategori,item,mata_uang,jumlah_asing,kurs,cicilan_tenor,cicilan_per_bulan,cicilan_jatuh_tempo,cicilan_akun_bayar,pihak,tujuan,tempat,kegiatan,catatan_lain,merek,jatuh_tempo` (CSV lama 17, 16, 15 dan 6 kolom tetap terbaca).
Akun, subkategori & aturan: `coa.js` (satu sumber untuk prompt dan validasi).

## Fitur lain
- **Jurnal**: cari & filter (kata, tanggal, akun, nominal); ketuk baris untuk edit/hapus jurnal lama (divalidasi sama seperti impor; baris cicilan otomatis dikunci; saldo awal hanya tanggal & jumlah).
- **Tabungan**: buat tujuan + target + tenggat di tab Tabungan; setoran/penarikan lewat Catat (akun 1-140, kolom `tujuan`). Penarikan tidak boleh melebihi saldo tujuan.

- **Mode dummy** (Atur > Setelan): memakai data uji coba terpisah dari data asli (header berwarna ungu). Di tab Ekspor/Impor muncul alat dummy: salin prompt pembuat data, tempel & impor banyak catatan sekaligus (format `YYYY-MM-DD|catatan`, satu baris satu catatan), atau isi contoh otomatis (200 catatan yang mencakup semua kolom).
- Konfirmasi dan pemberitahuan memakai dialog/toast di dalam aplikasi (bukan popup browser). Tanggal bayar cicilan memakai hari ini; ubah lewat tab Jurnal.

## Deploy (GitHub Pages)
Upload semua file ke root repo → Settings → Pages → branch `main` / root → buka URL di HP → Add to Home screen. Data di perangkat tetap aman saat update; backup JSON rutin.
