/* v20: Akuntansi lanjutan — penyusutan aset tetap (PSAK 16 / IAS 16, garis lurus, nilai sisa 0).
   Aset = baris jurnal D 1-200 (bukan saldo awal). Penyusutan dicatat sebagai D 5-196 Beban Penyusutan, K 1-200 (metode nilai buku bersih),
   sehingga Neraca memuat nilai buku dan Laba Rugi memuat bebannya. Beban ini non-tunai: tidak dihitung sebagai "belanja" di Insight/Kategori/Anggaran.
   id_input baris otomatis: DEP-YYYYMM-<id catatan>-<urut>. Idempoten: bulan yang sudah tercatat tidak dicatat dua kali. */
(function(){
const pad=n=>String(n).padStart(2,'0'),BL=m=>['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'][+m.slice(5,7)-1]+' '+m.slice(0,4);
const UMUR=[[/motor|mobil|kendaraan/i,96,'Kendaraan'],[/kulkas|kasur|sofa|lemari|meja|kursi|mesin cuci|\bac\b|kompor|tempat tidur|rak\b|kipas|dispenser/i,96,'Perabot'],[/laptop|hp\b|ponsel|handphone|tablet|tv\b|televisi|kamera|monitor|speaker|headphone|earphone|konsol|printer/i,48,'Elektronik']];
const umurDef=t=>{const u=UMUR.find(x=>x[0].test(t));return u?[u[1],u[2]]:[48,'Lainnya']};
const nmAset=j=>String(j.item||j.keterangan||'Aset').replace(/^(beli|bayar|catat|terima)\s+/i,'').replace(/\s+(cicilan|bayar dp|dp|sisa utang|sisa)$/i,'').trim()||'Aset';
const bulanKe=(m,n)=>{let y=+m.slice(0,4),k=+m.slice(5,7)-1+n;y+=Math.floor(k/12);k=((k%12)+12)%12;return y+'-'+pad(k+1)};
const selisihBln=(a,b)=>(+b.slice(0,4)-+a.slice(0,4))*12+(+b.slice(5,7)-+a.slice(5,7));
const akhirBln=m=>m+'-'+pad(new Date(+m.slice(0,4),+m.slice(5,7),0).getDate());
/* daftar aset + status s/d bulan "sampai" (YYYY-MM) */
function daftarAset(sampai){const out=[],ord={};
 K.jurnal.forEach(j=>{if(j.akun_debit!='1-200'||/^(SA|DEP)-/.test(String(j.id_input)))return;
  const n=ord[j.id_input]=(ord[j.id_input]||0)+1,key=j.id_input+'-'+n,t=j.keterangan+' '+(j.item||''),[u0,kel]=umurDef(t),u=+((K.umurAset||{})[key])||u0,cost=+j.jumlah,m0=j.tanggal.slice(0,7);
  const posted=K.jurnal.filter(q=>q.akun_kredit=='1-200'&&q.akun_debit=='5-196'&&String(q.id_input).endsWith('-'+key)&&/^DEP-/.test(q.id_input)),acc=posted.reduce((s,q)=>s+q.jumlah,0);
  const sudah=new Set(posted.map(q=>q.id_input.slice(4,10)));
  const due=[];const per=Math.floor(cost/u);let kum=acc;
  for(let k=1;k<=u;k++){const m=bulanKe(m0,k);if(m>sampai)break;const kode=m.replace('-','');if(sudah.has(kode))continue;
   const amt=k==u?Math.max(0,cost-(kum)):Math.min(per,Math.max(0,cost-kum));if(amt<=0)continue;kum+=amt;due.push({m,kode,amt})}
  const usia=Math.max(0,Math.min(u,selisihBln(m0,sampai)));
  out.push({key,id:j.id_input,nama:nmAset(j),kel,tgl:j.tanggal,cost,umur:u,umur0:u0,acc,buku:cost-acc,due,sisaBln:Math.max(0,u-usia),perBln:per})});
 return out}
function rencana(sampai){const L=[];daftarAset(sampai).forEach(a=>a.due.forEach(d=>L.push({a,d})));return L}
window.daftarAset=daftarAset;
window.catatPenyusutan=function(sampai){const R=rencana(sampai);if(!R.length)return info('Tidak ada penyusutan yang tertunda sampai '+BL(sampai)+'.');
 snap('Penyusutan s/d '+BL(sampai));
 R.forEach(({a,d})=>K.jurnal.push(terapSub(J({id_input:'DEP-'+d.kode+'-'+a.key,tanggal:akhirBln(d.m),keterangan:('Penyusutan '+a.nama).slice(0,60),akun_debit:'5-196',akun_kredit:'1-200',jumlah:d.amt,item:a.nama.replace(/[,]/g,' ').split(/\s+/).map(w=>w?w[0].toUpperCase()+w.slice(1).toLowerCase():'').join(' ').slice(0,30)||'Aset',subkategori:'Penyusutan',catatan_lain:('Otomatis: garis lurus '+a.umur+' bulan').slice(0,150)}))));
 simpan();tutup();show('laporan');toast('Penyusutan '+R.length+' baris tercatat ✓')};
window.konfirmasiPenyusutan=function(sampai){const R=rencana(sampai);if(!R.length)return info('Semua penyusutan sampai '+BL(sampai)+' sudah tercatat.');
 const per={};R.forEach(({a,d})=>per[a.nama]=(per[a.nama]||0)+d.amt);const tot=R.reduce((s,x)=>s+x.d.amt,0);
 modal(`<h3>Catat penyusutan</h3><p>${R.length} baris jurnal (bulan ${BL(R[0].d.m)} – ${BL(sampai)}), total <b>${rp(tot)}</b>:</p><div style="max-height:34vh;overflow:auto">${Object.entries(per).map(([n,v])=>`<p style="margin:4px 0;display:flex;justify-content:space-between;gap:8px"><span>${esc(n)}</span><b>${rp(v)}</b></p>`).join('')}</div><p class=muted>Debit Beban Penyusutan (5-196), kredit Aset Barang Tahan Lama (1-200). Bisa dibatalkan lewat Undo.</p><div class=mr><button onclick="tutup()">Batal</button><button class=pri onclick="catatPenyusutan('${sampai}')">Catat</button></div>`)};
window.ubahUmurAset=function(key){const a=daftarAset(bulan).find(x=>x.key==key);if(!a)return;
 modal(`<h3>Umur manfaat</h3><p>${esc(a.nama)} · harga ${rp(a.cost)}</p><label>Umur (bulan)<input id=umr type=number inputmode=numeric min=${Math.max(1,a.acc>0?Math.ceil(a.acc/Math.max(1,a.perBln)):1)} value=${a.umur}></label><p class=muted>Bawaan ${a.umur0} bulan (${esc(a.kel)}). Penyusutan yang sudah tercatat tidak diubah; sisanya dibagi ulang.</p><div class=mr><button onclick="tutup()">Batal</button><button class=pri onclick="simpanUmurAset('${key}')">Simpan</button></div>`)};
window.simpanUmurAset=function(key){const v=Math.round(+document.getElementById('umr').value);if(!(v>=1&&v<=600))return toast('Isi 1 sampai 600 bulan');snap('Umur aset');K.umurAset=K.umurAset||{};K.umurAset[key]=v;simpan();tutup();show('laporan')};
/* kartu "Aset & penyusutan" untuk tab Keuangan */
window.cardAset=function(){const A=daftarAset(bulan);if(!A.length)return '';
 const tunda=A.reduce((s,a)=>s+a.due.reduce((x,d)=>x+d.amt,0),0),cost=A.reduce((s,a)=>s+a.cost,0),acc=A.reduce((s,a)=>s+a.acc,0);
 return `<div class=card><h3>Aset &amp; penyusutan</h3><div class=sum><span>Harga perolehan</span><b>${rp(cost)}</b></div><div class=sum><span>Akumulasi penyusutan</span><b>${rp(acc)}</b></div><div class=sum><span>Nilai buku</span><b>${rp(cost-acc)}</b></div>
 ${A.map(a=>`<div style="margin:11px 0"><div class=gh><span>${esc(a.nama)} <small class=muted>· ${esc(a.kel)}</small></span><b>${rp(a.buku)}</b></div><div class=bar><i style="width:${Math.min(100,Math.round(a.acc/a.cost*100))}%"></i></div><small class=muted>Perolehan ${rp(a.cost)} (${a.tgl.slice(0,7)}) · ${rp(a.perBln)}/bln · sisa ${a.sisaBln} bln · <a href="#" style="color:var(--p);font-weight:600" onclick="ubahUmurAset('${a.key}');return false">umur ${a.umur} bln</a></small></div>`).join('')}
 ${tunda>0?`<div class=hint>Penyusutan belum dicatat sampai ${BL(bulan)}: <b>${rp(tunda)}</b>. Tanpa ini Laba Rugi terlalu tinggi dan nilai aset di Neraca terlalu besar.</div><button class=pri onclick="konfirmasiPenyusutan('${bulan}')">Catat penyusutan s/d ${BL(bulan)}</button>`:'<p class=ok>✔ Penyusutan sampai '+BL(bulan)+' sudah tercatat.</p>'}
 <p class=muted>Garis lurus, nilai sisa nol, mulai bulan setelah perolehan. Beban ini non-tunai, jadi tidak masuk belanja/anggaran.</p></div>`};
})();

/* ===== v20: kesehatan pembukuan (Ringkasan) ===== */
(function(){
const FR={saldo_negatif:'Saldo akun negatif',tak_seimbang:'Debit dan kredit tidak seimbang',liabilitas_negatif:'Pembayaran melebihi utang',cicilan_paid_selisih:'Hitungan cicilan tidak cocok',tabungan_negatif:'Saldo tabungan negatif',inbox_tanpa_jurnal:'Catatan selesai tanpa jurnal',jurnal_tak_cocok_teks:'Nominal jurnal tidak cocok dengan catatan',valas_negatif:'Kas valas negatif',cicilan_mirip:'Dua cicilan bernilai sama',mungkin_ganda:'Dua catatan identik',pihak_utang_negatif:'Utang pihak dibayar melebihi saldo',pihak_piutang_negatif:'Piutang pihak diterima melebihi saldo',cicilan_saldo_melebihi:'Utang cicilan melebihi rencana',beban_saldo_kredit:'Beban bersaldo kredit',selisih_kurs_ganda:'Selisih kurs tercatat ganda',asumsi_ai:'Jurnal berisi asumsi AI'};
window.cardSehat=function(){let T=[];try{T=auditData(K,AK).filter(t=>t.berat=='kritis'||t.berat=='peringatan')}catch(e){return ''}
 let tunda=0;try{tunda=daftarAset(bulan).reduce((s,a)=>s+a.due.reduce((x,d)=>x+d.amt,0),0)}catch(e){}
 if(!K.jurnal.length)return '';
 const krit=T.filter(t=>t.berat=='kritis').length;
 if(!T.length&&!tunda)return `<div class=tile style="cursor:default"><span class=ti>🧮</span><span class=tx><b>Pembukuan sehat</b><small>Debit = kredit, tidak ada saldo janggal${K.jurnal.some(j=>j.akun_debit=='1-200')?', penyusutan terkini':''}</small></span></div>`;
 const g={};T.forEach(t=>{const k=FR[t.jenis]||t.jenis.replace(/_/g,' ');g[k]=(g[k]||0)+1});
 const li=Object.entries(g).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([k,n])=>`<li>${esc(k)} <b>×${n}</b></li>`).join('');
 return `<div class=card style="border-left:4px solid ${krit?'var(--er)':'var(--wa,#d97706)'}"><h3>🧮 Kesehatan pembukuan</h3>${T.length?`<p class=muted style="margin:-4px 0 4px">${krit?krit+' temuan kritis, ':''}${T.length-krit} peringatan</p><ul style="margin:4px 0 8px;padding-left:18px;font-size:14px">${li}</ul>`:''}${tunda>0?`<p style="margin:4px 0 8px">Penyusutan aset belum dicatat: <b>${rp(tunda)}</b>.</p>`:''}<div style="display:flex;gap:8px;flex-wrap:wrap">${T.length?`<button class=pri onclick="periksaData()">Periksa &amp; perbaiki</button>`:''}${tunda>0?`<button onclick="konfirmasiPenyusutan('${bulan}')">Catat penyusutan</button>`:''}</div></div>`};

/* ===== v20: gestur & ruang baca di ponsel ===== */
let x0=0,y0=0,t0=0,ok=false,yL=0;
const skip=el=>el&&el.closest&&el.closest('.chips,input,textarea,select,table,.mb,.scrollx,[data-noswipe]');
document.addEventListener('touchstart',e=>{if(e.touches.length!=1||typeof tab=='undefined'||tab!='laporan'||skip(e.target)){ok=false;return}x0=e.touches[0].clientX;y0=e.touches[0].clientY;t0=Date.now();ok=true},{passive:true});
document.addEventListener('touchend',e=>{if(!ok)return;ok=false;const t=e.changedTouches[0],dx=t.clientX-x0,dy=t.clientY-y0;
 if(Date.now()-t0>600||Math.abs(dx)<70||Math.abs(dx)<Math.abs(dy)*1.8)return;
 const i=SEG.findIndex(s=>s[0]==LT),n=i+(dx<0?1:-1);if(n<0||n>=SEG.length)return;lapTab(SEG[n][0])},{passive:true});
/* bar bulan menyingkir saat menggulir ke bawah, muncul lagi saat ke atas */
window.addEventListener('scroll',()=>{const b=document.querySelector('.lapbar');if(!b)return;const y=window.scrollY,d=y-yL;
 if(Math.abs(d)<14)return;yL=y;b.classList.toggle('kecil',d>0&&y>140)},{passive:true});
})();
