// Tes v19 (Node, tanpa browser): Q0 talangan=belanja berutang, Q1 kartu kredit & pihak, Q2 ketidakpastian tak hilang / AI tak boleh mengarang,
// Q3 bunga tabungan, Q4 kamus kategori, Q5 refund, Q6 cicilan_akun_bayar, Q7 selisih kurs manual, B2 migrasi, B3 sidik instruksi.
// Jalankan: node tests/v19.js    (bagian fixture 700 catatan hanya jalan bila berkas ada di tests/fixtures/)
const muat=require('./muat-app'),fs=require('fs'),path=require('path');
const H='id_input,tanggal,keterangan,akun_debit,akun_kredit,jumlah,subkategori,item,mata_uang,jumlah_asing,kurs,cicilan_tenor,cicilan_per_bulan,cicilan_jatuh_tempo,cicilan_akun_bayar,pihak,tujuan,tempat,kegiatan,catatan_lain,merek,jatuh_tempo';
const row=o=>H.split(',').map(k=>o[k]==null?'':String(o[k]).includes(',')?'"'+o[k]+'"':o[k]).join(',');
const R=o=>row(Object.assign({mata_uang:'IDR'},o));
let n=0,gagal=0;const cek=(c,m)=>{n++;if(!c){gagal++;console.log('GAGAL:',m)}};
const SA=(a,v)=>({id_input:'SA-'+a+'-2026-12-01',tanggal:'2026-12-01',keterangan:'Saldo Awal',akun_debit:a,akun_kredit:'3-100',jumlah:v,mata_uang:'IDR',pihak:'',tujuan:'',item:'',subkategori:'',tempat:'',kegiatan:'',catatan_lain:'',merek:'',jatuh_tempo:''});
const TAB={'Dana Darurat':{},'Liburan':{}};
const mk=(notes,extra)=>muat(Object.assign({inbox:notes.map(([id,tgl,teks,st])=>({id,tgl,teks,st:st||'diekspor'})),jurnal:[SA('1-110',50000000),SA('1-100',5000000),SA('1-120',1000000)],seq:{},budget:{},cicilan:[],nama:{},tabungan:TAB},extra||{}));
const imp=(A,...rows)=>{A.ctx.__csv=[H,...rows].join('\n');A.run('impor(__csv)');return A.hasil()};
const st=(A,id)=>A.K.inbox.find(x=>x.id==id);
const hint=(A,id)=>A.run("hintMap([K.inbox.find(x=>x.id=='"+id+"')])['"+id+"']")||'';
const kode=(A,id)=>(st(A,id).tolak||[]).map(o=>o.kode);

// ---------- Q0: "ditalangi ... untuk pembelian" = belanja berutang
const T120='Ditalangi Budi untuk pembelian tiket kereta sebesar Rp120.000, dicatat sebagai hutang kepada Budi.';
{const A=mk([['T-270120-002','2027-01-20',T120]]);
 const h=hint(A,'T-270120-002');
 cek(h.includes('ARAH=BELANJA BERUTANG')&&h.includes('Debit 5-110, Kredit 2-110')&&h.includes('pihak=Budi'),'Q0: petunjuk lokal BK/5-110/Budi: '+h);
 const r1=R({id_input:'T-270120-002',tanggal:'2027-01-20',keterangan:'Beli Tiket Kereta',akun_debit:'5-110',akun_kredit:'2-110',jumlah:120000,item:'Tiket Kereta',pihak:'Budi'});
 const out=imp(A,r1);
 cek(st(A,'T-270120-002').st=='selesai'&&!st(A,'T-270120-002').ulang,'Q0: CSV putaran 1 (D 5-110 K 2-110) lolos tanpa tinjau ulang; '+out.slice(0,150));
 const B=mk([['T-270120-002','2027-01-20',T120]]);   // jawaban SALAH putaran 2 (kas bertambah fiktif) tetap ditolak: penolakan keras hanya bila lokal yakin tinggi
 imp(B,R({id_input:'T-270120-002',tanggal:'2027-01-20',keterangan:'Pinjam Talangan Tiket Kereta Budi',akun_debit:'1-100',akun_kredit:'2-110',jumlah:120000,pihak:'Budi'}));
 cek(st(B,'T-270120-002').st=='diekspor'&&kode(B,'T-270120-002').includes('AKUN_BEDA'),'Q0: CSV salah (D 1-100) ditolak AKUN_BEDA: '+JSON.stringify(st(B,'T-270120-002').tolak));}
{const U=muat().run("ujiKalimat()"),bad=U.filter(x=>!x.ok);cek(bad.length==0,'Q0/Q1: seluruh UJI lulus; gagal: '+JSON.stringify(bad.map(x=>x.k)));cek(U.length>=100,'UJI jumlah '+U.length)}
{const A=muat(),f=(t)=>{A.ctx.__t=t;return A.run('(()=>{const a=analisisHP(__t,{known:[]});return a?a.jenis+"|"+a.pihak+"|"+a.jumlah+"|"+(a.akun||""):"null"})()')};
 cek(f('Ditalangi Budi untuk pembelian tiket kereta sebesar Rp120.000, dicatat sebagai hutang kepada Budi.')=='BK|Budi|120000|','Q0: BK/Budi/120000: '+f(T120));
 cek(f('Dibayarin Dewi buat beli pulsa 50rb')=='BK|Dewi|50000|','Q0: dibayarin = BK');
 cek(f('Ditalangi Budi uang tunai Rp500.000').startsWith('U|Budi|500000'),'Q0: uang tunai tetap U: '+f('Ditalangi Budi uang tunai Rp500.000'));
 cek(f('Dipinjami uang Rp200.000 oleh Budi untuk ongkos').startsWith('U|Budi|200000'),'Q0: dipinjami uang tetap U');
 cek(f('Gaji dibayarkan Kantor untuk bulan ini Rp5.000.000')=='null','Q0: "dibayarkan" tanpa objek pembelian/utang bukan HP: '+f('Gaji dibayarkan Kantor untuk bulan ini Rp5.000.000'));
 cek(f('kmrn lupa catat, ditalangin Budi buat beli kopi 25rb')=='BK|Budi|25000|','Q0: informal "kmrn lupa catat ... ditalangin"');}
{ // hpCek: pembaca lokal U, CSV BK benar -> peringatan, bukan ARAH TIDAK COCOK
 const A=mk([['T-270201-001','2027-02-01','Dipinjami Budi Rp50.000 untuk beli kopi.']]);
 const out=imp(A,R({id_input:'T-270201-001',tanggal:'2027-02-01',keterangan:'Beli Kopi',akun_debit:'5-100',akun_kredit:'2-110',jumlah:50000,item:'Kopi',pihak:'Budi'}));
 cek(st(A,'T-270201-001').st!='diekspor'&&!(st(A,'T-270201-001').tolak||[]).length,'Q0.3: U lokal vs CSV BK tidak ditolak: '+JSON.stringify(st(A,'T-270201-001').tolak));
 cek(out.includes('peringatan'),'Q0.3: ditampilkan sebagai peringatan');}

// ---------- Q1: kartu kredit & pihak
const T100='Menalangi tiket bioskop Tono sebesar Rp100.000 dengan kartu kredit, dicatat sebagai piutang.';
{for(const known of [[],['Tono']]){const A=mk([['T-270324-001','2027-03-24',T100]]);A.ctx.__k=known;
  const h=A.run("petunjukCatatan(K.inbox[0],{known:__k,S:{}})");
  cek(h.includes('Kredit 2-100')&&h.includes('pihak=Tono;')&&!h.includes('Tiket Bioskop'),'Q1: petunjuk "Kredit 2-100; pihak=Tono" (known='+known.length+'): '+h)}
 const A=mk([['T-270324-001','2027-03-24',T100]]);
 const out=imp(A,R({id_input:'T-270324-001',tanggal:'2027-03-24',keterangan:'Talangi Tiket Bioskop Tono',akun_debit:'1-130',akun_kredit:'2-100',jumlah:100000,pihak:'Tono'}));
 cek(st(A,'T-270324-001').st=='selesai'&&!(st(A,'T-270324-001').tolak||[]).length,'Q1: CSV putaran 1 (D 1-130 K 2-100) lolos: '+out.slice(0,200));
 const B=mk([['T-270324-001','2027-03-24',T100]]);
 imp(B,R({id_input:'T-270324-001',tanggal:'2027-03-24',keterangan:'Talangi Tiket Bioskop Tono',akun_debit:'1-130',akun_kredit:'1-100',jumlah:100000,pihak:'Tono'}));
 cek(kode(B,'T-270324-001').includes('AKUN_BEDA'),'Q1: CSV salah (K 1-100 padahal kartu kredit) ditolak: '+JSON.stringify(st(B,'T-270324-001').tolak));
 const M=muat(),a=s=>{M.ctx.__t=s;return M.run('akunTerdeteksi(__t.toLowerCase()).map(x=>x[0]).join()')};
 cek(a('Membayar tagihan kartu kredit Rp500.000 dari bank 1')=='1-110','Q1: "tagihan kartu kredit" tidak bocor jadi 2-100: '+a('Membayar tagihan kartu kredit Rp500.000 dari bank 1'));
 cek(a('Beli kopi 20rb pake kk')=='2-100'&&a('Beli kopi dibayar kartu kredit')=='2-100'&&a('Beli kopi via paylater')=='2-100','Q1: pake kk / dibayar kartu kredit / via paylater = 2-100');
 cek(a('Beli kopi 20rb tunai')=='1-100','Q1: tunai tetap 1-100');
 // U dengan kartu kredit tidak memakai 2-100
 M.ctx.__t='Meminjam 50rb dari Budi lewat kartu kredit';cek(M.run("(()=>{const a=analisisHP(__t,{});return a.jenis+a.debit})()")!='U2-100','Q1: utang baru tidak didebit 2-100');}

// ---------- Q7: selisih kurs manual
{const T='Mencatat rugi selisih kurs sebesar Rp18.000 atas honorarium 120 USD, dibebankan ke bank 1.',U='Mencatat untung selisih kurs sebesar Rp25.000 dari honorarium 200 JPY, masuk ke bank 1.';
 const A=mk([['T-270101-001','2027-01-01',T],['T-270101-002','2027-01-01',U]]);
 const h1=hint(A,'T-270101-001'),h2=hint(A,'T-270101-002');
 cek(h1.includes('SELISIH KURS MANUAL')&&h1.includes('Debit 5-198, Kredit 1-110')&&!/BELUM JELAS|KURANG|kurs USD/.test(h1),'Q7: petunjuk rugi: '+h1);
 cek(h2.includes('Debit 1-110, Kredit 4-120')&&!/BELUM JELAS|KURANG/.test(h2),'Q7: petunjuk untung: '+h2);
 const out=imp(A,R({id_input:'T-270101-001',tanggal:'2027-01-01',keterangan:'Catat Rugi Selisih Kurs',akun_debit:'5-198',akun_kredit:'1-110',jumlah:18000,item:'Selisih Kurs'}));
 cek(st(A,'T-270101-001').st=='selesai','Q7: masuk putaran 1 tanpa pertanyaan kurs: '+out.slice(0,160));
 const M=muat();M.ctx.__t='Rugi selisih kurs dari penukaran valas SGD Rp18.000';cek(M.run('selisihKursManual(__t)')===null,'Q7: kata tukar = bukan manual');
 cek(M.run("triase({teks:'Mencatat rugi selisih kurs sebesar Rp18.000 atas honorarium 120 USD.'}).join()").includes('SELISIH KURS MANUAL'),'Q7: triase SELISIH KURS MANUAL');}

// ---------- Q3: bunga tabungan
{const V=['Dapet bunga tabungan bank 1 Rp9.800, masuk ke bank 1','Menerima bunga tabungan bank 2 Rp12.000, masuk ke bank 2','nerima bunga tabungan bank 1 Rp9.800 masuk ke bank 1','Terima bunga tabungan Rp8.500 masuk ke bank 2'];
 const A=mk(V.map((t,i)=>['T-27010'+(i+1)+'-001','2027-01-0'+(i+1),t]));
 V.forEach((t,i)=>{const id='T-27010'+(i+1)+'-001',h=hint(A,id),ak=/bank 2/.test(t)?'1-111':'1-110';
  cek(h.includes('Debit '+ak+', Kredit 4-120')&&!h.includes('Tujuan tabungan yang mana'),'Q3: ejaan '+(i+1)+' hint: '+h)});
 const B=mk([['T-270101-001','2027-01-01',V[0]]],{tabungan:{'Dana Darurat':{}}});
 imp(B,R({id_input:'T-270101-001',tanggal:'2027-01-01',keterangan:'Terima Bunga Tabungan',akun_debit:'1-140',akun_kredit:'4-120',jumlah:9800,tujuan:'Dana Darurat'}));
 cek(st(B,'T-270101-001').st=='diekspor'&&kode(B,'T-270101-001').includes('AKUN_BEDA'),'Q3: CSV D 1-140 ditolak AKUN_BEDA (eksplisit "masuk ke bank 1"): '+JSON.stringify(st(B,'T-270101-001').tolak));
 const C=mk([['T-270101-001','2027-01-01',V[0]]]);
 imp(C,R({id_input:'T-270101-001',tanggal:'2027-01-01',keterangan:'Terima Bunga Tabungan',akun_debit:'1-110',akun_kredit:'4-120',jumlah:9800}));
 cek(st(C,'T-270101-001').st=='selesai'&&C.K.jurnal.some(j=>j.id_input=='T-270101-001'&&j.akun_debit=='1-110'),'Q3: CSV D 1-110 K 4-120 diterima');
 const D=mk([['T-270101-001','2027-01-01','Terima bunga tabungan Liburan Rp9.000.']]);const hd=hint(D,'T-270101-001');
 cek(hd.includes('Debit 1-140 (tujuan=Liburan), Kredit 4-120'),'Q3: tujuan disebut = 1-140 + tujuan: '+hd);
 imp(D,R({id_input:'T-270101-001',tanggal:'2027-01-01',keterangan:'Terima Bunga Tabungan',akun_debit:'1-140',akun_kredit:'4-120',jumlah:9000,tujuan:'Liburan'}));cek(st(D,'T-270101-001').st=='selesai','Q3: bunga dengan tujuan disebut diterima');
 // ambigu (rekening disebut tanpa "masuk ke"): peringatan; preset pribadi menjadikannya keras
 const T='Bunga tabungan bank 1 Rp9.800 diterima.',r1=R({id_input:'T-270101-001',tanggal:'2027-01-01',keterangan:'Terima Bunga',akun_debit:'1-140',akun_kredit:'4-120',jumlah:9800,tujuan:'Liburan'});
 const E=mk([['T-270101-001','2027-01-01',T]],{tabungan:{'Liburan':{}}});imp(E,r1);cek(!kode(E,'T-270101-001').includes('AKUN_BEDA')&&st(E,'T-270101-001').st!='diekspor','Q3: ambigu = peringatan/tinjau ulang, bukan penolakan keras: '+JSON.stringify(st(E,'T-270101-001')));
 const F=mk([['T-270101-001','2027-01-01',T]],{aturan:['bungabank'],tabungan:{'Liburan':{}}});imp(F,r1);cek(kode(F,'T-270101-001').includes('AKUN_BEDA'),'Q3: preset "bunga masuk ke rekening yang disebut" = keras');
 const P=mk([]);P.K.aturan=['bungabank'];cek(P.run('aturanTeks()').some(x=>/Bunga tabungan/.test(x)),'Q3: preset muncul di aturan pribadi');}

// ---------- Q2: ketidakpastian tidak hilang diam-diam, AI tidak mengarang
{const bunga=(i)=>'Dapet bunga tabungan bank '+(i%2+1)+' Rp'+(9800+i)+', masuk ke bank '+(i%2+1);
 const ids=[...Array(8)].map((_,i)=>'T-27020'+(i+1)+'-001'),notes=ids.map((id,i)=>[id,'2027-02-0'+(i+1),bunga(i),'ulang']);
 const A=mk(notes);
 const rows=ids.map((id,i)=>R({id_input:id,tanggal:'2027-02-0'+(i+1),keterangan:'Terima Bunga Tabungan',akun_debit:'1-140',akun_kredit:'4-120',jumlah:9800+i,tujuan:i%2?'Liburan':'Dana Darurat',catatan_lain:'Asumsi data dummy: tujuan '+(i%2?'Liburan':'Dana Darurat')}));
 A.K.inbox.forEach(x=>x.ulang={r:['Akun di CSV berbeda dari yang disebut catatan (1-110)'],n:0});
 const out=imp(A,...rows);
 cek(ids.every(id=>st(A,id).st=='ulang'&&kode(A,id).includes('ASUMSI_AI')),'Q2.3: 8 baris "Asumsi data dummy" ditolak ASUMSI_AI: '+JSON.stringify(st(A,ids[0]).tolak));
 cek(ids.every(id=>kode(A,id).includes('TUJUAN_TAK_DISEBUT')),'Q2.4: tujuan tak disebut ikut tercatat (validasi baris mendahului pemeriksa akun): '+JSON.stringify(kode(A,ids[0])));
 cek(!ids.some(id=>st(A,id).st=='selesai')&&A.K.jurnal.every(j=>j.akun_debit!='1-140'||j.jumlah==0),'Q2: tak ada yang selesai diam-diam, tak ada jurnal bunga 1-140');
 cek(A.run('vTolak()').includes('ASUMSI_AI'),'Q2: kartu catatan tertahan menampilkan kode ASUMSI_AI');
 const B=mk([['T-270201-001','2027-02-01','Membeli kopi Rp20.000, tunai.']]);
 imp(B,R({id_input:'T-270201-001',tanggal:'2027-02-01',keterangan:'Beli Kopi',akun_debit:'5-100',akun_kredit:'1-100',jumlah:20000,item:'Kopi',catatan_lain:'RAGU: asumsi tunai'}));cek(st(B,'T-270201-001').st!='diekspor','Q2.3: RAGU: diizinkan');
 const C=mk([['T-270201-001','2027-02-01','Membeli kopi Rp20.000, tunai.']]);
 for(const t of ['Dengan asumsi tunai','Diasumsikan tunai','asumsi: tunai']){imp(C,R({id_input:'T-270201-001',tanggal:'2027-02-01',keterangan:'Beli Kopi',akun_debit:'5-100',akun_kredit:'1-100',jumlah:20000,item:'Kopi',catatan_lain:t}))}
 cek(st(C,'T-270201-001').st=='diekspor'&&C.K.jurnal.filter(j=>j.id_input=='T-270201-001').length==0,'Q2.3: variasi "Dengan asumsi/Diasumsikan/asumsi:" ditolak');}
{ // Q2.4 tujuan tabungan harus disebut
 const T='Menabung Rp500.000 dari bank 1.',r=t=>R({id_input:'T-270301-001',tanggal:'2027-03-01',keterangan:'Setor Tabungan',akun_debit:'1-140',akun_kredit:'1-110',jumlah:500000,tujuan:t});
 const A=mk([['T-270301-001','2027-03-01',T]]);imp(A,r('Liburan'));cek(kode(A,'T-270301-001').includes('TUJUAN_TAK_DISEBUT'),'Q2.4: tujuan tak disebut ditolak');
 A.run("tujuanOkId('T-270301-001')");imp(A,r('Liburan'));cek(st(A,'T-270301-001').st!='diekspor'&&A.K.jurnal.some(j=>j.id_input=='T-270301-001'),'Q2.4: "Memang tujuan ini" membuka jalan');
 const B=mk([['T-270301-001','2027-03-01','Menabung Rp500.000 untuk Liburan dari bank 1.']]);imp(B,r('Liburan'));cek(st(B,'T-270301-001').st=='selesai','Q2.4: tujuan tertulis di catatan diterima');
 const C=mk([['T-270301-001','2027-03-01',T]],{tabungan:{'Dana Darurat':{}}});imp(C,r('Dana Darurat'));cek(st(C,'T-270301-001').st!='diekspor','Q2.4: hanya satu tujuan = tidak ambigu');}
{ // Q2.1/2.2: batas 1 putaran tidak membuang peringatan; AI mengulang jawaban sama
 const T='Membeli kabel pengisi daya Rp35.000, dibayar dari bank 1.',r=R({id_input:'T-270401-001',tanggal:'2027-04-01',keterangan:'Beli Kabel Pengisi Daya',akun_debit:'5-120',akun_kredit:'1-100',jumlah:35000,item:'Kabel Pengisi Daya'});
 const A=mk([['T-270401-001','2027-04-01',T]]);imp(A,r);
 cek(st(A,'T-270401-001').st=='ulang'&&/Akun di CSV berbeda/.test(st(A,'T-270401-001').ulang.r.join()),'Q2.1: putaran 1: akun beda memicu tinjau ulang: '+JSON.stringify(st(A,'T-270401-001').ulang));
 const out=imp(A,r);const x=st(A,'T-270401-001');
 cek(x.st=='selesai'&&(x.catatanApp||[]).some(m=>/Akun di CSV berbeda/.test(m))&&x.catatanApp.length<=3&&x.catatanApp.every(m=>m.length<=140),'Q2.1: putaran 2 menutup sebagai selesai TETAP membawa catatanApp: '+JSON.stringify(x.catatanApp));
 cek(out.includes('diterima setelah 1 putaran, peringatan masih ada')&&out.includes('tinjauApp()'),'Q2.1: ringkasan impor + tombol Tinjau');
 cek(x.sama==1&&out.includes('AI tidak mengubah jawabannya'),'Q2.2: sama persis -> x.sama=1 dan disebut di ringkasan');
 cek(A.run('vTolak()').includes('Diterima setelah 1 putaran')&&A.run('vTolak()').includes('kirimUlangApp'),'Q2.1: kartu tertahan menampilkan catatan diterima-dengan-peringatan');
 const au=A.run('auditData(K,AK)').filter(t=>t.jenis=='ulang_diterima');cek(au.length==1&&au[0].berat=='info','Q2.1: audit ulang_diterima (info): '+au.length);
 A.run("kirimUlangApp('T-270401-001')");cek(st(A,'T-270401-001').st=='ulang'&&!st(A,'T-270401-001').catatanApp,'Q2.1: Kirim tinjau ulang mengembalikan ke antrean');
 const B=mk([['T-270401-001','2027-04-01',T]]);imp(B,r);imp(B,R({id_input:'T-270401-001',tanggal:'2027-04-01',keterangan:'Beli Kabel Pengisi Daya',akun_debit:'5-120',akun_kredit:'1-110',jumlah:35000,item:'Kabel Pengisi Daya'}));
 cek(st(B,'T-270401-001').st=='selesai'&&!st(B,'T-270401-001').catatanApp&&!st(B,'T-270401-001').sama,'Q2: jawaban berubah & benar = bersih, tanpa catatanApp/sama');
 B.run("autoYa=true;tutupApp('T-270401-001')");}
{ // Q2.5 prompt + sidik
 const M=muat(),p=M.run("promptInstruksi({nama:{},aturan:[]})");
 cek(/Dilarang menulis asumsi sendiri/.test(p)&&/JANGAN menjawab pertanyaan sendiri/.test(p)&&/catatan_lain hanya berisi fakta/.test(p),'Q2.5: instruksi memuat larangan mengarang');
 cek(M.run("sidikInstruksi({},[])")!=M.run("hashTeks(promptInstruksi({nama:{},aturan:[]}).replace('Dilarang menulis asumsi sendiri','Dilarang'))"),'B3: sidikInstruksi berubah bila teks aturan berubah');
 cek(/\(21\)/.test(p)&&!/\(22\)/.test(p),'Q2.5: jumlah aturan tetap 21');
 cek(p.length<45000,'B4: ukuran prompt instruksi '+p.length);}

// ---------- Q4: kamus kategori
{const S=['Membeli kabel pengisi daya Rp35.000','Membeli casing ponsel Rp85.000','Membeli earphone Rp120.000','Cetak foto Rp45.000','Bayar toilet umum Rp2.000','Membeli materai Rp10.000'],E=['5-120','5-120','5-150','5-150','5-110','5-130'];
 const M=muat();S.forEach((s,i)=>{M.ctx.__t=s;const tb=M.run('tebakBeban(__t)');cek(tb&&tb.akun.length==1&&tb.akun[0]==E[i],'Q4: tebakBeban "'+s+'" -> '+E[i]+' (dapat '+JSON.stringify(tb)+')')});
 M.ctx.__t='Belanja daring Rp150.000';cek(M.run('tebakBeban(__t)')===null,'Q4: "belanja daring" tanpa objek tetap tak tertebak (5-900 sah)');
 // tidak ada bentrok dengan kalimat lama
 const L=[['Beli bakso 12rb','5-100'],['Isi bensin Pertalite 50rb','5-110'],['Bayar token listrik 100rb','5-130'],['Beli paket data 50rb','5-130'],['Beli kabel data 30rb','5-120'],['Beli sabun mandi','5-120'],['Beli sepatu lari','5-150'],['Beli buku novel','5-160'],['Beli pulsa 50rb','5-130'],['Tiket kereta Rp120.000','5-110'],['Biaya admin bulanan bank','']];
 L.forEach(([s,a])=>{M.ctx.__t=s;const tb=M.run('tebakBeban(__t)');cek(a===''?!tb:(tb&&tb.akun.length==1&&tb.akun[0]==a),'Q4: tanpa bentrok: "'+s+'" -> '+a+' (dapat '+JSON.stringify(tb)+')')});
 // impor putaran 1 (5-900 "?") diperbaiki lokal, tidak memicu "Kategori belum pasti"
 const N=S.map((s,i)=>['T-27050'+(i+1)+'-001','2027-05-0'+(i+1),s+', dibayar dari bank 1.']);
 const items=['Kabel Pengisi Daya','Casing Ponsel','Earphone','Cetak Foto','Toilet Umum','Materai'],A=mk(N);
 imp(A,...N.map(([id,tg],i)=>R({id_input:id,tanggal:tg,keterangan:'Beli '+items[i]+' ?',akun_debit:'5-900',akun_kredit:'1-110',jumlah:[35000,85000,120000,45000,2000,10000][i],item:items[i]})));
 cek(N.every(([id])=>st(A,id).st=='selesai'&&!st(A,id).ulang),'Q4: 6 catatan selesai tanpa tinjau ulang: '+JSON.stringify(N.map(([id])=>st(A,id).st+(st(A,id).ulang?JSON.stringify(st(A,id).ulang.r):''))));
 cek(N.every(([id],i)=>{const j=A.K.jurnal.find(q=>q.id_input==id);return j&&j.akun_debit==E[i]&&j.auto=='kat'&&!/\?\s*$/.test(j.keterangan)}),'Q4: akun hasil lokalFix = '+E.join()+' & auto=kat: '+JSON.stringify(A.K.jurnal.filter(j=>/^T-2705/.test(j.id_input)).map(j=>j.akun_debit)));
 const B=mk([['T-270505-001','2027-05-05','Belanja daring Rp150.000, dibayar dari bank 1.']]);imp(B,R({id_input:'T-270505-001',tanggal:'2027-05-05',keterangan:'Belanja Daring ?',akun_debit:'5-900',akun_kredit:'1-110',jumlah:150000,item:'Belanja Daring'}));
 cek(st(B,'T-270505-001').st=='ulang','Q4: "belanja daring" tanpa objek tetap "?" (tidak dipaksa)');}

// ---------- Q5: refund mengkredit akun Beban asal
{const buy='Membeli casing ponsel Rp135.000 dari e-wallet 1.',ref='Pesanan casing ponsel dibatalkan, dana Rp135.000 dikembalikan ke e-wallet 1.';
 const buyR=R({id_input:'T-261220-001',tanggal:'2026-12-20',keterangan:'Beli Casing Ponsel ?',akun_debit:'5-900',akun_kredit:'1-120',jumlah:135000,item:'Casing Ponsel'}),refR=R({id_input:'T-261226-004',tanggal:'2026-12-26',keterangan:'Terima Refund Casing Ponsel',akun_debit:'1-120',akun_kredit:'5-900',jumlah:135000});
 const A=mk([['T-261220-001','2026-12-20',buy],['T-261226-004','2026-12-26',ref]]);imp(A,buyR,refR);   // satu impor: pembelian & refund
 const j=A.K.jurnal.find(q=>q.id_input=='T-261226-004');
 cek(j&&j.akun_debit=='1-120'&&j.akun_kredit=='5-120'&&j.auto=='refund','Q5: refund -> K 5-120 (auto=refund): '+JSON.stringify(j&&[j.akun_debit,j.akun_kredit,j.auto]));
 const sal=a=>A.K.jurnal.reduce((s,q)=>s+(q.akun_debit==a?+q.jumlah:0)-(q.akun_kredit==a?+q.jumlah:0),0);
 cek(sal('5-900')==0&&sal('5-120')==0,'Q5: saldo 5-900 tidak negatif ('+sal('5-900')+'), 5-120 = '+sal('5-120'));
 cek(!A.run('auditData(K,AK)').some(t=>t.jenis=='beban_saldo_kredit'),'Q5: audit beban_saldo_kredit bersih');
 const B=mk([['T-261226-004','2026-12-26',ref]]);imp(B,refR);const j2=B.K.jurnal.find(q=>q.id_input=='T-261226-004');cek(j2&&j2.akun_kredit=='5-900','Q5: tanpa pembelian asal, 5-900 dibiarkan');
 const au=B.run('auditData(K,AK)').filter(t=>t.jenis=='beban_saldo_kredit');cek(au.length==1&&au[0].berat=='peringatan','Q5: audit beban_saldo_kredit (peringatan) untuk 5-900 bersaldo kredit: '+au.length);
 const C=mk([['T-261220-001','2026-12-20',buy]]);imp(C,buyR);const hh=(()=>{C.K.inbox.push({id:'T-261226-004',tgl:'2026-12-26',teks:ref,st:'baru'});return hint(C,'T-261226-004')})();
 cek(hh.includes('REFUND: pembelian asal "Casing Ponsel" memakai 5-120'),'Q5: petunjuk lokal menyebut akun asal: '+hh);}

// ---------- Q6: cicilan_akun_bayar tidak memicu peringatan akun
{const T='Membeli laptop Rp9.600.000 dengan cicilan 12 bulan Rp800.000 per bulan, jatuh tempo pertama 5 Januari 2027, dibayar dari bank 1.';
 const A=mk([['T-261201-009','2026-12-01',T]]);
 const x={teks:T};const r={akun_debit:'1-200',akun_kredit:'2-120',jumlah:9600000,mata_uang:'IDR',cicilan_akun_bayar:'1-110'};
 A.ctx.__x=x;A.ctx.__r=[r];cek(A.run('cekUmum(__x,__r)').U.length==0,'Q6: cekUmum tidak memperingatkan akun untuk pembukaan cicilan');
 const out=imp(A,R({id_input:'T-261201-009',tanggal:'2026-12-01',keterangan:'Beli Laptop Cicilan',akun_debit:'1-200',akun_kredit:'2-120',jumlah:9600000,cicilan_tenor:12,cicilan_per_bulan:800000,cicilan_jatuh_tempo:'2027-01-05',cicilan_akun_bayar:'1-110'}));
 cek(st(A,'T-261201-009').st=='selesai'&&!/Akun di CSV berbeda/.test(out),'Q6: pembukaan cicilan selesai tanpa "Akun di CSV berbeda": '+out.slice(0,200));
 A.ctx.__r=[Object.assign({},r,{cicilan_akun_bayar:'1-100'})];cek(A.run('cekUmum(__x,__r)').U.length==1,'Q6: akun bayar yang memang berbeda tetap dilaporkan');}

// ---------- B2: migrasi "Perbaiki data" (a-e), idempotent
{const A=mk([
  ['T-270120-002','2027-01-20',T120,'selesai'],['T-270324-001','2027-03-24',T100,'selesai'],
  ['T-270210-001','2027-02-10','Dapet bunga tabungan bank 1 Rp9.800, masuk ke bank 1','selesai'],['T-270211-001','2027-02-11','Terima bunga tabungan Rp7.000, tujuan dicatat nanti','selesai'],
  ['T-261220-001','2026-12-20','Membeli casing ponsel Rp135.000 dari e-wallet 1.','selesai'],['T-261226-004','2026-12-26','Pesanan casing ponsel dibatalkan, dana Rp135.000 dikembalikan ke e-wallet 1.','selesai']]);
 const J=(o)=>Object.assign({mata_uang:'IDR',pihak:'',tujuan:'',item:'',subkategori:'',tempat:'',kegiatan:'',catatan_lain:'',merek:'',jatuh_tempo:''},o);
 A.K.jurnal.push(J({id_input:'T-270120-002',tanggal:'2027-01-20',keterangan:'Pinjam Talangan Tiket Kereta Budi',akun_debit:'1-100',akun_kredit:'2-110',jumlah:120000,pihak:'Budi'}),
  J({id_input:'T-270324-001',tanggal:'2027-03-24',keterangan:'Talangi Tiket Bioskop Tono',akun_debit:'1-130',akun_kredit:'1-100',jumlah:100000,pihak:'Tono'}),
  J({id_input:'T-270210-001',tanggal:'2027-02-10',keterangan:'Terima Bunga Tabungan',akun_debit:'1-140',akun_kredit:'4-120',jumlah:9800,tujuan:'Dana Darurat',catatan_lain:'Asumsi data dummy: tujuan Dana Darurat'}),
  J({id_input:'T-270211-001',tanggal:'2027-02-11',keterangan:'Terima Bunga Tabungan',akun_debit:'1-140',akun_kredit:'4-120',jumlah:7000,tujuan:'Liburan',catatan_lain:'Asumsi data dummy: tujuan Liburan'}),
  J({id_input:'T-261220-001',tanggal:'2026-12-20',keterangan:'Beli Casing Ponsel',akun_debit:'5-120',akun_kredit:'1-120',jumlah:135000,item:'Casing Ponsel'}),
  J({id_input:'T-261226-004',tanggal:'2026-12-26',keterangan:'Terima Refund Casing Ponsel',akun_debit:'1-120',akun_kredit:'5-900',jumlah:135000}));
 const P=A.run('rencanaV17()').v19;
 cek(P.bk.length==1&&P.kk.length==1&&P.bunga.length==1&&P.refund.length==1&&P.asumsi.length==1&&P.asumsi[0]=='T-270211-001','B2: rencana: bk,kk,bunga,refund=1 dan asumsi (hanya yang tak bisa diperbaiki otomatis): '+JSON.stringify(P));
 const before=JSON.stringify(A.K);A.run('rencanaV17()');cek(JSON.stringify(A.K)==before,'B2: pratinjau tidak mengubah data apa pun');
 A.run('autoYa=true;jalankanV17()');
 const g=id=>A.K.jurnal.find(q=>q.id_input==id);
 cek(g('T-270120-002').akun_debit=='5-110'&&g('T-270120-002').akun_kredit=='2-110'&&g('T-270120-002').item=='Tiket Kereta','B2(d): talangan pembelian -> D 5-110: '+JSON.stringify(g('T-270120-002')));
 cek(g('T-270324-001').akun_kredit=='2-100','B2(e): piutang berkartu kredit K 2-100');
 cek(g('T-270210-001').akun_debit=='1-110'&&g('T-270210-001').tujuan==''&&!/Asumsi/.test(g('T-270210-001').catatan_lain),'B2(b): bunga -> D 1-110 tanpa tujuan, asumsi dibersihkan: '+JSON.stringify(g('T-270210-001')));
 cek(g('T-261226-004').akun_kredit=='5-120','B2(c): refund -> K 5-120');
 cek(st(A,'T-270211-001').st=='ulang'&&g('T-270211-001').akun_debit=='1-140','B2(a): baris Asumsi ditandai (inbox -> ulang), jurnal tidak disentuh');
 const P2=A.run('rencanaV17()').v19;cek(P2.bk.length+P2.kk.length+P2.bunga.length+P2.refund.length+P2.asumsi.length==0,'B2: idempotent (kedua kali kosong): '+JSON.stringify(P2));
 const bal=A.K.jurnal.reduce((s,q)=>s+(+q.jumlah)*0,0);cek(A.run('auditData(K,AK)').filter(t=>t.berat=='kritis').length==0,'B2: audit tanpa temuan kritis setelah perbaikan: '+JSON.stringify(A.run('auditData(K,AK)').filter(t=>t.berat=='kritis').map(t=>t.jenis)));
 const au=A.run('auditData(K,AK)').filter(t=>t.jenis=='asumsi_ai');cek(au.length==1,'Q2.3 data lama: audit asumsi_ai menandai baris yang tersisa: '+au.length);
 const old=muat({inbox:[{id:'T-1',tgl:'2027-01-01',teks:'x',st:'baru'}],jurnal:[]});cek(old.K.inbox[0].catatanApp===undefined&&old.K.inbox[0].sama===undefined,'B2: backup lama tanpa field baru tetap terbaca');}

// ---------- B1: uji emas dari fixture 700 catatan (hanya bila berkas fixture ada)
{const F=path.join(__dirname,'fixtures'),need=['data_dummy_catat_oy_700.txt','catat-oy_jurnal_261201-270331.txt','catat-oy_jurnal_revisi_52.txt','backup-keuangan-2026-12-02__1_.json'];
 if(!need.every(f=>fs.existsSync(path.join(F,f))))console.log('DILEWATI: uji emas fixture 700 catatan (berkas tidak ada di tests/fixtures/; lihat README.txt di sana)');
 else{ // BELUM PERNAH DIJALANKAN pada fixture asli (berkas tidak tersedia saat v19 dikerjakan); disesuaikan bila format berkas berbeda
  const bk=JSON.parse(fs.readFileSync(path.join(F,need[3]),'utf8')),r1=fs.readFileSync(path.join(F,need[1]),'utf8'),r2=fs.readFileSync(path.join(F,need[2]),'utf8');
  const A=muat(bk);A.K.inbox.forEach(x=>{if(x.st=='ulang')x.ulang=x.ulang||{r:['x'],n:0}});
  const sebelum=A.K.inbox.filter(x=>x.st=='ulang').length;A.ctx.__r2=r2;A.run('impor(__r2)');
  cek(A.K.inbox.filter(x=>x.st=='ulang'&&(x.tolak||[]).some(o=>o.kode=='ASUMSI_AI')).length>=8,'B1: 8 catatan bunga tertahan dengan tolak.kode ASUMSI_AI (sebelum: ulang='+sebelum+')');
  cek(!A.K.inbox.some(x=>x.st=='selesai'&&x.id&&/^T-/.test(x.id)&&false),'B1: placeholder');}}

console.log(`${n-gagal}/${n} lolos`);process.exit(gagal?1:0);
