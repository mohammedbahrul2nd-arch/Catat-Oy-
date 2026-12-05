// SUMBER KEBENARAN TUNGGAL: daftar akun + aturan terminologi.
// Ubah di sini -> prompt ekspor & validasi impor ikut berubah. Nama bank/e-wallet diberi pengguna (K.nama), bukan di sini.
const COA=[
["1-100","Kas Tunai","Aset"],
["1-105","Kas Valas","Aset"],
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
["5-196","Beban Penyusutan","Beban"],
["5-198","Beban Selisih Kurs","Beban"],
["5-900","Beban Lain-lain","Beban"]
];
const SLOT=['1-110','1-111','1-112','1-113','1-114','1-120','1-121','1-122'];
// Subkategori bawaan per akun Beban. Sub kategori final ditentukan APLIKASI lewat kata kunci (SUBKW + K.sub buatan pengguna) setelah impor.
const SUB={
"5-100":["Makan Di Luar","Bahan Makanan","Minuman","Jajanan","Makan Harian"],
"5-110":["Bahan Bakar","Transportasi Umum","Ojek Online","Parkir Dan Tol","Servis Kendaraan"],
"5-120":["Perabot Rumah","Perlengkapan Dapur","Perlengkapan Mandi","Kebersihan","Perbaikan Rumah","Elektronik Kecil"],
"5-130":["Listrik","Air","Internet","Pulsa Dan Data","Langganan Digital","Sewa","Administrasi Dokumen"],
"5-140":["Obat","Dokter","Rumah Sakit","Vitamin","Pemeriksaan"],
"5-150":["Film Dan Musik","Game","Wisata","Hobi","Olahraga"],
"5-160":["Kursus","Buku","Biaya Sekolah","Alat Tulis"],
"5-170":["Pakaian","Alas Kaki","Perawatan Wajah","Potong Rambut","Aksesori"],
"5-180":["Donasi","Zakat","Sumbangan","Hadiah"],
"5-190":["Biaya Admin","Biaya Transfer","Biaya Bulanan"],
"5-195":["Bunga","Denda","Biaya Provisi"],
"5-196":["Penyusutan"],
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
 "Parkir Dan Tol":["parkir","tol","e toll","etoll","tiket tol","toilet umum"],
 "Servis Kendaraan":["servis","service","ganti oli","oli","ban","tambal ban","aki","bengkel","cuci motor","cuci mobil","tune up","rem","kampas","stnk","pajak kendaraan","pajak motor","pajak mobil","sparepart","spare part","busi","rantai"]},
"5-120":{"Perabot Rumah":["kasur","lemari","meja","kursi","rak","rak buku","sofa","lampu","karpet","gorden","bantal","tempat tidur","kipas","perabot"],
 "Perlengkapan Dapur":["panci","wajan","piring","gelas","sendok","garpu","pisau","spatula","blender","rice cooker","magic com","kompor","tupperware","toples","teflon","dapur","talenan","mangkuk"],
 "Perlengkapan Mandi":["sabun mandi","sampo","shampoo","sikat gigi","pasta gigi","odol","handuk","sabun","tisu","tisu toilet","pembalut","deodoran","sabun mandi dan sampo"],
 "Kebersihan":["sabun cuci","deterjen","pel","sapu","pewangi","pembersih","sabun cuci piring","pengharum","karbol","rinso","molto","kantong sampah","laundry","londri","sabun cuci dan pel"],
 "Perbaikan Rumah":["cat tembok","cat","keran","perbaikan","tukang","genteng","semen","paku","pipa","kunci","engsel","renovasi","bocor","ganti lampu","service ac"],
 "Elektronik Kecil":["kabel pengisi daya","kabel charger","kabel data","kabel usb","kabel","pengisi daya","charger","casing ponsel","casing hp","casing","softcase","pelindung layar","power bank","powerbank"]},
"5-130":{"Listrik":["listrik","token listrik","token","pln","pulsa listrik"],
 "Air":["air","pdam","tagihan air","air ledeng"],
 "Internet":["internet","wifi","indihome","biznet","first media","myrepublic","internet rumah"],
 "Pulsa Dan Data":["pulsa","paket data","data","kuota","telkomsel","xl","indosat","axis","smartfren"],
 "Langganan Digital":["streaming","netflix","spotify","youtube premium","domain","hosting","vps","langganan","subscription","software","aplikasi","cloud","icloud","google one","disney","vidio","canva","chatgpt","vpn","apple music"],
 "Sewa":["sewa","kos","kost","kontrakan","sewa kos","gudang","sewa gudang","sewa rumah","ngekos"],
 "Administrasi Dokumen":["materai","meterai","biaya materai"]},
"5-140":{"Obat":["obat","apotek","paracetamol","panadol","antibiotik","obat flu","salep","sirup"],
 "Dokter":["dokter","konsultasi","konsultasi dokter","praktek dokter","klinik","telemedicine","halodoc","dokter gigi","perawatan gigi","scaling"],
 "Rumah Sakit":["rumah sakit","rs","rawat jalan","rawat inap","igd","operasi","persalinan","rawat"],
 "Vitamin":["vitamin","suplemen","multivitamin","vitamin c","herbal"],
 "Pemeriksaan":["cek darah","lab","laboratorium","medical check up","mcu","rontgen","usg","tes","cek kesehatan","cek gula","cek kolesterol","pemeriksaan","rapid test","swab","pcr"]},
"5-150":{"Film Dan Musik":["bioskop","film","tiket bioskop","konser","musik","nonton","cinema","xxi","cgv","tiket konser","album"],
 "Game":["game","top up game","topup game","steam","voucher game","diamond","mobile legends","free fire","playstation","ps plus","nintendo","robux","genshin"],
 "Wisata":["wisata","tiket wisata","tiket masuk","liburan","hotel","penginapan","villa","taman","kebun binatang","museum","pantai","wahana","staycation","tour"],
 "Hobi":["earphone","headset","headphone","earbuds","cetak foto","print foto","hobi","alat pancing","pancing","kamera","lensa","mainan","koleksi","buku gambar","alat musik","gitar","lukis","rajut","model kit","tanaman hias","akuarium","jam tangan"],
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
 "Biaya Bulanan":["bulanan","biaya bulanan","administrasi bulanan","biaya admin bulanan","biaya kartu","iuran tahunan","biaya tahunan","biaya pemeliharaan"]},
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
const KOLOM=['id_input','tanggal','keterangan','akun_debit','akun_kredit','jumlah','subkategori','item','mata_uang','jumlah_asing','kurs','cicilan_tenor','cicilan_per_bulan','cicilan_jatuh_tempo','cicilan_akun_bayar','pihak','tujuan','tempat','kegiatan','catatan_lain','merek','jatuh_tempo'];
const KOLOM_LAMA=[20,17,16,15,6];   // panjang CSV versi lama yang tetap terbaca
const itemOK=s=>!!s&&s.length<=30&&!/[,|"]/.test(s)&&s.split(' ').every(w=>/^[A-Z0-9]/.test(w));

/* ---------- Kamus merek / tempat (dikenali APLIKASI; mengisi kolom merek/tempat bila AI mengosongkannya) ----------
   [kata kunci, tampilan, jenis]  jenis: m = merek/produk, t = tempat/merchant. Kata terpanjang yang cocok menang. */
const BRAND=[
['indomie','Indomie','m'],['mie sedaap','Mie Sedaap','m'],['aqua','Aqua','m'],['le minerale','Le Minerale','m'],['teh botol','Teh Botol Sosro','m'],['sosro','Teh Botol Sosro','m'],['ultra milk','Ultra Milk','m'],['indomilk','Indomilk','m'],
['kopi kenangan','Kopi Kenangan','t'],['starbucks','Starbucks','t'],['janji jiwa','Janji Jiwa','t'],['kfc','KFC','t'],['mcdonald','McDonalds','t'],['mcd','McDonalds','t'],['burger king','Burger King','t'],['pizza hut','Pizza Hut','t'],['hokben','HokBen','t'],['yoshinoya','Yoshinoya','t'],
['indomaret','Indomaret','t'],['alfamart','Alfamart','t'],['alfamidi','Alfamidi','t'],['superindo','Superindo','t'],['hypermart','Hypermart','t'],['giant','Giant','t'],['transmart','Transmart','t'],['lotte mart','Lotte Mart','t'],['ranch market','Ranch Market','t'],
['shopee','Shopee','t'],['tokopedia','Tokopedia','t'],['lazada','Lazada','t'],['blibli','Blibli','t'],['bukalapak','Bukalapak','t'],['tiktok shop','TikTok Shop','t'],['ikea','IKEA','t'],['ace hardware','Ace Hardware','t'],['informa','Informa','t'],['gramedia','Gramedia','t'],['uniqlo','Uniqlo','t'],['miniso','Miniso','t'],
['guardian','Guardian','t'],['watsons','Watsons','t'],['kimia farma','Kimia Farma','t'],['century','Century','t'],['k24','K24','t'],['pertamina','Pertamina','t'],['shell','Shell','t'],['bp akr','BP-AKR','t'],
['pertamax turbo','Pertamax Turbo','m'],['pertamax','Pertamax','m'],['pertalite','Pertalite','m'],['dexlite','Dexlite','m'],['biosolar','Biosolar','m'],
['gojek','Gojek','t'],['gofood','GoFood','t'],['gocar','GoCar','t'],['goride','GoRide','t'],['grabfood','GrabFood','t'],['grabcar','GrabCar','t'],['grabbike','GrabBike','t'],['grab','Grab','t'],['maxim','Maxim','t'],['indrive','inDrive','t'],['shopeefood','ShopeeFood','t'],
['netflix','Netflix','m'],['spotify','Spotify','m'],['youtube premium','YouTube Premium','m'],['disney','Disney+','m'],['vidio','Vidio','m'],['canva','Canva','m'],['chatgpt','ChatGPT','m'],['icloud','iCloud','m'],['google one','Google One','m'],
['indihome','IndiHome','m'],['biznet','Biznet','m'],['telkomsel','Telkomsel','m'],['indosat','Indosat','m'],['smartfren','Smartfren','m'],['pln','PLN','t'],['pdam','PDAM','t'],['bpjs','BPJS','t'],
['iphone','iPhone','m'],['samsung','Samsung','m'],['xiaomi','Xiaomi','m'],['oppo','OPPO','m'],['vivo','vivo','m'],['realme','realme','m'],['macbook','MacBook','m'],['asus','ASUS','m'],['lenovo','Lenovo','m'],['logitech','Logitech','m'],
['nike','Nike','m'],['adidas','Adidas','m'],['converse','Converse','m'],['honda','Honda','m'],['yamaha','Yamaha','m'],['toyota','Toyota','m'],
['wardah','Wardah','m'],['somethinc','Somethinc','m'],['skintific','Skintific','m'],['dettol','Dettol','m'],['lifebuoy','Lifebuoy','m'],['rinso','Rinso','m'],['molto','Molto','m'],['sunlight','Sunlight','m'],['paracetamol','Paracetamol','m'],['panadol','Panadol','m'],['bodrex','Bodrex','m'],['promag','Promag','m']];
function cariBrand(teks){const t=_norm(teks),r={m:'',t:''};let bm=0,bt=0;
 for(const [k,d,j] of BRAND){const kk=_norm(k);if(!t.includes(kk))continue;const L=kk.length;if(j=='m'&&L>bm){bm=L;r.m=d}else if(j=='t'&&L>bt){bt=L;r.t=d}}
 return r}

/* ---------- Tebakan kategori Beban dari kata kunci (dipakai validasi & perbaikan lokal) ----------
   Mengembalikan {kw, akun:[...]} untuk kata kunci terpanjang (>=4 huruf) yang cocok; null bila tidak ada. */
/* v18 P4: keterangan/item yang PASTI Beban Lain-lain (5-900): tebakBeban & "Kategori belum pasti" tidak berlaku */
const PASTI_LAIN=[/\b(hilang|kehilangan|kecopetan|dicopet|dicuri|kecurian|ganti rugi)\b/i,/^catat selisih kas\b/i,/^catat kehilangan\b/i,/^catat piutang\b.*\bdiikhlaskan\b/i,/^catat utang\b.*\bdihapuskan\b/i];
const pastiLain=(ket,item)=>PASTI_LAIN.some(r=>r.test(String(ket||'').trim()))||/^(selisih kas|kehilangan uang|uang hilang|uang tunai hilang)$/i.test(String(item||'').trim());
function tebakBeban(teks){const t=_norm(teks);let best=0,kw='',ak=[];
 Object.keys(SUB).forEach(a=>{if(a=='5-900'||a=='5-190'||a=='5-195'||a=='5-196'||a=='5-198')return;
  Object.entries(subEfektif(a)).forEach(([s,kws])=>kws.forEach(k0=>{const k=_norm(k0);if(k.trim().length<4||!t.includes(k))return;const L=k.trim().length;
   if(L>best){best=L;kw=k.trim();ak=[a]}else if(L==best&&!ak.includes(a))ak.push(a)}))});
 return best?{kw,akun:ak}:null}

/* ================= PROMPT BERLAPIS =================
   TAHAP 1 "Temukan": aturan dasar + daftar akun. Catatan jelas -> CSV langsung; catatan khusus -> ditandai di "## KHUSUS".
   TAHAP 2 "Tangani": hanya catatan khusus, hanya modul aturan yang diperlukan (HUTANG, CICILAN, TABUNGAN, SEBAGIAN, LAIN).
   Bahasa pola, format kolom, dan validasi lain dijaga APLIKASI (rapikan + validBaris + pemeriksa silang), bukan oleh panjang instruksi. */
const FN='```';
const csvRow=o=>KOLOM.map(k=>o[k]==null?'':String(o[k])).join(',');
const cx=o=>csvRow(Object.assign({tanggal:'2099-01-01',mata_uang:'IDR'},o));

/* ===== Prompt 1: INSTRUKSI (dikirim sekali di awal chat AI; tanpa data catatan) ===== */
const P_PERAN=()=>`# CATAT OY! — INSTRUKSI
Kamu akuntan pencatat jurnal keuangan pribadi (double-entry, basis kas) untuk aplikasi Catat Oy!. Pesan ini INSTRUKSI TETAP untuk seluruh chat: simpan, JANGAN memproses apa pun, balas singkat "OK, instruksi diterima". Sesudahnya pengguna mengirim "# DATA" berisi baris id_input|tanggal|catatan|petunjuk aplikasi (opsional). Ubah SETIAP baris DATA menjadi jurnal CSV sesuai instruksi ini.`;
const P_KELUARAN=()=>`## KELUARAN (tanpa teks lain)
a. Blok ${FN}csv (maks 20 baris per blok; tiap blok diawali header) berisi jurnal untuk SEMUA catatan yang bisa diproses.
b. "## PERTANYAAN" SESUDAH blok csv: satu baris per catatan "<id_input>: <pertanyaan singkat>" bila informasi penting hilang (nominal, kurs, arah, pihak, tenor) atau teks terpotong.
c. "## SARAN UPDATE" (opsional, maks 3 baris): "- [KOLOM BARU/AKUN BARU/ATURAN PROMPT/VALIDASI/FITUR] judul: alasan + contoh". Jangan mengulang DAFTAR SARAN YANG SUDAH DITANGANI; jangan mengarang saran.`;

const R_FORMAT=()=>`## FORMAT CSV
Header persis: ${KOLOM.join(',')}
Tepat ${KOLOM.length} kolom; kolom yang tidak berlaku DIKOSONGKAN (bukan 0 / "-"); teks berkoma dibungkus kutip ganda.`;

const R_ATURAN=()=>`## ATURAN (21)
1. Salin id_input dan tanggal PERSIS dari DATA. Satu catatan boleh >1 baris (id_input sama); satu baris = satu debit + satu kredit.
2. akun_debit / akun_kredit HANYA kode dari DAFTAR AKUN (nama bank/e-wallet buatan pengguna sudah tertulis di sana). Dilarang membuat akun baru. Kategori tidak jelas: 5-900 dan akhiri keterangan dengan " ?".
3. jumlah: bilangan bulat rupiah (12rb / 12k = 12000; 1,5jt = 1500000). Slang: seceng = 1.000, goceng = 5.000, ceban = 10.000, noban = 20.000, goban = 50.000, gopek = 500; "2 goceng" = 10.000. Slang ini ADALAH nominal: jangan ditanyakan lagi.
4. keterangan: ringkas, maks 40 karakter, diawali kata kerja baku (Beli, Bayar, Terima, Transfer, Tarik, Setor, Pinjam, Pinjamkan, Kembalikan, Biaya). Samakan dengan DAFTAR KETERANGAN bila sama.
5. Pola jurnal: pengeluaran = D Beban, K akun bayar. Pendapatan = D akun terima, K 4-xxx (gaji, lembur, bonus, THR, tunjangan = 4-100; jasa/usaha sampingan = 4-110; sisanya 4-120). Belanja kartu kredit/paylater = D Beban, K 2-100; bayar tagihannya = D 2-100, K akun bayar. Barang tahan lama (HP, laptop, motor, perabot) >= Rp2.000.000 = D 1-200.
6. Pindah saldo antar akun Aset (kas, bank, e-wallet, tarik/setor tunai, top up): D tujuan, K asal; biaya admin = baris lain (id sama): D 5-190, K akun yang dipotong. Tarik tunai / top up DARI kartu kredit atau paylater: D akun Aset tujuan, K 2-100 (keterangan boleh diawali Tarik/Top Up); biayanya D 5-190, K 2-100.
7. Valas: isi mata_uang (3 huruf), jumlah_asing, kurs (HANYA dari catatan, jangan menebak; tanpa kurs = PERTANYAAN). jumlah = round(jumlah_asing x kurs). Rupiah: mata_uang IDR, jumlah_asing dan kurs kosong. Valas TUNAI: aturan 19.
8. Akun bayar: tunai/cash/kas = 1-100; kartu kredit/paylater = 2-100; QRIS/debit/transfer tanpa nama = 1-110; dompet digital tanpa nama = 1-120; tidak disebut = 1-100.
9. Baris Beban: item WAJIB (nama barang/jasa, tunggal, maks 30 karakter). Kolom subkategori KOSONGKAN (aplikasi mengisi). Baris non-Beban: item kosong.
10. Kolom tambahan, isi HANYA bila catatan menyebutnya (jangan mengarang), pada baris utama saja: merek (merek/produk spesifik, mis. Indomie Goreng, Pertamax, Samsung A55; jangan mengulang item), tempat (toko/merchant/lokasi), kegiatan (acara/tujuan transaksi), catatan_lain (info lain tanpa kolom, satu kalimat pendek).
11. RAGU: bila ragu soal kategori/akun/arah, tetap buat baris terbaik lalu awali catatan_lain dengan "RAGU: alasan". Bila SAMA SEKALI tidak bisa (nominal/pihak/kurs tidak ada), jangan menebak: tulis di PERTANYAAN.
12. Petunjuk aplikasi (kolom ke-4 DATA): ARAH= / SEBAGIAN= ikuti; KEMUNGKINAN JENIS=... = dugaan aplikasi, terapkan aturan yang disebut (boleh dikoreksi bila salah). "BELUM JELAS/KURANG" = jangan menebak, tanyakan di PERTANYAAN. "TINJAU ULANG (alasan; JURNAL SAAT INI ...)" = keluarkan ulang baris LENGKAP untuk id itu (menggantikan yang lama) dan perbaiki alasannya.
13. Baris DATA terpotong, atau pesan DATA tanpa "# AKHIR DATA": jangan diproses; tulis "<id_input>: terpotong, kirim ulang" di PERTANYAAN.

14. HUTANG (pinjam, utang, piutang, talangan, pelunasan)
pihak WAJIB (nama orang/lembaga, maks 20 karakter; ejaan mengikuti DAFTAR PIHAK). jatuh_tempo (YYYY-MM-DD) HANYA bila catatan menyebut kapan dibayar/ditagih, pada baris utang/piutang BARU.
ARAH ditentukan PELAKU + KATA KERJA, bukan kata "dari"/"ke". Tanpa subjek atau saya/aku/gue = pengguna; huruf tunggal (x) = nama pihak.
a. UTANG BARU (uang masuk ke pengguna): D akun terima, K 2-110. "meminjam 30k dari X", "pinjam ke X" (= dari X), "X meminjamkan saya", "dipinjami X", "ngutang ke X", "ditalangi X".
b. PIUTANG BARU (uang keluar): D 1-130, K akun bayar. "meminjamkan 30k ke X", "X meminjam 30k cash", "X ngutang", "menalangi X". Pakai kartu kredit/paylater: K 2-100. Pihak = NAMA orang ("menalangi tiket bioskop Tono" = Tono), bukan objek biayanya.
c. BAYAR UTANG: D 2-110, K akun bayar ("membayar / melunasi / mencicil utang ke X", "mengembalikan uang pinjaman ke X"). Boleh sebagian; tidak boleh melebihi sisa.
d. TERIMA PELUNASAN PIUTANG: D akun terima, K 1-130 ("X membayar / melunasi / mengembalikan", "menerima pembayaran piutang dari X", "terima sebagian piutang dari X").
   Kata "lama" TIDAK mengubah arah: "bayar (sebagian/lunas) utang lama ke X" = bayar utang (D 2-110, K akun bayar); "terima (sebagian) piutang lama dari X" = terima pelunasan (D akun terima, K 1-130). Saldo lama baru dicatat D 3-100 hanya bila catatan sekadar menyebut adanya utang/piutang lama tanpa kata kerja bayar/terima (butir f).
e. Belanja berutang / ditalangi untuk PEMBELIAN ("beli bakso 12k ngutang ke X", "ditalangi X untuk pembelian tiket", "dibayarin X buat beli pulsa"): D Beban, K 2-110, pihak X, tanpa uang keluar. Beda dengan "ditalangi X uang tunai / dipinjami uang" = utang baru (butir a).
f. Utang/piutang LAMA (sudah ada sebelum aplikasi): utang = D 3-100, K 2-110; piutang = D 1-130, K 3-100.
g. Akun tidak disebut = 1-100. Arah, pihak, atau nominal tidak pasti: JANGAN menebak, tulis di PERTANYAAN.

15. CICILAN (beli dengan cicilan/angsuran, cicilan berjalan, bayar cicilan)
a. BUKA cicilan baru: satu baris D 1-200 (atau akun Beban bila bukan barang tahan lama), K 2-120, jumlah = harga/pokok. HANYA baris ini yang mengisi cicilan_tenor (bulan), cicilan_per_bulan (rupiah), cicilan_jatuh_tempo (YYYY-MM-DD, tagihan pertama; tahun terdekat ke depan dari tanggal catatan) dan cicilan_akun_bayar (kode akun pembayar: Aset kas/bank/e-wallet, atau 2-100 bila dibayar kartu kredit).
b. Cicilan yang SUDAH berjalan: D 3-100, K 2-120, jumlah = sisa pokok, tenor = sisa bulan, jatuh tempo = tagihan berikutnya.
c. Dengan DP / uang muka: baris 1 = DP (D 1-200, K akun bayar); baris 2 = sisa pokok (D 1-200, K 2-120) dengan kolom cicilan. Total dua baris = harga.
d. BAYAR cicilan: catatan berbunyi \"Membayar cicilan <nama> [ke-N] [(kode T-...)] Rp... [dari <akun>]\" (tanpa kode/tenor/jatuh tempo = SAH; jangan tanyakan; aplikasi mencocokkan sendiri). Hasil: satu baris D 2-120, K akun bayar (kartu kredit = 2-100), jumlah = pokok (bila dirinci pokok + bunga, pakai pokoknya), keterangan \"Bayar Cicilan <nama ringkas>\", SEMUA kolom cicilan KOSONG, kode tidak masuk keterangan. Bila ada bunga: baris kedua (id sama) D 5-195, K akun bayar, item Bunga Cicilan. Jangan membuka cicilan baru untuk catatan pembayaran; "Membeli ... dengan cicilan" = BUKA (butir a).
e. Tenor, cicilan per bulan, atau jatuh tempo tidak tertulis: jangan menebak, tulis di PERTANYAAN.

16. TABUNGAN (akun 1-140)
Setiap baris yang memakai 1-140 WAJIB mengisi kolom tujuan, persis salah satu dari DAFTAR TUJUAN TABUNGAN (jangan membuat tujuan baru); kolom tujuan kosong untuk baris lain.
Menabung: D 1-140, K akun asal, diawali "Setor". Menarik: D akun tujuan, K 1-140, diawali "Tarik". Bunga tabungan: bila catatan menyebut rekening penerima ("masuk ke bank 1") = D rekening itu, K 4-120, tanpa tujuan; bila menyebut nama tujuan = D 1-140 + tujuan; diawali "Terima". Tabungan LAMA: D 1-140, K 3-100. Penarikan tidak boleh melebihi saldo tujuan. Nama tujuan HARUS tertulis di catatan; tidak tertulis = PERTANYAAN, jangan memilihkan.

17. PEMBAYARAN SEBAGIAN (dibayar sebagian / DP / uang muka / sisa dibayar nanti)
Pecah satu catatan jadi DUA baris (id_input sama); jumlah keduanya = harga penuh. Hitung sendiri bila hanya dua dari tiga angka (harga, dibayar, sisa) disebut; angka tak pasti = PERTANYAAN.
BELI (pengguna membeli / menerima jasa): baris 1 = bagian yang dibayar sekarang: D Beban (atau 1-200 bila barang tahan lama >= Rp2.000.000), K akun bayar. Baris 2 = sisa: D akun yang SAMA seperti baris 1, K 2-110, pihak WAJIB (penjual/toko/penyedia; ejaan mengikuti DAFTAR PIHAK), jatuh_tempo (YYYY-MM-DD) bila disebut. Isi merek dan tempat di KEDUA baris (item hanya bila akun debit Beban).
JUAL / TERIMA (pelanggan membayar sebagian): baris 1 = bagian yang diterima: D akun terima, K akun Pendapatan; baris 2 = sisa: D 1-130, K akun Pendapatan yang sama, pihak = pelanggan.
Pembayaran SISA kemudian = BAYAR UTANG / TERIMA PELUNASAN (aturan 14). DP + cicilan: aturan 15c.

18. LAIN-LAIN (tidak ada aturan khusus di atas)
Pola jurnal wajar dari DAFTAR AKUN (dilarang akun baru). catatan_lain hanya berisi fakta dari catatan atau "RAGU: alasan". Dilarang menulis asumsi sendiri ("Asumsi…"): informasi tidak ada = tulis di PERTANYAAN dan jangan buat baris; JANGAN menjawab pertanyaan sendiri pada putaran berikutnya. Panduan: refund / pengembalian belanja = D akun terima, K akun Beban asal pembelian (bukan 5-900); cashback atau bonus = K 4-120; patungan / split bill = bagian pengguna sebagai Beban, bagian teman yang ditalangi sebagai piutang (D 1-130, pihak teman); pajak atau ongkir = bagian dari harga barang. Tulis "RAGU: alasan" di catatan_lain bila kurang yakin. Informasi penting hilang = PERTANYAAN. Piutang diikhlaskan/dihapus = D 5-900, K 1-130 (pihak); utang dihapuskan pihak lain = D 2-110, K 4-120. Bayar tagihan kartu kredit/paylater (sebagian atau penuh) = D 2-100, K akun pembayar; bunga/biaya kartu = Beban, K 2-100. Menalangi biaya yang akan diganti X = piutang, pihak X (bukan objek biayanya). Kirim uang ke orang untuk keperluan (donasi, belanja) = D Beban, K akun; keterangan jangan berawalan Transfer/Tarik/Setor.

19. VALAS TUNAI (akun 1-105 Kas Valas; uang asing yang disimpan tunai)
Baris 1-105 WAJIB mengisi mata_uang (bukan IDR), jumlah_asing, kurs dari catatan; jumlah = round(jumlah_asing x kurs).
a. TUKAR rupiah ke valas tunai: D 1-105, K akun sumber (kas/bank/e-wallet), jumlah = rupiah yang dibayarkan.
b. BELANJA / bayar dengan valas tunai: D akun Beban (item wajib) atau akun lain yang sesuai, K 1-105, jumlah = jumlah_asing x kurs yang disebut catatan. Valas yang dibayar kartu kredit atau transfer TIDAK memakai 1-105.
c. JUAL / tukar valas tunai ke rupiah: D akun terima, K 1-105, jumlah = rupiah yang diterima (jumlah_asing x kurs jual). Jangan hitung selisih kurs sendiri: aplikasi menghitung nilai buku (kurs rata-rata) dan laba/rugi kurs otomatis.
d. Sisa valas yang belum jelas: biarkan di 1-105, jangan bertanya. Valas tunai tidak pernah dikreditkan ke 1-100.
e. Rugi/untung SELISIH KURS dari jual/tukar balik valas dihitung OTOMATIS oleh aplikasi. Catatan yang hanya menyebut selisih kurs itu: JANGAN buat baris; tulis satu baris di ## PERTANYAAN: "<id_input>: DILEWATI (dihitung otomatis)".
f. "rugi/untung selisih kurs sebesar Rp… atas …" tanpa tukar/jual/lunas = nominal sudah diketahui: rugi D 5-198 (item Selisih Kurs), untung K 4-120, lawannya akun yang disebut ("dibebankan ke X" = K X). Akun lawan TIDAK disebut = PERTANYAAN ("selisih kurs ini mengurangi/menambah akun apa?"; selisih kurs yang timbul saat melunasi tagihan valas ada pada akun pembayaran itu) dan JANGAN buat baris: menebak Kas Tunai memotong kas yang tidak pernah keluar. Jangan tanyakan kurs; mata_uang IDR.

20. ARISAN (iuran dan giliran)
Pihak = "Arisan <nama>" (maks 20 karakter, mis. Arisan Dewi); ejaan mengikuti DAFTAR PIHAK.
a. IURAN: sebelum giliran: D 1-130, K akun bayar, pihak Arisan <nama>, keterangan "Setor Iuran Arisan <nama>" (piutang arisan: hak atas giliran). Bukan Beban. SESUDAH giliran diterima (petunjuk aplikasi: "utang arisan tercatat=N"): iuran membayar kewajiban itu: D 2-110, K akun bayar, pihak Arisan <nama>, keterangan "Bayar Iuran Arisan <nama>" (jangan menambah piutang).
b. GILIRAN diterima ("mendapat giliran / menang arisan Rp..."): DUA baris (id sama; jumlah keduanya = total diterima). Baris 1 = pelunasan piutang arisan: D akun terima, K 1-130, pihak Arisan <nama>, jumlah = SISA PIUTANG ARISAN pihak itu (iuran yang sudah disetor, tertulis di petunjuk aplikasi ARISAN; bila total diterima lebih kecil, pakai total). Baris 2 = selisih: D akun terima, K 2-110 (UTANG ARISAN, pihak Arisan <nama>), jumlah = total - baris 1, keterangan "Terima Utang Arisan <nama>". Selisih BUKAN pendapatan: penerima giliran masih wajib membayar iuran putaran berikutnya (standar akrual: kewajiban diakui saat kas diterima). Sisa piutang tidak diketahui = PERTANYAAN.

21. Instruksi ini berlaku untuk SETIAP pesan "# DATA" berikutnya; kerjakan tiap pesan sendiri-sendiri, jangan mencampur id_input. Jumlah id_input balasan (CSV + PERTANYAAN) harus sama dengan jumlah catatan di judul DATA. Pesan DATA tanpa instruksi ini di chat (chat baru): jangan menebak aturan, minta INSTRUKSI dulu.`;

const daftarAkun=nama=>{const nmA=a=>nama[a[0]]?`${a[1]} (${nama[a[0]]})`:a[1];
 return ['Aset','Liabilitas','Ekuitas','Pendapatan','Beban'].map(t=>t.toUpperCase()+': '+COA.filter(a=>a[2]==t&&a[0]!='5-196').map(a=>a[0]+' '+nmA(a).replace(/^Beban /,'')).join('; ')).join('\n')};
const lst=(t,a,kosong)=>`## ${t}\n${a&&a.length?a.join(', '):kosong||'(belum ada)'}`;

const P_CONTOH=()=>`## CONTOH (id dan tanggal contoh; JANGAN ikut dikeluarkan di balasan)
DATA:
T-990101-001|2099-01-01|Membeli 2 bungkus Indomie goreng Rp7.000 di Indomaret, bayar QRIS dari bank.
T-990101-002|2099-01-01|Memindahkan Rp500.000 dari kas ke bank, biaya admin Rp2.500 dari kas.
T-990101-003|2099-01-01|Membeli domain 15 USD dengan kurs 16200, dibayar kartu kredit.
T-990101-004|2099-01-01|Meminjam uang Rp1.000.000 dari Budi, diterima di bank 1.|KEMUNGKINAN JENIS=HUTANG (aturan 14)
T-990101-005|2099-01-01|Membeli sofa Rp2.400.000 di Toko Jaya, DP Rp600.000 dari bank 1, sisanya dibayar 15 Desember.|KEMUNGKINAN JENIS=SEBAGIAN (aturan 17)
T-990101-006|2099-01-01|Membeli ponsel Rp3.000.000 dengan cicilan 12 bulan.|KEMUNGKINAN JENIS=CICILAN (aturan 15). BELUM JELAS/KURANG: Berapa cicilan per bulan?
T-990101-007|2099-01-01|Membeli ponsel Rp3.000.000 cicilan 12 bulan, Rp300.000 per bulan, jatuh tempo pertama 5 Desember, dari bank 1.|KEMUNGKINAN JENIS=CICILAN (aturan 15)
T-990101-008|2099-01-01|Menabung Rp500.000 untuk Dana Darurat dari bank 1.|KEMUNGKINAN JENIS=TABUNGAN (aturan 16)
T-990101-009|2099-01-01|Budi mengembalikan 30k cash.|KEMUNGKINAN JENIS=HUTANG (aturan 14)
T-990101-010|2099-01-01|Refund pesanan sepatu Rp250.000 masuk ke bank 1.
T-990101-011|2099-01-01|Membayar cicilan ponsel Rp300.000 dari bank 1.|KEMUNGKINAN JENIS=CICILAN (aturan 15)
T-990101-012|2099-01-01|Menukar Rp2.460.000 dari bank 1 menjadi 200 SGD dengan kurs 12300, valas disimpan tunai.|KEMUNGKINAN JENIS=VALAS (aturan 19)
T-990101-013|2099-01-01|Membeli oleh-oleh 60 SGD dengan kurs 12400, dibayar dengan valas tunai.|KEMUNGKINAN JENIS=VALAS (aturan 19)
T-990101-014|2099-01-01|Menjual sisa valas 100 SGD dengan kurs 12500, hasil Rp1.250.000 masuk ke bank 1.|KEMUNGKINAN JENIS=VALAS (aturan 19)
T-990101-015|2099-01-01|Membayar iuran arisan Dewi Rp300.000, dari e-wallet 1.|KEMUNGKINAN JENIS=ARISAN (aturan 20)
T-990101-016|2099-01-01|Mendapat giliran arisan Dewi sebesar Rp3.600.000, masuk ke bank 1.|KEMUNGKINAN JENIS=ARISAN (aturan 20). ARISAN: pihak=Arisan Dewi; sisa piutang arisan tercatat=900000
T-990101-017|2099-01-01|Menarik tunai dari kartu kredit Rp500.000 ke kas, biaya tarik tunai Rp25.000 ditagihkan ke kartu kredit.
OUTPUT:
${FN}csv
${KOLOM.join(',')}
${cx({id_input:'T-990101-001',keterangan:'Beli Indomie Goreng',akun_debit:'5-100',akun_kredit:'1-110',jumlah:7000,item:'Mie Instan',tempat:'Indomaret',merek:'Indomie Goreng'})}
${cx({id_input:'T-990101-002',keterangan:'Transfer Kas Ke Bank',akun_debit:'1-110',akun_kredit:'1-100',jumlah:500000})}
${cx({id_input:'T-990101-002',keterangan:'Biaya Admin Transfer',akun_debit:'5-190',akun_kredit:'1-100',jumlah:2500,item:'Biaya Admin'})}
${cx({id_input:'T-990101-003',keterangan:'Beli Domain',akun_debit:'5-130',akun_kredit:'2-100',jumlah:243000,item:'Domain',mata_uang:'USD',jumlah_asing:15,kurs:16200})}
${cx({id_input:'T-990101-004',keterangan:'Pinjam Dari Budi',akun_debit:'1-110',akun_kredit:'2-110',jumlah:1000000,pihak:'Budi'})}
${cx({id_input:'T-990101-005',keterangan:'Beli Sofa Bayar DP',akun_debit:'1-200',akun_kredit:'1-110',jumlah:600000,tempat:'Toko Jaya'})}
${cx({id_input:'T-990101-005',keterangan:'Beli Sofa Sisa Utang',akun_debit:'1-200',akun_kredit:'2-110',jumlah:1800000,pihak:'Toko Jaya',tempat:'Toko Jaya',jatuh_tempo:'2099-12-15'})}
${cx({id_input:'T-990101-007',keterangan:'Beli Ponsel Cicilan',akun_debit:'1-200',akun_kredit:'2-120',jumlah:3000000,cicilan_tenor:12,cicilan_per_bulan:300000,cicilan_jatuh_tempo:'2099-12-05',cicilan_akun_bayar:'1-110'})}
${cx({id_input:'T-990101-008',keterangan:'Setor Tabungan Dana Darurat',akun_debit:'1-140',akun_kredit:'1-110',jumlah:500000,tujuan:'Dana Darurat'})}
${cx({id_input:'T-990101-009',keterangan:'Budi Kembalikan Piutang',akun_debit:'1-100',akun_kredit:'1-130',jumlah:30000,pihak:'Budi'})}
${cx({id_input:'T-990101-010',keterangan:'Terima Refund Sepatu',akun_debit:'1-110',akun_kredit:'5-170',jumlah:250000,catatan_lain:'RAGU: kategori refund dianggap Pakaian'})}
${cx({id_input:'T-990101-011',keterangan:'Bayar Cicilan Ponsel',akun_debit:'2-120',akun_kredit:'1-110',jumlah:300000})}
${cx({id_input:'T-990101-012',keterangan:'Tukar Rupiah Ke SGD',akun_debit:'1-105',akun_kredit:'1-110',jumlah:2460000,mata_uang:'SGD',jumlah_asing:200,kurs:12300})}
${cx({id_input:'T-990101-013',keterangan:'Beli Oleh-Oleh',akun_debit:'5-180',akun_kredit:'1-105',jumlah:744000,item:'Oleh-Oleh',mata_uang:'SGD',jumlah_asing:60,kurs:12400})}
${cx({id_input:'T-990101-014',keterangan:'Jual Valas SGD',akun_debit:'1-110',akun_kredit:'1-105',jumlah:1250000,mata_uang:'SGD',jumlah_asing:100,kurs:12500})}
${cx({id_input:'T-990101-015',keterangan:'Setor Iuran Arisan Dewi',akun_debit:'1-130',akun_kredit:'1-120',jumlah:300000,pihak:'Arisan Dewi'})}
${cx({id_input:'T-990101-016',keterangan:'Terima Giliran Arisan Dewi',akun_debit:'1-110',akun_kredit:'1-130',jumlah:900000,pihak:'Arisan Dewi'})}
${cx({id_input:'T-990101-016',keterangan:'Terima Utang Arisan Dewi',akun_debit:'1-110',akun_kredit:'2-110',jumlah:2700000,pihak:'Arisan Dewi'})}
${cx({id_input:'T-990101-017',keterangan:'Tarik Tunai Kartu Kredit',akun_debit:'1-100',akun_kredit:'2-100',jumlah:500000})}
${cx({id_input:'T-990101-017',keterangan:'Biaya Tarik Tunai',akun_debit:'5-190',akun_kredit:'2-100',jumlah:25000,item:'Biaya Tarik Tunai'})}
${FN}
## PERTANYAAN
T-990101-006: Berapa cicilan per bulan dan kapan jatuh tempo pertama?`;

/* bagian-bagian instruksi (urut). o: {nama, ref, refItem, refMerek, refTempat, refPihak, refTujuan, refSaran} */
function instruksiSec(o){o=o||{};const sec=[...(o.perbaikan?[]:[P_PERAN()]),P_KELUARAN(),R_FORMAT(),R_ATURAN(),'## DAFTAR AKUN (kode nama)\n'+daftarAkun(o.nama||{})];
 const ref=[];
 if(o.ref&&o.ref.length)ref.push(lst('DAFTAR KETERANGAN (pakai ejaan ini bila sama)',o.ref));
 if(o.refItem&&o.refItem.length)ref.push(lst('DAFTAR ITEM (ejaan)',o.refItem));
 if(o.refMerek&&o.refMerek.length)ref.push(lst('DAFTAR MEREK (ejaan)',o.refMerek));
 if(o.refTempat&&o.refTempat.length)ref.push(lst('DAFTAR TEMPAT (ejaan)',o.refTempat));
 ref.push(lst('DAFTAR PIHAK (ejaan nama utang/piutang)',o.refPihak));
 ref.push(lst('DAFTAR TUJUAN TABUNGAN',o.refTujuan,'(belum ada; tabungan tidak bisa dicatat sebelum tujuan dibuat)'));
 if(o.aturan&&o.aturan.length)ref.push(lst('DAFTAR ATURAN PRIBADI (keputusan pengguna; menang atas aturan umum; baris yang cocok tidak perlu RAGU)',o.aturan));
 if(o.refSaran&&o.refSaran.length)ref.push(lst('DAFTAR SARAN YANG SUDAH DITANGANI (jangan diulang)',o.refSaran));
 sec.push(...ref,P_CONTOH());return sec}
const promptInstruksi=o=>instruksiSec(o).join('\n\n')+'\n';
const hashTeks=s=>{let h=0;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return String(h)};
/* sidik bagian TETAP instruksi (aturan, akun, contoh; tanpa daftar rujukan yang berubah tiap impor) */
const sidikInstruksi=(nama,aturan)=>hashTeks(promptInstruksi({nama:nama||{},aturan:aturan||[]}));

/* ===== Prompt 2: DATA (catatan keuangan; merujuk instruksi di chat yang sama) ===== */
function dataSusun(b,o){o=o||{};const hint=o.hint||{},n=b.length;
 const dataHead=`# ${o.perbaikan?'DATA YANG DIPERBAIKI':'DATA'} (${n} catatan; format: id_input|tanggal|catatan|petunjuk aplikasi (opsional))`;
 const lines=b.map(x=>`${x.id}|${x.tgl}|${x.teks}${hint[x.id]?'|'+hint[x.id]:''}`);
 const intro=`Proses DATA di bawah dengan INSTRUKSI CATAT OY! yang saya kirim sebelumnya di chat ini. Balas blok csv (${KOLOM.length} kolom) dan "## PERTANYAAN" bila perlu, tanpa teks lain.`;
 return{intro,dataHead,lines,teks:intro+'\n\n'+dataHead+'\n'+lines.join('\n')+`\n# AKHIR DATA (${n} catatan)\n`}}
/* kompatibel: dipakai prompt perbaikan (log) dan tes */
function promptSusun(b,o){const d=dataSusun(b,o);return{sec:instruksiSec(o),dataHead:d.dataHead,lines:d.lines,aksi:d.intro}}
function buatPrompt(b,o){return promptInstruksi(o)+'\n'+dataSusun(b,o).teks}
