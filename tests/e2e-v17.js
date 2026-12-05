// Tes v17: Kas Valas 1-105, giliran arisan, pihak/tujuan dibersihkan otomatis, tarik tunai kartu kredit, kompensasi utang-piutang.
// Butuh server statis port 8765:  python3 -m http.server 8765   lalu  node tests/e2e-v17.js
const {chromium}=require('playwright');
const ok=(c,m)=>{console.log((c?'  ✔ ':'  ✘ ')+m);if(!c)process.exitCode=1};
const H='id_input,tanggal,keterangan,akun_debit,akun_kredit,jumlah,subkategori,item,mata_uang,jumlah_asing,kurs,cicilan_tenor,cicilan_per_bulan,cicilan_jatuh_tempo,cicilan_akun_bayar,pihak,tujuan,tempat,kegiatan,catatan_lain,merek,jatuh_tempo';
const row=o=>H.split(',').map(k=>o[k]==null?'':o[k]).join(',');
const R=(o)=>row(Object.assign({mata_uang:'IDR'},o));
(async()=>{const b=await chromium.launch(),pg=await b.newPage(),errs=[];pg.on('pageerror',e=>errs.push(e.message));
await pg.goto('http://localhost:8765/index.html');
const seed=async(notes)=>{await pg.evaluate(n=>{localStorage.clear();const K={inbox:n.map(([id,tgl,teks])=>({id,tgl,teks,st:'diekspor'})),jurnal:[],seq:{},budget:{},cicilan:[],nama:{},tabungan:{}};
 [['1-110',20000000],['1-120',2000000],['1-100',3000000]].forEach(([a,v])=>K.jurnal.push({id_input:'SA-'+a+'-2026-09-01',tanggal:'2026-09-01',keterangan:'Saldo Awal',akun_debit:a,akun_kredit:'3-100',jumlah:v,mata_uang:'IDR',pihak:'',tujuan:'',item:'',subkategori:'',tempat:'',kegiatan:'',catatan_lain:'',merek:'',jatuh_tempo:''}));
 localStorage.setItem('keu',JSON.stringify(K))},notes);await pg.reload()};
const imp=async(csv)=>pg.evaluate(c=>{impor(c);return {t:document.querySelector('#hasil').innerText,j:K.jurnal.filter(j=>!String(j.id_input).startsWith('SA-')).map(j=>[j.id_input,j.akun_debit,j.akun_kredit,j.jumlah,j.pihak||'',j.keterangan]),st:K.inbox.map(x=>x.st)}},[H,...csv].join('\n'));
const saldo=a=>pg.evaluate(a=>{const M=hitung(()=>true),m=M[a]||{d:0,k:0};return m.d-m.k},a);
// ---- 1. Kas valas: tukar, belanja, jual
await seed([['T-261008-001','2026-10-08','Menukar Rp2.460.000 dari bank 1 menjadi 200 SGD dengan kurs 12300, valas disimpan tunai.'],['T-261010-001','2026-10-10','Membeli oleh-oleh 60 SGD dengan kurs 12400, dibayar dengan valas tunai.'],['T-261011-001','2026-10-11','Menjual sisa valas 100 SGD dengan kurs 12500, hasil Rp1.250.000 masuk ke bank 1.']]);
let r=await imp([R({id_input:'T-261008-001',tanggal:'2026-10-08',keterangan:'Tukar Rupiah Ke SGD',akun_debit:'1-105',akun_kredit:'1-110',jumlah:2460000,mata_uang:'SGD',jumlah_asing:200,kurs:12300}),
 R({id_input:'T-261010-001',tanggal:'2026-10-10',keterangan:'Beli Oleh-Oleh',akun_debit:'5-180',akun_kredit:'1-105',jumlah:744000,item:'Oleh-Oleh',mata_uang:'SGD',jumlah_asing:60,kurs:12400}),
 R({id_input:'T-261011-001',tanggal:'2026-10-11',keterangan:'Jual Valas SGD',akun_debit:'1-110',akun_kredit:'1-105',jumlah:1250000,mata_uang:'SGD',jumlah_asing:100,kurs:12500})]);
ok(r.st.every(s=>s=='selesai'),'valas: 3 catatan selesai ('+r.st+')');
ok(await saldo('1-105')==492000,'valas: Kas Valas = 40 SGD x 12.300 = 492.000 (dapat '+await saldo('1-105')+')');
ok(r.j.some(x=>x[0]=='T-261010-001'&&x[3]==738000),'valas: belanja dibukukan pada nilai buku 738.000');
ok(r.j.some(x=>x[0]=='T-261011-001'&&x[2]=='4-120'&&x[3]==20000),'valas: laba selisih kurs 20.000 ke 4-120');
ok(await saldo('1-100')==3000000,'valas: Kas Tunai tidak tersentuh');
// edit jurnal valas tetap lolos validasi (nilai buku != asing x kurs)
ok(await pg.evaluate(()=>{const i=K.jurnal.findIndex(j=>j.id_input=='T-261010-001'),j=K.jurnal[i],o=Object.assign({},j);Object.keys(o).forEach(k=>o[k]=String(o[k]??''));return validBaris(o,KOLOM.length,'',true).length==0}),'valas: edit jurnal nilai buku lolos (lenient)');
// ---- 2. valas dipakai sebelum ditukar -> ditolak
await seed([['T-261010-001','2026-10-10','Membeli oleh-oleh 60 SGD dengan kurs 12400, dibayar dengan valas tunai.']]);
r=await imp([R({id_input:'T-261010-001',tanggal:'2026-10-10',keterangan:'Beli Oleh-Oleh',akun_debit:'5-180',akun_kredit:'1-105',jumlah:744000,item:'Oleh-Oleh',mata_uang:'SGD',jumlah_asing:60,kurs:12400})]);
ok(/Kas valas SGD tidak cukup/.test(r.t)&&r.j.length==0,'valas: pemakaian tanpa penukaran ditolak');
// ---- 3. 1-105 tanpa mata uang asing ditolak
await seed([['T-261010-001','2026-10-10','Menukar Rp100.000 menjadi valas.']]);
r=await imp([R({id_input:'T-261010-001',tanggal:'2026-10-10',keterangan:'Tukar Valas',akun_debit:'1-105',akun_kredit:'1-110',jumlah:100000})]);
ok(/Kas Valas wajib mata_uang asing/.test(r.t)&&r.j.length==0,'valas: D 1-105 tanpa mata uang asing ditolak');
// ---- 4. Arisan
const ar=[['T-261109-001','2026-11-09','Membayar iuran arisan Dewi sebesar Rp300.000, dibayar dari e-wallet 1.'],['T-261109-002','2026-11-09','Mendapat giliran arisan Dewi sebesar Rp3.600.000, masuk ke bank 1.']];
await seed(ar);
const iur=R({id_input:'T-261109-001',tanggal:'2026-11-09',keterangan:'Setor Iuran Arisan Dewi',akun_debit:'1-130',akun_kredit:'1-120',jumlah:300000,pihak:'Arisan Dewi'});
r=await imp([iur,R({id_input:'T-261109-002',tanggal:'2026-11-09',keterangan:'Terima Giliran Arisan Dewi',akun_debit:'1-110',akun_kredit:'1-130',jumlah:3600000,pihak:'Arisan Dewi'})]);
ok(/giliran arisan: pelunasan piutang Arisan Dewi harus Rp300\.000/.test(r.t),'arisan: seluruh giliran dibukukan sebagai pelunasan piutang ditolak (harus 300.000)');
await seed(ar);
r=await imp([iur,R({id_input:'T-261109-002',tanggal:'2026-11-09',keterangan:'Terima Giliran Arisan Dewi',akun_debit:'1-110',akun_kredit:'1-130',jumlah:300000,pihak:'Arisan Dewi'}),R({id_input:'T-261109-002',tanggal:'2026-11-09',keterangan:'Terima Utang Arisan Dewi',akun_debit:'1-110',akun_kredit:'2-110',jumlah:3300000,pihak:'Arisan Dewi'})]);
ok(r.st.every(s=>s=='selesai')&&await saldo('1-130')==0&&await saldo('2-110')==-3300000,'arisan: iuran + giliran (pelunasan piutang + utang arisan) diterima, piutang nol, utang arisan 3.300.000');
await seed(ar);
r=await imp([iur,R({id_input:'T-261109-002',tanggal:'2026-11-09',keterangan:'Terima Giliran Arisan Dewi',akun_debit:'1-110',akun_kredit:'1-130',jumlah:300000,pihak:'Arisan Dewi'}),R({id_input:'T-261109-002',tanggal:'2026-11-09',keterangan:'Terima Selisih Arisan Dewi',akun_debit:'1-110',akun_kredit:'4-120',jumlah:3300000})]);
ok(/TIDAK boleh pendapatan lain/.test(r.t),'arisan: selisih giliran sebagai pendapatan 4-120 ditolak (harus utang arisan)');
ok(await pg.evaluate(()=>petunjukCatatan({id:'x',tgl:'2026-11-09',teks:'Mendapat giliran arisan Dewi sebesar Rp3.600.000, masuk ke bank 1.'},{S:{'P|Arisan Dewi':900000},known:['Arisan Dewi']})).then(t=>/ARISAN GILIRAN: pihak=Arisan Dewi; sisa piutang arisan tercatat=900000/.test(t)),'arisan: petunjuk memuat sisa piutang arisan');
// ---- 5. pihak pada baris non hutang dibuang otomatis (DP penjualan, bunga utang)
await seed([['T-260922-001','2026-09-22','Menjual sepeda bekas Rp1.200.000 kepada Eko, dibayar Rp700.000 tunai dan sisanya dibayar 5 Oktober.']]);
r=await imp([R({id_input:'T-260922-001',tanggal:'2026-09-22',keterangan:'Jual Sepeda Bekas',akun_debit:'1-100',akun_kredit:'4-120',jumlah:700000,pihak:'Eko'}),R({id_input:'T-260922-001',tanggal:'2026-09-22',keterangan:'Jual Sepeda Sisa',akun_debit:'1-130',akun_kredit:'4-120',jumlah:500000,pihak:'Eko',jatuh_tempo:'2026-10-05'})]);
ok(r.st[0]!='diekspor'&&r.j.length==2&&r.j[0][4]==''&&r.j[1][4]=='Eko','pihak: baris DP tidak lagi ditolak, pihak dibuang di baris tunai');
// ---- 6. tarik tunai dari kartu kredit
await seed([['T-261110-001','2026-11-10','Menarik tunai dari kartu kredit Rp500.000 ke kas, biaya tarik tunai Rp25.000 ditagihkan ke kartu kredit.']]);
r=await imp([R({id_input:'T-261110-001',tanggal:'2026-11-10',keterangan:'Tarik Tunai Kartu Kredit',akun_debit:'1-100',akun_kredit:'2-100',jumlah:500000}),R({id_input:'T-261110-001',tanggal:'2026-11-10',keterangan:'Biaya Tarik Tunai',akun_debit:'5-190',akun_kredit:'2-100',jumlah:25000,item:'Biaya Tarik Tunai'})]);
ok(r.st[0]=='selesai','tarik tunai kartu kredit diterima');
// ---- 7. kompensasi utang-piutang
await seed([['T-261101-001','2026-11-01','Meminjam uang Rp300.000 dari Rudi, diterima di kas.'],['T-261102-001','2026-11-02','Meminjamkan uang Rp300.000 ke Rudi, dari kas.'],['T-261116-001','2026-11-16','Utang ke Rudi Rp300.000 dikompensasi dengan piutang ke Rudi Rp300.000, tanpa uang tunai.']]);
r=await imp([R({id_input:'T-261101-001',tanggal:'2026-11-01',keterangan:'Pinjam Dari Rudi',akun_debit:'1-100',akun_kredit:'2-110',jumlah:300000,pihak:'Rudi'}),R({id_input:'T-261102-001',tanggal:'2026-11-02',keterangan:'Pinjamkan Ke Rudi',akun_debit:'1-130',akun_kredit:'1-100',jumlah:300000,pihak:'Rudi'}),R({id_input:'T-261116-001',tanggal:'2026-11-16',keterangan:'Kompensasi Utang Piutang Rudi',akun_debit:'2-110',akun_kredit:'1-130',jumlah:300000,pihak:'Rudi'})]);
ok(r.st.every(s=>s=='selesai'),'kompensasi utang-piutang diterima tanpa peringatan arah ('+r.st+')');
ok(errs.length==0,'tanpa galat JS '+errs.join(';'));await b.close()})();
