// SUMBER KEBENARAN TUNGGAL: daftar akun + aturan terminologi.
// Ubah di sini -> prompt ekspor & validasi impor ikut berubah. Nama bank/e-wallet diberi pengguna (K.nama), bukan di sini.
const COA=[
["1-100","Kas Tunai","Aset"],
["1-110","Bank 1","Aset"],
["1-111","Bank 2","Aset"],
["1-112","Bank 3","Aset"],
["1-113","Bank 4","Aset"],
["1-114","Bank 5","Aset"],
["1-120","E-Wallet 1","Aset"],
["1-121","E-Wallet 2","Aset"],
["1-122","E-Wallet 3","Aset"],
["1-130","Piutang Pribadi","Aset"],
["1-140","Tabungan","Aset"],
["1-200","Aset Barang Tahan Lama","Aset"],
["2-100","Utang Kartu Kredit & PayLater","Liabilitas"],
["2-110","Utang Pribadi","Liabilitas"],
["2-120","Utang Cicilan","Liabilitas"],
["3-100","Ekuitas Saldo Awal","Ekuitas"],
["4-100","Pendapatan Gaji","Pendapatan"],
["4-110","Pendapatan Usaha Sampingan","Pendapatan"],
["4-120","Pendapatan Lain-lain","Pendapatan"],
["5-100","Beban Makanan & Minuman","Beban"],
["5-110","Beban Transportasi","Beban"],
["5-120","Beban Kebutuhan Rumah","Beban"],
["5-130","Beban Tagihan & Utilitas","Beban"],
["5-140","Beban Kesehatan","Beban"],
["5-150","Beban Hiburan","Beban"],
["5-160","Beban Pendidikan","Beban"],
["5-170","Beban Pakaian & Perawatan Diri","Beban"],
["5-180","Beban Donasi & Sosial","Beban"],
["5-190","Beban Administrasi Bank","Beban"],
["5-195","Beban Bunga & Biaya Cicilan","Beban"],
["5-198","Beban Selisih Kurs","Beban"],
["5-900","Beban Lain-lain","Beban"]
];
const SLOT=['1-110','1-111','1-112','1-113','1-114','1-120','1-121','1-122'];
// Subkategori bawaan per akun Beban. Sub kategori final ditentukan APLIKASI lewat kata kunci (SUBKW + K.sub buatan pengguna) setelah impor.
const SUB={
"5-100":["Makan Di Luar","Bahan Makanan","Minuman","Jajanan","Makan Harian"],
"5-110":["Bahan Bakar","Transportasi Umum","Ojek Online","Parkir Dan Tol","Servis Kendaraan"],
"5-120":["Perabot Rumah","Perlengkapan Dapur","Perlengkapan Mandi","Kebersihan","Perbaikan Rumah"],
"5-130":["Listrik","Air","Internet","Pulsa Dan Data","Langganan Digital","Sewa"],
"5-140":["Obat","Dokter","Rumah Sakit","Vitamin","Pemeriksaan"],
"5-150":["Film Dan Musik","Game","Wisata","Hobi","Olahraga"],
"5-160":["Kursus","Buku","Biaya Sekolah","Alat Tulis"],
"5-170":["Pakaian","Alas Kaki","Perawatan Wajah","Potong Rambut","Aksesori"],
"5-180":["Donasi","Zakat","Sumbangan","Hadiah"],
"5-190":["Biaya Admin","Biaya Transfer","Biaya Bulanan"],
"5-195":["Bunga","Denda","Biaya Provisi"],
"5-198":["Selisih Kurs","Biaya Konversi","Pembulatan"],
"5-900":["Lain-lain","Tidak Terduga","Tidak Terklasifikasi"]};

// Kata kunci bawaan per subkategori (huruf kecil; kata utuh; kata terpanjang yang cocok menang; K.sub milik pengguna mengalahkan bawaan).
const SUBKW={
"5-100":{"Makan Di Luar":["restoran","resto","warung","cafe","kafe","makan siang","makan malam","sarapan","nasi goreng","nasi","mie ayam","mie","bakso","soto","ayam geprek","geprek","sate","pizza","burger","seafood","ayam","rendang","padang","warteg","kantin","bebek","lele","gudeg","rawon","pecel","ketoprak","siomay","batagor","kebab","sushi","ramen","makan"],
 "Bahan Makanan":["beras","telur","sayur","sayuran","sayur dan buah","buah","daging","ikan","minyak goreng","minyak","gula","garam","tepung","tahu","tempe","bumbu","susu bubuk","mie instan","indomie","roti","sembako","bawang","cabai","tomat","wortel","kentang","kecap","saus","sosis","nugget"],
 "Minuman":["teh","teh botol","kopi","kopi susu","jus","es","es teh","es jeruk","boba","susu","air mineral","galon","minuman","soda","cola","thai tea","matcha","latte","americano"],
 "Jajanan":["gorengan","cilok","cemilan","camilan","snack","jajan","jajanan","keripik","martabak","martabak manis","cireng","seblak","bakwan","risoles","kue","donat","es krim","permen","cokelat","coklat","roti bakar","pisang goreng","takoyaki","churros"],
 "Makan Harian":["makan harian","katering","langganan makan","bekal","nasi kotak"]},
"5-110":{"Bahan Bakar":["bensin","pertalite","pertamax","solar","bbm","spbu","bahan bakar","isi bensin"],
 "Transportasi Umum":["kereta","krl","mrt","lrt","bus","busway","transjakarta","angkot","tiket kereta","tiket bus","tiket pesawat","pesawat","kapal","travel","damri","commuter"],
 "Ojek Online":["ojek","ojol","gojek","grab","gocar","grabcar","maxim","indrive","taksi online","taksi","taxi","ojek online","bluebird"],
 "Parkir Dan Tol":["parkir","tol","e toll","etoll","tiket tol"],
 "Servis Kendaraan":["servis","service","ganti oli","oli","ban","tambal ban","aki","bengkel","cuci motor","cuci mobil","tune up","rem","kampas","stnk","pajak kendaraan","pajak motor","pajak mobil","sparepart","spare part","busi","rantai"]},
"5-120":{"Perabot Rumah":["kasur","lemari","meja","kursi","rak","rak buku","sofa","lampu","karpet","gorden","bantal","tempat tidur","kipas","perabot"],
 "Perlengkapan Dapur":["panci","wajan","piring","gelas","sendok","garpu","pisau","spatula","blender","rice cooker","magic com","kompor","tupperware","toples","teflon","dapur","talenan","mangkuk"],
 "Perlengkapan Mandi":["sabun mandi","sampo","shampoo","sikat gigi","pasta gigi","odol","handuk","sabun","tisu","tisu toilet","pembalut","deodoran","sabun mandi dan sampo"],
 "Kebersihan":["sabun cuci","deterjen","pel","sapu","pewangi","pembersih","sabun cuci piring","pengharum","karbol","rinso","molto","kantong sampah","laundry","londri","sabun cuci dan pel"],
 "Perbaikan Rumah":["cat tembok","cat","keran","perbaikan","tukang","genteng","semen","paku","pipa","kunci","engsel","renovasi","bocor","ganti lampu","service ac"]},
"5-130":{"Listrik":["listrik","token listrik","token","pln","pulsa listrik"],
 "Air":["air","pdam","tagihan air","air ledeng"],
 "Internet":["internet","wifi","indihome","biznet","first media","myrepublic","internet rumah"],
 "Pulsa Dan Data":["pulsa","paket data","data","kuota","telkomsel","xl","indosat","axis","smartfren"],
 "Langganan Digital":["streaming","netflix","spotify","youtube premium","domain","hosting","vps","langganan","subscription","software","aplikasi","cloud","icloud","google one","disney","vidio","canva","chatgpt","vpn","apple music"],
 "Sewa":["sewa","kos","kost","kontrakan","sewa kos","gudang","sewa gudang","sewa rumah","ngekos"]},
"5-140":{"Obat":["obat","apotek","paracetamol","panadol","antibiotik","obat flu","salep","sirup"],
 "Dokter":["dokter","konsultasi","konsultasi dokter","praktek dokter","klinik","telemedicine","halodoc","dokter gigi","perawatan gigi","scaling"],
 "Rumah Sakit":["rumah sakit","rs","rawat jalan","rawat inap","igd","operasi","persalinan","rawat"],
 "Vitamin":["vitamin","suplemen","multivitamin","vitamin c","herbal"],
 "Pemeriksaan":["cek darah","lab","laboratorium","medical check up","mcu","rontgen","usg","tes","cek kesehatan","cek gula","cek kolesterol","pemeriksaan","rapid test","swab","pcr"]},
"5-150":{"Film Dan Musik":["bioskop","film","tiket bioskop","konser","musik","nonton","cinema","xxi","cgv","tiket konser","album"],
 "Game":["game","top up game","topup game","steam","voucher game","diamond","mobile legends","free fire","playstation","ps plus","nintendo","robux","genshin"],
 "Wisata":["wisata","tiket wisata","tiket masuk","liburan","hotel","penginapan","villa","taman","kebun binatang","museum","pantai","wahana","staycation","tour"],
 "Hobi":["hobi","alat pancing","pancing","kamera","lensa","mainan","koleksi","buku gambar","alat musik","gitar","lukis","rajut","model kit","tanaman hias","akuarium","jam tangan"],
 "Olahraga":["olahraga","gym","futsal","sewa lapangan","sewa lapangan futsal","lapangan","renang","badminton","fitness","yoga","lari","sepatu lari","bola","jersey","raket","sepak bola","basket","voli","tenis"]},
"5-160":{"Kursus":["kursus","bimbel","les","pelatihan","workshop","seminar","kelas","uang pendaftaran kelas","bootcamp","kursus bahasa","training","sertifikasi","webinar","udemy","coursera"],
 "Buku":["buku","buku bacaan","novel","ebook","e book","komik","majalah","buku impor"],
 "Biaya Sekolah":["spp","uang sekolah","uang kuliah","ukt","uang pangkal","biaya sekolah","daftar ulang","seragam sekolah","uang gedung","sekolah","kuliah","wisuda","study tour","ujian"],
 "Alat Tulis":["alat tulis","pulpen","pensil","buku tulis","buku tulis dan pulpen","penghapus","penggaris","spidol","kertas","map","stabilo","tinta","fotokopi","print","staples","lem","binder","amplop"]},
"5-170":{"Pakaian":["baju","kemeja","kaos","celana","jaket","rok","dress","hijab","jilbab","gamis","pakaian","sweater","hoodie","jeans","kaus","batik","pakaian dalam"],
 "Alas Kaki":["sepatu","sandal","sneakers","kaos kaki","sandal jepit","sepatu kerja"],
 "Perawatan Wajah":["sabun wajah","skincare","pelembap","moisturizer","sunscreen","serum","toner","masker","facial","face wash","micellar","bedak","lipstik","make up","makeup","kosmetik","cleanser"],
 "Potong Rambut":["potong rambut","barbershop","barber","salon","cukur","creambath","pangkas","cat rambut","smoothing"],
 "Aksesori":["jam tangan","jam","kacamata","tas","dompet","topi","ikat pinggang","kalung","cincin","gelang","anting","syal","dasi","aksesori","aksesoris"]},
"5-180":{"Donasi":["donasi","bencana","infaq","infak","kitabisa","amal","crowdfunding","donasi bencana","sedekah","wakaf","panti","yayasan"],
 "Zakat":["zakat","zakat fitrah","zakat penghasilan","zakat mal","fidyah"],
 "Sumbangan":["sumbangan","sumbang","iuran","kas rt","rt","rw","masjid","gereja","pura","kotak amal","takziah","sumbangan masjid"],
 "Hadiah":["hadiah","kado","kado ulang tahun","souvenir","suvenir","parsel","bingkisan","angpao","amplop kondangan","ulang tahun","thr"]},
"5-190":{"Biaya Admin":["biaya admin","admin","biaya administrasi"],
 "Biaya Transfer":["biaya transfer","biaya top up","top up","topup","biaya tarik tunai","biaya atm","bi fast","biaya kirim"],
 "Biaya Bulanan":["bulanan","biaya bulanan","administrasi bulanan","biaya admin bulanan","biaya kartu","iuran tahunan","biaya tahunan","biaya pemeliharaan","materai"]},
"5-195":{"Bunga":["bunga","interest","bunga cicilan","bunga kartu kredit"],"Denda":["denda","keterlambatan","telat","late fee","denda keterlambatan"],"Biaya Provisi":["provisi","biaya provisi","biaya penalti","penalti"]},
"5-198":{"Selisih Kurs":["selisih kurs","rugi kurs","kurs","rugi selisih kurs"],"Biaya Konversi":["biaya konversi","konversi","foreign transaction","fx fee","biaya valas"],"Pembulatan":["pembulatan","selisih pembulatan","round up"]},
"5-900":{"Lain-lain":["lain lain","biaya lain lain"],"Tidak Terduga":["mendadak","darurat","tidak terduga","tak terduga"],"Tidak Terklasifikasi":["tidak jelas","tak jelas","tidak terklasifikasi","belum jelas"]}};
const _norm=x=>' '+String(x||'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()+' ';
const _K=()=>(typeof K!=='undefined'?K:{});
// Subkategori yang berlaku untuk satu akun Beban: bawaan + buatan pengguna -> {nama:[kata kunci]}
function subEfektif(a){const out={},u=(_K().sub&&_K().sub[a])||{};
 (SUB[a]||[]).forEach(s=>out[s]=(SUBKW[a]&&SUBKW[a][s])||[]);Object.keys(u).forEach(s=>out[s]=u[s]);return out}
// Pilih subkategori dari kata kunci pada item + keterangan. Kembalikan '' bila tidak ada yang cocok.
function pilihSub(a,item,ket){const ti=_norm(item),tk=_norm(ket),u=(_K().sub&&_K().sub[a])||{};let best='',sc=0;
 for(const [s,kws] of Object.entries(subEfektif(a)))for(const k0 of kws){const k=_norm(k0);if(k.trim()==='')continue;
  const inI=ti.includes(k),inK=tk.includes(k);if(!inI&&!inK)continue;
  const v=k.length+(u[s]?1000:0)+(inI?50:0);if(v>sc){sc=v;best=s}}
 return best}
const KOLOM=['id_input','tanggal','keterangan','akun_debit','akun_kredit','jumlah','subkategori','item','mata_uang','jumlah_asing','kurs','cicilan_tenor','cicilan_per_bulan','cicilan_jatuh_tempo','cicilan_akun_bayar','pihak','tujuan','tempat','kegiatan','catatan_lain'];
const itemOK=s=>!!s&&s.length<=30&&!/[,|"]/.test(s)&&s.split(' ').every(w=>/^[A-Z0-9]/.test(w));

// Prompt dipecah jadi: bagian instruksi (sec[]), judul data, dan baris data (lines[]) supaya bisa dipotong per ukuran clipboard.
function promptSusun(b,ref,nama,refItem,refPihak,refTujuan,hint,refTempat,refSaran){
nama=nama||{};hint=hint||{};
const nmA=a=>nama[a[0]]?`${a[1]} (${nama[a[0]]})`:a[1];
const alias=SLOT.map(c=>{const a=COA.find(x=>x[0]==c);return `- ${a[1]}${nama[c]?' = '+nama[c]:''} -> ${c}`}).join('\n');
const subL=Object.keys(SUB).map(k=>k+': '+Object.keys(subEfektif(k)).join(' / ')).join('\n');
const aturan=`# INSTRUKSI (patuhi persis, jangan berimprovisasi)
Kamu adalah akuntan pencatat jurnal keuangan pribadi (double-entry, basis kas). Ubah setiap baris di bagian DATA menjadi baris jurnal.

## FORMAT OUTPUT
- Keluarkan blok kode \`\`\`csv tanpa teks lain sebelum/sesudahnya. Bila DATA lebih dari 20 baris, pecah menjadi beberapa blok \`\`\`csv (maks 20 baris per blok, setiap blok diawali header yang sama) supaya mudah disalin per blok.
- Header persis: ${KOLOM.join(',')}
- Tiap baris tepat ${KOLOM.length} kolom, dipisah koma. Kolom yang tidak berlaku DIKOSONGKAN (bukan 0, bukan "-"). Teks yang mengandung koma dibungkus tanda kutip ganda.
- Hanya bila ada yang perlu ditanyakan, tulis SETELAH semua blok csv bagian \`## PERTANYAAN\` (lihat aturan 14), lalu bila perlu bagian \`## SARAN UPDATE\` (aturan 18). Tidak ada teks lain.

## ATURAN
1. Setiap baris DATA menghasilkan >=1 baris jurnal. Salin id_input dan tanggal PERSIS dari DATA. Bila satu catatan perlu dipecah (mis. biaya admin), pakai beberapa baris dengan id_input yang sama. Satu baris = satu debit + satu kredit.
2. akun_debit dan akun_kredit HANYA berisi KODE dari DAFTAR AKUN. Dilarang membuat akun baru. Bila kategori tidak jelas pakai 5-900 dan akhiri keterangan dengan " ?".
3. jumlah: bilangan bulat rupiah tanpa titik/koma/simbol (12rb / 12k = 12000; 1,5jt = 1500000).
4. keterangan: Bahasa Indonesia, Title Case, maks 40 karakter, tanpa koma. Awali dengan salah satu kata kerja baku: Beli, Bayar, Terima, Transfer, Tarik, Setor, Pinjam, Pinjamkan, Kembalikan, Biaya. "Transfer", "Tarik", "Setor" HANYA untuk pindah dana antar akun Aset milik sendiri. Nama barang/merchant konsisten; bila sama dengan DAFTAR KETERANGAN REFERENSI, tulis persis sama.
5. Pola jurnal:
   - Pengeluaran: Debit akun Beban, Kredit akun pembayaran.
   - Pendapatan: Debit akun penerima (kas/bank/e-wallet), Kredit akun Pendapatan.
   - Belanja kartu kredit/paylater: Debit Beban, Kredit 2-100. Bayar tagihan kartu/paylater: Debit 2-100, Kredit akun pembayaran.
   - Pinjam uang masuk: Debit akun penerima, Kredit 2-110. Bayar pinjaman: Debit 2-110, Kredit akun pembayaran.
   - Meminjamkan uang: Debit 1-130, Kredit akun pembayaran. Dikembalikan: Debit akun penerima, Kredit 1-130.
   - Barang tahan lama (HP, laptop, motor, perabot) harga >= 2000000: Debit 1-200, bukan Beban.
6. Pemindahan saldo antar akun Aset (kas ke bank, bank ke e-wallet, tarik tunai, top up): Debit akun TUJUAN, Kredit akun ASAL; asal tidak boleh sama dengan tujuan; keduanya akun Aset. Biaya admin dipisah ke baris lain (id_input sama): Debit 5-190, Kredit akun yang dipotong.
7. Mata uang asing (USD, SGD, dll.): jumlah = round(jumlah_asing x kurs) rupiah bulat. Isi mata_uang (kode 3 huruf), jumlah_asing, kurs (angka, titik sebagai desimal). Kurs HANYA dari catatan; jangan menebak. Bila kurs tidak tertulis, JANGAN menebak: lewati catatan itu dan tanyakan di PERTANYAAN. Untuk rupiah: mata_uang = IDR, jumlah_asing dan kurs kosong. Selisih kurs: rugi = Debit 5-198, untung = Kredit 4-120.
8. Cicilan: baris pembukaan cicilan: Debit 1-200 (atau akun Beban) dan Kredit 2-120, jumlah = harga/pokok. HANYA pada baris itu isi cicilan_tenor (bulan), cicilan_per_bulan (rupiah), cicilan_jatuh_tempo (YYYY-MM-DD, jatuh tempo pertama; tahun terdekat ke depan dari tanggal catatan) dan cicilan_akun_bayar (kode akun Aset pembayar). Cicilan yang SUDAH berjalan: Debit 3-100, Kredit 2-120, jumlah = sisa pokok, tenor = sisa bulan, jatuh tempo = tagihan berikutnya. Pembayaran cicilan bulanan hanya dibuat bila catatan berbunyi "Membayar cicilan <nama> ke-N (kode T-...) sebesar Rp...": satu baris Debit 2-120, Kredit akun pembayaran, jumlah = pokok (bila catatan merinci pokok + bunga, pakai pokoknya; bila tidak, seluruh jumlah), keterangan "Bayar Cicilan <nama ringkas>", SEMUA kolom cicilan KOSONG, jangan memasukkan kode ke keterangan; bila ada bunga, baris kedua (id_input sama): Debit 5-195, Kredit akun pembayaran, subkategori Bunga, item Bunga Cicilan. Jangan membuat baris pembukaan cicilan baru untuk catatan pembayaran. Bila tenor, cicilan per bulan, atau jatuh tempo tidak tertulis, jangan menebak: tanyakan di PERTANYAAN.
9. item: WAJIB untuk baris Beban (akun_debit 5-xxx): nama barang/jasa, Title Case, bentuk tunggal, maks 30 karakter, tanpa koma; ejaan mengikuti DAFTAR ITEM REFERENSI bila ada yang sama. subkategori: OPSIONAL, aplikasi menentukannya sendiri dari kata kunci item. Isi hanya bila yakin, persis salah satu dari DAFTAR SUBKATEGORI akun itu; bila ragu kosongkan. Untuk akun non-Beban, subkategori dan item KOSONG.
10. Alias akun pembayaran (nama dari pengguna -> kode):
${alias}
   - tunai / cash / kas = 1-100; kartu kredit / paylater = 2-100.
   - QRIS/debit/transfer bank tanpa menyebut nama = Bank 1 (1-110); dompet digital tanpa nama = E-Wallet 1 (1-120). Metode tidak disebut = 1-100.
11. Hutang/piutang (akun 2-110 dan 1-130) WAJIB mengisi kolom pihak (nama orang/lembaga, Title Case, maks 20 karakter, tanpa koma; ejaan mengikuti DAFTAR PIHAK REFERENSI). Kolom pihak kosong untuk baris lain.
   ARAH ditentukan oleh PELAKU + KATA KERJA, bukan oleh kata "dari"/"ke" saja. "saya/aku/gue" atau kalimat tanpa subjek = pengguna; nama lain = orang lain. "x" atau huruf tunggal di catatan adalah nama pihak.
   a. UTANG BARU (uang MASUK ke pengguna): Debit akun penerima, Kredit 2-110, pihak = si pemberi pinjaman. Contoh: "meminjam 30k dari X", "pinjam ke X", "X meminjamkan 30k", "X meminjamkan saya", "dipinjami / dipinjamkan X", "ngutang ke X", "menerima pinjaman dari X", "ditalangi X".
   b. PIUTANG BARU (uang KELUAR dari pengguna): Debit 1-130, Kredit akun pembayaran, pihak = si peminjam. Contoh: "meminjamkan 30k ke X", "memberi pinjaman kepada X", "X meminjam 30k cash", "X pinjam / ngutang", "uang dipinjam X", "menalangi X".
   c. BAYAR UTANG: Debit 2-110, Kredit akun pembayaran. Contoh: "membayar / melunasi / mencicil utang ke X", "mengembalikan uang pinjaman ke X".
   d. TERIMA PELUNASAN PIUTANG: Debit akun penerima, Kredit 1-130. Contoh: "X membayar / melunasi / mengembalikan 30k", "menerima pembayaran piutang dari X".
   e. "ke X" setelah "meminjam/pinjam/ngutang" berarti meminjam DARI X (utang). "ke X" setelah "meminjamkan" berarti memberi pinjaman KEPADA X (piutang).
   f. Akun tidak disebut = 1-100 (kas). "cash" / "tunai" = 1-100.
   g. Belanja yang dibayar utang atau ditalangi orang (mis. "membeli bakso 12k ngutang ke X"): Debit akun Beban, Kredit 2-110, pihak X, tanpa uang keluar.
   h. Bila arah, nama pihak, atau nominal TIDAK bisa dipastikan, JANGAN menebak: lewati catatan itu dan tanyakan di PERTANYAAN.
   - Utang/piutang LAMA (sudah ada sebelum aplikasi): utang = Debit 3-100, Kredit 2-110; piutang = Debit 1-130, Kredit 3-100.
   - Pelunasan tidak boleh melebihi sisa utang/piutang pihak itu.
12. Tabungan (akun 1-140): setiap baris yang memakai 1-140 WAJIB mengisi kolom tujuan, persis salah satu dari DAFTAR TUJUAN TABUNGAN (jangan membuat tujuan baru); kolom tujuan kosong untuk baris lain. Menabung: Debit 1-140, Kredit akun asal, keterangan diawali "Setor". Menarik tabungan: Debit akun tujuan, Kredit 1-140, diawali "Tarik". Bunga tabungan: Debit 1-140, Kredit 4-120, diawali "Terima". Tabungan LAMA: Debit 1-140, Kredit 3-100. Penarikan tidak boleh melebihi saldo tujuan itu. Bila tujuan tidak jelas, lewati baris itu dan tanyakan di PERTANYAAN.
13. Kolom ke-4 pada DATA (setelah tanda "|" ketiga), bila ada, adalah PETUNJUK dari aplikasi hasil analisis kata: pakai arah, pihak, dan jumlah di petunjuk itu. Petunjuk berawalan "BELUM JELAS/KURANG" berarti informasi tidak lengkap: JANGAN menebak, lewati catatan itu dan tanyakan di PERTANYAAN. Bila petunjuk jelas bertentangan dengan catatan, ikuti catatan dan jelaskan alasannya di PERTANYAAN.
14. PERTANYAAN: setelah semua blok csv, tulis baris \`## PERTANYAAN\` lalu satu baris per catatan yang dilewati dengan format \`<id_input>: <pertanyaan singkat dan spesifik>\` (sebut apa yang kurang: nama pihak, arah, nominal, kurs, tujuan, akun). Jangan menulis bagian ini bila semua catatan bisa diproses. Ini satu-satunya saluran pertanyaan: aplikasi tidak menanyakan apa pun lebih dulu, jadi setiap petunjuk BELUM JELAS/KURANG harus kamu tanyakan di sini.
15. Kolom tambahan (boleh kosong; isi hanya bila catatan menyebutnya, jangan mengarang):
   - tempat: nama tempat/merchant/lokasi transaksi (mis. Warung Pak Dedi, Indomaret, Rumah Sakit Sehat), Title Case, maks 30 karakter, tanpa koma. Ejaan mengikuti DAFTAR TEMPAT REFERENSI bila sama.
   - kegiatan: acara/aktivitas/tujuan di balik transaksi (mis. Makan Siang Bareng Tim, Liburan Bali, Servis Motor), Title Case, maks 40 karakter, tanpa koma.
   - catatan_lain: SEMUA informasi lain yang ada di catatan tetapi tidak cocok masuk ke kolom mana pun (nama orang yang ikut, alasan, nomor, kondisi khusus, detail yang tidak relevan untuk akun/kategori). Satu kalimat ringkas, maks 120 karakter, tanpa koma, jangan mengulang isi kolom lain. Kosongkan bila tidak ada.
   - Bila satu catatan dipecah jadi beberapa baris, isi tempat/kegiatan/catatan_lain pada baris utama saja (baris biaya admin dan sejenisnya dikosongkan).
16. LOLOS TAPI MASIH TINJAU ULANG: bila kamu ragu (kategori, akun pembayaran, arah hutang/piutang, atau subkategori), JANGAN melewati catatan: buat baris terbaik yang masuk akal LALU awali catatan_lain dengan "RAGU: " diikuti alasan singkat (mis. "RAGU: tujuan pembayaran tidak disebut"). Aplikasi akan mencatatnya dan mengirim catatan itu lagi di salinan prompt berikutnya. Bila SAMA SEKALI tidak bisa dibuat (nominal/pihak/kurs tidak ada), tetap pakai aturan PERTANYAAN.
17. TINJAU ULANG: DATA yang petunjuknya berawalan "TINJAU ULANG" sudah tercatat sebelumnya. Petunjuk memuat alasan dan JURNAL SAAT INI. Baca catatan (mungkin sudah dilengkapi pengguna), lalu keluarkan ulang baris jurnal LENGKAP untuk catatan itu dengan id_input yang sama; baris baru MENGGANTIKAN baris lama (jangan hanya mengirim selisih dan jangan membuat baris tambahan). Perbaiki hal yang disebut di alasan. Bila setelah ditinjau masih ragu, pertahankan pilihan terbaik dan beri "RAGU: ..." lagi, atau tanyakan di PERTANYAAN.

18. SARAN UPDATE: selama memproses, perhatikan hal yang seharusnya diperbarui di APLIKASI supaya batch berikutnya lebih baik. Tulis SETELAH blok csv dan PERTANYAAN (bila ada) bagian \`## SARAN UPDATE\` berisi satu baris per saran, format \`- [JENIS] judul singkat: alasan + contoh dari DATA\`. JENIS: KOLOM BARU, AKUN BARU, SUBKATEGORI, ATURAN PROMPT, VALIDASI, FITUR, LAINNYA. Layak disarankan bila:
   - informasi serupa terus muncul di catatan tetapi tidak punya kolom (mis. metode bayar, nama proyek, nomor referensi, jumlah orang, kendaraan) atau sering terpaksa masuk catatan_lain;
   - banyak catatan jatuh ke 5-900 atau memicu "RAGU:" karena tidak ada akun/kategori/subkategori yang pas;
   - ada pola transaksi yang tidak tercakup aturan (patungan/split bill, refund, pajak, barter, cashback, transaksi lintas mata uang, iuran berkala, dll.);
   - aturan di instruksi ini saling bertentangan, ambigu, atau memaksa jawaban yang jelas keliru;
   - format catatan pengguna yang sering membingungkan sehingga perlu panduan penulisan atau pemeriksaan di aplikasi.
   Maks 5 saran per balasan, spesifik dan dapat ditindaklanjuti, sebut berapa catatan yang terdampak. JANGAN mengulang saran yang tercantum di DAFTAR SARAN YANG SUDAH DITANGANI. Jangan menulis bagian ini bila tidak ada saran; jangan mengarang saran hanya demi mengisi.
19. TERPOTONG: teks bisa terpotong saat disalin atau ditempel. Baris DATA tanpa tanggal atau catatan yang utuh, atau bagian tanpa penanda [AKHIR BAGIAN ...], JANGAN diproses; tulis \`<id_input>: terpotong, kirim ulang\` di PERTANYAAN. Proses semua baris yang utuh.

## DAFTAR AKUN (kode | nama | tipe)
${COA.map(a=>[a[0],nmA(a),a[2]].join(' | ')).join('\n')}

## DAFTAR SUBKATEGORI (per akun Beban)
${subL}

## DAFTAR KETERANGAN REFERENSI (pakai penulisan ini bila sama)
${(ref&&ref.length)?ref.join('\n'):'(belum ada)'}

## DAFTAR PIHAK REFERENSI
${(refPihak&&refPihak.length)?refPihak.join(', '):'(belum ada)'}

## DAFTAR TUJUAN TABUNGAN
${(refTujuan&&refTujuan.length)?refTujuan.join(', '):'(belum ada; tabungan tidak bisa dicatat sebelum tujuan dibuat)'}

## DAFTAR TEMPAT REFERENSI
${(refTempat&&refTempat.length)?refTempat.join(', '):'(belum ada)'}

## DAFTAR SARAN YANG SUDAH DITANGANI (jangan diulang)
${(refSaran&&refSaran.length)?refSaran.join('\n'):'(belum ada)'}

## DAFTAR ITEM REFERENSI (subkategori | item)
${(refItem&&refItem.length)?refItem.join('\n'):'(belum ada)'}

## CONTOH
DATA:
T-261129-001|2026-11-29|Membeli bakso seharga Rp12.000 di Warung Pak Dedi saat makan siang bareng tim, dibayar dengan QRIS dari rekening bank.
T-261129-002|2026-11-29|Memindahkan Rp500.000 dari kas ke bank, biaya admin Rp2.500 dari kas.
T-261129-003|2026-11-29|Membeli domain 15 USD dengan kurs 16200, dibayar kartu kredit.
T-261129-004|2026-11-29|Membeli ponsel Rp3.000.000 dengan cicilan 12 bulan, Rp300.000 per bulan, jatuh tempo pertama 5 Desember, dibayar dari bank 1.
T-261129-005|2026-11-29|Meminjam uang Rp1.000.000 dari Budi, diterima di bank 1.
T-261129-006|2026-11-29|Membayar utang ke Budi Rp400.000 dari kas.
T-261129-007|2026-11-29|Menabung Rp500.000 untuk Dana Darurat dari bank 1.
T-261129-008|2026-11-29|Andi meminjamkan 30K|ARAH=UTANG BARU (uang masuk ke Anda); Debit 1-100, Kredit 2-110; pihak=Andi; jumlah=30000
T-261129-009|2026-11-29|Meminjamkan 30k ke Andi|ARAH=PIUTANG BARU (uang keluar dari Anda); Debit 1-130, Kredit 1-100; pihak=Andi; jumlah=30000
T-261129-010|2026-11-29|Andi meminjam 30k cash|ARAH=PIUTANG BARU (uang keluar dari Anda); Debit 1-130, Kredit 1-100; pihak=Andi; jumlah=30000
T-261129-011|2026-11-29|Meminjam 20k|BELUM JELAS/KURANG: Siapa yang meminjamkan uang ini? Catatan tidak menyebut nama pihak.
T-261129-012|2026-11-29|Membayar Pak Eko Rp150.000, tunai, katanya titipan dari Bu Rina.
T-261129-013|2026-11-29|Membayar Pak Eko Rp90.000 untuk servis AC kamar, tunai.|TINJAU ULANG (alasan: Kategori belum pasti). JURNAL SAAT INI: Bayar Pak Eko ? (D 5-900, K 1-100, 90000, item Jasa Pak Eko)
OUTPUT:
\`\`\`csv
${KOLOM.join(',')}
T-261129-001,2026-11-29,Beli Bakso,5-100,1-110,12000,,Bakso,IDR,,,,,,,,,Warung Pak Dedi,Makan Siang Bareng Tim,
T-261129-002,2026-11-29,Transfer Kas Ke Bank,1-110,1-100,500000,,,IDR,,,,,,,,,,,
T-261129-002,2026-11-29,Biaya Admin Transfer,5-190,1-100,2500,Biaya Admin,Biaya Admin,IDR,,,,,,,,,,,
T-261129-003,2026-11-29,Beli Domain,5-130,2-100,243000,Langganan Digital,Domain,USD,15,16200,,,,,,,,,
T-261129-004,2026-11-29,Beli Ponsel Cicilan,1-200,2-120,3000000,,,IDR,,,12,300000,2026-12-05,1-110,,,,,
T-261129-005,2026-11-29,Pinjam Dari Budi,1-110,2-110,1000000,,,IDR,,,,,,,Budi,,,,
T-261129-006,2026-11-29,Bayar Utang Ke Budi,2-110,1-100,400000,,,IDR,,,,,,,Budi,,,,
T-261129-007,2026-11-29,Setor Tabungan Dana Darurat,1-140,1-110,500000,,,IDR,,,,,,,,Dana Darurat,,,
T-261129-008,2026-11-29,Pinjam Dari Andi,1-100,2-110,30000,,,IDR,,,,,,,Andi,,,,
T-261129-009,2026-11-29,Pinjamkan Ke Andi,1-130,1-100,30000,,,IDR,,,,,,,Andi,,,,
T-261129-010,2026-11-29,Pinjamkan Ke Andi,1-130,1-100,30000,,,IDR,,,,,,,Andi,,,,
T-261129-012,2026-11-29,Bayar Pak Eko ?,5-900,1-100,150000,,Jasa Pak Eko,IDR,,,,,,,,,,,RAGU: tujuan pembayaran tidak disebut; titipan dari Bu Rina
T-261129-013,2026-11-29,Bayar Servis Ac Kamar,5-120,1-100,90000,Perbaikan Rumah,Servis Ac,IDR,,,,,,,,,,Servis Ac Kamar,
\`\`\`
## PERTANYAAN
T-261129-011: Siapa yang meminjamkan uang Rp20.000 ini?
## SARAN UPDATE
- [KOLOM BARU] Metode bayar: 6 catatan menyebut metode seperti "via Gopay Later" atau "pakai voucher" yang tidak punya kolom sehingga masuk catatan_lain.
- [AKUN BARU] Pendapatan refund: 3 catatan refund pembelian terpaksa masuk 4-120 dan ditandai RAGU.`;
const sec=aturan.split(/\n(?=## )/);
const dataHead='# DATA (format: id_input|tanggal|catatan|petunjuk aplikasi (opsional))';
const lines=b.map(x=>`${x.id}|${x.tgl}|${x.teks}${hint[x.id]?'|'+hint[x.id]:''}`);
return{sec,dataHead,lines};}
function buatPrompt(b,ref,nama,refItem,refPihak,refTujuan,hint,refTempat,refSaran){const p=promptSusun(b,ref,nama,refItem,refPihak,refTujuan,hint,refTempat,refSaran);
 return p.sec.join('\n\n')+'\n\n'+p.dataHead+'\n'+p.lines.join('\n')+'\n';}
