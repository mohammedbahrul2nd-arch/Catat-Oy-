/* ANALISIS CATATAN (tanpa API, murni aturan kata).
   1) analisisHP  : membaca kalimat hutang/piutang -> arah (utang/piutang), pihak, nominal, akun.
   2) periksaCatatan : mencari informasi yang KURANG (pihak, nominal, kurs, tenor, tujuan tabungan, ...).
   3) hpCek       : pemeriksa silang CSV dari AI terhadap catatan asli (dipakai saat impor).
   4) UJI         : daftar kalimat uji; dipakai tombol "Uji kalimat" di tab Hutang dan tes Node. */
(function(G){
'use strict';
const FP=new Set(['saya','aku','gue','gw','gua','ku','aq','kami','kita']);
const KRB=new Set(['teman','temen','kawan','sahabat','kakak','kak','adik','abang','bang','mas','mbak','ayah','bapak','ibu','mama','papa','paman','om','bibi','tante','sepupu','tetangga','rekan','kolega','bos','atasan','pacar','istri','suami','anak','nenek','kakek','mertua','keponakan']);
const STOP=new Set((', dari dr ke kepada pada sama ama oleh untuk utk buat dengan dgn yang dan lalu kemudian karena sebesar seharga senilai sejumlah sebanyak '+
 'dibayar dibayarkan diterima diambil dipotong secara via lewat pakai memakai menggunakan cash tunai kas transfer tf qris bank rekening ewallet e-wallet dompet digital '+
 'uang duit rupiah rp sebagai keperluan hari ini tadi kemarin pagi siang sore malam besok telah sudah sedang akan mau ingin baru lagi sempat pernah juga ya nih deh dong '+
 'mencatat catat bahwa tersebut itu sebagian seluruh semua lunas cicilan angsuran pinjaman utang hutang piutang utangnya hutangnya pelunasan pembayaran pengembalian bayaran talangan '+
 'minggu bulan tanggal tgl jam pukul di dalam saat ketika setelah sebelum kembali balik lama kini sekarang sebuah satu sejumlah '+
 'dp muka panjar sisanya sisa kekurangan kekurangannya selebihnya dulu nanti depan pake pakek kartu kredit kk paylater').split(' '));
const AKUNW=new Set(['kas','tunai','cash','kontan','bank','rekening','transfer','tf','qris','ewallet','e-wallet','gopay','ovo','shopeepay','linkaja','debit','atm','mbanking','m-banking','wallet']);
const R_LEND_TAL=/^(menalangi|menalangkan|nalangin|nalangi|talangin|talangi)$/;
const R_LEND=/^(meminjamkan|minjamkan|pinjamkan|meminjami|minjami|pinjami|minjemin|minjamin|meminjemin|pinjemin|pinjamin|meminjamin|menghutangi|menghutangkan|mengutangi|mengutangkan|ngutangin|ngutangi|ngutangkan|ngehutangin|menalangi|menalangkan|nalangin|nalangi|talangin|talangi)$/;
const R_BORROW=/^(meminjam|minjam|pinjam|pinjem|meminjem|minjem|berutang|berhutang|ngutang|ngehutang|mengutang|menghutang)$/;
const R_PASREC=/^(dipinjami|dipinjamkan|dipinjemin|dipinjamin|diutangi|diutangkan|dihutangi|ditalangi|ditalangkan|ditalangin|diutangin|dihutangin)$/;
const R_PASBOR=/^(dipinjam|dipinjem|diutang|dihutang)$/;
const R_PAY=/^(membayar|bayar|melunasi|lunasi|melunasin|lunasin|mencicil|cicil|menyicil|nyicil|membayarkan|bayarkan|mengembalikan|kembalikan|balikin|membalikin|ngembaliin|mengembaliin|menebus|tebus)$/;
const R_RET=/^(mengembalikan|kembalikan|balikin|membalikin|ngembaliin|mengembaliin)$/;
const R_PASPAID=/^(dibayar|dibayarkan|dikembalikan|dilunasi|dibalikin|dicicil)$/;
const R_RECV=/^(menerima|terima|diterima|mendapat|mendapatkan|dapat|dapet)$/;
const R_GIVE_A=/^(memberi|memberikan|ngasih|kasih|mengasih|mengasihkan|ngasi)$/;
const R_GIVE_P=/^(diberi|diberikan|dikasih|dikasi)$/;
const LOANW=/(pinjam|minjam|pinjem|minjem|utang|hutang|piutang|talang|nalang)/;
const isVerb=w=>R_LEND.test(w)||R_BORROW.test(w)||R_PASREC.test(w)||R_PASBOR.test(w)||R_PAY.test(w)||R_PASPAID.test(w)||R_RECV.test(w)||R_GIVE_A.test(w)||R_GIVE_P.test(w);
const tcN=s=>String(s).trim().replace(/\s+/g,' ').split(' ').map(w=>w?w[0].toUpperCase()+w.slice(1).toLowerCase():w).join(' ');
const rpf=n=>'Rp'+Math.abs(Math.round(n)).toLocaleString('id-ID');
const K_=()=>(typeof K!=='undefined'?K:{nama:{},tabungan:{},jurnal:[],inbox:[]});

/* ---------- nominal ---------- */
const MULT={k:1e3,rb:1e3,ribu:1e3,rebu:1e3,jt:1e6,juta:1e6,miliar:1e9,milyar:1e9};
/* v20: slang nominal rupiah (goceng=5.000, ceban=10.000, dst). "2 goceng" = 2 x 5.000 */
const SLANG={seceng:1e3,gopek:500,goceng:5e3,ceban:1e4,noban:2e4,goban:5e4};
const RE_SLANG=/(?:\b(\d{1,3})\s*)?\b(seceng|gopek|goceng|ceban|noban|goban)\b/gi;
const RE_NOM=/(rp\.?\s*)?(\d{1,3}(?:[.,]\d{3})+(?:,\d{1,2})?|\d+(?:[.,]\d+)?)(?:\s*(k|rb|ribu|rebu|jt|juta|miliar|milyar)(?![a-z0-9]))?/gi;
function nominal(t){const out=[];let m;RE_NOM.lastIndex=0;
 while((m=RE_NOM.exec(t))){const rp=!!m[1],num=m[2],un=(m[3]||'').toLowerCase(),i=m.index,j=i+m[0].length;
  const pre=t.slice(Math.max(0,i-14),i).toLowerCase(),post=t.slice(j,j+14).toLowerCase(),c0=t[i-1],c1=t[j];
  if(!rp&&!un){
   if(/(bank|wallet|dompet|nomor|no\.?|tanggal|tgl|ke-?|kode|id|rekening)\s*$/.test(pre))continue;
   if(/^\s*(seceng|gopek|goceng|ceban|noban|goban)\b/.test(post))continue;
   if(/^\s*(bulan|bln|hari|minggu|tahun|kali|x\b|kg|gram|gr\b|liter|lt\b|buah|pcs|biji|orang|%|persen|usd|sgd|eur|jpy|myr|aud|gbp|cny|sar|krw|thb|hkd|chf|inr|desember|januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|jam|menit)/.test(post))continue;
   if(/[-\/]/.test(c0||'')||/[-\/]/.test(c1||''))continue;}
  else if(!rp&&un&&/^\s*(usd|sgd|eur|jpy|myr)/.test(post))continue;
  let v;
  if(un){let n=num;if(/^\d{1,3}([.,]\d{3})+$/.test(n)&&!/[.,]\d{1,2}$/.test(n))n=n.replace(/[.,]/g,'');else n=n.replace(',','.');v=parseFloat(n)*MULT[un]}
  else if(/^\d{1,3}([.,]\d{3})+(,\d{1,2})?$/.test(num)){const dm=num.match(/,(\d{1,2})$/);v=parseInt(num.replace(/,\d{1,2}$/,'').replace(/[.,]/g,''),10)+(dm&&/^\d{1,3}(\.\d{3})+,/.test(num)?parseFloat('0.'+dm[1]):0)}   // v20: Rp45.250,75 = 45.251 (dibulatkan, bukan dipotong)
  else if(/^\d+$/.test(num))v=parseInt(num,10);
  else continue;
  if(!isFinite(v)||v<=0)continue;
  out.push({v:Math.round(v),i,j,kecil:!rp&&!un&&v<1000})}
 let q;RE_SLANG.lastIndex=0;
 while((q=RE_SLANG.exec(t))){const n=q[1]?parseInt(q[1],10):1;out.push({v:n*SLANG[q[2].toLowerCase()],i:q.index,j:q.index+q[0].length,kecil:false,slang:true})}
 return out.sort((a,b)=>a.i-b.i)}
const NW={nol:0,satu:1,dua:2,tiga:3,empat:4,lima:5,enam:6,tujuh:7,delapan:8,sembilan:9,setengah:.5};
function angkaKata(tok){ // kembalikan {v,from,to} untuk deretan kata bilangan yang memuat ribu/juta/ratus
 const isN=w=>w in NW||/^(se(puluh|belas|ratus|ribu|juta|miliar)|sepuluh|sebelas|belas|puluh|ratus|ribu|juta|miliar)$/.test(w);
 for(let a=0;a<tok.length;a++){if(!isN(tok[a].w))continue;let b=a;while(b+1<tok.length&&(isN(tok[b+1].w)))b++;
  let tot=0,ch=0,last=0,unit=false;
  for(let k=a;k<=b;k++){const w=tok[k].w;
   if(w in NW)last=NW[w];
   else if(w=='sepuluh')ch+=10;else if(w=='sebelas')ch+=11;
   else if(w=='belas'){ch+=10+last;last=0}
   else if(w=='puluh'){ch+=(last||1)*10;last=0}else if(w=='sepuluh')ch+=10;
   else if(w=='seratus'){ch+=100}else if(w=='ratus'){ch+=(last||1)*100;last=0}
   else if(w=='seribu'){tot+=1000;unit=true}else if(w=='ribu'){tot+=((ch+last)||1)*1e3;ch=0;last=0;unit=true}
   else if(w=='sejuta'){tot+=1e6;unit=true}else if(w=='juta'){tot+=((ch+last)||1)*1e6;ch=0;last=0;unit=true}
   else if(w=='semiliar'){tot+=1e9;unit=true}else if(w=='miliar'){tot+=((ch+last)||1)*1e9;ch=0;last=0;unit=true}
   else if(w=='sepuluh')ch+=10;}
  tot+=ch+last;
  if((unit||tot>=100)&&tot>=100)return{v:Math.round(tot),from:a,to:b};
  a=b}
 return null}

/* ---------- akun ---------- */
const SLOT_=['1-110','1-111','1-112','1-113','1-114','1-120','1-121','1-122'];
const esk=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const KK_PENGGERAK=/\b(dengan|dgn|pakai|pake|pakek|memakai|menggunakan|lewat|via|dibayar|dibayarkan)\s+(?:dengan\s+|pakai\s+|pake\s+)?(kartu kredit|kk|paylater|pay later)\b/;
function akunTerdeteksi(low){low=String(low).replace(/\b(tanpa|tidak ada|bukan)\s+(uang\s+)?(tunai|kas|cash)\b/g,' ');const f=[],add=(c,e)=>{if(!f.some(x=>x[0]==c))f.push([c,e])},nm=K_().nama||{};
 Object.entries(nm).forEach(([c,n])=>{const x=String(n).toLowerCase();if(x&&new RegExp('(^|[^a-z0-9])'+esk(x)+'([^a-z0-9]|$)').test(low))add(c,1)});
 for(const m of low.matchAll(/\bbank\s*([1-5])\b/g))add(SLOT_[+m[1]-1],1);
 for(const m of low.matchAll(/\be-?wallet\s*([1-3])\b/g))add(SLOT_[4+ +m[1]],1);
 if(/\b(valas tunai|kas valas|uang valas|simpan(an)? valas|valas disimpan)\b/.test(low))add('1-105',1);
 if(/\b(kas|tunai|cash|kontan)\b/.test(low)&&!/\bvalas\s+tunai\b/.test(low)&&!/\btunai\b.*\bvalas\b/.test(low))add('1-100',1);
 if(/\b(gopay|ovo|shopeepay|linkaja|e-?wallet|dompet digital)\b/.test(low)&&!f.some(x=>/^1-12/.test(x[0])))add('1-120',1);
 if(/\b(transfer|tf|rekening|qris|debit|atm|m-?banking|bank)\b/.test(low)&&!f.some(x=>/^1-11/.test(x[0])))add('1-110',1);
 if(KK_PENGGERAK.test(low))add('2-100',1);   // v19: "dengan/pakai/pake/lewat/via/dibayar kartu kredit|kk|paylater" = akun sumber 2-100 (bukan "tagihan kartu kredit")
 return f}

/* ---------- tokenisasi & nama ---------- */
const token=s=>s.replace(/[,;:()!?]/g,' , ').split(/[\s"“”]+/).map(x=>x.replace(/^[.\-]+|[.\-]+$/g,'')).filter(Boolean).map(o=>({o,w:o.toLowerCase()}));
let AKUNX=new Set();
const isStop=w=>STOP.has(w)||w=='#n'||/^\d+$/.test(w)||isVerb(w)||AKUNW.has(w)||AKUNX.has(w)||FP.has(w);
function namaFrase(tok,i,maks){maks=maks||4;const out=[];
 for(let k=i;k<tok.length&&out.length<maks;k++){const w=tok[k].w;
  if(KRB.has(w)&&tok[k+1]&&FP.has(tok[k+1].w)){const r=namaFrase(tok,k+2,maks);return r.length?r:[tok[k].o]}
  if(isStop(w))break;out.push(tok[k].o)}
 return out}
function prep(tok,set,from){for(let i=from;i<tok.length;i++){if(!set.has(tok[i].w))continue;const n=tok[i+1];if(!n)continue;
  if(FP.has(n.w))return{fp:true,idx:i};const nm=namaFrase(tok,i+1);if(nm.length)return{nama:tcN(nm.join(' ')),idx:i}}
 return null}
function langsung(tok,i){const skip=new Set(['uang','duit','dana','sebesar','senilai','sejumlah','#n','rp','rupiah','pinjaman','pinjam','utang','hutang','talangan']);
 let k=i;while(k<tok.length&&skip.has(tok[k].w))k++;
 if(!tok[k])return null;if(FP.has(tok[k].w))return{fp:true};const nm=namaFrase(tok,k);return nm.length?{nama:tcN(nm.join(' '))}:null}
function subjek(tok,vi){const pre=tok.slice(0,vi);
 for(let k=0;k<pre.length;k++){const w=pre[k].w;
  if(FP.has(w)&&!(k>0&&KRB.has(pre[k-1].w)))return{me:true,implisit:false};
  if(STOP.has(w)||w=='#n'||/^\d+$/.test(w)||AKUNW.has(w)||AKUNX.has(w))continue;
  const nm=namaFrase(pre,k);if(nm.length)return{me:false,nama:tcN(nm.join(' '))};}
 return{me:true,implisit:true}}
function cariVerba(tok,low){const loan=LOANW.test(low);
 for(let i=0;i<tok.length;i++){const w=tok[i].w,nx=tok.slice(i+1,i+4).map(t=>t.w);
  if(R_LEND.test(w))return{k:'L',i};
  if(R_PASREC.test(w))return{k:'PR',i};
  if(R_PASBOR.test(w))return{k:'PB',i};
  if(R_GIVE_A.test(w)&&nx.some(x=>/^(pinjam|pinjaman|utang|hutang|talangan)$/.test(x)))return{k:'L',i,give:true};
  if(R_GIVE_P.test(w)&&nx.some(x=>/^(pinjam|pinjaman|utang|hutang|talangan)$/.test(x)))return{k:'PR',i};
  if(R_PAY.test(w)&&(loan||R_RET.test(w)))return{k:'Y',i};
  if(R_PASPAID.test(w)&&(loan||/dikembalikan|dibalikin/.test(w)))return{k:'PY',i};
  if(R_RECV.test(w)){const win=nx.join(' ');
   if(/\bganti\b/.test(win)&&/(talangan|utang|hutang|pinjaman|uang)/.test(win))return{k:'TP',i};   // "menerima ganti uang talangan dari X" = X mengganti uang yang Anda talangi
   if(/pembayaran|pelunasan|pengembalian|bayaran|cicilan|angsuran/.test(win))return{k:'TP',i};
   if(/\bpiutang\b/.test(win)&&!/\bbaru\b/.test(win))return{k:'TP',i};   // v20: "terima (sebagian) piutang dari X" = X membayar piutang (bukan utang baru; "piutang" memuat kata "utang")
   if(/\b(pinjaman|utang|hutang|talangan)\b/.test(win))return{k:'U',i,recv:true}}
  if(R_BORROW.test(w))return{k:'B',i}}
 let j=tok.findIndex(t=>/^(utang|hutang)$/.test(t.w));if(j>=0)return{k:'B',i:j,nomina:true};
 j=tok.findIndex(t=>t.w=='pinjaman');if(j>=0)return{k:'B',i:j,nomina:true};
 j=tok.findIndex(t=>t.w=='piutang');if(j>=0)return{k:'PI',i:j};
 return null}

const LABEL={U:'UTANG BARU (uang masuk ke Anda)',P:'PIUTANG BARU (uang keluar dari Anda)',BU:'BAYAR UTANG (uang keluar dari Anda)',TP:'TERIMA PELUNASAN PIUTANG (uang masuk ke Anda)',UL:'UTANG LAMA (sudah ada sebelum pencatatan)',PL:'PIUTANG LAMA (sudah ada sebelum pencatatan)',BK:'BELANJA BERUTANG (tidak ada uang keluar)',OF:'KOMPENSASI UTANG & PIUTANG (tidak ada uang bergerak)',HP:'HAPUS PIUTANG / DIIKHLASKAN (tidak ada uang bergerak; Debit 5-900, Kredit 1-130)',HU:'UTANG DIHAPUSKAN PIHAK LAIN (tidak ada uang bergerak; Debit 2-110, Kredit 4-120)'};
const KET={U:'Pinjam Dari ',P:'Pinjamkan Ke ',BU:'Bayar Utang Ke ',TP:'Terima Piutang Dari ',UL:'Utang Lama ',PL:'Piutang Lama ',BK:'Beli Dengan Utang Ke ',OF:'Kompensasi Utang Piutang ',HP:'Catat Piutang Diikhlaskan ',HU:'Catat Utang Dihapuskan '};
const FLIP={U:'P',P:'U',BU:'TP',TP:'BU',UL:'PL',PL:'UL',BK:'BK',OF:'OF',HP:'HP',HU:'HU'};
const jur=(j,A)=>({U:[A,'2-110'],P:['1-130',A],BU:['2-110',A],TP:[A,'1-130'],UL:['3-100','2-110'],PL:['1-130','3-100'],BK:[null,'2-110'],OF:['2-110','1-130'],HP:['5-900','1-130'],HU:['2-110','4-120']})[j];
const lawan=(a,b)=>{if(!a||!b)return true;const x=a.toLowerCase(),y=b.toLowerCase();return x==y||x.split(' ').every(t=>y.includes(t))||y.split(' ').every(t=>x.includes(t))};
function cocokPihak(n,known){if(!n)return n;const k=(known||[]).find(x=>x.toLowerCase()==n.toLowerCase())||(known||[]).find(x=>lawan(x,n)&&Math.min(x.length,n.length)>=3);return k||n}

/* ---------- pembaca khusus v18 ---------- */
const LEMBAGA=/^(kantor|perusahaan|sekolah|kampus|koperasi|kelurahan|kecamatan|rt|rw|yayasan|instansi|bos)$/i;
const BUKAN_ORANG=/^(saya|aku|gue|gw|kita|kami|dia|ia|itu|ini|yang|sudah|udah|telah|sempat|lagi|nanti|baru|belum|tidak|nggak|gak|ga)$/i;
const selisihKursOto=t=>/\b(rugi|untung|laba)\s+selisih\s+kurs\b/i.test(String(t||''))&&/\b(tukar|menukar|jual|menjual|lunas|pelunasan)\b/i.test(String(t||''));
/* v19 Q7: "(rugi|untung) selisih kurs sebesar Rp... atas ..." tanpa tukar/jual/lunas = nominal SUDAH diketahui; kurs tidak perlu ditanyakan */
const selisihKursManual=t=>{const s=String(t||'');const m=s.match(/\b(rugi|untung|laba)\s+selisih\s+kurs\s+(?:sebesar\s+|senilai\s+|sejumlah\s+)?(?:rp\.?\s*)?\d/i);
 if(!m||/\b(tukar|menukar|ditukar|penukaran|jual|menjual|dijual|penjualan|lunas|pelunasan)\b/i.test(s))return null;const n=nominal(s).filter(x=>!x.kecil);if(!n.length)return null;
 const rugi=/^rugi$/i.test(m[1]),ac=akunTerdeteksi(s.toLowerCase());return{rugi,jumlah:n[0].v,akun:ac.length?ac[0][0]:''}};
/* v19 Q3: bunga tabungan. Akun bank/e-wallet yang disebut menang atas "tujuan tabungan"; tujuan hanya bila namanya ada di catatan */
function bungaBaca(teks){const t=String(teks||''),low=t.toLowerCase();
 if(!/\bbunga\b/.test(low)||!/\btabungan\b/.test(low)||!/\b(dapet|dapat|mendapat|mendapatkan|nerima|menerima|terima|diterima|masuk|cair|dikreditkan)\b/.test(low))return null;
 if(/\b(pajak|bayar|membayar|dibayar|bayarkan|potong|dipotong|cicilan|pinjaman|kartu kredit|denda|biaya|admin)\b/.test(low))return null;
 const tj=Object.keys(K_().tabungan||{}).find(n=>low.includes(String(n).toLowerCase()));
 const m=low.match(/\b(?:masuk|cair|diterima|disetor|ditransfer|dikreditkan)\s+(?:ke dalam|ke|di|pada)\s+(.{0,30})/),ak=m?akunTerdeteksi(m[1]):[],eks=ak.length>0,ac=eks?ak:akunTerdeteksi(low).filter(x=>x[0]!='2-100');
 const n=nominal(t).filter(x=>!x.kecil);
 return{tujuan:tj||'',akun:tj?'':(ac.length?ac[0][0]:''),eks:!tj&&eks,jumlah:n.length?n[0].v:0}}
function bungaCek(x,rows,keras){const E=[],W=[],b=bungaBaca(x.teks);if(!b||b.tujuan||!b.akun)return{E,W};
 const pre='',bunga=rows.filter(r=>r.akun_kredit=='4-120'||r.akun_debit=='1-140');if(!bunga.length)return{E,W};
 const salah=bunga.filter(r=>r.akun_debit=='1-140'||r.akun_debit!=b.akun);
 if(salah.length){const m=pre+'akun di catatan adalah '+b.akun+' tetapi CSV memakai '+salah[0].akun_debit+' (bunga tabungan masuk ke rekening yang disebut: Debit '+b.akun+', Kredit 4-120, tanpa tujuan tabungan)';((b.eks||keras)?E:W).push(m)}
 return{E,W}}
/* v19 Q5: refund = kredit akun Beban asal. Cari pembelian sebelumnya (item ada di catatan) pada jurnal. */
const REFUND_TEKS=/\b(refund|dikembalikan|pengembalian dana|dibatalkan)\b/i;
const REFUND_KET=/^(terima\s+)?(refund|pengembalian\s+dana)\b/i;
function refundAsal(teks,tgl,jurnal,AKx){const low=' '+String(teks||'').toLowerCase().replace(/[^a-z0-9]+/g,' ')+' ',A=AKx||(typeof AK!=='undefined'?AK:{}),hit=new Map();
 (jurnal||[]).forEach(j=>{const a=A[j.akun_debit];if(!a||a[2]!='Beban'||j.akun_debit=='5-900'||!j.item)return;if(tgl&&j.tanggal>tgl)return;
  const it=' '+String(j.item).toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()+' ';if(it.trim().length<4||!low.includes(it))return;
  const o=hit.get(j.akun_debit)||{akun:j.akun_debit,item:j.item,n:0};o.n++;hit.set(j.akun_debit,o)});
 return hit.size==1?[...hit.values()][0]:null}
const R_HAPUS=/\b(diikhlasin|diikhlaskan|ikhlasin|ngikhlasin|mengikhlaskan|diikhlasken|dihapus|dihapuskan|dihapusbukukan|write[- ]?off|diputihkan|dibebaskan|dianggap lunas|tidak ditagih lagi|nggak ditagih lagi|gak ditagih lagi)\b/i;
function bacaHapus(t,known,S){const low=t.toLowerCase();if(!R_HAPUS.test(low))return null;
 const pm=t.match(/\b(piutang|utang|hutang)\s+(?:dari\s+|ke\s+|kepada\s+|atas\s+|si\s+)?([A-Za-z]+)/i);let pihak='';
 if(pm&&!/^(sisa|lama|rp|dari|yang|ke|kepada|dan|dicatat|sebesar|senilai|diikhlasin|diikhlaskan|dihapus|dihapuskan|sudah|udah|nya)$/i.test(pm[2]))pihak=tcN(pm[2]);
 if(!pihak){const k=(known||[]).find(n=>new RegExp('\\b'+esk(n.toLowerCase())+'\\b').test(low));if(k)pihak=k}
 const kn=(known||[]).find(n=>n.toLowerCase()==pihak.toLowerCase());if(kn)pihak=kn;
 const jn=/piutang/.test(low)?'HP':/(utang|hutang)/.test(low)?'HU':'';
 if(jn=='HP'||(!jn&&pihak&&kn&&S&&(S['P|'+kn]||0)>0))return{jenis:'HP',pihak};
 if(jn=='HU'&&/\b(dibebaskan|dihapus|dihapuskan|diputihkan|diikhlas\w*|dianggap lunas)\b/.test(low)&&!/\b(saya|aku|gue)\s+(ikhlas|hapus)/.test(low))return{jenis:'HU',pihak};
 return null}
/* ganti rugi: "nalangin X ... (nanti) diganti <pihak>" = piutang baru; "<pihak> udah ganti X" = terima pelunasan piutang; "salah transfer ke <X>" = piutang baru */
function bacaGanti(t,known){const low=t.toLowerCase();let m;
 if(/\b(salah)\s+(?:men)?(?:transfer|kirim|ngirim|mengirim|mentransfer)\w*/.test(low)&&(m=t.match(/\b(?:ke|kepada)\s+([A-Za-z]+)/i))&&!BUKAN_ORANG.test(m[1]))return{jenis:'P',pihak:tcN(m[1]),alasan:'"Salah transfer ke '+tcN(m[1])+'" = uang keluar yang harus kembali: piutang baru.'};
 if(/\b(nalangin|menalangi|menalangin|nalangi|talangin|ditalangin|ngutangin)\b/.test(low)&&(m=t.match(/\b(?:diganti(?:in|kan)?|digantiin|diganti oleh|diganti sama|minta ganti)\s+(?:oleh\s+|sama\s+|ke\s+|dari\s+)?([A-Za-z]+)/i))&&!BUKAN_ORANG.test(m[1]))return{jenis:'P',pihak:tcN(m[1]),alasan:'Menalangi biaya yang akan diganti '+tcN(m[1])+': piutang baru kepada '+tcN(m[1])+' (bukan objek biayanya).'};
 if((m=t.match(/^\s*(?:\W*)([A-Za-z]+)\s+(?:udah|sudah|telah|baru)?\s*(?:mengganti|menggantikan|ganti|ngganti|nggantiin|menggantikan)\b/i))&&!BUKAN_ORANG.test(m[1])){const n=tcN(m[1]);
  if(LEMBAGA.test(n)||(known||[]).some(k=>k.toLowerCase()==n.toLowerCase()))return{jenis:'TP',pihak:n,alasan:n+' mengganti uang yang ditalangi: terima pelunasan piutang dari '+n+'.'}}
 return null}
/* ---------- v19 Q0: talangan untuk PEMBELIAN ("ditalangi Budi untuk pembelian tiket" = belanja berutang, bukan uang masuk) ---------- */
const R_TAL_PAS=/^(ditalangi|ditalangin|ditalangkan|dihutangi|dihutangin)$/,R_BYR_PAS=/^(dibayarin|dibayari|dibayarkan)$/,R_TAL_AKT=/^(menalangi|menalangkan|nalangin|nalangi|talangin|talangi|membayarin|bayarin)$/;
const BELI_KUAT=/\b(pembelian|membeli|beli|belanja|berbelanja|pembayaran|membayar|bayar|memesan|pesan|jajan)\b/,BELI_LEMAH=/\b(untuk|utk|buat)\b/,UANG_TUNAI=/\b(uang|duit|dana|tunai|cash|kontan)\b/;
function bebanTebak(teks){try{const tb=tebakBeban(teks);return tb&&tb.akun.length==1?tb.akun[0]:''}catch(e){return ''}}
function bacaTalangBK(t,known){const low=t.toLowerCase();
 if(!/(talang|nalang|bayarin|bayari|dibayarkan|dihutangi|dihutangin)/.test(low))return null;
 const nom=nominal(t);let s='',p=0;nom.forEach(n=>{s+=t.slice(p,n.i)+' #N ';p=n.j});s+=t.slice(p);
 const tok=token(s),kuat=BELI_KUAT.test(low),lemah=BELI_LEMAH.test(low),isNm=(x,ke)=>x&&/^[A-Z]/.test(x.o)||(ke||[]).some(k=>k.toLowerCase()==(x&&x.w));
 for(let i=0;i<tok.length;i++){const w=tok[i].w,pas=R_TAL_PAS.test(w),byr=R_BYR_PAS.test(w),akt=R_TAL_AKT.test(w);if(!pas&&!byr&&!akt)continue;
  if(pas||byr){let j=i+1;if(tok[j]&&/^(oleh|sama|ama)$/.test(tok[j].w))j++;
   if(!tok[j]||FP.has(tok[j].w)||!isNm(tok[j],known))continue;
   const nm=namaFrase(tok,j);if(!nm.length)continue;
   const dekat=tok.slice(j+nm.length,j+nm.length+2).map(x=>x.w),tunai=dekat.some(x=>UANG_TUNAI.test(x));   // "ditalangi Budi uang tunai ..." = pinjaman uang
   if(byr?!kuat:(tunai&&!kuat)||!(kuat||lemah))continue;
   return{pihak:tcN(nm.join(' ')),kata:tok[i].o,kuat}}
  else{ // aktif, pelaku orang lain: "Budi nalangin beli tiket kereta 120rb"
   const pre=tok.slice(0,i);if(!kuat||!pre.length||pre.some(x=>FP.has(x.w)))continue;
   const sj=subjek(tok,i);if(sj.me||!sj.nama)continue;if(!BELI_KUAT.test(tok.slice(i+1,i+3).map(x=>x.w).join(' ')))continue;
   return{pihak:sj.nama,kata:tok[i].o,kuat:true}}}
 return null}
/* v19 Q1: "menalangi <objek biaya> <Nama>" -> pihak = nama orang di ujung frasa (bukan seluruh frasa "Tiket Bioskop Tono") */
const OBJEK_BIAYA=/^(tiket|makan|makanan|minum|minuman|bensin|ongkos|ongkir|taksi|kopi|belanja|belanjaan|bayar|biaya|pulsa|parkir|tol|bioskop|hotel|kamar|sewa|servis|obat|buku|pesanan|jajan|traktir|tagihan|kado|hadiah|oleh-oleh|tip|nonton|tiketnya)$/i;
function pihakTalang(tok,i,known){const ph=namaFrase(tok,i,6);if(ph.length<2)return null;
 const kn=(known||[]).map(k=>k.toLowerCase());
 for(let k=ph.length-1;k>=0;k--)if(kn.includes(ph[k].toLowerCase()))return tcN(ph[k]);
 let a=0;while(a<ph.length-1&&(OBJEK_BIAYA.test(ph[a])||/^[a-z]/.test(ph[a])))a++;
 return a>0&&a<ph.length?tcN(ph.slice(a).join(' ')):null}
/* ---------- inti: analisisHP ---------- */
function analisisHP(teks,opt){opt=opt||{};const t=String(teks||'').trim();if(!t)return null;
 if(/\(kode T-\d{6}-\d{3}\)/.test(t))return null;
 if(sebagianBaca(t))return null;   // beli/jual dibayar sebagian: dibaca modul SEBAGIAN, bukan hutang biasa
 const low=t.toLowerCase();
 AKUNX=new Set();Object.values(K_().nama||{}).forEach(n=>String(n).toLowerCase().split(/\s+/).forEach(w=>w&&AKUNX.add(w)));
 const known=opt.known||[];
 // gerbang: harus ada kata hutang/piutang, atau kata "kembali" + nama pihak yang sudah dikenal
 let ok=LOANW.test(low);
 if(!ok&&/\b(mengembalikan|kembalikan|balikin|ngembaliin|dikembalikan|dibalikin)\b/.test(low)&&known.some(k=>new RegExp('\\b'+esk(k.toLowerCase())+'\\b').test(low)))ok=true;
 const gn=bacaGanti(t,known),hp0=bacaHapus(t,known,opt.S),tb=bacaTalangBK(t,known);if(gn||hp0||tb)ok=true;
 if(!ok)return null;
 if(/kartu kredit|paylater|pay later|kredivo|akulaku/.test(low)&&!/(pinjam|minjam|piutang)/.test(low)&&!/\b(menalang\w*|nalang\w*|talang(in|i)|ditalang\w*)\b/.test(low)&&!(KK_PENGGERAK.test(low)&&/\b(utang|hutang)\b/.test(low)))return null;
 const nom=nominal(t);let s='',p=0;nom.forEach(n=>{s+=t.slice(p,n.i)+' #N ';p=n.j});s+=t.slice(p);
 let tok=token(s),jml=nom.length?nom[0].v:0,kecil=nom.length?nom[0].kecil:false,multi=new Set(nom.map(n=>n.v)).size>1;
 if(!nom.length){const ak=angkaKata(tok);if(ak){jml=ak.v;tok.splice(ak.from,ak.to-ak.from+1,{o:'#N',w:'#n'})}}
 // kata kerja uang? tanpa nominal dan tanpa kata uang -> bukan transaksi uang (mis. "meminjam buku")
 if(!jml&&!/(uang|duit|rp|rupiah|cash|tunai|dana)/.test(low))return null;
 const R={teks:t,jumlah:jml,kecil,tanya:[],asumsi:[],yakin:'tinggi',alasan:'',pihak:'',jenis:null};
 const ac=akunTerdeteksi(low);
 if(ac.length)R.akun=ac[0][0],R.akunEks=true;else{R.akun='1-100';R.akunEks=false}
 if(ac.length>1)R.asumsi.push('Lebih dari satu akun disebut; dipakai '+ac[0][0]+'.');
 if(!jml)R.tanya.push('Berapa nominalnya? Catatan tidak memuat angka.');
 else if(kecil)R.tanya.push('Nominal '+jml+' sangat kecil: maksudnya Rp'+jml+' atau Rp'+jml+'.000 / '+jml+'rb?');
 if(multi)R.tanya.push('Ada lebih dari satu nominal di catatan; yang dipakai '+rpf(jml)+'. Benar?');
 const selesai=()=>{
  const manual=()=>{R.tanya=R.tanya.filter(q=>!/arah|tampaknya antara/i.test(q));R.yakin='tinggi'};
  if(R.jenis&&opt.jenis&&FLIP[R.jenis]==opt.jenis&&opt.jenis!=R.jenis){R.jenis=opt.jenis;R.alasan+=' [arah dibalik manual oleh pengguna]';manual()}
  else if(opt.jenis&&!R.jenis){R.jenis=opt.jenis;R.alasan+='[arah dipilih manual oleh pengguna]';manual()}
  if(R.jenis&&R.akun=='2-100'&&!['P','BU'].includes(R.jenis)){const o=ac.find(x=>x[0]!='2-100');if(o)R.akun=o[0];else{R.akun='1-100';R.akunEks=false}}   // v19: kartu kredit hanya sumber untuk piutang baru / bayar utang
  if(R.jenis){R.label=LABEL[R.jenis];const d=jur(R.jenis,R.akun);R.debit=d[0]||(R.jenis=='BK'?(R.bebanTebak||bebanTebak(t)||(R.talang?'5-900':null)):null);R.kredit=d[1];
   if(['UL','PL','BK','OF','HP','HU'].includes(R.jenis)){R.akunEks=false;R.akun=''}
   {const pk=t.match(/\(([A-Z][A-Za-z]+(?: [A-Z][A-Za-z]+)?)\)/);if(pk&&!/^(kode|bank|e-?wallet|kas|qris|tunai|cash)\b/i.test(pk[1])&&R.jenis!='OF')R.pihak=tcN(pk[1])}   // nama dalam kurung, mis. "(Dewi)", lebih pasti daripada tebakan dari kata sebelumnya
   R.pihak=cocokPihak(R.pihak,known);R.ket=KET[R.jenis]+(R.pihak||'')}
  if(R.jenis&&!R.pihak)R.tanya.push(({U:'Siapa yang meminjamkan uang ini? Catatan tidak menyebut nama pihak.',P:'Kepada siapa uang ini dipinjamkan? Catatan tidak menyebut nama pihak.',BU:'Utang ke siapa yang dibayar? Catatan tidak menyebut nama pihak.',TP:'Siapa yang membayar piutang ini? Catatan tidak menyebut nama pihak.',UL:'Utang lama ke siapa?',PL:'Piutang lama dari siapa?',BK:'Belanja ini berutang/ditalangi siapa? Catatan tidak menyebut nama pihak.',HP:'Piutang siapa yang diikhlaskan/dihapus?',HU:'Utang ke siapa yang dihapuskan?'})[R.jenis]);
  if(R.jenis&&!['UL','PL','BK','OF','HP','HU'].includes(R.jenis)&&!R.akunEks)R.asumsi.push('Akun tidak disebut: dianggap kas tunai (1-100).');
  if(!R.jenis)R.yakin='rendah';else if(R.yakin=='tinggi'&&R.tanya.some(q=>/arah|maksud/i.test(q)))R.yakin='rendah';
  if(R.pihak&&known.length&&opt.S){const key=({U:'U',BU:'U',P:'P',TP:'P'})[R.jenis]+'|'+R.pihak;
   const sisa=opt.S[key]||0,add=({U:1,P:1,BU:-1,TP:-1})[R.jenis];if(add){R.sebelum=sisa;R.sesudah=sisa+add*jml;if(R.sesudah<0&&jml)R.tanya.push('Pelunasan '+rpf(jml)+' melebihi sisa '+(R.jenis=='BU'?'utang':'piutang')+' '+R.pihak+' ('+rpf(sisa)+'). Nominal atau arahnya benar?')}}
  else if(R.pihak&&opt.S){const key=({U:'U',BU:'U',P:'P',TP:'P'})[R.jenis]+'|'+R.pihak;const add=({U:1,P:1,BU:-1,TP:-1})[R.jenis];if(add){const sisa=opt.S[key]||0;R.sebelum=sisa;R.sesudah=sisa+add*jml;if(R.sesudah<0&&jml)R.tanya.push('Pelunasan '+rpf(jml)+' melebihi sisa '+(R.jenis=='BU'?'utang':'piutang')+' '+R.pihak+' ('+rpf(sisa)+'). Nominal atau arahnya benar?')}}
  return R};
 // kompensasi / saling hapus utang dengan piutang pada pihak yang sama (tidak ada uang bergerak)
 if(/(dikompensasi|kompensasi|diimpas|impas|saling (hapus|menghapus)|netting|offset|diperhitungkan dengan)/.test(low)&&/(utang|hutang)/.test(low)&&/piutang/.test(low)){
  R.jenis='OF';const pp=prep(tok,new Set(['ke','kepada','dari','pada','dengan','sama']),0);R.pihak=pp&&pp.nama?pp.nama:'';
  R.alasan='Utang dan piutang pada pihak yang sama saling dihapus (kompensasi): Debit 2-110, Kredit 1-130, tidak ada uang kas yang bergerak.';return selesai()}
 // utang/piutang LAMA
 const vbL=cariVerba(tok,low),adaBayar=!!vbL&&['Y','PY','TP'].includes(vbL.k)||/\b(pelunasan|angsuran|cicilan)\b/.test(low)&&/\b(bayar|membayar|dibayar|terima|menerima|diterima)\b/.test(low);
 /* v20: "Bayar/Terima ... utang/piutang LAMA" = pelunasan saldo lama (BU/TP, ada uang bergerak), bukan pencatatan saldo lama (UL/PL) */
 if(!adaBayar&&/\b(lama|sudah ada sebelum|sebelum pencatatan|sebelum aplikasi|saldo awal)\b/.test(low)&&/(utang|hutang|piutang)/.test(low)){
  R.jenis=/piutang/.test(low)?'PL':'UL';const pp=prep(tok,new Set(['ke','dari','kepada','pada','oleh']),0);R.pihak=pp&&pp.nama?pp.nama:'';
  R.alasan='Kata "lama / sudah ada sebelum pencatatan" + '+(R.jenis=='PL'?'piutang':'utang')+': saldo lama, tidak ada uang kas yang bergerak.';return selesai()}
 if(/punya\s+(utang|hutang|piutang)|ada\s+(utang|hutang|piutang)/.test(low)&&!cariVerba(tok,low)){
  R.tanya.push('Apakah ini utang/piutang baru (ada uang yang bergerak) atau saldo lama yang sudah ada sebelum pencatatan?');return selesai()}
 if(hp0){R.jenis=hp0.jenis;R.pihak=hp0.pihak;R.alasan=hp0.jenis=='HP'?'Piutang diikhlaskan/dihapus: tidak ada uang bergerak, dicatat sebagai Beban Lain-lain (D 5-900, K 1-130).':'Utang dihapuskan pihak lain: tidak ada uang bergerak (D 2-110, K 4-120).';return selesai()}
 if(gn){R.jenis=gn.jenis;R.pihak=gn.pihak;R.alasan=gn.alasan;return selesai()}
 if(tb){R.jenis='BK';R.pihak=tb.pihak;R.talang=true;R.bebanTebak=bebanTebak(t);R.alasan='Kata "'+tb.kata+'" + '+(tb.kuat?'objek pembelian/pembayaran':'"untuk <barang/jasa>"')+': pembelian yang ditalangi '+tb.pihak+', tidak ada uang masuk atau keluar. Debit akun Beban, Kredit 2-110.';return selesai()}
 const v=cariVerba(tok,low);
 if(!v){R.tanya.push('Arah tidak jelas: apakah Anda yang berutang (uang masuk) atau yang memberi pinjaman (uang keluar)? Gunakan kata seperti "meminjam dari ..." atau "meminjamkan ke ...".');return selesai()}
 const sj=subjek(tok,v.i),verb=tok[v.i].o.toLowerCase(),nama=sj.me?'Anda':sj.nama;
 const A=(x,y)=>{R.jenis=x;R.alasan=y};
 const SDR=new Set(['dari','dr']),SKE=new Set(['ke','kepada','pada','untuk','utk','buat']),SAG=new Set(['oleh','sama','ama','dari']);
 const bi=tok.findIndex(t=>/^(membeli|beli|belanja|berbelanja|memesan|pesan|jajan)$/.test(t.w));
 if(bi>=0&&bi<v.i&&(v.k=='B'||v.k=='PR')){ // belanja yang dibayar utang / ditalangi orang
  const ag=prep(tok,new Set(['ke','dari','oleh','sama','ama','kepada','pada']),v.i+1);
  A('BK','Ada kata belanja ("'+tok[bi].o+'") + "'+verb+'": barang dibeli dengan utang/ditalangi, tidak ada uang keluar. Debit akun Beban, Kredit 2-110.');R.pihak=ag&&ag.nama||'';R.akunEks=true}
 else if(v.nomina){ // "utang/hutang/pinjaman ..." tanpa kata kerja
  const nn=tok[v.i].w,d=prep(tok,SDR,v.i+1),k=prep(tok,new Set(['ke','kepada','pada','sama','ama']),v.i+1);
  if(sj.me&&d&&d.nama){A('U','Kata benda "'+tok[v.i].o+' dari '+d.nama+'" tanpa subjek = Anda menerima pinjaman dari '+d.nama+'.');R.pihak=d.nama}
  else if(sj.me&&k&&k.nama){if(nn=='pinjaman'){A('P','"pinjaman ke/kepada '+k.nama+'" = pinjaman diberikan kepada '+k.nama+'.')}else{A('U','Kata "'+tok[v.i].o+' ke '+k.nama+'" tanpa subjek = Anda berutang ke '+k.nama+'.')}R.pihak=k.nama}
  else if(!sj.me&&sj.nama&&!(d&&d.nama)&&!(k&&k.nama)&&/^(utang|hutang)$/.test(nn)&&/^\s*$/.test('')){A('P','"'+sj.nama+' '+tok[v.i].o+'" = '+sj.nama+' berutang kepada Anda.');R.pihak=sj.nama;R.yakin='rendah';R.tanya.push('Arah tidak pasti: apakah '+sj.nama+' berutang kepada Anda (uang keluar dari Anda) atau Anda yang berutang kepada '+sj.nama+'?')}
  else{R.jenis=null;R.pihak=(d&&d.nama)||(k&&k.nama)||(!sj.me&&sj.nama)||'';R.tanya.push('Arah tidak jelas: apakah Anda yang berutang ('+(R.pihak||'...')+' meminjamkan ke Anda, uang masuk) atau '+(R.pihak||'...')+' yang berutang ke Anda (uang keluar)?')}}
 else if(v.k=='L'){ // pelaku memberi pinjaman
  const rec=prep(tok,SKE,v.i+1)||langsung(tok,v.i+1);
  if(rec&&rec.nama&&R_LEND_TAL.test(verb.toLowerCase())){const pt=pihakTalang(tok,v.i+1,known);if(pt)rec.nama=pt}   // v19 Q1
  if(sj.me){A('P','"'+verb+'" dengan pelaku '+(sj.implisit?'Anda (tanpa subjek)':'Anda')+' = Anda memberi pinjaman.');R.pihak=rec&&rec.nama||'';if(rec&&rec.fp){R.tanya.push('Anda meminjamkan ke diri sendiri? Periksa kalimatnya.');R.jenis=null}}
  else{ if(rec&&rec.nama&&!rec.fp){R.tanya.push('Catatan ini tampaknya antara '+sj.nama+' dan '+rec.nama+', tanpa Anda. Apakah Anda terlibat?');R.alasan='Pelaku "'+sj.nama+'" meminjamkan ke "'+rec.nama+'".';R.pihak=sj.nama;R.yakin='rendah'}
   else{A('U','"'+verb+'" dengan pelaku '+sj.nama+' = '+sj.nama+' memberi pinjaman kepada Anda.');R.pihak=sj.nama;if(!rec)R.asumsi.push('Penerima tidak disebut: dianggap Anda.')}}}
 else if(v.k=='B'){ // pelaku meminjam
  const frm=prep(tok,new Set(['dari','dr','ke','kepada','pada','sama','ama']),v.i+1);
  if(sj.me){A('U','"'+verb+'" dengan pelaku '+(sj.implisit?'Anda (tanpa subjek)':'Anda')+' = Anda meminjam'+(frm&&frm.nama?' dari '+frm.nama:'')+'.'+(frm&&tok[frm.idx].w=='ke'&&/^(meminjam|minjam|pinjam|pinjem|meminjem|minjem)$/.test(tok[v.i].w)?' ("pinjam ke X" berarti meminjam DARI X.)':''));R.pihak=frm&&frm.nama||'';if(frm&&frm.fp){R.tanya.push('Anda meminjam dari diri sendiri? Periksa kalimatnya.');R.jenis=null}}
  else{ if(frm&&frm.nama&&!frm.fp){R.tanya.push('Catatan ini tampaknya antara '+sj.nama+' dan '+frm.nama+', tanpa Anda. Apakah Anda terlibat?');R.alasan='Pelaku "'+sj.nama+'" meminjam dari "'+frm.nama+'".';R.pihak=sj.nama;R.yakin='rendah'}
   else{A('P','"'+verb+'" dengan pelaku '+sj.nama+' = '+sj.nama+' meminjam dari Anda.');R.pihak=sj.nama;if(!frm)R.asumsi.push('Pemberi pinjaman tidak disebut: dianggap Anda.')}}}
 else if(v.k=='PR'){ // pasif: Anda dipinjami
  const ag=prep(tok,SAG,v.i+1)||langsung(tok,v.i+1),ke=prep(tok,SKE,v.i+1);
  if(ke&&ke.nama&&!ag){A('P','Kalimat pasif "'+verb+' ke '+ke.nama+'" = uang Anda dipinjamkan kepada '+ke.nama+'.');R.pihak=ke.nama}
  else if(ag&&ag.nama){A('U','Kalimat pasif "'+verb+'" dengan pemberi '+ag.nama+' = Anda dipinjami '+ag.nama+'.');R.pihak=ag.nama;if(!sj.me&&sj.nama){R.tanya.push('Subjek "'+sj.nama+'" ikut disebut. Apakah Anda yang dipinjami?')}}
  else if(!sj.me&&sj.nama){A('P','Kalimat pasif: "'+sj.nama+'" dipinjami/ditalangi, pemberinya tidak disebut (dianggap Anda).');R.pihak=sj.nama;R.yakin='rendah';R.tanya.push('Arah tidak jelas: '+sj.nama+' dipinjami oleh siapa? Apakah Anda yang meminjamkan ke '+sj.nama+'?')}
  else{A('U','Kalimat pasif "'+verb+'" = Anda dipinjami.')}}
 else if(v.k=='PB'){ // pasif: uang dipinjam orang
  const ag=prep(tok,new Set(['oleh','sama','ama']),v.i+1)||langsung(tok,v.i+1);
  if(ag&&ag.nama){A('P','Kalimat pasif "'+verb+' '+ag.nama+'" = '+ag.nama+' meminjam dari Anda.');R.pihak=ag.nama}
  else if(!sj.me&&sj.nama&&false){}
  else{A('P','Kalimat pasif "'+verb+'" = uang Anda dipinjam orang lain.')}}
 else if(v.k=='U'){ // menerima pinjaman
  const fr=prep(tok,SDR,v.i+1);A('U','"menerima pinjaman" = Anda menerima uang pinjaman'+(fr&&fr.nama?' dari '+fr.nama:'')+'.');R.pihak=fr&&fr.nama||''}
 else if(v.k=='Y'||v.k=='PY'){ // pembayaran
  const to=prep(tok,SKE,v.i+1),frm=prep(tok,SDR,v.i+1);
  let after=null;{let k=v.i+1;const lw=/^(utang|hutang|utangnya|hutangnya|pinjaman|piutang)$/;while(k<tok.length&&!lw.test(tok[k].w)&&k<v.i+6)k++;if(k<tok.length&&lw.test(tok[k].w)){const nm=namaFrase(tok,k+1);if(nm.length)after={nama:tcN(nm.join(' '))}}
   if(!after&&R_RET.test(tok[v.i].w)){const q=tok[v.i+1];if(q&&/^(uang|duit)$/.test(q.w)){const nm=namaFrase(tok,v.i+2);if(nm.length)after={nama:tcN(nm.join(' '))}}}}
  const sd=sj.me?null:sj;
  if(v.k=='PY'){const ag=prep(tok,new Set(['oleh','sama','ama']),v.i+1)||langsung(tok,v.i+1);
   if(ag&&ag.nama){A('TP','Kalimat pasif "'+verb+' '+ag.nama+'" = '+ag.nama+' membayar/mengembalikan ke Anda.');R.pihak=ag.nama}
   else{A('TP','Kalimat pasif "'+verb+'" = pembayaran diterima Anda.');R.yakin='rendah'}}
  else if(sd){ // orang lain membayar
   if(to&&to.nama&&!to.fp){R.tanya.push('Catatan ini tampaknya antara '+sd.nama+' dan '+to.nama+', tanpa Anda. Apakah Anda terlibat?');R.pihak=sd.nama;R.alasan='Pelaku "'+sd.nama+'" membayar ke "'+to.nama+'".';R.yakin='rendah'}
   else{A('TP','"'+verb+'" dengan pelaku '+sd.nama+' = '+sd.nama+' membayar/mengembalikan ke Anda.');R.pihak=sd.nama}}
  else{ // Anda membayar
   const tgt=(to&&to.nama)?to:after||(frm&&frm.nama&&/piutang/.test(low)?frm:null);
   if(/piutang/.test(low)&&!/(utang|hutang|pinjaman)\b/.test(low.replace(/piutang/g,''))){R.tanya.push('Anda "membayar" tetapi yang disebut piutang. Apakah Anda membayar utang, atau menerima pelunasan piutang?');R.yakin='rendah';R.pihak=(tgt&&tgt.nama)||(frm&&frm.nama)||''}
   else{A('BU','"'+verb+'" dengan pelaku '+(sj.implisit?'Anda (tanpa subjek)':'Anda')+' = Anda membayar/mengembalikan utang'+(tgt&&tgt.nama?' ke '+tgt.nama:'')+'.');R.pihak=tgt&&tgt.nama||''}}}
 else if(v.k=='TP'){const fr=prep(tok,SDR,v.i+1);A('TP','"menerima pembayaran/pelunasan" = Anda menerima uang'+(fr&&fr.nama?' dari '+fr.nama:'')+'.');R.pihak=fr&&fr.nama||''}
 else if(v.k=='PI'){ // kata "piutang" saja
  R.tanya.push('Arah tidak jelas: kata "piutang" saja tidak menyebut uang keluar. Apakah Anda meminjamkan uang baru (uang keluar), menerima pelunasan, atau ini piutang lama?');const fr=prep(tok,new Set(['dari','dr','ke','kepada','pada']),v.i+1);R.pihak=fr&&fr.nama||'';R.yakin='rendah'}
 return selesai()}


/* ---------- tanggal janji bayar: "jatuh tempo 15 Desember", "bulan depan", "minggu depan", "tanggal 20", "30 hari lagi" ---------- */
const BLN_={januari:1,februari:2,maret:3,april:4,mei:5,juni:6,juli:7,agustus:8,september:9,oktober:10,november:11,desember:12,jan:1,feb:2,mar:3,apr:4,jun:6,jul:7,agu:8,agt:8,ags:8,sep:9,okt:10,nov:11,des:12};
function tglJanji(t,base){base=/^\d{4}-\d{2}-\d{2}$/.test(base||'')?base:new Date().toLocaleDateString('sv-SE');
 const low=String(t||'').toLowerCase().replace(/\s+/g,' '),pad=n=>String(n).padStart(2,'0'),[by,bm,bd]=base.split('-').map(Number);
 const dim=(y,m)=>new Date(Date.UTC(y,m,0)).getUTCDate(),iso=(y,m,d)=>{const dt=new Date(Date.UTC(y,m-1,Math.min(d,dim(y,m))));return dt.toISOString().slice(0,10)};
 const addD=n=>{const dt=new Date(Date.UTC(by,bm-1,bd+n));return dt.toISOString().slice(0,10)},addM_=n=>{const dt=new Date(Date.UTC(by,bm-1+n,1));return iso(dt.getUTCFullYear(),dt.getUTCMonth()+1,bd)};
 const parse=w=>{let m;
  if((m=w.match(/(\d{4})-(\d{2})-(\d{2})/)))return m[0];
  if((m=w.match(/\b(\d{1,2})\s+(januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember|jan|feb|mar|apr|jun|jul|agu|agt|ags|sep|okt|nov|des)[a-z]*\.?(?:\s+(\d{4}))?/))){
   const d=+m[1],mo=BLN_[m[2]];if(d<1||d>31)return '';const y=m[3]?+m[3]:by;let r=iso(y,mo,d);if(!m[3]&&r<base)r=iso(y+1,mo,d);return r}
  if((m=w.match(/\b(\d+)\s*(hari|minggu|bulan)\s+(lagi|ke depan|kemudian)/))){const n=+m[1];return m[2]=='hari'?addD(n):m[2]=='minggu'?addD(7*n):addM_(n)}
  if(/\bbulan depan\b/.test(w))return addM_(1);
  if(/\bminggu depan\b/.test(w))return addD(7);
  if(/\blusa\b/.test(w))return addD(2);
  if(/\bbesok\b/.test(w))return addD(1);
  if(/\bakhir bulan\b/.test(w)){const r=iso(by,bm,dim(by,bm));return r>=base?r:iso(by,bm+1,dim(by,bm+1))}
  if((m=w.match(/\b(?:tanggal|tgl)\s*(\d{1,2})\b/))){const d=+m[1];if(d<1||d>31)return '';let r=iso(by,bm,d);if(r<base){const dt=new Date(Date.UTC(by,bm,1));r=iso(dt.getUTCFullYear(),dt.getUTCMonth()+1,d)}return r}
  return ''};
 const re=/(jatuh tempo|tempo|dibayar|bayar|dilunasi|lunas|ditagih|tagih|sampai|paling lambat|selambatnya|batas|deadline|sisanya|sisa|kekurangan)/g;let mm;
 while((mm=re.exec(low))){const r=parse(low.slice(mm.index));if(r)return r}
 return ''}

/* ---------- pembayaran SEBAGIAN (beli / jual): harga penuh, dibayar sekarang, sisa, pihak ---------- */
const RE_SEB=/\b(dp|d\.p|uang muka|panjar|bayar dulu|dibayar dulu|bayar di muka|dibayar di muka|dibayar sebagian|bayar sebagian|membayar sebagian|dibayarkan sebagian|sisanya|sisa pembayaran|sisa tagihan|sisa harga|kekurangannya|kekurangan pembayaran|selebihnya|belum lunas|belum dilunasi|dibayar separuh|bayar separuh|setengahnya)\b/;
const RE_KUAT=/\b(membeli|beli|belanja|memesan|pesan|menyewa|sewa|servis|service|jasa|menjual|jual|terjual|dijual|honor|proyek|order|tagihan|memborong)\b/;
const RE_JUAL=/\b(menjual|terjual|dijual|jual|pelanggan|pembeli|klien|customer|honor|upah|dibayar oleh|membayar ke saya|bayar ke saya|membayar saya)\b/;
const bayarTagihan=low=>/\b(membayar|bayar|melunasi|lunasi|bayarkan|membayarkan)\b/.test(low)&&/\btagihan\b/.test(low)&&/(kartu kredit|\bkk\b|paylater|pay later|kredivo|akulaku)/.test(low)&&!/\b(bunga|biaya|denda|admin|provisi|pajak|cashback)\b/.test(low);
function sebagianBaca(teks,base){const t=String(teks||'').trim();if(!t||/\(kode T-\d{6}-\d{3}\)/.test(t))return null;
 const low=t.toLowerCase();if(!RE_SEB.test(low))return null;
 if(/\b(bunga|biaya|denda|admin|provisi|pajak|cashback)\b/.test(low))return null;   // v18: biaya/bunga bukan pembelian sebagian
 if(bayarTagihan(low))return null;   // v18: bayar tagihan kartu kredit/paylater (sebagian atau penuh) = D 2-100, bukan SEBAGIAN
 const cic=/\b(cicil|cicilan|angsur|angsuran|tenor)\b/.test(low),dpAda=/\bdp\b|uang muka|panjar/.test(low);
 if(cic&&!dpAda)return null;
 if(LOANW.test(low)&&!RE_KUAT.test(low))return null;       // pelunasan sebagian utang/piutang -> modul HUTANG
 if(/\b(menabung|tabungan|nabung)\b/.test(low))return null;
 const nom=nominal(t).filter(n=>!n.kecil),R={teks:t,arah:RE_JUAL.test(low)&&!/\b(membeli|beli|belanja)\b/.test(low)?'jual':'beli',total:0,bayar:0,sisa:0,pihak:'',jt:'',cicilan:cic,tanya:[]};
 const rl=nom.map((n,k)=>{const prevEnd=k?nom[k-1].j:0,pre=low.slice(Math.max(prevEnd,n.i-34),n.i),post=low.slice(n.j,n.j+22);let r='';
  if(/\b(sisa|sisanya|kekurangan|kekurangannya|selebihnya|kurangnya)\W*(\w+\W+)?$/.test(pre)||/^\W*(masih kurang|belum dibayar|belum lunas)/.test(post))r='sisa';
  else if(/\b(dp|uang muka|panjar)\W+(\w+\W+){0,2}$/.test(pre)||/\b(dibayar|dibayarkan|bayar|membayar|cash)\W*(dulu\W+|sebesar\W+|senilai\W+|rp\W+)*$/.test(pre)||/^\W*(sebagai dp|untuk dp|dulu|di muka|dimuka|sebagai uang muka)/.test(post))r='bayar';
  else if(/\b(harga|seharga|senilai|total|totalnya|jumlah)\W*(\w+\W+)?$/.test(pre))r='total';
  return{v:n.v,r}});
 if(rl.length==1&&!rl[0].r&&/sebagian|dulu|di muka|dimuka|\bdp\b|uang muka|panjar/.test(low))rl[0].r='bayar';
 rl.forEach(o=>{if(o.r=='sisa'&&!R.sisa)R.sisa=o.v;else if(o.r=='bayar'&&!R.bayar)R.bayar=o.v;else if(o.r=='total'&&!R.total)R.total=o.v});
 const lain=rl.filter(o=>!o.r);if(!R.total&&lain.length&&!(R.bayar&&R.sisa))R.total=lain[0].v;
 if(!R.total&&R.bayar&&R.sisa)R.total=R.bayar+R.sisa;
 if(R.total&&R.bayar&&!R.sisa)R.sisa=R.total-R.bayar;
 if(R.total&&R.sisa&&!R.bayar)R.bayar=R.total-R.sisa;
 if(!R.total)R.tanya.push('Berapa harga penuh (total) transaksi ini?');
 else if(!R.bayar&&!R.sisa)R.tanya.push('Harga penuh '+rpf(R.total)+'. Berapa yang dibayar sekarang (DP) dan berapa sisanya?');
 else if(R.bayar<=0||R.sisa<=0||R.bayar+R.sisa!=R.total)R.tanya.push('Angka tidak konsisten: harga '+rpf(R.total)+', dibayar '+rpf(R.bayar)+', sisa '+rpf(R.sisa)+'. Mana yang benar?');
 AKUNX=new Set();Object.values(K_().nama||{}).forEach(n=>String(n).toLowerCase().split(/\s+/).forEach(w=>w&&AKUNX.add(w)));
 let s='',p=0;nom.forEach(n=>{s+=t.slice(p,n.i)+' #N ';p=n.j});s+=t.slice(p);
 const pp=prep(token(s),new Set(['di','ke','kepada','pada','dari','sama','ama','oleh']),0);if(pp&&pp.nama)R.pihak=pp.nama;
 R.jt=tglJanji(t,base);return R}
function teksSebagian(sb,beli){return 'SEBAGIAN='+(sb.arah=='jual'?'JUAL':'BELI')+'; harga='+sb.total+'; dibayar='+sb.bayar+'; sisa='+sb.sisa+(sb.pihak?'; pihak='+sb.pihak:'; pihak=ambil dari catatan (tanyakan bila tidak ada)')+(sb.jt?'; jatuh_tempo='+sb.jt:'')+(sb.cicilan?'; sisa berupa CICILAN (baris sisa D 1-200, K 2-120 dengan kolom cicilan)':'; baris 2 = sisa ('+(sb.arah=='jual'?'D 1-130':'K 2-110')+')')}

/* ---------- triase lokal: jenis khusus yang MUNGKIN berlaku (dugaan aplikasi; AI yang memutuskan) ---------- */
function triase(x){const t=String(x.teks||''),low=t.toLowerCase(),k=[];
 if(/\(kode T-\d{6}-\d{3}\)/.test(t))return['CICILAN'];
 const sb=sebagianBaca(t,x.tgl),hp=sb?null:analisisHP(t,{known:[]});
 if(sb)k.push('SEBAGIAN');
 if(hp)k.push(hp.jenis=='HP'||hp.jenis=='HU'?'HAPUS PIUTANG/UTANG':'HUTANG');
 if(bayarTagihan(low))k.push('BAYAR TAGIHAN');
 if(selisihKursOto(t))k.push('SELISIH KURS OTOMATIS');
 if(selisihKursManual(t))k.push('SELISIH KURS MANUAL');
 let cic=/\b(cicilan|angsuran|tenor)\b/.test(low)||(/\bcicil\b/.test(low)&&/\d+\s*(bulan|bln|x|kali)\b/.test(low));
 if(hp&&!/\b(tenor|cicilan)\b/.test(low))cic=false;
 if(cic)k.push('CICILAN');
 if(/\b(menabung|tabungan|nabung)\b/.test(low))k.push('TABUNGAN');
 if(/\b(valas|menukar|tukar|menjual valas|jual valas)\b/.test(low)&&new RegExp('\\b('+CUR+')\\b','i').test(t))k.push('VALAS');
 if(/\barisan\b/.test(low))k.push('ARISAN');
 return[...new Set(k)]}

/* ---------- pemeriksa silang umum: nominal di CSV harus berasal dari catatan ---------- */
function cekUmum(x,rows){const E=[],U=[],t=String(x.teks||'');
 if(/\(kode T-\d{6}-\d{3}\)/.test(t))return{E,U};
 if(rows.some(r=>(r.mata_uang||'IDR')!='IDR'))return{E,U};
 const nom=[...new Set(nominal(t).filter(n=>!n.kecil).map(n=>n.v))],js=rows.map(r=>+r.jumlah).filter(v=>v>0);
 if(nom.length&&js.length){const ok=new Set(nom);nom.forEach((a,i)=>nom.forEach((b,j)=>{if(j>i){ok.add(a+b);ok.add(Math.abs(a-b))}}));ok.add(nom.reduce((s,v)=>s+v,0));
  const totJ=js.reduce((s,v)=>s+v,0);
  if(!js.some(v=>ok.has(v))&&!ok.has(totJ)){
   const soft=/(\d+\s*(x|buah|pcs|biji|porsi|bungkus|bks|kg|gram|liter|botol|lusin|pak|orang|lembar|kali|hari|malam|bulan)\b|@|\bper\b|\beach\b|masing|%|persen|diskon|potongan|dipotong|cashback|pajak|ppn|ongkir|service charge)/i.test(t);
   const m='nominal di CSV ('+js.map(rpf).join(' + ')+') tidak ada di catatan (catatan memuat '+nom.slice(0,4).map(rpf).join(', ')+')';
   (soft?U:E).push(soft?m+'; periksa hitungannya':m)}}
 const kk=/\b(dibebankan|ditagihkan|dibebani|ditagih|dibebankan)\s+(ke|pada|di)\s+(kartu kredit|kk|paylater|pay later)/i.test(t),ac=kk?[['2-100']]:akunTerdeteksi(t.toLowerCase());
 if(ac.length&&!rows.some(r=>ac.some(a=>a[0]==r.akun_debit||a[0]==r.akun_kredit||a[0]==r.cicilan_akun_bayar)))U.push('Akun di CSV berbeda dari yang disebut catatan ('+ac.map(a=>a[0]).join('/')+')');
 return{E,U}}
/* validasi SEBAGIAN: bila aplikasi membaca catatan sebagai beli/jual sebagian, CSV harus memuat baris sisa */
function cekSebagian(x,rows){const sb=sebagianBaca(x.teks,x.tgl),E=[];if(!sb||sb.tanya.length||sb.cicilan)return E;
 const pre=x.id+': ',js=rows.map(r=>+r.jumlah||0),tot=js.reduce((s,v)=>s+v,0);
 const rs=rows.filter(r=>sb.arah=='jual'?(r.akun_debit=='1-130'):(r.akun_kredit=='2-110'));
 if(!rs.length)E.push(pre+'catatan dibaca sebagai pembayaran SEBAGIAN (harga '+rpf(sb.total)+', dibayar '+rpf(sb.bayar)+', sisa '+rpf(sb.sisa)+'), tetapi CSV tidak memuat baris sisa ('+(sb.arah=='jual'?'D 1-130':'K 2-110')+', pihak wajib).');
 else{if(!rs.some(r=>+r.jumlah==sb.sisa))E.push(pre+'baris sisa harus Rp'+sb.sisa.toLocaleString('id-ID')+' (terbaca: '+rs.map(r=>rpf(+r.jumlah)).join(', ')+').');
  if(Math.abs(tot-sb.total)>1)E.push(pre+'jumlah semua baris ('+rpf(tot)+') harus sama dengan harga penuh '+rpf(sb.total)+'.')}
 return E}

/* ---------- pra-periksa informasi kurang ---------- */
const CUR='usd|sgd|eur|jpy|myr|aud|gbp|cny|sar|krw|thb|hkd|chf|inr';
/* pembayaran cicilan yang sudah berjalan, tanpa "(kode T-...)": sah; tenor/per bulan/jatuh tempo tidak perlu ditanyakan */
const BAYAR_CIC=/\b(membayar|bayar|melunasi|mencicil|menyicil|membayarkan)\s+(cicilan|angsuran)\b/;
function periksaCatatan(x,ctx){ctx=ctx||{};const t=String(x.teks||''),low=t.toLowerCase(),tanya=[],asumsi=[];
 const hp=analisisHP(t,{jenis:x.jenis,known:ctx.known,S:ctx.S}),sb=sebagianBaca(t,x.tgl),bg=bungaBaca(t);
 if(sb)sb.tanya.forEach(q=>tanya.push(q));
 if(hp){hp.tanya.forEach(q=>tanya.push(q));hp.asumsi.forEach(q=>asumsi.push(q))}
 else{
  const nom=nominal(t),va=low.match(new RegExp('(\\d[\\d.,]*)\\s*('+CUR+')\\b'));
  if(!nom.length&&!va&&!angkaKata(token(t))&&!/sebelum pencatatan|sudah berjalan|sisa/.test(low))tanya.push('Berapa nominalnya? Catatan tidak memuat angka.');
  if(va&&!selisihKursManual(t)&&!new RegExp('kurs\\s*[:=]?\\s*(rp\\.?\\s*)?\\d').test(low))tanya.push('Berapa kurs '+va[2].toUpperCase()+' ke rupiah? Tulis di catatan, mis. "dengan kurs 16200".');
  if(/cicil/.test(low)&&!/\(kode T-/.test(t)&&!/sudah berjalan/.test(low)&&!BAYAR_CIC.test(low)&&/(membeli|beli|mengambil|membayar perawatan|membayar)/.test(low)){
   if(!/\d+\s*(bulan|bln|x|kali)\b/.test(low))tanya.push('Berapa tenor cicilan (jumlah bulan)?');
   if(!/(per\s*bulan|\/\s*bulan|perbulan|sebulan)/.test(low))tanya.push('Berapa cicilan per bulan?');
   if(!/jatuh tempo/.test(low))tanya.push('Kapan jatuh tempo cicilan pertama (tanggal & bulan)?');
   if(!akunTerdeteksi(low).length)asumsi.push('Akun pembayar cicilan tidak disebut: dianggap kas tunai.')}
  if(/(menabung|tabungan|menarik tabungan)/.test(low)&&!(bg&&(bg.akun||bg.tujuan))){const tj=Object.keys(K_().tabungan||{});
   if(!tj.some(n=>low.includes(n.toLowerCase())))tanya.push('Tujuan tabungan yang mana? '+(tj.length?'Tersedia: '+tj.join(', ')+'.':'Belum ada tujuan; buat dulu di tab Tabungan.'))}
  if(/(memindahkan|pindah saldo|mentransfer)/.test(low)&&akunTerdeteksi(low).length<2)tanya.push('Dari akun mana ke akun mana (kas, bank, e-wallet)?');
 }
 return{hp,sb,bg,tanya:[...new Set(tanya)],asumsi:[...new Set(asumsi)]}}
const ATURAN_JENIS={HUTANG:14,CICILAN:15,TABUNGAN:16,SEBAGIAN:17,LAIN:18,VALAS:19,ARISAN:20,'HAPUS PIUTANG/UTANG':18,'BAYAR TAGIHAN':18,'SELISIH KURS OTOMATIS':19,'SELISIH KURS MANUAL':19};
/* ARISAN: iuran = piutang "Arisan <nama>"; giliran = pelunasan piutang sebesar iuran yang sudah disetor + selisih sebagai UTANG ARISAN (v20: kewajiban iuran berikutnya, bukan pendapatan); iuran sesudah giliran membayar utang itu */
const R_GIL=/(giliran|menang arisan|narik arisan|(mendapat|dapat|menerima|terima)\s+arisan|arisan\s+(cair|turun))/;
function arisanBaca(teks,S){const low=String(teks||'').toLowerCase();if(!/\barisan\b/.test(low))return null;
 const giliran=R_GIL.test(low),dikenal=Object.keys(S||{}).filter(k=>/^P\|Arisan /.test(k)).map(k=>k.slice(2));
 let pihak=dikenal.find(n=>low.includes(n.slice(7).toLowerCase()))||'';
 if(!pihak){const m=String(teks).match(/arisan\s+([A-Za-z]+)/i);if(m&&!/^(sebesar|senilai|rp|dari|di|ke|masuk|dibayar|bulan|ini)$/i.test(m[1]))pihak='Arisan '+tcN(m[1])}
 const sisa=pihak?Math.max(0,(S||{})['P|'+pihak]||0):0,utang=pihak?Math.max(0,(S||{})['U|'+pihak]||0):0;return{giliran,pihak,sisa,utang}}
/* periksa CSV giliran arisan: baris pelunasan (K 1-130) harus sebesar sisa piutang arisan (atau total diterima bila lebih kecil) */
function arisanCek(x,rows,S){const a=arisanBaca(x.teks,S),E=[];if(a&&a.pihak&&!a.giliran&&a.utang>0&&rows.some(r=>r.akun_debit=='1-130'&&r.pihak==a.pihak))E.push(x.id+': iuran arisan setelah giliran: utang arisan '+a.pihak+' tercatat '+rpf(a.utang)+', jadi iuran membayar utang itu (D 2-110, pihak '+a.pihak+'), bukan menambah piutang (aturan 20a).');if(!a||!a.giliran||!a.pihak||!rows.length)return E;
 const tot=rows.filter(r=>r.akun_debit&&r.akun_debit!='1-130'&&(r.akun_kredit=='1-130'||r.akun_kredit=='4-120')).reduce((s,r)=>s+(+r.jumlah||0),0),pel=rows.filter(r=>r.akun_kredit=='1-130').reduce((s,r)=>s+(+r.jumlah||0),0);
 const harus=Math.min(a.sisa,tot);if(a.sisa>0&&tot>0&&pel!=harus)E.push(x.id+': giliran arisan: pelunasan piutang '+a.pihak+' harus '+rpf(harus)+' (sisa piutang arisan '+rpf(a.sisa)+'; total diterima '+rpf(tot)+'), selisihnya menjadi UTANG ARISAN (K 2-110, pihak '+a.pihak+'). CSV memuat '+rpf(pel)+'.');
 if(rows.some(r=>r.akun_kredit=='4-120'))E.push(x.id+': giliran arisan: selisih TIDAK boleh pendapatan lain (4-120). Selisih = kewajiban iuran berikutnya: D akun terima, K 2-110, pihak '+a.pihak+' (aturan 20b).');
 return E}
function petunjukCatatan(x,ctx){const p=periksaCatatan(x,ctx),a=p.hp,keluar=[];
 const pel=p.tanya.filter(q=>/^Pelunasan/.test(q)),lain=p.tanya.filter(q=>!/^Pelunasan/.test(q));
 // dugaan jenis (triase lokal); AI boleh mengoreksi. Menunjuk nomor aturan di instruksi.
 const kh=triase(x);if(kh.length)keluar.push('KEMUNGKINAN JENIS='+kh.join('+')+' (aturan '+kh.map(k=>ATURAN_JENIS[k]||18).join(', ')+')');
 // "Pelunasan melebihi sisa" hanya info: sisa di aplikasi bisa Rp0 karena pinjaman awalnya belum diimpor. Validasi sisa dilakukan saat impor.
 {const ar=arisanBaca(x.teks,ctx&&ctx.S);if(ar)keluar.push(ar.giliran?'ARISAN GILIRAN: pihak='+(ar.pihak||'?')+'; sisa piutang arisan tercatat='+ar.sisa+' (belum termasuk iuran dalam DATA ini yang tanggalnya sebelum giliran; jumlahkan bila ada)':(ar.utang>0?'ARISAN IURAN SETELAH GILIRAN: utang arisan tercatat='+ar.utang+'; D 2-110 (bayar utang arisan), pihak='+(ar.pihak||'?'):'ARISAN IURAN: D 1-130, pihak='+(ar.pihak||'?')))}
 if(BAYAR_CIC.test(String(x.teks||'').toLowerCase())&&!/\(kode T-/.test(x.teks||''))keluar.push('PEMBAYARAN CICILAN tanpa kode: sah (aturan 15d); jangan tanyakan tenor/jatuh tempo');
 if(selisihKursOto(x.teks))keluar.push('SELISIH KURS OTOMATIS: dihitung otomatis oleh aplikasi dari penjualan/penukaran valas (aturan 19e); jangan buat baris, balas "'+x.id+': DILEWATI (dihitung otomatis)"');
 if(bayarTagihan(String(x.teks||'').toLowerCase()))keluar.push('BAYAR TAGIHAN: Debit 2-100, Kredit akun pembayar (sebagian atau penuh sama saja; bukan SEBAGIAN)');
 {const sm=selisihKursManual(x.teks);if(sm)keluar.push('SELISIH KURS MANUAL: nominal Rp'+sm.jumlah+' sudah diketahui (aturan 19f); '+(sm.rugi?'Debit 5-198, Kredit '+(sm.akun||'akun yang disebut (TIDAK DISEBUT = tanyakan akun mana di ## PERTANYAAN; jangan menebak Kas)')+'; item Selisih Kurs':'Debit '+(sm.akun||'akun yang disebut (TIDAK DISEBUT = tanyakan akun mana di ## PERTANYAAN; jangan menebak Kas)')+', Kredit 4-120')+'; jangan tanyakan kurs'+(sm.akun?'; tidak perlu asumsi':''))}
 if(p.bg&&(p.bg.tujuan||p.bg.akun))keluar.push(p.bg.tujuan?'BUNGA TABUNGAN: Debit 1-140 (tujuan='+p.bg.tujuan+'), Kredit 4-120; jumlah='+p.bg.jumlah:'BUNGA TABUNGAN: Debit '+p.bg.akun+', Kredit 4-120; jumlah='+p.bg.jumlah+'; tanpa tujuan tabungan (rekening disebut di catatan), jangan pakai 1-140, jangan tanyakan tujuan');
 {const ra=refundAsal(x.teks,x.tgl,K_().jurnal);if(REFUND_TEKS.test(String(x.teks||''))&&ra)keluar.push('REFUND: pembelian asal "'+ra.item+'" memakai '+ra.akun+'; Kredit '+ra.akun+' (bukan 5-900)')}
 if(p.sb&&!p.sb.tanya.length)keluar.push(teksSebagian(p.sb));
 else if(a&&a.jenis&&!a.tanya.filter(q=>!/^Pelunasan/.test(q)).length){keluar.push('ARAH='+a.label+'; Debit '+(a.debit||(a.jenis=='BK'?'akun Beban':'akun penerima'))+(a.akunEks||!a.akun?'':' (akun tidak disebut=kas 1-100)')+', Kredit '+a.kredit+'; pihak='+a.pihak+'; jumlah='+a.jumlah+(/^(U|P|BK)$/.test(a.jenis)&&tglJanji(x.teks,x.tgl)?'; jatuh_tempo='+tglJanji(x.teks,x.tgl):''))}
 else if(a&&a.jenis){keluar.push('ARAH MUNGKIN '+a.label+' pihak='+(a.pihak||'?'))}
 if(pel.length)keluar.push('INFO APLIKASI: sisa tercatat saat ini belum mencukupi (pinjaman awal mungkin belum diimpor). Tetap proses sesuai catatan; sisa diperiksa saat impor');
 if(lain.length)keluar.push('BELUM JELAS/KURANG: '+lain.join(' | '));
 return keluar.join('. ')}

/* ---------- pemeriksa silang CSV vs catatan ---------- */
function hpCek(x,rows,ctx,W){const a=analisisHP(x.teks,{jenis:x.jenis,known:ctx&&ctx.known,S:ctx&&ctx.S}),E=[];
 if(!a||!a.jenis||a.yakin!='tinggi')return E;
 if(a.tanya.some(q=>!/^Pelunasan/.test(q)&&!/sangat kecil/.test(q)))return E; // pihak/nominal/arah belum pasti: jangan menghakimi CSV
 const tp=c=>{const z=COA.find(y=>y[0]==c);return z?z[2]:''},pre=x.id+': ';
 const hpR=rows.filter(r=>r.akun_debit=='2-110'||r.akun_kredit=='2-110'||r.akun_debit=='1-130'||r.akun_kredit=='1-130');
 const lbl=r=>r.akun_debit=='5-900'&&r.akun_kredit=='1-130'?'HAPUS PIUTANG (Debit 5-900, Kredit 1-130)':r.akun_debit=='2-110'&&r.akun_kredit=='4-120'?'UTANG DIHAPUSKAN (Debit 2-110, Kredit 4-120)':r.akun_debit=='2-110'&&r.akun_kredit=='1-130'?'KOMPENSASI UTANG & PIUTANG (Debit 2-110, Kredit 1-130)':r.akun_kredit=='2-110'&&r.akun_debit=='3-100'?'UTANG LAMA (Debit 3-100, Kredit 2-110)':r.akun_debit=='1-130'&&r.akun_kredit=='3-100'?'PIUTANG LAMA (Debit 1-130, Kredit 3-100)':r.akun_kredit=='2-110'?(tp(r.akun_debit)=='Beban'?'BELANJA BERUTANG':'UTANG BARU')+' (Kredit 2-110, uang masuk)':r.akun_debit=='1-130'?'PIUTANG BARU (Debit 1-130, uang keluar)':r.akun_debit=='2-110'?'BAYAR UTANG (Debit 2-110, uang keluar)':'TERIMA PELUNASAN PIUTANG (Kredit 1-130, uang masuk)';
 const harap=a.jenis=='BK'?'Debit akun Beban / Kredit 2-110':'Debit '+(a.debit||'akun penerima')+' / Kredit '+a.kredit;
 if(!hpR.length){E.push(pre+'catatan "'+x.teks+'" terbaca sebagai '+a.label+', tetapi CSV tidak memakai akun 2-110/1-130. Seharusnya '+harap+', pihak '+(a.pihak||'?')+'.');return E}
 const r=hpR[0];
 const benar={U:r.akun_kredit=='2-110'&&tp(r.akun_debit)=='Aset',P:r.akun_debit=='1-130'&&(tp(r.akun_kredit)=='Aset'||r.akun_kredit=='2-100'),BU:r.akun_debit=='2-110'&&(tp(r.akun_kredit)=='Aset'||r.akun_kredit=='2-100'),TP:r.akun_kredit=='1-130'&&tp(r.akun_debit)=='Aset',OF:r.akun_debit=='2-110'&&r.akun_kredit=='1-130',UL:r.akun_debit=='3-100'&&r.akun_kredit=='2-110',PL:r.akun_debit=='1-130'&&r.akun_kredit=='3-100',BK:r.akun_kredit=='2-110'&&tp(r.akun_debit)=='Beban',HP:r.akun_debit=='5-900'&&r.akun_kredit=='1-130',HU:r.akun_debit=='2-110'&&r.akun_kredit=='4-120'}[a.jenis];
 const lowT=String(x.teks||'').toLowerCase(),sama=(!a.pihak||!r.pihak||lawan(a.pihak,r.pihak))&&(!a.jumlah||+r.jumlah==a.jumlah);
 if(!benar&&a.jenis=='U'&&r.akun_kredit=='2-110'&&tp(r.akun_debit)=='Beban'&&/\b(pembelian|membeli|beli|belanja|pembayaran|membayar|bayar|untuk|utk|buat)\b/.test(lowT)&&sama){   // v19: pembaca lokal tidak boleh memaksa AI mengubah belanja berutang yang benar
  if(W)W.push(pre+'dibaca lokal sebagai UTANG BARU, tetapi CSV mencatat BELANJA BERUTANG (Debit '+r.akun_debit+' / Kredit 2-110): diterima karena catatan menyebut pembelian/untuk. Periksa bila meragukan.');return E}
 if(!benar)E.push(pre+'ARAH TIDAK COCOK. Catatan "'+x.teks+'" terbaca sebagai '+a.label+' ('+harap+'), tetapi CSV mencatat '+lbl(r)+' (Debit '+r.akun_debit+' / Kredit '+r.akun_kredit+'). Periksa siapa yang meminjam dan siapa yang meminjamkan.');
 else if(a.akunEks&&!['UL','PL','BK','HP','HU'].includes(a.jenis)){const lw=['U','TP'].includes(a.jenis)?r.akun_debit:r.akun_kredit,sem=akunTerdeteksi(lowT).map(z=>z[0]);
  if(lw!=a.akun){const m=pre+'akun di catatan adalah '+a.akun+' tetapi CSV memakai '+lw+'.';if(sem.includes(lw)||sem.length>1){if(W)W.push(m+' (catatan menyebut lebih dari satu akun: dipakai apa adanya)')}else E.push(m)}}
 if(a.pihak&&r.pihak&&!lawan(a.pihak,r.pihak)){const m=pre+'pihak di catatan "'+a.pihak+'" berbeda dari CSV "'+r.pihak+'".';
  if(W&&String(x.teks||'').toLowerCase().includes(String(r.pihak).toLowerCase()))W.push(m+' Nama dari AI tertulis di catatan: dipakai apa adanya, mohon periksa.');else E.push(m)}
 if(a.jumlah&&+r.jumlah!=a.jumlah&&!a.tanya.length)E.push(pre+'nominal di catatan '+rpf(a.jumlah)+' berbeda dari CSV '+rpf(+r.jumlah)+'.');
 return E}

/* ---------- panel simulasi (UI) ---------- */
const escH=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function ctxHP(){const k=K_();let S={},known=[];try{S=hpHitung(k.jurnal)}catch(e){}known=[...new Set((k.jurnal||[]).filter(j=>j.pihak).map(j=>j.pihak))];return{S,known}}
const nmA=c=>{try{return nm(c)}catch(e){return c}};
function panelSim(teks,x,opt){opt=opt||{};const c=ctxHP(),p=periksaCatatan({teks,jenis:x&&x.jenis},c),a=p.hp;
 if(!String(teks||'').trim())return '<p class=muted>Ketik satu kalimat untuk melihat bagaimana aplikasi membacanya.</p>';
 if(!a){const q=p.tanya.length?'<p class=err>⚠ '+p.tanya.map(escH).join('<br>⚠ ')+'</p>':'';return '<div class=sim><p class=muted>Bukan kalimat hutang/piutang. Tidak ada kata pinjam, utang, atau piutang yang dikenali; AI yang akan menentukan jurnalnya.</p>'+q+'</div>'}
 const ya=a.yakin=='tinggi'&&!a.tanya.length;
 let h='<div class=sim><div class=gh><b>'+(a.jenis?(a.jenis=='U'||a.jenis=='TP'||a.jenis=='UL'?'🙏 ':'💸 ')+escH(a.label):'❓ Arah belum bisa ditentukan')+'</b><span class="pill '+(ya?'s-selesai':'s-baru')+'">'+(ya?'yakin':'perlu dicek')+'</span></div>';
 if(a.jenis){h+='<table><tr><td>Pihak</td><td class=n>'+(a.pihak?escH(a.pihak):'<span class=err>belum ada</span>')+'</td></tr><tr><td>Nominal</td><td class=n>'+(a.jumlah?rpf(a.jumlah):'<span class=err>belum ada</span>')+'</td></tr>'+
  '<tr><td>Debit</td><td class=n>'+escH(a.debit?a.debit+' '+nmA(a.debit):'(akun penerima)')+'</td></tr><tr><td>Kredit</td><td class=n>'+escH(a.kredit+' '+nmA(a.kredit))+'</td></tr>'+
  (a.sebelum!==undefined&&a.pihak?'<tr><td>Saldo '+(a.jenis=='U'||a.jenis=='BU'?'utang':'piutang')+' '+escH(a.pihak)+'</td><td class=n>'+rpf(a.sebelum)+' → <b>'+(a.sesudah<0?'-':'')+rpf(a.sesudah)+'</b></td></tr>':'')+'</table>'}
 if(a.alasan)h+='<p class=muted>Alasan: '+escH(a.alasan)+'</p>';
 if(a.tanya.length)h+='<p class=err>⚠ Perlu dilengkapi:<br>• '+a.tanya.map(escH).join('<br>• ')+'</p>';
 if(a.asumsi.length)h+='<p class=muted>Asumsi: '+a.asumsi.map(escH).join(' ')+'</p>';
 if(opt.balik&&a.jenis)h+='<button onclick="'+opt.balik+'">⇄ Salah arah? Balik jadi '+escH(LABEL[FLIP[a.jenis]].split(' (')[0])+'</button>';
 return h+'</div>'}
function ujiKalimat(){return UJI.map(([k,j,pihak,jml,akun])=>{const a=analisisHP(k,{});const ok=j===null?(!a||!a.jenis):(a&&a.jenis==j&&(pihak===undefined||pihak===''?true:a.pihak==pihak)&&(jml===undefined||a.jumlah==jml)&&(akun===undefined||a.akun==akun));
 return{k,j,pihak,jml,hasil:a&&a.jenis?a.jenis+(a.pihak?' · '+a.pihak:' · (pihak kosong)'):'tidak jelas',ok:!!ok}})}

/* ---------- kalimat uji: [kalimat, jenis, pihak, nominal, akun] (jenis null = harus ditolak/ditanyakan) ---------- */
const UJI=[
/* v18: ganti rugi, hapus piutang/utang, salah transfer, informal */
['Nalangin ongkos taksi dinas Rp180.000, tunai, nanti minta diganti kantor.','P','Kantor',180000,'1-100'],
['Kantor udah ganti ongkos taksi dinas Rp180.000, masuk ke bank 1.','TP','Kantor',180000,'1-110'],
['Nalangin bensin 50rb, nanti diganti Budi','P','Budi',50000],
['nalangin makan siang 35rb buat temen, nanti diganti Dewi','P','Dewi',35000],
['Kantor sudah mengganti uang bensin Rp50.000, masuk ke bank 1.','TP','Kantor',50000,'1-110'],
['Sisa piutang Tono Rp100.000 diikhlasin, dicatat sebagai beban lain-lain.','HP','Tono',100000],
['Piutang Tono Rp100.000 diikhlaskan, jadi beban lain-lain.','HP','Tono',100000],
['piutang ke tono 100rb ngikhlasin aja','HP','Tono',100000],
['Utang ke Budi Rp200.000 dihapuskan Budi, tidak usah dibayar.','HU','Budi',200000],
['Salah mentransfer Rp250.000 ke Rudi dari bank 1, dicatat sebagai piutang.','P','Rudi',250000,'1-110'],
['Salah transfer 250rb ke Rudi dari bank 1','P','Rudi',250000,'1-110'],
['ikhlasin ongkos ke teman Rp20.000',null],
['Saya udah ganti oli motor Rp80.000',null],
['meminjam 30k dari x','U','X',30000],['x meminjamkan 30K','U','X',30000],['meminjamkan 30k ke x','P','X',30000],['x meminjam 30k cash','P','X',30000,'1-100'],
['Meminjam 30k dari x','U','X',30000],['X meminjamkan 30k','U','X',30000],['Meminjamkan 30k ke x','P','X',30000],['X meminjam 30k cash','P','X',30000,'1-100'],
['Meminjam uang Rp1.000.000 dari Budi, diterima di bank 1.','U','Budi',1000000,'1-110'],
['Meminjamkan uang Rp750.000 kepada Sari, dibayar dengan tunai.','P','Sari',750000,'1-100'],
['Membayar utang ke Budi Rp400.000 dari kas.','BU','Budi',400000,'1-100'],
['Bayar sebagian utang lama ke Koperasi Maju Rp500.000, dari bank 1.','BU','Koperasi Maju',500000,'1-110'],
['Bayar lunas utang lama ke Koperasi Maju Rp1.000.000, dari bank 1.','BU','Koperasi Maju',1000000],
['Terima sebagian piutang lama dari Andi Rp300.000, tunai.','TP','Andi',300000,'1-100'],
['Terima pelunasan piutang lama dari Andi Rp300.000, masuk ke bank 1.','TP','Andi',300000,'1-110'],
['Terima sebagian piutang dari Tono Rp100.000 tunai','TP','Tono',100000,'1-100'],
['Membayar sebagian utang ke Budi Rp500.000, dibayar dari bank 1.','BU','Budi',500000,'1-110'],
['Melunasi utang ke Budi Rp1.000.000, dibayar dari bank 1.','BU','Budi',1000000],
['Menerima pembayaran piutang dari Sari Rp250.000, diterima di kas.','TP','Sari',250000,'1-100'],
['Menerima pelunasan piutang dari Andi Rp500.000, diterima di kas.','TP','Andi',500000],
['Utang lama ke Koperasi Maju Rp3.000.000 yang sudah ada sebelum pencatatan.','UL','Koperasi Maju',3000000],
['Piutang lama dari Andi Rp500.000 yang sudah ada sebelum pencatatan.','PL','Andi',500000],
['pinjam 50rb ke budi','U','Budi',50000],['Budi pinjam 50 ribu','P','Budi',50000],['Budi minjem duit 100k','P','Budi',100000],
['ngutang ke Budi 20rb','U','Budi',20000],['Budi ngutang 20rb','P','Budi',20000],['dipinjami Budi 100k','U','Budi',100000],
['dipinjamkan uang oleh Budi 100k','U','Budi',100000],['uang 100k dipinjam Budi','P','Budi',100000],['Aku meminjamkan Budi 100rb','P','Budi',100000],
['Saya meminjam 2 juta dari Budi','U','Budi',2000000],['Budi membayar utang 30k','TP','Budi',30000],['Mengembalikan uang pinjaman ke Budi 30k','BU','Budi',30000],
['Mencicil utang ke Budi 200rb','BU','Budi',200000],['Pak Budi meminjamkan uang 500rb','U','Pak Budi',500000],['Meminjam seratus ribu dari Budi','U','Budi',100000],
['Teman saya Budi meminjam 1,5jt','P','Budi',1500000],['Dipinjami 30k sama Budi','U','Budi',30000],['Menalangi Budi 75k','P','Budi',75000],['Ditalangi Budi 75k','U','Budi',75000],
['Hutang ke Budi 30k','U','Budi',30000],['Budi berutang 30k','P','Budi',30000],['Saya berutang kepada Budi 30k','U','Budi',30000],['Menerima pinjaman Rp1.000.000 dari Budi','U','Budi',1000000],
['Memberi pinjaman kepada Sari 300k','P','Sari',300000],['Sari melunasi utangnya 300k','TP','Sari',300000],['Aku bayar hutang ke Sari 100k cash','BU','Sari',100000,'1-100'],
['x meminjamkan saya 30k','U','X',30000],['Meminjamkan 30 k ke x','P','X',30000],['pinjam 30.000 dari x','U','X',30000],['meminjamkan x 30k','P','X',30000],
['Menerima uang pinjaman dari x 30k','U','X',30000],['x meminjam 30k dari saya','P','X',30000],['Kakak meminjam 200rb tunai','P','Kakak',200000,'1-100'],
['Minjem 25k ke Rudi pakai gopay','U','Rudi',25000,'1-120'],['Rudi minjem 25k transfer ke bank 2','P','Rudi',25000,'1-111'],
['kasih pinjam x 30k','P','X',30000],['x ngutangin gue 30k','U','X',30000],['Membeli bakso 12k ngutang ke x','BK','X',12000],['Pinjaman online Rp500.000 dari Kredivo','U','Kredivo',500000],['x pinjam 30k sama saya','P','X',30000],['pinjam 30k sama x','U','X',30000],['saya ngutang 30k ke x','U','X',30000],['x ngutang 30k ke saya','P','X',30000],['gue minjemin x 30k','P','X',30000],['x minjemin gue 30k','U','X',30000],['Meminjam 30k dari x, buat makan siang','U','X',30000],['x meminjam 30k, katanya buat ongkos','P','X',30000],
['Meminjam 20k','U','',20000],['meminjamkan 20k','P','',20000],['x meminjam dari y 30k',null],['Hutang Budi 30k',null],['Piutang Budi 30k',null],
['Membeli bakso seharga Rp12.000, dibayar dengan QRIS dari bank 1.',null],['Meminjam buku dari Budi',null],
['Menalangi makan teman Rp120.000 (Dewi) dari kas.','P','Dewi',120000,'1-100'],
['Menerima ganti uang talangan dari Dewi Rp120.000, tunai.','TP','Dewi',120000,'1-100'],
['Utang ke Rudi Rp300.000 dikompensasi dengan piutang ke Rudi Rp300.000, tanpa uang tunai.','OF','Rudi',300000],
['Piutang dari Sari Rp200.000 saling hapus dengan utang ke Sari Rp200.000.','OF','Sari',200000],
/* v19 Q0: talangan untuk pembelian = belanja berutang; pinjaman uang tunai tetap utang baru */
['Ditalangi Budi untuk pembelian tiket kereta sebesar Rp120.000, dicatat sebagai hutang kepada Budi.','BK','Budi',120000],
['Dibayarin Dewi buat beli pulsa 50rb','BK','Dewi',50000],['ditalangin Budi buat beli bensin 30rb','BK','Budi',30000],['Dibayarkan oleh Sari untuk membeli obat Rp45.000','BK','Sari',45000],
['Ditalangi Budi uang tunai Rp500.000','U','Budi',500000],['Ditalangi Budi 75k','U','Budi',75000],['Dipinjami uang Rp200.000 oleh Budi untuk ongkos','U','Budi',200000],
['Budi nalangin beli tiket kereta 120rb','BK','Budi',120000],
/* v19 Q1: kartu kredit sebagai akun sumber; pihak = nama orang, bukan objek biaya */
['Menalangi tiket bioskop Tono sebesar Rp100.000 dengan kartu kredit, dicatat sebagai piutang.','P','Tono',100000,'2-100'],
['Nalangin makan Sari pake kartu kredit 85rb','P','Sari',85000,'2-100'],['nalangin tiket Tono 100rb pakai kk','P','Tono',100000,'2-100'],
['Menalangi Budi 75k lewat kartu kredit','P','Budi',75000,'2-100'],['Menalangi Budi 75k','P','Budi',75000,'1-100'],
['Membayar utang ke Budi Rp400.000 pakai kartu kredit.','BU','Budi',400000,'2-100'],
/* v19 variasi informal */
['kmrn lupa catat, ditalangin Budi buat beli kopi 25rb','BK','Budi',25000]
];

/* kalimat uji pembayaran sebagian: [kalimat, arah, harga, dibayar, sisa, pihak] (arah null = bukan sebagian) */
const UJI_SEB=[
['Membeli sofa Rp2.400.000 di Toko Jaya, DP Rp600.000 dari bank 1, sisanya dibayar 15 Desember.','beli',2400000,600000,1800000,'Toko Jaya'],
['Membeli laptop Rp9.000.000, bayar dulu Rp3.000.000, sisanya nanti.','beli',9000000,3000000,6000000],
['Beli kulkas 4,5jt, DP 1,5jt, sisanya bulan depan ke Toko Elektro Maju','beli',4500000,1500000,3000000,'Toko Elektro Maju'],
['Bayar DP kontrakan Rp2.000.000 dari bank 1, sisa Rp3.000.000 akhir bulan, ke Pak Hadi','beli',5000000,2000000,3000000,'Pak Hadi'],
['Membeli kasur Rp1.800.000, dibayar sebagian Rp500.000 tunai, sisa Rp1.300.000 belum dibayar.','beli',1800000,500000,1300000],
['Membayar servis AC Rp500.000, dibayar Rp200.000 dulu, sisanya besok, ke Bengkel Sinar.','beli',500000,200000,300000,'Bengkel Sinar'],
['Menjual sepeda Rp1.500.000 ke Rudi, dibayar Rp500.000 dulu, sisanya bulan depan.','jual',1500000,500000,1000000,'Rudi'],
['Membeli sofa Rp2.400.000, DP Rp600.000.','beli',2400000,600000,1800000],
['Membeli motor Rp20.000.000 DP Rp5.000.000 cicilan 12 bulan Rp1.400.000 per bulan.','beli',20000000,5000000,15000000],
['Membayar sebagian utang ke Budi Rp500.000, dibayar dari bank 1.',null],
['Membayar utang ke Budi Rp400.000 dari kas, sisanya bulan depan.',null],
['Membeli bakso seharga Rp12.000, dibayar dengan QRIS dari bank 1.',null],
['Membeli bakso 12k ngutang ke x',null],
['Membayar cicilan ponsel ke-2 (kode T-261101-001) sebesar Rp300.000.',null]];
/* [kalimat, tanggal dasar, jatuh tempo yang diharapkan] */
const UJI_JT=[
['Membeli sofa Rp2.400.000, DP Rp600.000, sisanya dibayar 15 Desember.','2026-11-30','2026-12-15'],
['Sisanya bulan depan.','2026-11-30','2026-12-30'],
['Sisanya minggu depan.','2026-11-30','2026-12-07'],
['Jatuh tempo tanggal 5, sisa Rp100.000','2026-11-30','2026-12-05'],
['Bayar sisanya 2 minggu lagi','2026-11-30','2026-12-14'],
['Sisa dibayar akhir bulan','2026-11-10','2026-11-30'],
['Membeli bakso Rp12.000 tunai.','2026-11-30',''],
['Dibayar 3 januari 2027, sisanya Rp1.000','2026-11-30','2027-01-03']];
/* [kalimat, jenis khusus yang diharapkan (urut abjad, gabung +)] */
const UJI_TRI=[
['Meminjam uang Rp1.000.000 dari Budi, diterima di bank 1.','HUTANG'],
['Membeli ponsel Rp3.000.000 dengan cicilan 12 bulan, Rp300.000 per bulan.','CICILAN'],
['Menabung Rp500.000 untuk Dana Darurat dari bank 1.','TABUNGAN'],
['Membeli sofa Rp2.400.000, DP Rp600.000, sisanya bulan depan.','SEBAGIAN'],
['Membeli motor Rp20.000.000 DP Rp5.000.000 cicilan 12 bulan.','CICILAN+SEBAGIAN'],
['Membeli bakso Rp12.000, QRIS.',''],
['Memindahkan Rp500.000 dari kas ke bank.',''],
['Mencicil utang ke Budi 200rb','HUTANG'],
['Membayar sebagian utang ke Budi Rp500.000.','HUTANG'],
['Menukar Rp2.460.000 dari bank 1 menjadi 200 SGD dengan kurs 12300, valas disimpan tunai.','VALAS'],
['Membeli oleh-oleh 60 SGD dengan kurs 12400, dibayar dengan valas tunai.','VALAS'],
['Membayar iuran arisan Dewi sebesar Rp300.000, dibayar dari e-wallet 1.','ARISAN'],
['Mendapat giliran arisan Dewi sebesar Rp3.600.000, masuk ke bank 1.','ARISAN'],
['Membayar cicilan laptop Rp550.000 dari bank 1.','CICILAN'],
['Membeli domain 15 USD dengan kurs 16200, dibayar kartu kredit.','']];
G.analisisHP=analisisHP;G.periksaCatatan=periksaCatatan;G.petunjukCatatan=petunjukCatatan;G.hpCek=hpCek;G.panelSim=panelSim;G.ujiKalimat=ujiKalimat;G.UJI=UJI;
G.nominalCatatan=nominal;G.sebagianBaca=sebagianBaca;G.tglJanji=tglJanji;G.triase=triase;G.arisanBaca=arisanBaca;G.arisanCek=arisanCek;G.BAYAR_CIC=BAYAR_CIC;G.cekUmum=cekUmum;G.cekSebagian=cekSebagian;G.UJI_SEB=UJI_SEB;G.UJI_JT=UJI_JT;G.UJI_TRI=UJI_TRI;G.labelHP=LABEL;G.balikHP=FLIP;G.cocokPihak=cocokPihak;G.selisihKursOto=selisihKursOto;G.selisihKursManual=selisihKursManual;G.akunTerdeteksi=akunTerdeteksi;G.bungaBaca=bungaBaca;G.bungaCek=bungaCek;G.refundAsal=refundAsal;G.REFUND_KET=REFUND_KET;G.bacaTalangBK=bacaTalangBK;G.bebanTebak=bebanTebak;
})(globalThis);
