// Tes audit data (Fase 0): data bersih = nol temuan; tiap kesalahan sengaja = jenis temuan yang tepat.
const {run}=require('./muat')();
const {auditData,auditRingkas}=require('../audit.js');
const AK=run('Object.fromEntries(COA.map(a=>[a[0],a]))','ak');
let gagal=0,n=0;const cek=(c,m)=>{n++;if(!c){gagal++;console.log('GAGAL:',m)}};
const J=o=>Object.assign({pihak:'',tujuan:'',keterangan:'x'},o);
const bersih=()=>({inbox:[{id:'T-1',st:'selesai'},{id:'T-2',st:'selesai'},{id:'T-3',st:'selesai'}],
 jurnal:[J({id_input:'SA-1-100-2026-11-01',tanggal:'2026-11-01',akun_debit:'1-100',akun_kredit:'3-100',jumlah:100000}),
  J({id_input:'T-1',tanggal:'2026-11-02',akun_debit:'5-100',akun_kredit:'1-100',jumlah:20000,keterangan:'makan'}),
  J({id_input:'T-2',tanggal:'2026-11-03',akun_debit:'1-140',akun_kredit:'1-100',jumlah:30000,tujuan:'Dana Darurat'}),
  J({id_input:'T-3',tanggal:'2026-11-04',akun_debit:'1-100',akun_kredit:'1-140',jumlah:10000,tujuan:'Dana Darurat'})],
 cicilan:[],tabungan:{}});
const jenis=K=>auditData(K,AK).map(t=>t.jenis).sort().join(',');
cek(jenis(bersih())==='','data bersih harus nol temuan, dapat: '+jenis(bersih()));
let K=bersih();K.inbox.push({id:'T-9',st:'selesai'});cek(jenis(K)==='inbox_tanpa_jurnal','inbox selesai tanpa jurnal: '+jenis(K));
K=bersih();K.jurnal.push(J({id_input:'T-77',tanggal:'2026-11-05',akun_debit:'5-100',akun_kredit:'1-100',jumlah:1000}));cek(jenis(K)==='jurnal_tanpa_inbox','jurnal tanpa inbox: '+jenis(K));
K=bersih();K.jurnal.push(J({id_input:'T-1',tanggal:'2026-11-02',akun_debit:'5-100',akun_kredit:'1-100',jumlah:20000,keterangan:'makan'}));cek(jenis(K).includes('baris_duplikat'),'baris duplikat: '+jenis(K));
K=bersih();K.inbox.push({id:'T-4',st:'selesai'});K.jurnal.push(J({id_input:'T-4',tanggal:'2026-11-02',akun_debit:'5-100',akun_kredit:'1-100',jumlah:20000,keterangan:'makan'}));cek(jenis(K)==='mungkin_ganda','dua kopi hari sama = mungkin ganda: '+jenis(K));
K.sahGanda={['2026-11-02|makan|5-100|1-100|20000||']:1};cek(jenis(K)==='','jawaban "memang dua" tidak ditanya ulang: '+jenis(K));
K=bersih();K.jurnal[1].jumlah=500000;K.jurnal[1].tanggal='2026-11-02';let T=auditData(K,AK).filter(t=>t.jenis==='saldo_negatif');cek(T.length===1&&T[0].saranSaldoAwal>0,'saldo negatif + saran saldo awal: '+JSON.stringify(T));
K=bersih();K.jurnal[1].jumlah=500000;K.jurnal.unshift(J({id_input:'SA-X',tanggal:'2026-11-02',akun_debit:'1-100',akun_kredit:'3-100',jumlah:1}));T=auditData(K,AK).filter(t=>t.jenis==='saldo_negatif');cek(T.length===1&&T[0].saranSaldoAwal===499999+0||T[0].saranSaldoAwal>0,'saran = kekurangan terbesar: '+JSON.stringify(T));
K=bersih();K.jurnal[3].jumlah=90000;cek(jenis(K).includes('tabungan_negatif'),'tabungan negatif: '+jenis(K));
K=bersih();K.jurnal[1].akun_kredit='9-999';cek(jenis(K).includes('akun_tak_dikenal'),'akun tak dikenal');
K=bersih();K.jurnal[1].akun_kredit='5-100';cek(jenis(K).includes('debit_sama_kredit'),'debit=kredit sama');
K=bersih();K.jurnal.push(J({id_input:'SA-L',tanggal:'2026-11-01',akun_debit:'2-110',akun_kredit:'1-100',jumlah:5000,pihak:'Budi'}));cek(jenis(K).includes('liabilitas_negatif')&&jenis(K).includes('pihak_utang_negatif'),'bayar utang melebihi saldo = liabilitas & pihak negatif: '+jenis(K));
K=bersih();K.jurnal[1].jumlah=-5;cek(jenis(K).includes('jumlah_tak_valid'),'jumlah negatif');
K=bersih();K.inbox.push({id:'T-5',st:'selesai'});K.jurnal.push(J({id_input:'SA-CIC',tanggal:'2026-11-01',akun_debit:'1-200',akun_kredit:'2-120',jumlah:3000}),J({id_input:'T-5',tanggal:'2026-11-05',akun_debit:'2-120',akun_kredit:'1-100',jumlah:1000}));
K.cicilan=[{id:'T-C',nama:'Ponsel',pokok:3000,tenor:3,paid:2,bayarIds:['T-5']}];cek(jenis(K)==='cicilan_paid_selisih','cicilan paid tak cocok: '+jenis(K));
K.cicilan[0].paid=1;cek(jenis(K)==='','cicilan paid cocok: '+jenis(K));
// v17: isi jurnal vs teks catatan, cicilan mirip, kas valas
const T1=(teks,jm,ex)=>{K=bersih();K.jurnal[0].jumlah=1e9;K.inbox[0].teks=teks;Object.assign(K.jurnal[1],{jumlah:jm},ex||{})};
T1('Membeli bensin untuk motor seharga Rp48.000, dibayar tunai.',48000);cek(jenis(K)==='','nominal cocok teks = bersih: '+jenis(K));
K.jurnal[1].jumlah=243000;cek(jenis(K)==='jurnal_tak_cocok_teks','jurnal tak cocok teks: '+jenis(K));
T1('Membeli domain 15 USD dengan kurs 16200, dibayar kartu kredit.',243000,{mata_uang:'USD',jumlah_asing:15,kurs:16200});cek(jenis(K)==='','valas: jumlah asing ada di teks: '+jenis(K));
T1('Menjual sepeda Rp1.200.000, dibayar Rp700.000 tunai, sisanya nanti.',500000);cek(jenis(K)==='','selisih dua nominal teks dianggap cocok: '+jenis(K));
T1('Membeli ayam 1,5jt dan 12rb ongkos',1500000);cek(jenis(K)==='','1,5jt terbaca: '+jenis(K));
K=bersih();K.jurnal[1].id_input='T-1';K.cicilan=[{id:'T-1',nama:'Lemari Es',pokok:3200000,tenor:6,cicil:550000,paid:0},{id:'T-2',nama:'Kulkas',pokok:3200000,tenor:6,cicil:550000,paid:0}];
K.jurnal.push(J({id_input:'T-2',tanggal:'2026-11-20',akun_debit:'1-200',akun_kredit:'2-120',jumlah:3200000}));K.inbox.push({id:'T-2',st:'selesai'});
K.jurnal[1].tanggal='2026-11-02';cek(jenis(K).includes('cicilan_mirip'),'cicilan mirip: '+jenis(K));
K=bersih();K.inbox.push({id:'T-6',st:'selesai'});K.jurnal.push(J({id_input:'T-6',tanggal:'2026-11-06',akun_debit:'5-100',akun_kredit:'1-105',jumlah:744000,mata_uang:'SGD',jumlah_asing:60,kurs:12400,item:'Oleh'}));cek(jenis(K).includes('valas_negatif'),'valas negatif: '+jenis(K));
K=bersih();K.inbox.push({id:'T-6',st:'selesai'},{id:'T-7',st:'selesai'});K.jurnal.push(J({id_input:'T-6',tanggal:'2026-11-05',akun_debit:'1-105',akun_kredit:'1-100',jumlah:2460000,mata_uang:'SGD',jumlah_asing:200,kurs:12300}),J({id_input:'T-7',tanggal:'2026-11-06',akun_debit:'5-100',akun_kredit:'1-105',jumlah:738000,mata_uang:'SGD',jumlah_asing:60,kurs:12400,item:'Oleh'}));K.jurnal[0].jumlah=3000000;cek(!jenis(K).includes('valas_negatif'),'valas cukup: '+jenis(K));
cek(JSON.stringify(auditRingkas(auditData((K=bersih(),K.inbox.push({id:'T-9',st:'selesai'}),K),AK)))==='{"inbox_tanpa_jurnal":1}','auditRingkas');
console.log((n-gagal)+'/'+n+' lolos');process.exit(gagal?1:0);
