// Tes v18 (Node, tanpa browser): P0 alasan tolak, P1 cicilan kembar, P2 DILEWATI, P3 perapian, P4 selisih kas, P5 aturan pribadi, P6 kalimat, P7 duplikat, P8 batch.
// Jalankan: node tests/v18.js
const muat=require('./muat-app');
const H='id_input,tanggal,keterangan,akun_debit,akun_kredit,jumlah,subkategori,item,mata_uang,jumlah_asing,kurs,cicilan_tenor,cicilan_per_bulan,cicilan_jatuh_tempo,cicilan_akun_bayar,pihak,tujuan,tempat,kegiatan,catatan_lain,merek,jatuh_tempo';
const row=o=>H.split(',').map(k=>o[k]==null?'':String(o[k]).includes(',')?'"'+o[k]+'"':o[k]).join(',');
const R=o=>row(Object.assign({mata_uang:'IDR'},o));
let n=0,gagal=0;const cek=(c,m)=>{n++;if(!c){gagal++;console.log('GAGAL:',m)}};
const SA=(a,v)=>({id_input:'SA-'+a+'-2026-12-01',tanggal:'2026-12-01',keterangan:'Saldo Awal',akun_debit:a,akun_kredit:'3-100',jumlah:v,mata_uang:'IDR',pihak:'',tujuan:'',item:'',subkategori:'',tempat:'',kegiatan:'',catatan_lain:'',merek:'',jatuh_tempo:''});
const mk=(notes,extra)=>muat(Object.assign({inbox:notes.map(([id,tgl,teks,st])=>({id,tgl,teks,st:st||'diekspor'})),jurnal:[SA('1-110',50000000),SA('1-100',5000000)],seq:{},budget:{},cicilan:[],nama:{},tabungan:{}},extra||{}));
const imp=(A,...rows)=>{A.ctx.__csv=[H,...rows].join('\n');A.run('impor(__csv)');return A.hasil()};
const imp2=(A,txt)=>{A.ctx.__csv=txt;A.run('impor(__csv)');return A.hasil()};
const st=(A,id)=>A.K.inbox.find(x=>x.id==id);

// ---------- P0: alasan penolakan
{const A=mk([['T-270101-001','2027-01-01','Membeli bakso Rp12.000, dibayar tunai.']]);
 imp(A,R({id_input:'T-270101-001',tanggal:'2027-01-01',keterangan:'Beli Bakso',akun_debit:'5-100',akun_kredit:'1-100',jumlah:99999,item:'Bakso'}));
 const x=st(A,'T-270101-001');
 cek(x.st=='diekspor'&&x.tolak&&x.tolak.length>=1,'P0: catatan ditolak punya tolak');
 cek(x.tolak.every(o=>o.kode&&o.pesan.length<=200&&o.waktu),'P0: tiap entri berkode, pesan <=200, ada waktu');
 cek(x.tolak.some(o=>o.kode=='NOMINAL_BEDA'),'P0: kode NOMINAL_BEDA ('+JSON.stringify(x.tolak.map(o=>o.kode))+')');
 for(let i=0;i<5;i++)imp(A,R({id_input:'T-270101-001',tanggal:'2027-01-01',keterangan:'Beli Bakso',akun_debit:'5-100',akun_kredit:'1-100',jumlah:99999+i,item:'Bakso'}));
 cek(st(A,'T-270101-001').tolak.length<=3,'P0: maksimal 3 entri terakhir');
 cek(A.run("hintMap([K.inbox[0]])['T-270101-001']").includes('DITOLAK APLIKASI TERAKHIR'),'P0: alasan tolak ikut di petunjuk prompt perbaikan');
 cek(A.run("vTolak()").includes('NOMINAL_BEDA'),'P0: kartu catatan tertahan menampilkan kode');
 imp(A,R({id_input:'T-270101-001',tanggal:'2027-01-01',keterangan:'Beli Bakso',akun_debit:'5-100',akun_kredit:'1-100',jumlah:12000,item:'Bakso'}));
 cek(st(A,'T-270101-001').st=='selesai'&&!st(A,'T-270101-001').tolak,'P0: tolak dihapus saat selesai');
 const kosong=mk([['T-270101-002','2027-01-01','Membeli kopi Rp10.000, tunai.']]);imp(kosong,'T-270101-002,2027-01-01,x');
 cek(kosong.K.inbox[0].tolak&&kosong.K.inbox[0].tolak[0].kode=='TERPOTONG','P0: baris terpotong berkode TERPOTONG');
 const lama=muat({inbox:[{id:'T-1',tgl:'2027-01-01',teks:'x',st:'baru'}],jurnal:[]});cek(lama.K.inbox[0].tolak===undefined,'P0: backup lama tanpa tolak tetap terbaca');}

// ---------- P1: cicilan kembar
const CICN='Catat Cicilan Lama Sepeda Motor';
const cicBase=()=>[{id:'T-261201-008',nama:CICN,pokok:12000000,tenor:8,cicil:1500000,mulai:'2026-12-20',bayar:'1-110',paid:0},{id:'T-261201-018',nama:CICN,pokok:12000000,tenor:8,cicil:1500000,mulai:'2026-12-20',bayar:'1-110',paid:0}];
const T1='Membayar cicilan sepeda motor Rp1.500.000, sisa 7 bulan, jatuh tempo berikutnya 2027-01-20, transfer dari bank 1.';
const byr=(id,tgl)=>R({id_input:id,tanggal:tgl,keterangan:'Bayar Cicilan Sepeda Motor',akun_debit:'2-120',akun_kredit:'1-110',jumlah:1500000});
{const A=mk([['T-261220-001','2026-12-20',T1],['T-261220-003','2026-12-20',T1]],{cicilan:cicBase()});
 const out=imp(A,byr('T-261220-001','2026-12-20'),byr('T-261220-003','2026-12-20'));
 const [a,b]=A.K.cicilan;
 cek(st(A,'T-261220-001').st=='selesai'&&st(A,'T-261220-003').st=='selesai','P1: dua pembayaran identik sama-sama masuk ('+out.slice(0,200)+')');
 cek(a.paid==1&&b.paid==1,'P1: tiap kembaran paid=1, dapat '+a.paid+'/'+b.paid);
 cek(!JSON.stringify(A.K.inbox).includes('CIC_AMBIGU'),'P1: tidak ada CIC_AMBIGU');
 cek(A.K.jurnal.filter(j=>j.akun_debit=='2-120').some(j=>j.auto=='cic-fifo'),'P1: auto=cic-fifo dicatat');
 cek(out.includes('peringatan'),'P1: peringatan FIFO/identik ditampilkan');
 const au=A.run('auditData(K,AK)').filter(t=>t.jenis=='cicilan_paid_selisih');cek(au.length==0,'P1: audit cicilan_paid_selisih kosong');
 cek(a.bayarIds.includes('T-261220-001')&&b.bayarIds.includes('T-261220-003'),'P1: bayarIds terisi sesuai pasangan');}
{ // tie-break sisa N bulan (bukan FIFO): rencana B sudah dibayar 1 kali, A belum -> "sisa 6 bulan" = B
 const c=cicBase();c[1].paid=1;const A=mk([['T-270120-001','2027-01-20','Membayar cicilan sepeda motor Rp1.500.000, sisa 6 bulan, transfer dari bank 1.']],{cicilan:c});
 imp(A,byr('T-270120-001','2027-01-20').replace(/2027-01-20/g,'2027-01-20'));
 cek(A.K.cicilan[1].paid==2&&A.K.cicilan[0].paid==0,'P1: "sisa 5 bulan" memilih rencana yang paid=1 (tenor-paid-1=6?) -> '+A.K.cicilan.map(x=>x.paid));}
{ // "ke-N"
 const c=cicBase();c[0].paid=3;const A=mk([['T-270120-002','2027-01-20','Membayar cicilan sepeda motor ke-1 Rp1.500.000 dari bank 1.']],{cicilan:c});
 imp(A,byr('T-270120-002','2027-01-20'));cek(A.K.cicilan[1].paid==1&&A.K.cicilan[0].paid==3,'P1: "ke-1" memilih rencana paid=0');}
{ // sudah lunas
 const c=cicBase();c[0].paid=8;c[1].paid=8;const A=mk([['T-270120-003','2027-01-20',T1]],{cicilan:c});imp(A,byr('T-270120-003','2027-01-20'));
 cek((st(A,'T-270120-003').tolak||[]).some(o=>o.kode=='CIC_LUNAS'),'P1: melebihi tenor ditolak CIC_LUNAS ('+JSON.stringify(st(A,'T-270120-003').tolak)+')');cek(A.K.cicilan[0].paid==8,'P1: paid tidak melewati tenor');}
{ // nominal berbeda: boleh, dicatat
 const A=mk([['T-270120-004','2027-01-20','Membayar cicilan kacamata Rp900.000 dari bank 1.']],{cicilan:[{id:'T-261201-020',nama:'Beli Kacamata Cicilan',pokok:3000000,tenor:6,cicil:500000,mulai:'2026-12-20',bayar:'1-110',paid:0}]});
 const out=imp(A,R({id_input:'T-270120-004',tanggal:'2027-01-20',keterangan:'Bayar Cicilan Kacamata',akun_debit:'2-120',akun_kredit:'1-110',jumlah:900000}));
 cek(st(A,'T-270120-004').st=='selesai','P1: nominal beda dari cicilan per bulan tetap masuk');cek(out.includes('berbeda dari cicilan per bulan'),'P1: peringatan nominal beda');}
{ // normalisasi nama
 const f=s=>muat().run('cicNama('+JSON.stringify(s)+')');
 cek(f('Bayar Perawatan Gigi Cicilan')=='Perawatan Gigi','P1: cicNama Bayar..Cicilan: '+f('Bayar Perawatan Gigi Cicilan'));cek(f(CICN)=='Sepeda Motor','P1: cicNama Catat Cicilan Lama: '+f(CICN));cek(f('Beli Laptop')=='Laptop','P1: cicNama Beli');}
{ // cicilan identik butuh konfirmasi "Memang dua"
 const tk='Membeli headset Rp1.200.000 dengan cicilan 6 bulan, Rp200.000 per bulan, jatuh tempo pertama 2027-02-05, dari bank 1.';
 const A=mk([['T-270105-001','2027-01-05',tk],['T-270105-002','2027-01-05',tk]]);
 const baris=id=>[R({id_input:id,tanggal:'2027-01-05',keterangan:'Beli Headset Cicilan',akun_debit:'1-200',akun_kredit:'2-120',jumlah:1200000,cicilan_tenor:6,cicilan_per_bulan:200000,cicilan_jatuh_tempo:'2027-02-05',cicilan_akun_bayar:'1-110'})];
 imp(A,...baris('T-270105-001'));cek(A.K.cicilan.length==1,'P1: cicilan pertama dibuat');
 imp(A,...baris('T-270105-002'));cek(A.K.cicilan.length==1&&(st(A,'T-270105-002').tolak||[]).some(o=>o.kode=='CIC_KEMBAR'),'P1: cicilan identik ditolak CIC_KEMBAR');
 A.run("memangDua('T-270105-002')");imp(A,...baris('T-270105-002'));cek(A.K.cicilan.length==2,'P1: "Memang dua" membolehkan dua barang identik');}

// ---------- P2: DILEWATI
const SK='Rugi selisih kurs Rp9.750 dari tukar balik uang SGD.';
{const A=mk([['T-270516-003','2027-05-16',SK]]);
 imp2(A,'```csv\n'+H+'\n```\n\n## PERTANYAAN\nT-270516-003: DILEWATI (dihitung otomatis oleh aplikasi)\n');
 const x=st(A,'T-270516-003');cek(x.st=='selesai'&&x.lewat&&!x.tanya&&A.K.jurnal.filter(j=>j.id_input=='T-270516-003').length==0,'P2: DILEWATI menutup catatan tanpa jurnal ('+JSON.stringify(x)+')');
 cek(!A.run("daftarEkspor()").some(y=>y.id=='T-270516-003'),'P2: tidak lagi di "Siap diekspor"');
 cek(A.run("auditData(K,AK)").some(t=>t.jenis=='inbox_dilewati'&&t.berat=='info')&&!A.run("auditData(K,AK)").some(t=>t.jenis=='inbox_tanpa_jurnal'),'P2: audit inbox_dilewati (info), bukan inbox_tanpa_jurnal');}
for(const v of ['t-270516-003: dilewati (alasan)','T-270516-003 = SKIP: dihitung otomatis','- T-270516-003: Tidak dibuat baris (dijawab sendiri)','**T-270516-003**: DILEWATI dihitung otomatis','T-270516-003 – dilewati']){
 const A=mk([['T-270516-003','2027-05-16',SK]]);A.run('impor('+JSON.stringify(v.startsWith('T')||v.startsWith('t')?v:v)+')');cek(st(A,'T-270516-003').st=='selesai','P2: varian terbaca: '+v)}
{const A=mk([['T-270517-001','2027-05-17','Membeli kopi Rp10.000, tunai.']]);
 A.run('impor('+JSON.stringify('## PERTANYAAN\nT-270517-001: DILEWATI (tidak perlu)')+')');const x=st(A,'T-270517-001');
 cek(x.st=='diekspor'&&x.lewatMinta,'P2: jenis lain tidak langsung selesai, menunggu konfirmasi');
 A.run("terimaLewat('T-270517-001')");cek(st(A,'T-270517-001').st=='selesai','P2: terimaLewat menutup');
 const B=mk([['T-270517-001','2027-05-17','Membeli kopi Rp10.000, tunai.']]);B.run('impor('+JSON.stringify('T-270517-001: DILEWATI (x)')+')');B.run("tolakLewat('T-270517-001')");cek(!st(B,'T-270517-001').lewatMinta&&st(B,'T-270517-001').st=='diekspor','P2: tolakLewat mengembalikan ke antrean');}
{const A=mk([['T-270516-004','2027-05-16','Untung selisih kurs Rp3.000 dari jual valas USD.']]);
 const p=A.run("petunjukCatatan(K.inbox[0],{S:{},known:[]})");cek(p.includes('SELISIH KURS OTOMATIS')&&p.includes('DILEWATI'),'P2: petunjuk lokal SELISIH KURS OTOMATIS ('+p.slice(0,120)+')');
 A.run("tandaiOto('T-270516-004')");cek(st(A,'T-270516-004').st=='selesai','P2: tombol Tandai selesai (otomatis)');
 cek(muat().run("promptInstruksi({nama:{}})").includes('DILEWATI'),'P2: aturan 19e ada di prompt');
 {const nom=(muat().run("promptInstruksi({nama:{}})").match(/\n(\d+)\. /g)||[]).map(x=>+x.trim().replace('.',''));cek(Math.max(...nom)==21,'P2: tetap 21 aturan (maks nomor '+Math.max(...nom)+')')}}
{ // audit: selisih kurs ganda
 const {run}=muat();const AK=run('Object.fromEntries(COA.map(a=>[a[0],a]))');const {auditData}=require('../audit.js');
 const J=o=>Object.assign({pihak:'',tujuan:'',keterangan:'x',mata_uang:'IDR'},o);
 const Kk={inbox:[{id:'T-1',st:'selesai'},{id:'T-2',st:'selesai'}],cicilan:[],jurnal:[J({id_input:'T-1',tanggal:'2027-05-16',akun_debit:'1-100',akun_kredit:'1-105',jumlah:780000,mata_uang:'SGD',jumlah_asing:65,kurs:12000}),
  J({id_input:'T-1',tanggal:'2027-05-16',keterangan:'Rugi Selisih Kurs SGD',akun_debit:'5-198',akun_kredit:'1-105',jumlah:9750,catatan_lain:'Otomatis: nilai buku'}),
  J({id_input:'T-2',tanggal:'2027-05-16',keterangan:'Rugi Selisih Kurs',akun_debit:'5-198',akun_kredit:'1-100',jumlah:9750})]};
 cek(auditData(Kk,AK).some(t=>t.jenis=='selisih_kurs_ganda'),'P2: audit selisih_kurs_ganda');}

// ---------- P3: perapian Transfer->Kirim, pihak
{const A=mk([['T-270306-001','2027-03-06','Kirim duit ke Ibu buat belanja lebaran Rp1.000.000, transfer dari bank 1.'],['T-270523-002','2027-05-23','Transfer jajan buat adik Rp50.000 dari bank 1.']]);
 const out=imp(A,R({id_input:'T-270306-001',tanggal:'2027-03-06',keterangan:'Transfer Uang Ke Ibu',akun_debit:'5-180',akun_kredit:'1-110',jumlah:1000000,item:'Donasi'}),R({id_input:'T-270523-002',tanggal:'2027-05-23',keterangan:'Transfer Jajan Adik',akun_debit:'5-100',akun_kredit:'1-110',jumlah:50000,item:'Jajan'}));
 cek(st(A,'T-270306-001').st=='selesai'&&st(A,'T-270523-002').st=='selesai','P3: Transfer ke Beban tidak ditolak ('+out.slice(0,160)+')');
 const j=A.K.jurnal.find(x=>x.id_input=='T-270306-001');cek(j&&j.keterangan.startsWith('Kirim ')&&j.auto=='ket','P3: awalan jadi Kirim, auto=ket: '+(j&&j.keterangan));
 const B=mk([['T-270601-001','2027-06-01','Transfer ke tabungan bank Rp100.000 dari bank 1.']]);imp(B,R({id_input:'T-270601-001',tanggal:'2027-06-01',keterangan:'Transfer Ke Bank 2',akun_debit:'1-111',akun_kredit:'1-110',jumlah:100000}));
 cek(B.K.jurnal.find(x=>x.id_input=='T-270601-001').keterangan.startsWith('Transfer'),'P3: transfer sungguhan antar Aset tidak diubah');
 const C=mk([['T-270601-002','2027-06-01','Transfer ke tabungan bank Rp100.000 dari bank 1.']]);imp(C,R({id_input:'T-270601-002',tanggal:'2027-06-01',keterangan:'Transfer Gaji',akun_debit:'3-100',akun_kredit:'1-110',jumlah:100000}));
 cek(st(C,'T-270601-002').st=='diekspor'&&(st(C,'T-270601-002').tolak||[]).some(o=>o.kode=='KET_TRANSFER'),'P3: awalan Transfer pada akun non-Aset/non-Beban tetap ditolak KET_TRANSFER');}
{ // piutang taksi dinas -> Kantor; pelunasan oleh Kantor
 const A=mk([['T-270312-003','2027-03-12','Nalangin ongkos taksi dinas Rp180.000, tunai, nanti minta diganti kantor.'],['T-270319-003','2027-03-19','Kantor udah ganti ongkos taksi dinas Rp180.000, masuk ke bank 1.']]);
 const out=imp(A,R({id_input:'T-270312-003',tanggal:'2027-03-12',keterangan:'Talangi Ongkos Taksi Dinas',akun_debit:'1-130',akun_kredit:'1-100',jumlah:180000,pihak:'Kantor'}),
  R({id_input:'T-270319-003',tanggal:'2027-03-19',keterangan:'Terima Piutang Dari Kantor',akun_debit:'1-110',akun_kredit:'1-130',jumlah:180000,pihak:'Kantor'}));
 cek(A.K.inbox.every(x=>x.st=='selesai'),'P3: kedua catatan taksi dinas masuk ('+out.slice(0,200)+')');
 cek(!A.K.inbox.some(x=>x.ulang),'P3: tanpa tinjau ulang');
 const B=mk([['T-270312-004','2027-03-12','Nalangin ongkos taksi Rp180.000, tunai, nanti diganti kantor lewat Budi.']]);
 const o2=imp(B,R({id_input:'T-270312-004',tanggal:'2027-03-12',keterangan:'Talangi Ongkos Taksi',akun_debit:'1-130',akun_kredit:'1-100',jumlah:180000,pihak:'Budi'}));
 cek(st(B,'T-270312-004').st!='diekspor'&&o2.includes('peringatan'),'P3: pihak AI beda tapi tertulis di catatan = peringatan, bukan tolak ('+o2.slice(0,200)+')');
 const C=mk([['T-270312-005','2027-03-12','Nalangin ongkos taksi Rp180.000, tunai, nanti diganti kantor.']]);
 imp(C,R({id_input:'T-270312-005',tanggal:'2027-03-12',keterangan:'Talangi Ongkos Taksi',akun_debit:'1-130',akun_kredit:'1-100',jumlah:180000,pihak:'Zainal'}));
 cek(st(C,'T-270312-005').st=='diekspor'&&(st(C,'T-270312-005').tolak||[]).some(o=>o.kode=='PIHAK_BEDA'),'P3: pihak AI tidak ada di catatan tetap ditolak PIHAK_BEDA');}

// ---------- P4: selisih kas
{const A=mk([['T-270330-003','2027-03-30','Selisih kas kurang Rp8.000, jajan tidak sempat dicatat.']]);
 const out=imp(A,R({id_input:'T-270330-003',tanggal:'2027-03-30',keterangan:'Catat Selisih Kas Kurang',akun_debit:'5-900',akun_kredit:'1-100',jumlah:8000,item:'Selisih Kas',catatan_lain:'Jajan tidak sempat dicatat'}));
 const j=A.K.jurnal.find(x=>x.id_input=='T-270330-003');cek(j&&j.akun_debit=='5-900','P4: selisih kas tetap 5-900 ('+(j&&j.akun_debit)+')');
 cek(st(A,'T-270330-003').st=='selesai','P4: tidak memicu tinjau ulang ('+st(A,'T-270330-003').st+')');
 const r=muat().run("[pastiLain('Catat Selisih Kas Kurang',''),pastiLain('Catat Kehilangan Uang',''),pastiLain('Catat Piutang Tono Diikhlaskan',''),pastiLain('Beli Jajan','Jajan'),pastiLain('x','Selisih Kas')]");
 cek(JSON.stringify(r)=='[true,true,true,false,true]','P4: PASTI_LAIN '+JSON.stringify(r));
 // migrasi data lama
 const B=mk([]);B.K.jurnal.push(Object.assign({},SA('1-100',1),{id_input:'T-270330-003',keterangan:'Catat Selisih Kas Kurang',akun_debit:'5-100',akun_kredit:'1-100',jumlah:8000,item:'Selisih Kas'}));B.K.inbox.push({id:'T-270330-003',tgl:'2027-03-30',teks:'x',st:'selesai'});
 B.run("autoYa=true;jalankanV17()");cek(B.K.jurnal.find(x=>x.id_input=='T-270330-003').akun_debit=='5-900','P4: Perbaiki data v17 mengembalikan 5-900');
 const rr=B.run("rencanaV17()");cek(rr.sk.length==0&&rr.hapus.size==0,'P4: perbaikan idempotent (kedua kali kosong)');}

// ---------- P5: aturan pribadi, 1 putaran
{const A=mk([['T-270201-001','2027-02-01','Terima bonus Rp2.000.000 masuk ke bank 1.']]);
 const bar=R({id_input:'T-270201-001',tanggal:'2027-02-01',keterangan:'Terima Bonus',akun_debit:'1-110',akun_kredit:'4-120',jumlah:2000000,catatan_lain:'RAGU: bonus atau gaji'});
 imp(A,bar);cek(st(A,'T-270201-001').st=='ulang','P5: tanpa aturan, RAGU memicu tinjau ulang');
 const B=mk([['T-270201-001','2027-02-01','Terima bonus Rp2.000.000 masuk ke bank 1.']]);B.run("K.aturan=['bonus']");imp(B,bar);
 cek(st(B,'T-270201-001').st=='selesai','P5: aturan pribadi bonus menekan tinjau ulang');
 cek(B.run("aturanTeks()").length==1&&B.run("promptInstruksi(opsiPrompt([]))").includes('DAFTAR ATURAN PRIBADI'),'P5: aturan ikut prompt');
 cek(B.run("sidikInstruksi(K.nama,aturanTeks())")!=B.run("sidikInstruksi(K.nama,[])"),'P5: aturan mengubah sidik instruksi');
 const C=mk([['T-270201-002','2027-02-01','Terima bonus Rp1.000.000 masuk ke bank 1.']]);C.run("K.aturan=['bonus']");
 imp(C,R({id_input:'T-270201-002',tanggal:'2027-02-01',keterangan:'Terima Bonus',akun_debit:'1-110',akun_kredit:'4-100',jumlah:1000000}));
 cek(C.K.jurnal.find(x=>x.id_input=='T-270201-002').akun_kredit=='4-120','P5: aturan pribadi memperbaiki kredit lokal ke 4-120');
 // 1 putaran
 const D=mk([['T-270202-001','2027-02-02','Membeli sesuatu Rp20.000, tunai.']]);const rg=R({id_input:'T-270202-001',tanggal:'2027-02-02',keterangan:'Beli Sesuatu',akun_debit:'5-900',akun_kredit:'1-100',jumlah:20000,item:'Sesuatu',catatan_lain:'RAGU: apa ini'});
 imp(D,rg);cek(st(D,'T-270202-001').st=='ulang','P5: putaran 1 = ulang');imp(D,rg);cek(st(D,'T-270202-001').st=='selesai','P5: putaran 2 tidak memicu ulang lagi (maks 1 putaran)');
 const E=mk([['T-1','2027-02-02','a','selesai']]);E.K.inbox.push({id:'T-2',tgl:'2027-02-02',teks:'b',st:'ulang',ulang:{r:['AI ragu: x'],n:0}},{id:'T-3',tgl:'2027-02-02',teks:'c',st:'ulang',ulang:{r:['AI ragu: y'],n:0}});
 E.run("autoYa=true;terimaSemua()");cek(E.K.inbox.every(x=>x.st=='selesai'&&!x.ulang),'P5: Terima semua tinjau ulang');}

// ---------- P7: duplikat
{const A=mk([['T-261201-001','2026-12-01','Mencatat saldo awal kas tunai sebesar Rp1.000.000.','selesai']]);
 A.ctx.__v='Mencatat saldo awal kas tunai sebesar Rp1.000.000.';
 A.els['#teks']=A.els['#teks']||{};A.run("document.querySelector('#teks').value=__v;document.querySelector('#tgl').value='2026-12-01';_y=null;tambah()");
 cek(A.K.inbox.length==1,'P7: catatan identik tidak langsung tersimpan (minta konfirmasi)');
 cek(A.run("document.querySelector('#modal').innerHTML").includes('Memang dua'),'P7: jenis tak berulang -> tombol "Memang dua"');
 A.run("jawab(1)");cek(A.K.inbox.length==2&&A.K.inbox[1].dua==1,'P7: konfirmasi menyimpan dengan flag dua');
 // hapus ganda aman
 const B=mk([['T-1','2026-12-01','Saldo awal kas Rp1.000.000','selesai'],['T-2','2026-12-01','Saldo awal kas Rp1.000.000','selesai'],['T-3','2026-12-02','Meminjamkan Rp100.000 ke Tono','selesai'],['T-4','2026-12-02','Meminjamkan Rp100.000 ke Tono','selesai'],['T-5','2026-12-03','Terima pelunasan dari Tono Rp100.000','selesai']]);
 const jj=(id,d,k,v,p,t)=>Object.assign({},SA('1-100',1),{id_input:id,tanggal:t,keterangan:'x '+id.slice(0,1),akun_debit:d,akun_kredit:k,jumlah:v,pihak:p||''});
 B.K.jurnal.push(jj('T-1','1-100','3-100',1000000,'','2026-12-01'),jj('T-2','1-100','3-100',1000000,'','2026-12-01'),jj('T-3','1-130','1-100',100000,'Tono','2026-12-02'),jj('T-4','1-130','1-100',100000,'Tono','2026-12-02'),jj('T-5','1-100','1-130',100000,'Tono','2026-12-03'));
 B.K.jurnal.forEach(j=>{if(j.id_input=='T-1'||j.id_input=='T-2')j.keterangan='Saldo Kas'; if(j.id_input=='T-3'||j.id_input=='T-4')j.keterangan='Pinjamkan Ke Tono'});
 const P=B.run("rencanaV17()");cek(P.hapus.has('T-2')&&!P.hapus.has('T-4')&&P.tolak.some(([id])=>id=='T-4'),'P7: hapus ganda: saldo awal ganda dihapus, piutang yang sudah dilunasi ditolak ('+[...P.hapus]+' | '+JSON.stringify(P.tolak)+')');
 B.run("autoYa=true;jalankanV17()");cek(!B.K.inbox.some(x=>x.id=='T-2')&&B.K.inbox.some(x=>x.id=='T-4'),'P7: eksekusi menghapus inbox+jurnal terkait');
 B.run("autoYa=true;jalankanV17()");cek(B.run("rencanaV17()").hapus.size==0,'P7: idempotent');}
{ // performa audit: 3000 baris < 2 detik
 const {run}=muat();const AK=run('Object.fromEntries(COA.map(a=>[a[0],a]))');const {auditData}=require('../audit.js');const t0=Date.now();
 const Kk={inbox:[],cicilan:[],jurnal:[]};for(let i=0;i<3000;i++){Kk.inbox.push({id:'T-'+i,st:'selesai',teks:'x'});Kk.jurnal.push({id_input:'T-'+i,tanggal:'2027-01-'+String(1+i%28).padStart(2,'0'),keterangan:'k'+i,akun_debit:'5-100',akun_kredit:'1-100',jumlah:1000+i,pihak:'',tujuan:''})}
 Kk.jurnal.unshift({id_input:'SA-1',tanggal:'2026-12-01',keterangan:'sa',akun_debit:'1-100',akun_kredit:'3-100',jumlah:1e9,pihak:'',tujuan:''});auditData(Kk,AK);cek(Date.now()-t0<2000,'P7: audit 3000 baris cepat ('+(Date.now()-t0)+' ms)');}

// ---------- P8: batch ekspor
{const L=[];for(let i=1;i<=5;i++)L.push(['T-270101-00'+i,'2027-01-01','Membeli kopi Rp1'+i+'.000, tunai.','baru']);
 const A=mk(L);A.LS['keu-bs']='2';cek(A.run("daftarEkspor().length")==2,'P8: batch 2 dari 5');
 A.run("vEkspor();tandai(PRT.ekspor[1].ids)");cek(A.run("daftarEkspor().map(x=>x.id)").join()=='T-270101-003,T-270101-004','P8: batch berikutnya mengambil catatan yang belum diekspor ('+A.run("daftarEkspor().map(x=>x.id)").join()+')');
 const B=mk(L);B.run("vEkspor()");cek(B.run("PRT.ekspor[1].t").includes('# AKHIR DATA (5 catatan)'),'P8: penutup # AKHIR DATA per batch');
 const C=mk(L);C.LS['keu-bs']='2';C.run("vEkspor()");cek(C.run("PRT.ekspor[1].t").includes('# AKHIR DATA (2 catatan)')&&C.run("PRT.ekspor[1].t").includes('# DATA (2 catatan'),'P8: judul DATA & AKHIR DATA sesuai jumlah batch');}

// ---------- P6: kalimat (UJI di analisis.js) + triase
{const {run}=muat();
 const t=s=>run('triase({teks:'+JSON.stringify(s)+',tgl:"2027-03-12"})');const pet=s=>run('petunjukCatatan({id:"T-1",teks:'+JSON.stringify(s)+',tgl:"2027-03-12"},{S:{},known:["Tono","Rudi","Kantor"]})');
 cek(!t('Membayar bunga kartu kredit Rp78.000 atas sisa tagihan bulan lalu, dibebankan ke kartu kredit.').includes('SEBAGIAN'),'P6: bunga kartu bukan SEBAGIAN');
 cek(!pet('Membayar bunga kartu kredit Rp78.000 atas sisa tagihan bulan lalu, dibebankan ke kartu kredit.').includes('BELUM JELAS'),'P6: bunga kartu tanpa BELUM JELAS');
 const tg=pet('Membayar sebagian tagihan kartu kredit Rp2.500.000, transfer dari bank 1.');cek(tg.includes('JENIS=BAYAR TAGIHAN')&&!tg.includes('JENIS=SEBAGIAN')&&!tg.includes('BELUM JELAS'),'P6: bayar sebagian tagihan = BAYAR TAGIHAN ('+tg+')');
 const hp=pet('Sisa piutang Tono Rp100.000 diikhlasin, dicatat sebagai beban lain-lain.');cek(hp.includes('HAPUS PIUTANG')&&hp.includes('5-900')&&!hp.includes('BELUM JELAS'),'P6: piutang diikhlaskan ('+hp+')');
 const st2=pet('Salah mentransfer Rp250.000 ke Rudi dari bank 1, dicatat sebagai piutang.');cek(st2.includes('PIUTANG BARU')&&st2.includes('Rudi')&&!st2.includes('BELUM JELAS'),'P6: salah transfer = piutang baru ('+st2+')');
 // pemeriksa akun: dibebankan ke kartu kredit
 const A=mk([['T-270410-001','2027-04-10','Membayar biaya provisi tarik tunai kartu kredit Rp60.000, dibebankan ke kartu kredit.']]);
 const out=imp(A,R({id_input:'T-270410-001',tanggal:'2027-04-10',keterangan:'Biaya Provisi Tarik Tunai',akun_debit:'5-195',akun_kredit:'2-100',jumlah:60000,item:'Biaya Provisi'}));
 cek(st(A,'T-270410-001').st=='selesai'&&!st(A,'T-270410-001').ulang,'P6: provisi dibebankan ke kartu kredit tanpa pertentangan akun ('+out.slice(0,180)+')');}
{const {run}=muat();const r=run('ujiKalimat()');const g=r.filter(x=>!x.ok);g.forEach(x=>console.log('GAGAL UJI:',x.k,'| harapan',x.j,x.pihak||'','| hasil',x.hasil));cek(g.length==0,'P6: seluruh UJI ('+r.length+' kalimat) lolos');}
console.log((n-gagal)+'/'+n+' lolos');process.exit(gagal?1:0);
