const $=s=>document.querySelector(s);
const BASE=()=>({inbox:[],jurnal:[],seq:{},budget:{},cicilan:[],nama:{},tabungan:{},sub:{}});
const DUM=localStorage.getItem('keu-mode')=='dummy',KEY=DUM?'keu-dummy':'keu';
const K=Object.assign(BASE(),JSON.parse(localStorage.getItem(KEY)||'null'));
const simpan=()=>localStorage.setItem(KEY,JSON.stringify(K));
const rp=n=>(n<0?'-':'')+'Rp'+Math.abs(n).toLocaleString('id-ID');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const hariIni=()=>new Date().toLocaleDateString('sv-SE');
const AK=Object.fromEntries(COA.map(a=>[a[0],a]));
const nm=c=>(K.nama&&K.nama[c])||AK[c][1];
const J=o=>Object.assign({pihak:'',tujuan:'',tempat:'',kegiatan:'',catatan_lain:'',subkategori:'',item:'',mata_uang:'IDR',jumlah_asing:'',kurs:'',cicilan_tenor:'',cicilan_per_bulan:'',cicilan_jatuh_tempo:'',cicilan_akun_bayar:'',merek:'',jatuh_tempo:''},o);
migrasi();
let namaBuka=0,isi='',tab='catat',bulan=hariIni().slice(0,7);
const TABS=[['catat','✏️ Catat'],['tukar','🔄 Ekspor/Impor'],['laporan','📊 Laporan'],['cicilan','💳 Cicilan'],['jurnal','🔍 Jurnal'],['hutang','🤝 Hutang'],['tabungan','🎯 Tabungan'],['atur','⚙️ Atur']];

/* ---------- UI: modal, toast ---------- */
let lastInfo='',autoYa=false,_y=null,_n=null;
function modal(h){const m=$('#modal');m.innerHTML=`<div class=mb onclick="if(event.target==this)jawab(0)"><div class=md>${h}</div></div>`;m.hidden=false}
function tutup(){const m=$('#modal');m.hidden=true;m.innerHTML=''}
function ask(msg,yes,no,lbl){if(autoYa){yes();return}_y=yes;_n=no||null;modal(`<p>${esc(msg).replace(/\n/g,'<br>')}</p><div class=mr><button onclick="jawab(0)">Batal</button><button class="${/Hapus|Reset/.test(lbl||'')?'red':'pri'}" onclick="jawab(1)">${esc(lbl||'Ya')}</button></div>`)}
function jawab(y){const f=y?_y:_n;_y=_n=null;tutup();if(f)f()}
function info(msg){lastInfo=msg;modal(`<p>${esc(msg).replace(/\n/g,'<br>')}</p><div class=mr><button class=pri onclick="tutup()">OK</button></div>`)}
function toast(msg){const t=$('#toast');t.textContent=msg;t.className='on';clearTimeout(toast.t);toast.t=setTimeout(()=>{t.className=''},2200)}

/* ---------- UNDO ---------- */
const UK=DUM?'keu-undo-dummy':'keu-undo',RK=DUM?'keu-redo-dummy':'keu-redo',lg=k=>{try{return JSON.parse(localStorage.getItem(k)||'[]')}catch(e){return[]}},ul=()=>lg(UK),rl=()=>lg(RK);
function sv(k,a){a=a.slice(-20);while(a.length){try{localStorage.setItem(k,JSON.stringify(a));return}catch(e){a.shift()}}try{localStorage.removeItem(k)}catch(e){}}
function snap(l){sv(UK,[...ul(),{l,s:JSON.stringify(K)}]);try{localStorage.removeItem(RK)}catch(e){}hdr();}
function pulih(s){Object.keys(K).forEach(k=>delete K[k]);Object.assign(K,BASE(),JSON.parse(s));migrasi();simpan();}
function undo(){const a=ul();if(!a.length)return;const u=a[a.length-1];ask('Batalkan: '+u.l+'?',()=>{
 sv(RK,[...rl(),{l:u.l,s:JSON.stringify(K)}]);a.pop();sv(UK,a);pulih(u.s);hdr();show();toast('Dibatalkan: '+u.l)},0,'Batalkan');}
function redo(){const r=rl();if(!r.length)return;const u=r[r.length-1];
 sv(UK,[...ul(),{l:u.l,s:JSON.stringify(K)}]);r.pop();sv(RK,r);pulih(u.s);hdr();show();toast('Diulang: '+u.l)}
function hdr(){const a=ul(),r=rl(),b=$('#undo'),c=$('#redo');if(!b)return;b.disabled=!a.length;b.textContent='↩ Undo'+(a.length?': '+a[a.length-1].l.slice(0,20):'');if(c){c.disabled=!r.length;c.textContent='↪ Redo'+(r.length?': '+r[r.length-1].l.slice(0,20):'')}}

function show(t){tab=t||tab;
 $('#nav').innerHTML=TABS.map(([k,l])=>`<button class="${k==tab?'on':''}" onclick="show('${k}')"><span class=e>${l.split(' ')[0]}</span><span>${l.split(' ').slice(1).join(' ')}</span></button>`).join('');
 $('#v').innerHTML={catat:vCatat,tukar:()=>vEkspor()+vImpor()+vDummy(),laporan:vLaporan,cicilan:vCicilan,hutang:vHutang,jurnal:vJurnal,tabungan:vTabungan,atur:vAtur}[tab]();hdr();if(tab=='atur')cekSA();}

/* ---------- CATAT ---------- */
const isUl=x=>!!(x&&x.ulang&&x.ulang.r&&x.ulang.r.length);
function vCatat(){const v0=isi;isi='';const n=K.inbox.filter(x=>x.st!='selesai').length,nu=K.inbox.filter(isUl).length,c=ctxA();
 return `${vSaldoAwal()}<div class=card><h3>✏️ Catat transaksi</h3>
 <textarea id=teks rows=2 placeholder="Tulis bebas, mis. Membeli bakso Rp12.000 pakai QRIS / meminjam 30k dari Budi / Budi meminjam 30k cash" onkeydown="if(event.key=='Enter'&&!event.shiftKey){event.preventDefault();tambah()}">${esc(v0)}</textarea>
 <div class=row><input type=date id=tgl value="${hariIni()}"><button class=pri onclick="tambah()">Simpan</button></div>${vSering()}</div>
 ${vPengingat()}${vSaldoNeg()}${statCatat(n,nu)}${vTolak()}${vAI(n)}${vDummy()}`;}
/* Normalisasi nama rencana cicilan (pencocokan & tampilan): buang awalan Beli/Bayar/Catat/Cicilan/Lama dan akhiran Cicilan. Data tersimpan tidak diubah. */
const cicNama=s=>{let v=String(s||'').trim();for(let i=0;i<4;i++)v=v.replace(/^(?:beli|bayar|membayar|membeli|catat|cicilan|lama)\s+/i,'');return v.replace(/(?:\s+cicilan)+$/i,'').trim()||String(s||'').trim()};
/* Pembayaran cicilan tanpa kode: pilih rencana. Bila >1 kandidat, tie-break berurutan: nominal, "sisa N bulan", "ke-N", "jatuh tempo berikutnya", lalu FIFO (rencana tertua). Tidak pernah menolak karena ambigu. */
function cicPilih(nt,rows,plan,extra){const tk=String(nt.teks||'').toLowerCase(),stop=/^(cicilan|beli|bayar|catat|lama|membayar|membeli|angsuran|sisa|bulan)$/,
 jml=rows.filter(r=>['2-120','5-195'].includes(r.akun_debit)).reduce((a,r)=>a+(+r.jumlah||0),0),pk=x=>x.paid+(plan.get(x)||0),
 kata=x=>cicNama(x.nama).toLowerCase().split(/\s+/).filter(w=>w.length>3&&!stop.test(w)),cocokNama=x=>kata(x).some(w=>tk.includes(w)),R={cc:null,auto:'',warn:[],err:'',jml};
 const semua=[...K.cicilan,...(extra||[])].filter(cocokNama),aktif=semua.filter(x=>pk(x)<x.tenor);
 if(!aktif.length){if(semua.length)R.err='CIC_LUNAS';return R}
 let c=aktif;const nar=f=>{if(c.length<2)return;const h=c.filter(f);if(h.length)c=h};
 nar(x=>+x.cicil==jml);
 if(c.length>1){const m=tk.match(/\bsisa\s+(\d+)\s*(?:bulan|bln|x|kali)\b/);if(m)nar(x=>x.tenor-pk(x)-1==+m[1])}
 if(c.length>1){const m=tk.match(/\bke[-\s]?(\d+)\b/);if(m)nar(x=>pk(x)+1==+m[1])}
 if(c.length>1&&/jatuh tempo/.test(tk)){const jt=tglJanji(nt.teks,nt.tgl);if(jt)nar(x=>addM(x.mulai,pk(x)+1)==jt)}
 if(c.length>1){c=c.slice().sort((a,b)=>String(a.id)<String(b.id)?-1:1);R.auto='cic-fifo';R.warn.push('Pembayaran cicilan "'+cicNama(c[0].nama)+'" cocok dengan '+aktif.length+' rencana serupa; dipasangkan ke yang tertua ('+c[0].id+'). Periksa di tab Cicilan.')}
 R.cc=c[0];
 const sama=K.inbox.filter(y=>y.id!=nt.id&&y.st=='selesai'&&y.tgl==nt.tgl&&String(y.teks).trim().toLowerCase()==String(nt.teks).trim().toLowerCase()).length;
 if(sama)R.warn.push('Ada catatan pembayaran identik pada '+nt.tgl+' ('+(sama+1)+' catatan). Bila bukan dua cicilan berbeda, mungkin pembayaran dobel.');
 if(R.cc&&jml&&+R.cc.cicil&&jml!=+R.cc.cicil)R.warn.push('Pembayaran '+rp(jml)+' berbeda dari cicilan per bulan '+rp(+R.cc.cicil)+' (pelunasan awal / bayar sebagian?).');
 return R}
const cicCocok=(nt,rows,plan)=>cicPilih(nt,rows,plan).cc;
/* peringatan saldo akun kas/bank/e-wallet negatif: biasanya saldo awal belum diisi */
function saldoNeg(){const B={};K.jurnal.forEach(j=>{[[j.akun_debit,1],[j.akun_kredit,-1]].forEach(([a,sg])=>{if(/^1-1[0-2]\d$/.test(a)&&a!='1-130')B[a]=(B[a]||0)+sg*j.jumlah})});return Object.entries(B).filter(([a,v])=>v<0)}
function vSaldoNeg(){const L=saldoNeg();return L.length?`<div class=card><p class=err>⚠ Saldo negatif: ${L.map(([a,v])=>esc(nm(a))+' '+rp(v)).join(', ')}. Biasanya saldo awal belum diisi atau ada transaksi yang belum tercatat. Isi lewat Kelola › Atur › Saldo Awal.</p></div>`:''}
function statCatat(n,nu){const nk=K.inbox.filter(x=>x.st=='diekspor').length;return n?`<button class=tile onclick="show('tukar')"><span class=ti>📝</span><span class=tx><b>${n} catatan belum diolah</b><small>${nk?nk+' menunggu balasan AI · ':''}${nu?nu+' perlu tinjau ulang · ':''}Ketuk untuk proses dengan AI</small></span><span class=ch>›</span></button>`:`<div class=tile><span class=ti>✅</span><span class=tx><b>Semua catatan sudah diolah</b><small>Tidak ada yang menunggu</small></span></div>`}
function vAI(n){return `<details class=ai id=ai ${n?'open':''}><summary>🔄 Proses dengan AI ${n?`<span class="pill s-baru">${n} menunggu</span>`:''}</summary><div class=steps><div><i>1</i>Salin prompt ke AI</div><div><i>2</i>Tempel balasannya</div></div>${vEkspor()}${vImpor()}</details>`}
function ubahIn(id){const x=K.inbox.find(y=>y.id==id);if(!x)return;
 modal(`<h3>Ubah catatan</h3><small>${esc(x.id)} · ${x.tgl}</small>${(x.tanya||[]).length?`<p class=err>Pertanyaan AI: ${esc(x.tanya.join(' / '))}</p>`:''}<textarea id=ubt rows=3 oninput="simUbah('${id}')">${esc(x.teks)}</textarea><div id=simp>${panelSim(x.teks,x,{balik:`balikIn('${id}')`})}</div><div class=mr><button onclick="tutup()">Batal</button><button class=pri onclick="simpanUbah('${id}')">Simpan</button></div>`)}
function simUbah(id){const x=K.inbox.find(y=>y.id==id),e=$('#simp');if(x&&e)e.innerHTML=panelSim($('#ubt').value,x,{balik:`balikIn('${id}')`})}
function balikIn(id){const x=K.inbox.find(y=>y.id==id);if(!x)return;const a=analisisHP($('#ubt').value,{jenis:x.jenis,known:pihakList()});if(a&&a.jenis){x.jenis=balikHP[a.jenis];simpan();simUbah(id)}}
function simpanUbah(id){const x=K.inbox.find(y=>y.id==id);if(!x)return;const t=$('#ubt').value.trim().replace(/[|\n]/g,' ');if(!t)return toast('Catatan tidak boleh kosong');
 if(t.includes('…'))return toast('Lengkapi bagian bertanda … dulu');snap('Ubah catatan');if(t!=x.teks){x.teks=t;delete x.tanya;if(x.st=='diekspor')x.st=isUl(x)?'ulang':'baru'}simpan();tutup();show();toast('Catatan diperbarui ✓')}
const buatId=g=>{const n=(K.seq[g]=(K.seq[g]||0)+1);return 'T-'+g.replace(/-/g,'').slice(2)+'-'+String(n).padStart(3,'0')};
function tambah(){const t=$('#teks').value.trim().replace(/[|\n]/g,' ');if(!t)return;
 if(t.includes('…'))return info('Lengkapi dulu bagian yang bertanda … sebelum menyimpan.');
 const g=$('#tgl').value||hariIni();
 const sim=(dua)=>{snap('Catat');const id=buatId(g);const o={id,tgl:g,teks:t,st:'baru'};if(dua)o.dua=1;K.inbox.push(o);
  simpan();show('catat');toast('Catatan tersimpan ✓');setTimeout(()=>$('#teks')&&$('#teks').focus(),50)};
 const kembar=K.inbox.find(x=>x.tgl==g&&normTeks(x.teks)==normTeks(t));
 if(kembar){const tak=TAK_BERULANG.test(t);isi=t;ask('Sudah ada catatan yang sama pada '+g+' ('+kembar.id+').\n'+(tak?'Jenis ini biasanya tidak berulang (saldo awal / utang-piutang lama / cicilan lama): hampir pasti ganda. ':'')+'Tetap simpan?',()=>sim(true),0,tak?'Memang dua':'Tetap simpan');return}
 sim(false)}
const normTeks=s=>String(s||'').toLowerCase().replace(/\s+/g,' ').trim(),TAK_BERULANG=/(saldo awal|utang lama|hutang lama|piutang lama|cicilan lama|sudah berjalan|sebelum pencatatan)/i;
/* v18: kartu catatan tertahan (alasan penolakan impor, DILEWATI menunggu konfirmasi, selisih kurs otomatis) */
function vTolak(){const L=K.inbox.filter(x=>(x.st!='selesai'&&((x.tolak||[]).length||x.lewatMinta||selisihKursOto(x.teks)))||(x.st=='selesai'&&(x.catatanApp||[]).length));if(!L.length)return '';
 return `<div class=card id=tertahan><h3>⛔ Catatan tertahan (${L.length})</h3><p class=muted>Alasan penolakan impor terakhir tersimpan di sini dan ikut di log perbaikan. Catatan yang diterima setelah 1 putaran tetapi peringatannya masih berlaku juga ditampilkan di sini.</p><ul class=list>${L.slice(0,15).map(x=>{const t=(x.tolak||[]).slice(-1)[0],dua=(x.tolak||[]).some(o=>o.kode=='CIC_KEMBAR'||o.kode=='DUPLIKAT'),tj=(x.tolak||[]).some(o=>o.kode=='TUJUAN_TAK_DISEBUT'),app=x.st=='selesai'&&(x.catatanApp||[]).length;
  return `<li style="display:block"><b>${esc(x.id)}</b> ${esc(x.teks)}${t?(x.tolak||[]).filter(o=>o.waktu==t.waktu).map(o=>`<br><small class=err>[${esc(o.kode)}] ${esc(o.pesan)}</small>`).join(''):''}${app?`<br><small class=wa>Diterima setelah 1 putaran, peringatan masih ada: ${x.catatanApp.map(esc).join(' · ')}${x.sama?' · AI tidak mengubah jawabannya':''}</small>`:''}${x.lewatMinta?`<br><small>AI meminta DILEWATI: ${esc(x.lewatMinta)}</small>`:''}<div class=row style="margin-top:4px">${app?`<button onclick="kirimUlangApp('${x.id}')">Kirim tinjau ulang</button><button onclick="tutupApp('${x.id}')">Terima apa adanya</button>`:''}${x.lewatMinta?`<button onclick="terimaLewat('${x.id}')">Terima dilewati</button><button onclick="tolakLewat('${x.id}')">Tolak</button>`:''}${selisihKursOto(x.teks)&&!app?`<button onclick="tandaiOto('${x.id}')">Tandai selesai (otomatis)</button>`:''}${dua?`<button onclick="memangDua('${x.id}')">Memang dua</button>`:''}${tj?`<button onclick="tujuanOkId('${x.id}')">Memang tujuan ini</button>`:''}${app?'':`<button onclick="ubahIn('${x.id}')">Ubah</button><button onclick="hapusIn('${x.id}')">Hapus</button>`}</div></li>`}).join('')}</ul>${L.length>15?`<p class=muted>+${L.length-15} lainnya</p>`:''}</div>`}
/* v19 Q2: catatan yang ditutup oleh batas 1 putaran tetapi peringatannya masih berlaku */
function tinjauApp(){show('catat');setTimeout(()=>{const e=document.querySelector('#tertahan');if(e&&e.scrollIntoView)try{e.scrollIntoView({block:'start'})}catch(x){}},60)}
function tutupApp(id){const x=K.inbox.find(y=>y.id==id);if(!x)return;snap('Terima apa adanya');delete x.catatanApp;simpan();show();toast('Diterima apa adanya ✓')}
function kirimUlangApp(id){const x=K.inbox.find(y=>y.id==id);if(!x||!(x.catatanApp||[]).length)return;snap('Tinjau ulang');x.st='ulang';x.ulang={r:x.catatanApp.slice(0,3),n:0};delete x.catatanApp;delete x.bg;simpan();show();toast('Masuk antrean prompt berikutnya ✓')}
function tujuanOkId(id){const x=K.inbox.find(y=>y.id==id);if(!x)return;snap('Memang tujuan ini');x.tujuanOk=1;simpan();show();toast('Disetujui: impor ulang balasan AI')}
function terimaUl(id){const x=K.inbox.find(y=>y.id==id);if(!x)return;snap('Terima apa adanya');x.st='selesai';delete x.ulang;delete x.catatanApp;delete x.tanya;delete x.tolak;simpan();show();toast('Diterima apa adanya ✓')}
function hapusIn(id){ask('Hapus catatan ini?',()=>{snap('Hapus catatan');K.inbox=K.inbox.filter(x=>x.id!=id);simpan();show();toast('Catatan dihapus')},0,'Hapus')}

/* ---------- EKSPOR (dipecah per ukuran clipboard) ---------- */
const STRICT=()=>{try{return localStorage.getItem('keu-strict')=='1'}catch(e){return false}};
const lsSet=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
function sisaEkspor(){show('tukar');setTimeout(()=>{const e=document.querySelector('.bag-ekspor');if(e&&e.scrollIntoView)try{e.scrollIntoView({block:'center'})}catch(x){}},60)}
function setStrict(on){lsSet('keu-strict',on?'1':'0')}
let PRT={ekspor:[],log:[]},SALIN={};
const ctxA=()=>({S:hpHitung(K.jurnal),known:pihakList()});
const masalah=(x,c)=>[...new Set([...periksaCatatan(x,c||ctxA()).tanya,...(x.tanya||[])])];
const ringkasJ=id=>K.jurnal.filter(j=>j.id_input==id).map(j=>j.keterangan+' (D '+j.akun_debit+', K '+j.akun_kredit+', '+j.jumlah+(j.subkategori?', sub '+j.subkategori:'')+(j.item?', item '+j.item:'')+(j.pihak?', pihak '+j.pihak:'')+(j.tempat?', tempat '+j.tempat:'')+')').join(' ; ');
function hintMap(L){const c=ctxA(),h={};L.forEach(x=>{let t=petunjukCatatan(x,c);if(isUl(x))t='TINJAU ULANG (alasan: '+x.ulang.r.join(' ; ')+'). JURNAL SAAT INI: '+ringkasJ(x.id)+(t?'. '+t:'');if((x.tanya||[]).length)t+=(t?'. ':'')+'PERTANYAAN LAMA BELUM TERJAWAB: '+x.tanya.join(' ; ');if((x.tolak||[]).length){const o=x.tolak[x.tolak.length-1];t+=(t?'. ':'')+'DITOLAK APLIKASI TERAKHIR: ['+o.kode+'] '+String(o.pesan).slice(0,160)}if(t)h[x.id]=t.replace(/[|\n]/g,'/')});return h}
/* satu alur: baru -> diekspor -> selesai/ulang. Semua catatan yang belum selesai ikut diekspor. */
const semuaEkspor=()=>K.inbox.filter(x=>x.st!='selesai');
const daftarEkspor=()=>{const s=semuaEkspor(),bs=ukBatch(),baru=s.filter(x=>x.st!='diekspor'),pool=bs&&baru.length?baru:s;return bs?pool.slice(0,bs):pool};
const lsGet=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const opsiPrompt=L=>{const JJ=K.jurnal.slice(-300),u=(f,n)=>[...new Set(JJ.map(f).filter(Boolean))].slice(-n);
 return{nama:K.nama,hint:hintMap(L),ref:u(j=>j.keterangan,15),refItem:u(j=>j.item,25),refMerek:u(j=>j.merek,15),refTempat:u(j=>j.tempat,15),refPihak:pihakList().slice(-30),refTujuan:Object.keys(K.tabungan||{}),aturan:aturanTeks(),refSaran:(K.saranArsip||[]).slice(-10).map(x=>(x.s=='tolak'?'DITOLAK: ':'SUDAH DIKERJAKAN: ')+x.t)}};
/* prompt perbaikan (log): instruksi tanpa pembuka + data perbaikan */
const susunEkspor=(L,perbaikan)=>promptSusun(L,Object.assign(opsiPrompt(L),{perbaikan:!!perbaikan}));
const bagiSatu=(p,L)=>[{k:'all',ids:L.map(x=>x.id),n:L.length,lbl:'Prompt perbaikan',t:[...p.sec,p.dataHead+'\n'+p.lines.join('\n')].join('\n\n')+'\n'}];
function uiBagian(mode){const P=PRT[mode]||[];
 return P.map((q,i)=>{const ok=SALIN[mode+i+':'+q.t.length],j=mode=='ekspor'?(q.k=='ins'?'Salin instruksi':'Salin catatan keuangan'):'Salin prompt';
  return `<div class=row style="margin:6px 0"><button class="${ok?'':'pri'}" style="flex:1" onclick="salinBag('${mode}',${i})">${ok?'✓ Tersalin · ':'📋 '}${j} <small style="color:inherit;opacity:.85">· ${q.t.length.toLocaleString('id-ID')} karakter${q.n?' · '+q.n+' catatan':''}</small></button><button style="flex:0 0 auto" onclick="unduhBag('${mode}',${i})" aria-label="Unduh .txt" title="Unduh .txt">⬇</button>${navigator.share?`<button style="flex:0 0 auto" onclick="bagiBag('${mode}',${i})" aria-label="Bagikan">↗</button>`:''}</div>`}).join('')}
function rendBag(mode){document.querySelectorAll('.bag-'+mode).forEach(e=>{e.innerHTML=uiBagian(mode)})}
/* tombol 1 (instruksi) tidak mengubah status; tombol 2 (data) menandai catatan 'diekspor' */
function sesudahSalin(mode,q){if(mode!='ekspor')return;if(q.ids.length)tandai(q.ids);if(q.k=='ins')lsSet('keu-ins',q.sid)}
async function salinBag(mode,i){const q=PRT[mode][i];if(!q)return;const ok=await salinTeks(q.t);sesudahSalin(mode,q);
 if(ok){SALIN[mode+i+':'+q.t.length]=1;rendBag(mode);toast((q.lbl||'Teks')+' tersalin ✓')}else{rendBag(mode);manual(q.t,mode=='log'?'#hasil':'#hasilE')}}
function bagiBag(mode,i){const q=PRT[mode][i];if(!q)return;navigator.share({title:'Catat Oy!',text:q.t}).then(()=>{sesudahSalin(mode,q);SALIN[mode+i+':'+q.t.length]=1;rendBag(mode)},()=>{})}
function tandai(ids){const s=new Set(ids),L=K.inbox.filter(x=>s.has(x.id)&&x.st!='selesai');if(!L.length)return;
 if(L.some(x=>x.st=='baru'||x.st=='ulang'))snap('Ekspor');const bg='B'+Date.now().toString(36);L.forEach(x=>{x.st='diekspor';x.bg=bg});simpan();hdr()}
function vEkspor(){const L=daftarEkspor(),tot=semuaEkspor().length,bs=ukBatch();
 if(!L.length){PRT.ekspor=[];return `<div class=card><h3>📤 Ekspor</h3><p>Tidak ada catatan yang perlu diekspor.</p><div id=hasilE></div></div>`}
 const o=opsiPrompt(L),sid=sidikInstruksi(K.nama,aturanTeks()),nu=L.filter(isUl).length;
 PRT.ekspor=[{k:'ins',ids:[],n:0,lbl:'Instruksi',t:promptInstruksi(o),sid},{k:'data',ids:L.map(x=>x.id),n:L.length,lbl:'Catatan keuangan',t:dataSusun(L,o).teks}];
 const lama=lsGet('keu-ins');
 return `<div class=card><h3>📤 Ekspor</h3><p>${L.length} catatan siap${bs&&tot>L.length?' (batch ini; total '+tot+')':''}${nu?` (${nu} <span class=wa>lolos tapi tinjau ulang</span>)`:''}. <label class=muted>Ukuran batch <select onchange="setBatch(this.value)">${[[0,'Semua'],[100,'100'],[200,'200']].map(([v,l])=>`<option value=${v} ${bs==v?'selected':''}>${l}</option>`).join('')}</select></label>${nu?` <button class=x onclick="terimaSemua()">✓ Terima semua tinjau ulang (${K.inbox.filter(isUl).length})</button>`:''} <b>1.</b> Salin instruksi, kirim <b>sekali</b> di awal chat AI. <b>2.</b> Salin catatan keuangan, kirim di chat yang sama, lalu salin balasan AI ke Impor. Di chat yang sama, berikutnya cukup tombol 2. Bila AI bertanya, itu akan muncul sebagai pertanyaan sesudah impor.</p>
 ${lama&&lama!=sid?'<p class=warn><small>ℹ Aturan atau daftar akun berubah sejak instruksi terakhir disalin. Salin instruksi lagi bila memakai chat AI baru.</small></p>':''}
 <div class="bag-ekspor">${uiBagian('ekspor')}</div><div id=hasilE></div></div>`}
/* ---------- LOG + PERTANYAAN ---------- */
const LGK=KEY+'-log';
const getLog=()=>{try{return Object.assign({E:[],csv:'',ids:[]},JSON.parse(localStorage.getItem(LGK)||'null'))}catch(e){return{E:[],csv:'',ids:[]}}};
const setLog=(E,csv,ids)=>lsSet(LGK,JSON.stringify({E:E.slice(0,60),csv:String(csv||'').slice(0,6000),ids:[...new Set(ids)]}));
function promptLog(){const g=getLog(),ids=new Set(g.ids),L=K.inbox.filter(x=>ids.has(x.id)&&x.st!='selesai');if(!L.length)return null;
 const c=ctxA(),Q=L.map(x=>[x,masalah(x,c)]).filter(o=>o[1].length),p=susunEkspor(L,true);
 const head=`# PROMPT PERBAIKAN & KLARIFIKASI (Catat Oy!)
Aplikasi memeriksa CSV jurnal dan catatan, lalu menemukan masalah dan/atau informasi yang kurang. LANGKAH:
1. Bila ada bagian "INFORMASI YANG KURANG": TANYAKAN dulu semua pertanyaannya kepada pengguna dalam SATU pesan bernomor (sebut id_input dan isi catatannya; jangan mengarang jawaban). Setelah itu BERHENTI dan TUNGGU jawaban pengguna. Jangan membuat CSV untuk catatan yang ditanyakan sebelum dijawab.
2. Setelah pengguna menjawab (atau bila tidak ada pertanyaan), buat ulang CSV HANYA untuk catatan di bagian "DATA YANG DIPERBAIKI" (bukan seluruh data), dengan memasukkan jawaban pengguna ke dalam jurnal. Format keluaran, header, dan aturan sama dengan ATURAN di bawah (blok csv, maks 20 baris per blok).
3. Perbaiki setiap butir di bagian MASALAH: cari akar penyebabnya di CSV yang ditolak dan di catatan asli.
4. Bila setelah dijawab masih ada yang kurang, tanyakan lagi di bagian PERTANYAAN; jangan menebak.`;
 const sec=[head,`## MASALAH (${g.E.length})\n`+(g.E.length?g.E.slice(0,50).map((e,i)=>(i+1)+'. '+e).join('\n'):'(tidak ada galat validator; hanya informasi yang kurang)'),
  `## INFORMASI YANG KURANG (${Q.length})\n`+(Q.length?Q.map(([x,q])=>`- ${x.id} | "${x.teks}"\n${q.map(s=>'  * '+s).join('\n')}`).join('\n'):'(tidak ada)'),
  `## CSV YANG DITOLAK\n\`\`\`csv\n${String(g.csv||'(tidak ada)').trim()}\n\`\`\``,...p.sec];
 return{p:{sec,dataHead:'# DATA YANG DIPERBAIKI (format: id_input|tanggal|catatan|petunjuk aplikasi (opsional))',lines:p.lines},L}}
function bukaLog(){const P=promptLog();if(!P)return toast('Tidak ada catatan bermasalah');PRT.log=bagiSatu(P.p,P.L);rendBag('log');
 const e=document.querySelector('.bag-log');if(e&&e.scrollIntoView)try{e.scrollIntoView({block:'center'})}catch(x){}}
function kopiSync(t){try{const x=document.createElement('textarea');x.value=t;x.setAttribute('readonly','');x.style.cssText='position:fixed;top:0;left:0;opacity:0';document.body.appendChild(x);x.select();x.setSelectionRange(0,t.length);const ok=document.execCommand('copy');document.body.removeChild(x);return ok}catch(e){return false}}
function salinTeks(t){if(kopiSync(t))return Promise.resolve(true);try{return navigator.clipboard.writeText(t).then(()=>true,()=>false)}catch(e){return Promise.resolve(false)}}
function manual(t,box){const h=$(box||'#hasil');h.innerHTML=`<div class=card><p class=muted>Salin otomatis tidak didukung di sini. Teks sudah terpilih: tekan lama lalu pilih <b>Salin</b>.</p><textarea id=man rows=8 readonly>${esc(t)}</textarea></div>`;
 setTimeout(()=>{const e=$('#man');if(e){try{e.scrollIntoView({block:'center'})}catch(x){}e.focus();e.select();try{e.setSelectionRange(0,1e9)}catch(x){}}},60)}

/* ---------- IMPOR (bertahap / parsial) ---------- */
function parseCSV(t){const r=[];let row=[],f='',q=false;t=t.replace(/^﻿/,'').replace(/\r/g,'');
 for(let i=0;i<t.length;i++){const c=t[i];
  if(q){if(c=='"'){if(t[i+1]=='"'){f+='"';i++}else q=false}else f+=c}
  else if(c=='"')q=true;else if(c==','){row.push(f);f=''}else if(c=='\n'){row.push(f);r.push(row);row=[];f=''}else f+=c}
 if(f||row.length){row.push(f);r.push(row)}return r.filter(x=>x.some(v=>v.trim()));}
// pisahkan blok csv dari teks lain (pertanyaan AI). Blok yang tidak ditutup (terpotong) tetap dibaca.
function ekstrak(raw){const lines=String(raw||'').replace(/\r/g,'').split('\n'),csv=[],pro=[];
 if(lines.some(l=>/^\s*```/.test(l))){let inF=false;for(const l of lines){if(/^\s*```\s*\w+/.test(l)){inF=true;continue}if(/^\s*```/.test(l)){inF=!inF;continue}(inF?csv:pro).push(l)}}
 else{let pr=false;for(const l of lines){if(/^\s*#{0,3}\s*\**(PERTANYAAN|DILEWATI)/i.test(l))pr=true;if(pr||/^\s*([#>*]|-\s|\d+[.)]\s)/.test(l)||R_LEWAT.test(l)){pro.push(l);continue}csv.push(l)}}
 return{csv:csv.join('\n'),pro}}
// sambung baris yang menempel (salinan terpotong lalu ditempel berurutan) & buang header ganda
function rapikan(t){let seen=0;return t.replace(/([^\n])((?:T-\d{6}-\d{3}|SA-[\d-]+),\d{4}-\d{2}-\d{2},)/g,'$1\n$2').split('\n').filter(l=>/^\s*id_input\s*,/.test(l)?!seen++:l.trim()).join('\n')}
/* Pisahkan bagian "## SARAN UPDATE" (saran pembaruan aplikasi dari AI) dari PERTANYAAN */
function splitPro(pro){const q=[],sa=[];let m=0;(pro||[]).forEach(l=>{if(/^\s*#{0,3}\s*\**\s*SARAN\s+UPDATE/i.test(l)){m=1;return}
 if(/^\s*#{0,3}\s*\**\s*PERTANYAAN/i.test(l)){m=0;q.push(l);return}
 if(m==1){const t=l.replace(/^\s*([-*•]|\d+[.)])\s*/,'').replace(/^[*_`\s]+|[*_`\s]+$/g,'').replace(/[|\n]/g,' ').trim();if(t.length>5)sa.push(t.slice(0,300));return}q.push(l)});return{q,s:sa}}
const kSaran=t=>String(t).toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
function simpanSaran(L){if(!L||!L.length)return 0;K.saran=K.saran||[];const ar=K.saranArsip||[];let n=0;
 L.forEach(t=>{const k=kSaran(t);if(!k||K.saran.some(x=>x.k==k)||ar.some(x=>x.k==k&&x.s=='tolak'))return;K.saran.push({k,t,tgl:hariIni()});n++});if(n)simpan();return n}
function arsipSaran(L,st){K.saranArsip=[...(K.saranArsip||[]),...L.map(x=>({k:x.k,t:x.t,s:st}))].slice(-60)}
const teksSaran=()=>'# SARAN PEMBARUAN APLIKASI CATAT OY!\nSaran berikut dikumpulkan dari AI saat memproses catatan. Tolong analisis dan terapkan pembaruan pada aplikasi (kolom/aturan/prompt/validasi/fitur) bila masuk akal; sebutkan bila ada yang tidak perlu dikerjakan beserta alasannya.\n\n'+(K.saran||[]).map((x,i)=>(i+1)+'. '+x.t).join('\n')+'\n';
async function salinSaran(){const t=teksSaran();if(await salinTeks(t))toast('Saran update tersalin ✓');else manual(t,'#hasilS')}
function selesaiSaran(st){const L=K.saran||[];if(!L.length)return;ask(st=='tolak'?'Semua saran ini TIDAK akan dikerjakan? Saran yang sama tidak akan muncul lagi.':'Tandai semua saran ini sudah dikerjakan?',()=>{snap('Saran update');arsipSaran(L,st);K.saran=[];simpan();show();toast(st=='tolak'?'Saran dibuang ✓':'Saran selesai ✓')},0,st=='tolak'?'Buang':'Sudah')}
function tolakSaran(k){const x=(K.saran||[]).find(y=>y.k==k);if(!x)return;snap('Buang saran');arsipSaran([x],'tolak');K.saran=K.saran.filter(y=>y.k!=k);simpan();show()}
function atSaran(){const L=K.saran||[];if(!L.length)return '';
 return `<div class=card><h3>💡 Saran pembaruan (${L.length})</h3><p class=muted>AI menemukan hal yang sebaiknya diperbarui di aplikasi. Salin lalu tempel ke chat pengembangan aplikasi. Bagian ini hilang setelah Anda menandainya.</p><ul style="padding-left:18px;margin:6px 0">${L.map(x=>`<li class=muted>${esc(x.t)} <button class=x aria-label="Buang saran ini" title="Tidak jadi dikerjakan" onclick="tolakSaran('${x.k.replace(/'/g,'')}')">✕</button></li>`).join('')}</ul><button class=pri onclick="salinSaran()">📋 Salin saran update</button><div class=row style="margin-top:6px"><button style="flex:1" onclick="selesaiSaran('selesai')">✓ Sudah dikerjakan</button><button style="flex:1" onclick="selesaiSaran('tolak')">Tidak dikerjakan</button></div><div id=hasilS></div></div>`}
/* v18 P2: balasan "<id>: DILEWATI (alasan)" (juga SKIP / Tidak dibuat). Hanya jenis lokal yang diizinkan (SELISIH KURS OTOMATIS) menutup catatan; selain itu menunggu konfirmasi pengguna. */
const R_LEWAT=/^[\s>*\-•\d.)]*\**\s*(T-\d{6}-\d{3})\**\s*[:=\-–—]*\s*\**\s*\(?\s*(dilewati|dilewatkan|dilewat|skip|skipped|tidak dibuat(?: baris)?)\b\s*[:=,\-–—]?\s*\(?(.*?)\)?\s*\**\s*$/i;
function parseLewat(pro){const o={},sisa=[];(pro||[]).forEach(l=>{const m=String(l).match(R_LEWAT);if(m)o[m[1].toUpperCase()]=(m[3]||'').replace(/^[*_`\s(]+|[*_`\s)]+$/g,'').slice(0,200)||'dilewati';else sisa.push(l)});return{o,sisa}}
function terapLewat(lw){const ok=[],tunda=[];Object.entries(lw).forEach(([id,al])=>{const x=K.inbox.find(y=>y.id==id);if(!x||x.st=='selesai')return;
 if(selisihKursOto(x.teks)){x.st='selesai';x.lewat=al;delete x.tanya;delete x.ulang;delete x.tolak;delete x.lewatMinta;ok.push(id)}
 else{x.lewatMinta=al;delete x.tanya;tunda.push(id)}});return{ok,tunda}}
function terimaLewat(id){const x=K.inbox.find(y=>y.id==id);if(!x||!x.lewatMinta)return;snap('Terima dilewati');x.lewat=x.lewatMinta;x.st='selesai';delete x.lewatMinta;delete x.tanya;delete x.ulang;delete x.tolak;simpan();show();toast('Catatan ditutup (dilewati) ✓')}
function tolakLewat(id){const x=K.inbox.find(y=>y.id==id);if(!x)return;snap('Tolak dilewati');delete x.lewatMinta;simpan();show();toast('Tetap diproses')}
function tandaiOto(id){const x=K.inbox.find(y=>y.id==id);if(!x||x.st=='selesai')return;snap('Tandai selesai (otomatis)');x.st='selesai';x.lewat='dihitung otomatis oleh aplikasi';delete x.tanya;delete x.ulang;delete x.tolak;simpan();show();toast('Ditandai selesai ✓')}
function memangDua(id){const x=K.inbox.find(y=>y.id==id);if(!x)return;snap('Memang dua');x.dua=1;simpan();show();toast('Diizinkan: impor ulang balasan AI')}
function parseTanya(pro){const o={};(pro||[]).forEach(l=>{const m=l.match(/\b(T-\d{6}-\d{3})\b\s*[:\-–—)|]*\s*(.*)$/);if(!m)return;const q=m[2].replace(/^[*_`\s]+|[*_`\s]+$/g,'');if(q.length>3)(o[m[1]]=o[m[1]]||[]).push(q.slice(0,300))});return o}
const BUFK=KEY+'-buf';
const bufGet=()=>{try{return localStorage.getItem(BUFK)||''}catch(e){return ''}};
const bufSet=t=>{try{t?localStorage.setItem(BUFK,t):localStorage.removeItem(BUFK)}catch(e){}};
function gabung(a,b){if(!a)return b;const baru=/^\s*(```|#|id_input,|T-\d{6}-\d{3},|SA-|[-*]\s|\d+[.)]\s)/.test(b);return(/\n\s*$/.test(a)||baru)?a.replace(/\s*$/,'')+'\n'+b:a+b}
function analisBuf(raw){const e=ekstrak(raw),R=parseCSV(rapikan(e.csv)),hd=R.length&&R[0][0].trim()=='id_input',h=hd?R[0].map(s=>s.trim()).join(','):'';
 const nk=hd?([KOLOM.length,...KOLOM_LAMA].find(x=>h==KOLOM.slice(0,x).join(','))||KOLOM.length):KOLOM.length,D=hd?R.slice(1):R,ids=new Set(),cut=[];
 D.forEach(c=>{const id=(c[0]||'').trim();if(c.length!=nk)cut.push(id||'?');else ids.add(id)});const lw=parseLewat(e.pro),sp=splitPro(lw.sisa);return{n:D.length,ids,cut,tq:parseTanya(sp.q),lw:lw.o}}
function butuh(ids){const L=K.inbox.filter(x=>x.st=='diekspor'),bg=new Set(K.inbox.filter(x=>ids.has(x.id)&&x.bg).map(x=>x.bg));return bg.size?L.filter(x=>bg.has(x.bg)):L}
function statBuf(){const e=$('#bufst');if(!e)return;const raw=bufGet();if(!raw.trim()){e.textContent='Kolom kosong.';return}
 const a=analisBuf(raw),need=butuh(new Set([...a.ids,...Object.keys(a.tq),...Object.keys(a.lw)])),cov=need.filter(x=>a.ids.has(x.id)||a.tq[x.id]||a.lw[x.id]);
 e.innerHTML=`${a.n} baris terbaca dari ${a.ids.size} catatan`+(Object.keys(a.tq).length?` · ${Object.keys(a.tq).length} pertanyaan AI`:'')+(need.length?` · cakupan <b>${cov.length}/${need.length}</b> catatan terekspor`:'')
  +(a.cut.length?`<br><span class=err>⚠ ${a.cut.length} baris terpotong (${a.cut.slice(0,3).map(esc).join(', ')}). Salin ulang dari baris itu, atau lanjut impor: baris itu ditolak sendiri.</span>`:'')
  +(need.length&&cov.length==need.length&&!a.cut.length?'<br><span class=ok>✔ Cakupan lengkap, siap diimpor.</span>':need.length&&cov.length<need.length?'<br>Belum ada: '+need.filter(x=>!cov.includes(x)).slice(0,4).map(x=>esc(x.id)).join(', ')+(need.length-cov.length>4?'…':''):'')}
function autoImpor(){const raw=bufGet();if(!raw.trim())return;const a=analisBuf(raw),need=butuh(a.ids);if(need.length&&!a.cut.length&&need.every(x=>a.ids.has(x.id)||a.tq[x.id]||a.lw[x.id]))impor(raw)}
function bufIn(e){bufSet(e.value);statBuf()}
function bufPaste(e){setTimeout(()=>{bufSet(e.value);statBuf();autoImpor()},80)}
function bufBersih(){bufSet('');const e=$('#csv');if(e)e.value='';statBuf()}
function imporBuf(){impor(bufGet()||($('#csv')?$('#csv').value:''))}
function vImpor(){setTimeout(statBuf,0);return `<div class=card><h3>📥 Impor</h3><p class=muted>Salin balasan CSV dari AI. Boleh bertahap: tempel blok demi blok (HP sering memotong teks panjang), semuanya terkumpul di kolom di bawah. Baris terpotong dikenali dan diminta disalin ulang.</p>
 <button class=pri onclick="tempel()">📋 Tambah dari clipboard</button>
 <textarea id=csv rows=6 placeholder="Atau tempel di sini (boleh berkali-kali)" oninput="bufIn(this)" onpaste="bufPaste(this)">${esc(bufGet())}</textarea>
 <div id=bufst class=muted></div>
 <label class=sw style="margin:6px 0"><input type=checkbox ${STRICT()?'':'checked'} onchange="setStrict(!this.checked)"><i></i><span>Impor yang valid saja<br><small>Catatan bermasalah ditolak sendiri-sendiri; sisanya tetap masuk.</small></span></label>
 <div class=row><button class=pri onclick="imporBuf()">Validasi & Impor</button><button onclick="bufBersih()">Kosongkan</button></div>
 <label class=muted style="display:block;margin-top:6px">Atau impor dari file (.txt / .csv) <input type=file accept=".txt,.csv,.md" onchange="imporFile(this)"></label></div><div id=hasil></div>`}
async function tempel(){let t='';try{t=await navigator.clipboard.readText()}catch(e){}
 if(!t.trim()){const x=$('#csv');if(x)x.focus();return info('Browser tidak mengizinkan tempel otomatis. Tekan lama di kolom tempel, pilih Tempel. Bisa berkali-kali untuk potongan berikutnya.')}
 const nb=gabung(bufGet(),t);bufSet(nb);const x=$('#csv');if(x)x.value=nb;statBuf();autoImpor()}
const tglOK=x=>/^\d{4}-\d{2}-\d{2}$/.test(x)&&!isNaN(Date.parse(x))&&new Date(x+'T00:00:00Z').toISOString().slice(0,10)==x;
const RE_ASUMSI=/^\s*(dengan\s+asumsi|asumsi|diasumsikan)\b/i;
/* v19 Q2: tujuan tabungan harus tertulis di catatan, kecuali hanya ada satu tujuan atau pengguna menyetujui ("Memang tujuan ini") */
const tujuanDisebut=(nt,tj)=>{const ks=Object.keys(K.tabungan||{});return ks.length<=1||!!nt.tujuanOk||String(nt.teks||'').toLowerCase().includes(String(tj).toLowerCase())};
const KEYX=['subkategori','keterangan','tempat','kegiatan','catatan_lain','merek','jatuh_tempo'];
const keyOf=j=>KOLOM.filter(c=>!KEYX.includes(c)).map(c=>c=='mata_uang'?(j[c]||'IDR'):(j[c]??'')).join('|');
/* Perapian otomatis oleh APLIKASI (bukan AI): kode akun, angka, huruf kapital, panjang, koma. Instruksi prompt jadi lebih pendek. */
const tcSoft=x=>String(x).split(' ').filter(w=>w&&/^[A-Za-z0-9]/.test(w)).map(w=>w[0].toUpperCase()+w.slice(1)).join(' ');
const bersih=(x,max,tc)=>{let v=String(x==null?'':x).replace(/[|"\n\r,]/g,' ').replace(/\s+/g,' ').trim();if(tc)v=tcSoft(v);if(v.length>max){v=v.slice(0,max);const i=v.lastIndexOf(' ');if(i>max*.6)v=v.slice(0,i)}return v.trim()};
function rapikanBaris(o){
 ['akun_debit','akun_kredit','cicilan_akun_bayar'].forEach(f=>{const m=String(o[f]||'').match(/^\s*(\d-\d{3})\b/);o[f]=m?m[1]:String(o[f]||'').trim()});
 if(/^[\sRp.,\d]+$/i.test(o.jumlah||'')&&/\d/.test(o.jumlah)){let v=String(o.jumlah).replace(/rp/ig,'').replace(/\s/g,'');if(/^\d{1,3}([.,]\d{3})+$/.test(v))v=v.replace(/[.,]/g,'');else if(/^\d+[.,]0+$/.test(v))v=v.replace(/[.,]0+$/,'');o.jumlah=v}
 ['jumlah_asing','kurs'].forEach(f=>{if(/^\d+,\d+$/.test(o[f]||''))o[f]=o[f].replace(',','.')});
 o.keterangan=bersih(o.keterangan,60,true);o.item=bersih(o.item,30,true);o.pihak=bersih(o.pihak,20,true);o.tempat=bersih(o.tempat,30,true);o.kegiatan=bersih(o.kegiatan,40,true);o.merek=bersih(o.merek,30,false);o.catatan_lain=bersih(o.catatan_lain,150,false);
 const tj=bersih(o.tujuan,20,true),kt=Object.keys(K.tabungan||{}).find(k=>k.toLowerCase()==tj.toLowerCase());o.tujuan=kt||tj;
 if(AK[o.akun_debit]&&AK[o.akun_debit][2]=='Beban'&&AK[o.akun_kredit]&&(AK[o.akun_kredit][2]=='Aset'||o.akun_kredit=='2-100')&&/^(Transfer|Tarik|Setor)\b/i.test(o.keterangan)){   // v18: Beban bukan transfer sungguhan: rapikan awalan, jangan tolak
  o.keterangan=o.keterangan.replace(/^Transfer\b/i,'Kirim').replace(/^(Tarik|Setor)\b/i,'Bayar');o.auto='ket'}
 if(AK[o.akun_debit]&&AK[o.akun_debit][2]!='Beban'){o.item='';o.subkategori=''}   // item/subkategori hanya untuk Beban: dibuang otomatis, bukan ditolak
 if(![o.akun_debit,o.akun_kredit].some(x=>x=='2-110'||x=='1-130'))o.pihak='';   // pihak hanya untuk baris utang/piutang (mis. baris DP penjualan, bunga): dibuang otomatis, bukan ditolak
 if(![o.akun_debit,o.akun_kredit].includes('1-140'))o.tujuan='';   // tujuan hanya untuk baris tabungan
 o.mata_uang=String(o.mata_uang||'').trim().toUpperCase();o.tanggal=String(o.tanggal||'').trim();o.jatuh_tempo=String(o.jatuh_tempo||'').trim();return o}
/* Perbaikan lokal setelah dibaca: kategori 5-900 yang kata kuncinya jelas, merek/tempat dari kamus, jatuh tempo dari kalimat catatan */
function lokalFix(r,nt,ref){const A=AK[r.akun_debit],beb=A&&A[2]=='Beban';
 if(r.akun_kredit=='5-900'&&REFUND_KET.test(r.keterangan||'')&&AK[r.akun_debit]&&AK[r.akun_debit][2]=='Aset'){const ra=refundAsal(nt.teks+' '+(r.item||''),r.tanggal,ref||K.jurnal,AK);if(ra){r.akun_kredit=ra.akun;r.auto='refund';r.catatan_lain=(r.catatan_lain?r.catatan_lain+'; ':'')+('Refund ke '+ra.akun+' (pembelian '+ra.item+')').slice(0,80);r.catatan_lain=r.catatan_lain.slice(0,150)}}   // v19 Q5: refund mengkredit akun Beban asal
 if(r.akun_debit=='5-900'&&!pastiLain(r.keterangan,r.item)){const tb=tebakBeban((/^catat\b/i.test(r.keterangan)?[r.item,r.keterangan]:[r.item,r.keterangan,nt.teks]).join(' '));if(tb&&tb.akun.length==1){r.akun_debit=tb.akun[0];r.keterangan=r.keterangan.replace(/\s*\?\s*$/,'');r.auto='kat'}}
 if(r.akun_kredit=='4-120'&&AK[r.akun_debit]&&AK[r.akun_debit][2]=='Aset'&&/\b(bonus|thr|lembur|tunjangan|insentif)\b/i.test(nt.teks||'')&&!/\b(diganti|ganti rugi|cashback|klaim)\b/i.test(nt.teks||'')){r.akun_kredit='4-100';r.auto='kat'}   // v20: bonus/THR/lembur = penghasilan kerja (4-100), konsisten dengan gaji
 aturanTerap(r,nt);
 if(beb||r.akun_debit=='1-200'){const b=cariBrand(nt.teks);if(!r.merek&&b.m)r.merek=b.m;if(!r.tempat&&b.t)r.tempat=b.t}
 if(!r.jatuh_tempo&&(r.akun_kredit=='2-110'||r.akun_debit=='1-130')&&r.akun_debit!='3-100'&&r.akun_kredit!='3-100'){const jt=tglJanji(nt.teks,nt.tgl);if(jt&&jt>=r.tanggal)r.jatuh_tempo=jt}
 return r}
function tipe(o){['jumlah','jumlah_asing','kurs','cicilan_tenor','cicilan_per_bulan'].forEach(f=>{if(o[f]!=='')o[f]=+o[f]});return J(o)}
function validBaris(o,nk,n,lenient){const E=[],d=o.akun_debit,k=o.akun_kredit,ket=o.keterangan,jml=+o.jumlah;
 if(!ket||ket.length>60)E.push(n+'keterangan kosong/terlalu panjang');
 if(!AK[d])E.push(n+'akun_debit tidak ada: '+d);
 if(!AK[k])E.push(n+'akun_kredit tidak ada: '+k);
 if(d==k)E.push(n+'debit = kredit');
 if(!Number.isInteger(jml)||jml<=0)E.push(n+'jumlah harus bilangan bulat positif: '+o.jumlah);
 if(AK[d]&&AK[k]&&/^(Transfer|Tarik|Setor)\b/i.test(ket)&&k!='3-100'&&(AK[d][2]!='Aset'||(AK[k][2]!='Aset'&&k!='2-100')))E.push(n+'transfer/tarik/setor hanya boleh antar akun Aset, atau dari kartu kredit 2-100 ke akun Aset ('+d+' <- '+k+')');
 if(nk>=15){const beb=AK[d]&&AK[d][2]=='Beban';
  if(beb){if(!itemOK(o.item))E.push(n+'item harus Title Case, 1-30 karakter, tanpa koma: "'+o.item+'"');}
  else if(o.subkategori||o.item)E.push(n+'subkategori/item harus kosong untuk baris non-beban');
  const mt=o.mata_uang||'IDR';
  if(!/^[A-Z]{3}$/.test(mt))E.push(n+'mata_uang harus kode 3 huruf kapital: '+mt);
  else if(mt!='IDR'){const ja=+o.jumlah_asing,ks=+o.kurs;
   if(!(ja>0)||!(ks>0))E.push(n+'mata_uang '+mt+' tetapi jumlah_asing/kurs kosong atau tidak valid. Tulis kurs di catatan lalu minta AI mengulang.');
   else if(Math.abs(jml-Math.round(ja*ks))>1&&!(lenient&&k=='1-105'))E.push(n+'jumlah ('+jml+') tidak sama dengan jumlah_asing x kurs ('+Math.round(ja*ks)+')');}   // lenient (edit jurnal): K 1-105 dibukukan pada nilai buku, bukan kurs transaksi
  else{o.jumlah_asing='';o.kurs=''}
  if(mt=='IDR'&&(d=='1-105'||(k=='1-105'&&d!='5-198')))E.push(n+'akun 1-105 Kas Valas wajib mata_uang asing (3 huruf) + jumlah_asing + kurs dari catatan');
  o.mata_uang=mt;
  const cf=[o.cicilan_tenor,o.cicilan_per_bulan,o.cicilan_jatuh_tempo,o.cicilan_akun_bayar];
  if(cf.some(Boolean)){const tn=+cf[0],pb=+cf[1];
   if(k!='2-120')E.push(n+'kolom cicilan hanya untuk baris pembukaan dengan akun_kredit 2-120');
   if(!Number.isInteger(tn)||tn<1||tn>600)E.push(n+'cicilan_tenor harus bilangan bulat 1-600');
   if(!(pb>0))E.push(n+'cicilan_per_bulan harus > 0');
   else if(tn*pb<jml)E.push(n+'cicilan_per_bulan x tenor lebih kecil dari jumlah pokok');
   if(!tglOK(cf[2]))E.push(n+'cicilan_jatuh_tempo harus YYYY-MM-DD valid');
   if(cf[3]!='2-100'&&(!AK[cf[3]]||AK[cf[3]][2]!='Aset'||cf[3]=='1-130'||cf[3]=='1-200'||cf[3]=='1-140'||cf[3]=='1-105'))E.push(n+'cicilan_akun_bayar harus akun Aset kas/bank/e-wallet atau 2-100 (kartu kredit): '+cf[3]);}}
 else o.mata_uang='IDR';
 if(nk>=16){const hpA=[d,k].some(x=>x=='2-110'||x=='1-130');
  if(hpA){if(!o.pihak||o.pihak.length>20||!itemOK(o.pihak))E.push(n+'pihak wajib diisi (Title Case, maks 20 karakter, tanpa koma) untuk baris hutang/piutang: "'+o.pihak+'"')}
  else if(o.pihak)E.push(n+'pihak harus kosong untuk baris non hutang/piutang');}
 if(nk>=17){const tbA=[d,k].includes('1-140');
  if(tbA){if(!K.tabungan[o.tujuan])E.push(n+'tujuan tabungan "'+o.tujuan+'" belum ada; buat dulu di tab Tabungan (tersedia: '+(Object.keys(K.tabungan).join(', ')||'belum ada')+')')}
  else if(o.tujuan)E.push(n+'tujuan harus kosong untuk baris non tabungan');}
 if(nk>=22){const mk=o.merek||'';if(mk.length>30||/[|"]/.test(mk))E.push(n+'merek maks 30 karakter: "'+mk+'"');
  if(o.jatuh_tempo){if(!tglOK(o.jatuh_tempo))E.push(n+'jatuh_tempo harus YYYY-MM-DD valid: '+o.jatuh_tempo);else if(!(k=='2-110'||d=='1-130'))E.push(n+'jatuh_tempo hanya untuk baris utang/piutang BARU (K 2-110 atau D 1-130)');else if(o.tanggal&&o.jatuh_tempo<o.tanggal)E.push(n+'jatuh_tempo ('+o.jatuh_tempo+') tidak boleh sebelum tanggal transaksi')}}
 if(nk>=20){if((o.tempat||'').length>30)E.push(n+'tempat maks 30 karakter: "'+o.tempat+'"');if((o.kegiatan||'').length>40)E.push(n+'kegiatan maks 40 karakter: "'+o.kegiatan+'"');if((o.catatan_lain||'').length>150)E.push(n+'catatan_lain maks 150 karakter')}
 return E;}
/* ---------- KAS VALAS (1-105): dibukukan pada biaya rata-rata per mata uang ----------
   Penukaran: D 1-105 sebesar rupiah yang dibayar. Pemakaian / penjualan: K 1-105 sebesar NILAI BUKU (jumlah_asing x biaya rata-rata).
   Belanja valas (Beban): dibukukan pada nilai buku (selisih kurs tidak diakui). Penjualan valas: selisih dengan hasil rupiah
   dicatat otomatis ke 4-120 (laba) atau 5-198 (rugi). AI cukup menulis kurs transaksi dari catatan. */
function valasStok(L){const S={};L.filter(j=>j.akun_debit=='1-105'||j.akun_kredit=='1-105').map((j,i)=>[j,i]).sort((a,b)=>String(a[0].tanggal).localeCompare(String(b[0].tanggal))||a[1]-b[1]).forEach(([j])=>{
 if(!(+j.jumlah_asing>0)||(j.mata_uang||'IDR')=='IDR')return;const o=S[j.mata_uang]=S[j.mata_uang]||{q:0,b:0};
 if(j.akun_debit=='1-105'){o.q+=+j.jumlah_asing;o.b+=+j.jumlah}if(j.akun_kredit=='1-105'){o.q-=+j.jumlah_asing;o.b-=+j.jumlah}});return S}
function valasSelisih(rows,base,E){if(!rows.some(r=>r.akun_debit=='1-105'||r.akun_kredit=='1-105'))return rows;
 const S=valasStok(base),out=[],rpn=v=>'Rp'+Math.round(v).toLocaleString('id-ID');
 rows.forEach(r=>{const m=r.mata_uang||'IDR',ja=+r.jumlah_asing,P=+r.jumlah;
  if(r.akun_debit=='1-105'&&ja>0&&m!='IDR'){const o=S[m]=S[m]||{q:0,b:0};o.q+=ja;o.b+=P;out.push(r);return}
  if(r.akun_kredit!='1-105'||!(ja>0)||m=='IDR'){out.push(r);return}
  const o=S[m]||{q:0,b:0};
  if(ja>o.q+1e-9){E.push('Kas valas '+m+' tidak cukup: dipakai '+ja+' '+m+', sisa tercatat '+(Math.round(o.q*100)/100)+' '+m+'. Catat dulu penukaran ke valas tunai (D 1-105).');out.push(r);return}
  const B=ja>=o.q-1e-9?Math.round(o.b):Math.round(o.b*ja/o.q);S[m]={q:o.q-ja,b:o.b-B};
  if(B==P){out.push(r);return}
  const beb=AK[r.akun_debit]&&AK[r.akun_debit][2]=='Beban',kr=Math.round(B/ja);
  const catat=t=>String(((r.catatan_lain?r.catatan_lain+'; ':'')+t)).slice(0,150);
  if(beb){out.push(Object.assign({},r,{jumlah:B,catatan_lain:catat('Nilai buku valas '+rpn(B)+' (kurs rata-rata '+kr.toLocaleString('id-ID')+')')}));return}
  const dasar={id_input:r.id_input,tanggal:r.tanggal,subkategori:'',item:'',mata_uang:'IDR',jumlah_asing:'',kurs:'',cicilan_tenor:'',cicilan_per_bulan:'',cicilan_jatuh_tempo:'',cicilan_akun_bayar:'',pihak:'',tujuan:'',tempat:'',kegiatan:'',merek:'',jatuh_tempo:''};
  if(P>B){out.push(Object.assign({},r,{jumlah:B,catatan_lain:catat('Nilai buku valas '+rpn(B)+' (kurs rata-rata '+kr.toLocaleString('id-ID')+')')}));
   out.push(J(Object.assign({},dasar,{keterangan:'Laba Selisih Kurs '+m,akun_debit:r.akun_debit,akun_kredit:'4-120',jumlah:P-B,catatan_lain:'Otomatis: hasil '+rpn(P)+' - nilai buku '+rpn(B)})))}
  else{out.push(r);
   out.push(terapSub(J(Object.assign({},dasar,{keterangan:'Rugi Selisih Kurs '+m,akun_debit:'5-198',akun_kredit:'1-105',jumlah:B-P,item:'Selisih Kurs',catatan_lain:'Otomatis: nilai buku '+rpn(B)+' - hasil '+rpn(P)}))))}});
 return out}
function simpanTanya(tq){K.inbox.forEach(x=>{if(tq[x.id]&&x.st!='selesai')x.tanya=tq[x.id]});simpan()}
const tombolLog='<button class=pri onclick="bukaLog()">📋 Siapkan log + prompt klarifikasi untuk AI</button><div class="bag-log"></div><p class=muted>AI akan menanyakan dulu hal yang kurang. Setelah Anda menjawab, salin CSV barunya lalu impor lagi.</p>';
/* v18 P0: kode alasan penolakan impor (disimpan di x.tolak, maks 3 entri, pesan <=200 karakter) */
const KODE_TOLAK=[[/ASUMSI_AI|jangan mengarang/,'ASUMSI_AI'],[/TUJUAN_TAK_DISEBUT|tujuan tabungan .* tidak disebut/,'TUJUAN_TAK_DISEBUT'],[/identik sudah ada/,'CIC_KEMBAR'],[/sudah lunas|melebihi tenor/,'CIC_LUNAS'],[/pembayaran cicilan butuh/,'CIC_AMBIGU'],[/transfer\/tarik\/setor/,'KET_TRANSFER'],[/terpotong/,'TERPOTONG'],[/id_input tidak dikenal/,'ID_ASING'],[/^tanggal \(/,'TGL_BEDA'],
 [/\bpihak\b/,'PIHAK_BEDA'],[/tidak memuat baris sisa|baris sisa harus|SEBAGIAN/,'SISA_KURANG'],[/nominal di (catatan|CSV)|nominal di catatan|jumlah \(|jumlah semua baris|jumlah harus/,'NOMINAL_BEDA'],
 [/ARAH TIDAK COCOK|akun di catatan adalah|tidak memakai akun|akun_(debit|kredit)|tidak ada:|debit = kredit/,'AKUN_BEDA'],[/melebihi sisa|melebihi saldo|Pelunasan melebihi|Penarikan melebihi/,'SALDO_MELEBIHI'],[/valas|mata_uang|jumlah_asing/i,'VALAS'],[/arisan/i,'ARISAN'],[/tidak ada barisnya/,'TAK_TERCAKUP']];
const bersihMsg=m=>String(m||'').replace(/^Baris \d+: /,'').replace(/^T-\d{6}-\d{3}: /,'');
const kodeTolak=m=>{const s=bersihMsg(m),k=KODE_TOLAK.find(o=>o[0].test(s));return k?k[1]:'LAIN'};
function catatTolak(x,msgs,wkt){if(!x||x.st=='selesai')return;const seen=new Set(),L=[];msgs.forEach(m=>{const ps=bersihMsg(m).slice(0,200),kd=kodeTolak(ps);if(seen.has(kd+ps))return;seen.add(kd+ps);L.push({kode:kd,pesan:ps,waktu:wkt})});
 if(L.length)x.tolak=[...(x.tolak||[]),...L].slice(-3)}
function gagal(E,raw){setLog(E,raw,K.inbox.filter(x=>x.st=='diekspor').map(x=>x.id));PRT.log=[];
 $('#hasil').innerHTML='<div class=card><b class=err>Ditolak ('+E.length+' masalah, tidak ada yang diimpor):</b><ul>'+E.slice(0,30).map(e=>'<li>'+esc(e)+'</li>').join('')+'</ul>'+tombolLog+'</div>'}
function hasilTanya(tq){const ids=Object.keys(tq);setLog([],'',ids);
 $('#hasil').innerHTML='<div class=card><b class=ok>'+ids.length+' pertanyaan dari AI tersimpan.</b><ul>'+ids.map(i=>'<li><b>'+esc(i)+'</b>: '+esc(tq[i].join(' / '))+'</li>').join('')+'</ul><p class=muted>Jawab di chat AI (atau lengkapi catatannya di tab Catat), lalu salin CSV barunya.</p>'+tombolLog+'</div>'}
function impor(raw){const e=ekstrak(raw),lw0=parseLewat(e.pro),sp=splitPro(lw0.sisa),tq=parseTanya(sp.q),nS=simpanSaran(sp.s),strict=STRICT(),R=parseCSV(rapikan(e.csv));
 Object.keys(lw0.o).forEach(i=>{delete tq[i]});   // DILEWATI menang atas pertanyaan di id yang sama
 const LW=Object.keys(lw0.o).length?(snap('Dilewati'),terapLewat(lw0.o)):{ok:[],tunda:[]};if(LW.ok.length||LW.tunda.length)simpan();
 const infoLewat=()=>(LW.ok.length?`<p class=ok>⏭ ${LW.ok.length} catatan ditutup sebagai DILEWATI (dihitung otomatis): ${LW.ok.slice(0,4).map(esc).join(', ')}.</p>`:'')+(LW.tunda.length?`<p class=wa>❓ ${LW.tunda.length} catatan diminta DILEWATI oleh AI, tetapi bukan jenis yang dihitung otomatis: menunggu konfirmasi Anda di kartu "Catatan tertahan" (Terima / Tolak).</p>`:'');
 if(!R.length){  if(LW.ok.length||LW.tunda.length){hdr();bufSet('');if(Object.keys(tq).length)simpanTanya(tq);return $('#hasil').innerHTML='<div class=card>'+infoLewat()+'</div>'}
  if(Object.keys(tq).length){simpanTanya(tq);return hasilTanya(tq)}
  if(nS||sp.s.length){hdr();return $('#hasil').innerHTML=`<div class=card><b class=ok>💡 ${nS} saran update tersimpan di Kelola › Pengaturan.</b>${nS<sp.s.length?`<p class=muted>${sp.s.length-nS} saran sama/ditolak sebelumnya dilewati.</p>`:''}</div>`}return gagal(['Tidak ada CSV yang terbaca. Pastikan yang ditempel berisi blok ```csv dari AI.'],raw)}
 const hd=R[0][0].trim()=='id_input',h=hd?R[0].map(s=>s.trim()).join(','):'',nk=hd?([KOLOM.length,...KOLOM_LAMA].find(x=>h==KOLOM.slice(0,x).join(','))||0):KOLOM.length;
 if(!nk)return gagal(['Header/kolom tidak cocok. Harus persis: '+KOLOM.join(',')+' (yang terbaca: '+h.slice(0,200)+')'],raw);
 const D=hd?R.slice(1):R,off=hd?2:1,G=new Map(),c=ctxA(),inb=id=>K.inbox.find(x=>x.id==id);
 D.forEach((cl,i)=>{const n='Baris '+(i+off)+': ',id=(cl[0]||'').trim()||'(kosong)',g=G.get(id)||{id,rows:[],err:[],raw:[]};G.set(id,g);g.raw.push(cl.join(','));
  if(cl.length!=nk)return g.err.push(n+'baris terpotong ('+cl.length+' kolom, harus '+nk+'). Salin ulang dari baris ini.');
  const o={};KOLOM.forEach((k,x)=>o[k]=x<nk?cl[x].trim():'');rapikanBaris(o);const nt=inb(id);
  if(!nt)g.err.push(n+'id_input tidak dikenal: '+id);else if(nt.tgl!=o.tanggal)g.err.push(n+'tanggal ('+o.tanggal+') beda dari catatan ('+nt.tgl+')');
  validBaris(o,nk,n).forEach(m=>g.err.push(m));
  if(RE_ASUMSI.test(o.catatan_lain||'')&&!/RAGU\s*:/i.test(o.catatan_lain))g.err.push(n+'ASUMSI_AI: catatan_lain berawalan "Asumsi" ("'+String(o.catatan_lain).slice(0,60)+'"). Tulis "RAGU: alasan" atau tanyakan di ## PERTANYAAN; jangan mengarang.');
  if(nt&&[o.akun_debit,o.akun_kredit].includes('1-140')&&o.tujuan&&!tujuanDisebut(nt,o.tujuan))g.err.push(n+'TUJUAN_TAK_DISEBUT: tujuan tabungan "'+o.tujuan+'" tidak disebut di catatan (tujuan tersedia: '+Object.keys(K.tabungan).join(', ')+'). Tanyakan tujuannya di ## PERTANYAAN; jangan memilihkan sendiri.');
  g.rows.push(o)});
 const ada=new Set(K.jurnal.map(keyOf)),plan=new Map(),cic=[],okG=[],bad=[],skip=[];let cur=K.jurnal.slice(),dup=0;
 const urut=[...G.values()].sort((a,b)=>{const ta=(inb(a.id)||{}).tgl||'',tb=(inb(b.id)||{}).tgl||'';return ta<tb?-1:ta>tb?1:a.id<b.id?-1:1});
 for(const g of urut){const nt=inb(g.id);
  // SATU CATATAN = SATU TRANSAKSI: catatan yang sudah selesai (dan tidak minta tinjau ulang) tidak pernah dimasukkan dua kali
  if(nt&&nt.st=='selesai'&&!isUl(nt)){skip.push(g);continue}
  if(g.err.length||!nt){bad.push(g);continue}
  const old=K.jurnal.filter(j=>j.id_input==g.id);
  if(old.some(j=>j.cicilan_tenor||j.akun_debit=='2-120')){skip.push(g);continue}   // cicilan dikelola tab Cicilan
  g.rep=old.length>0;g.old=old;
  {const W=[];hpCek(nt,g.rows.map(o=>Object.assign({},o)),c,W).forEach(m=>g.err.push(m.replace(/^[^:]*: /,'')));if(W.length)g.warn=(g.warn||[]).concat(W.map(m=>m.replace(/^[^:]*: /,'')))}
  {const bc=bungaCek(nt,g.rows,aturanAktif().some(a=>a.id=='bungabank'));bc.E.forEach(m=>g.err.push(m));if(bc.W.length)g.warn=(g.warn||[]).concat(bc.W)}
  const cu=cekUmum(nt,g.rows);cu.E.forEach(m=>g.err.push(m));g.u2=cu.U;cekSebagian(nt,g.rows).forEach(m=>g.err.push(m.replace(/^[^:]*: /,'')));
  if(/arisan/i.test(nt.teks||''))arisanCek(nt,g.rows,hpHitung(cur)).forEach(m=>g.err.push(m.replace(/^[^:]*: /,'')));
  g.t=g.rows.map(o=>terapSub(lokalFix(tipe(o),nt,cur)));
  if(g.t.some(r=>r.akun_debit=='2-120'&&!r.cicilan_tenor)){const m=(nt.teks||'').match(/\(kode (T-\d{6}-\d{3})\)/);let cc=m&&[...K.cicilan,...cic].find(x=>x.id==m[1]);
   let cp=null;if(!cc&&!m){cp=cicPilih(nt,g.t,plan,cic);cc=cp.cc}   // tanpa kode: cocokkan nama (+ tie-break bila kandidat >1)
   if(!cc&&cp&&cp.err=='CIC_LUNAS')g.err.push('cicilan sudah lunas / melebihi tenor: rencana dengan nama itu tidak punya sisa tenor');
   else if(!cc)g.err.push('pembayaran cicilan butuh "(kode T-...)" di catatan, atau nama cicilan yang cocok dengan rencana di tab Cicilan; buat lewat tombol Bayar di tab Cicilan');
   else if(cc.paid+(plan.get(cc)||0)>=cc.tenor)g.err.push('cicilan '+cc.nama+' sudah lunas / melebihi tenor');else{g.cc=cc;if(cp){g.warn=(g.warn||[]).concat(cp.warn);if(cp.auto)g.t.forEach(r=>{if(r.akun_debit=='2-120')r.auto=cp.auto});if(cp.jml&&+cc.cicil&&cp.jml!=+cc.cicil)g.t.forEach(r=>{if(r.akun_debit=='2-120'&&!r.catatan_lain)r.catatan_lain=('Bayar '+cp.jml+' dari cicilan '+cc.cicil).slice(0,150)})}}}
  const base=g.rep?cur.filter(j=>j.id_input!=g.id):cur;
  g.t=valasSelisih(g.t,base,g.err);   // Kas Valas 1-105: nilai buku + selisih kurs otomatis
  const adaG=g.rep?new Set(base.map(keyOf)):ada;   // tinjau ulang: baris lama diganti, bukan ditambah
  const lk=new Set(),fresh=[];g.t.forEach(r=>{const k=keyOf(r);if(adaG.has(k)||lk.has(k)){dup++;return}lk.add(k);fresh.push(r)});g.fresh=fresh;
  if(g.rep&&!fresh.length)g.err.push('tinjau ulang: CSV tidak berisi baris untuk catatan ini');
  if(g.rep)fresh.forEach(r=>{const o=old.find(q=>q.akun_debit==r.akun_debit&&q.akun_kredit==r.akun_kredit&&q.jumlah==r.jumlah);if(!o)return;   // pertahankan hasil edit manual
   if(o.sk=='m'){r.subkategori=o.subkategori;r.sk='m'}['tempat','kegiatan','catatan_lain'].forEach(f=>{if(!r[f]&&o[f]&&!/^RAGU/i.test(o[f]))r[f]=o[f]})});
  {const r1=fresh.find(r=>r.cicilan_tenor);if(r1&&!nt.dua&&!K.cicilan.some(x=>x.id==g.id)){const sm=[...K.cicilan,...cic].find(x=>x.id!=g.id&&cicNama(x.nama).toLowerCase()==cicNama(r1.keterangan).toLowerCase()&&+x.pokok==+r1.jumlah&&+x.tenor==+r1.cicilan_tenor&&+x.cicil==+r1.cicilan_per_bulan);
   if(sm)g.err.push('Cicilan identik sudah ada ('+sm.id+': '+cicNama(sm.nama)+', pokok '+rp(+sm.pokok)+', '+sm.tenor+' bulan, '+rp(+sm.cicil)+'/bulan). Bila memang dua barang, ketuk "Memang dua" pada catatan ini lalu impor ulang.')}}
  const nxt=base.concat(fresh);
  if(!g.err.length)hpNeg(cur,nxt).forEach(m=>g.err.push(m));
  if(g.err.length){bad.push(g);continue}
  cur=nxt;if(g.rep){ada.clear();cur.forEach(j=>ada.add(keyOf(j)))}else fresh.forEach(r=>ada.add(keyOf(r)));if(g.cc)plan.set(g.cc,(plan.get(g.cc)||0)+1);
  const r0=fresh.find(r=>r.cicilan_tenor);if(r0&&!K.cicilan.some(x=>x.id==g.id)&&!cic.some(x=>x.id==g.id))cic.push({id:g.id,nama:r0.keterangan,pokok:r0.jumlah,tenor:r0.cicilan_tenor,cicil:r0.cicilan_per_bulan,mulai:r0.cicilan_jatuh_tempo,bayar:r0.cicilan_akun_bayar,paid:0});
  g.ul=alasanUlang(nt,fresh,tq[g.id],g.rep,c,g.u2);
  if(g.rep){const sg=l=>l.map(j=>j.akun_debit+'>'+j.akun_kredit+':'+j.jumlah).sort().join('|');g.sama=sg(old)==sg(fresh);   // v19 Q2: AI mengulang jawaban yang sama
   if(!g.ul.length)g.keep=alasanUlang(nt,fresh,tq[g.id],false,c,g.u2).slice(0,3).map(m=>m.slice(0,140))}   // batas 1 putaran tercapai: peringatan yang masih berlaku dicatat, bukan dibuang
  okG.push(g)}
  const commit=okG.length>0&&(!strict||!bad.length);
 if(commit)snap('Impor');
 if(commit){okG.forEach(g=>{if(g.rep)K.jurnal=K.jurnal.filter(j=>j.id_input!=g.id);K.jurnal.push(...g.fresh);if(g.cc){g.cc.paid++;(g.cc.bayarIds=g.cc.bayarIds||[]).push(g.id)}});K.cicilan.push(...cic);
  const gm=new Map(okG.map(g=>[g.id,g]));
  K.inbox.forEach(x=>{const g=gm.get(x.id);if(!g)return;delete x.tanya;delete x.tolak;
   if(g.ul.length){x.st='ulang';x.ulang={r:g.ul,n:g.rep?(((x.ulang||{}).n)||0)+1:0};delete x.catatanApp}else{x.st='selesai';delete x.ulang;if(g.keep&&g.keep.length)x.catatanApp=g.keep;else delete x.catatanApp}
   if(g.rep&&g.sama)x.sama=1;else delete x.sama});
  bufSet('');const bx=$('#csv');if(bx)bx.value=''}
 skip.forEach(g=>{const x=inb(g.id);if(x&&x.st!='selesai'){x.st='selesai';delete x.ulang;delete x.tanya;delete x.tolak}});
 simpanTanya(tq);hdr();
 const touched=new Set([...G.keys(),...Object.keys(tq),...Object.keys(lw0.o)]),bgs=new Set(K.inbox.filter(x=>touched.has(x.id)&&x.bg).map(x=>x.bg));
 const acc=new Set(commit?okG.map(g=>g.id):[]);
 const miss=K.inbox.filter(x=>x.st=='diekspor'&&!acc.has(x.id)&&!G.has(x.id)&&!tq[x.id]&&!lw0.o[x.id]&&(bgs.size?bgs.has(x.bg):true));
 const E=[],wkt=new Date().toISOString().slice(0,16).replace('T',' ');bad.forEach(g=>{catatTolak(inb(g.id),g.err,wkt);g.err.forEach(m=>E.push(g.id+' → ['+kodeTolak(m)+'] '+m))});
 if(!commit&&okG.length)E.push('Mode "semua atau tidak sama sekali": tidak ada yang diimpor karena ada catatan bermasalah.');
 miss.forEach(x=>{catatTolak(x,['catatan belum tercakup di CSV (tidak ada barisnya)'],wkt);E.push(x.id+' → [TAK_TERCAKUP] catatan belum tercakup di CSV (tidak ada barisnya)')});if(bad.length||miss.length)simpan();
 const ids=[...bad.map(g=>g.id),...miss.map(x=>x.id),...Object.keys(tq),...(commit?[]:okG.map(g=>g.id))].filter(i=>inb(i)&&inb(i).st!='selesai');
 const csvTolak=[KOLOM.join(','),...bad.flatMap(g=>g.raw),...(commit?[]:okG.flatMap(g=>g.raw))].join('\n');
 setLog(E,csvTolak,ids);PRT.log=[];
 const nb=commit?okG.reduce((s,g)=>s+g.fresh.length,0):0,nRep=commit?okG.filter(g=>g.rep).length:0,nUl=commit?okG.filter(g=>g.ul.length).length:0;
 const sisaIds=new Set([...bad.map(g=>g.id),...miss.map(x=>x.id),...Object.keys(tq)]);K.inbox.forEach(x=>{if(x.st=='diekspor'&&(bgs.size?bgs.has(x.bg):true))sisaIds.add(x.id)});
 const nSisa=[...sisaIds].filter(i=>inb(i)&&inb(i).st!='selesai').length;
 let h2='<div class=card>'+infoLewat()+(commit?`<b class=ok>Berhasil: ${nb} baris jurnal dari ${okG.length} catatan diimpor${nRep?' ('+nRep+' menggantikan baris lama, tanpa duplikat)':''}${dup?', '+dup+' duplikat dilewati':''}${cic.length?', '+cic.length+' cicilan didaftarkan':''}${okG.filter(g=>g.cc).length?', '+okG.filter(g=>g.cc).length+' pembayaran cicilan tercatat':''}.</b>`:`<b class=err>Tidak ada yang diimpor.</b>`);
 if(nSisa)h2+=`<div class=warn><b>⏳ ${nSisa} catatan belum selesai diolah.</b><p class=muted>Salinan prompt bisa terpotong saat disalin, dan balasan AI bisa tidak lengkap saat ditempel. Lanjutkan sekarang: proses sisa data ini. Di chat AI yang sama cukup salin <b>catatan keuangan</b> (tombol 2); bila chat AI baru, salin instruksi (tombol 1) lebih dulu.</p><button class=pri onclick="sisaEkspor()">📤 Proses data sisa (${nSisa})</button></div>`;
 if(nS)h2+=`<p class=ok>💡 ${nS} saran update dari AI tersimpan di Kelola › Pengaturan.</p>`;
 if(skip.length)h2+=`<p class=muted>${skip.length} catatan sudah masuk sebelumnya: dilewati supaya tidak ada transaksi ganda (${skip.slice(0,4).map(g=>esc(g.id)).join(', ')}${skip.length>4?'…':''}).</p>`;
 const wr=okG.flatMap(g=>(g.warn||[]).map(m=>g.id+': '+m));if(commit&&wr.length)h2+=`<div class=warn><b>⚠ ${wr.length} peringatan</b><ul>${wr.slice(0,8).map(m=>'<li>'+esc(m)+'</li>').join('')}</ul></div>`;
 if(nUl)h2+=`<p class=wa>🔁 ${nUl} catatan <b>lolos tapi masih perlu ditinjau</b>. Jurnalnya sudah tercatat dan ikut di salinan prompt berikutnya (bagian Ekspor di atas):</p><ul>`+okG.filter(g=>g.ul.length).slice(0,10).map(g=>`<li><b>${esc(g.id)}</b> ${esc((inb(g.id)||{}).teks||'')}<br><small>${g.ul.slice(0,3).map(esc).join(' · ')}</small></li>`).join('')+'</ul><p class=muted>Tidak perlu ditinjau? Ketuk ✓ pada catatannya.</p>';
 {const ap=commit?okG.filter(g=>g.keep&&g.keep.length):[],sm=commit?okG.filter(g=>g.sama):[];
  if(ap.length)h2+=`<div class=warn><b>⚠ ${ap.length} catatan diterima setelah 1 putaran, peringatan masih ada:</b><ul>${ap.slice(0,8).map(g=>`<li><b>${esc(g.id)}</b> ${esc((inb(g.id)||{}).teks||'')}<br><small>${g.keep.map(esc).join(' · ')}</small></li>`).join('')}</ul><button onclick="tinjauApp()">Tinjau</button></div>`;
  if(sm.length)h2+=`<p class=wa>🔂 AI tidak mengubah jawabannya untuk ${sm.length} catatan (akun dan jumlah sama dengan jurnal sekarang): ${sm.slice(0,6).map(g=>esc(g.id)).join(', ')}${sm.length>6?'…':''}. Keputusan ada pada Anda.</p>`}
 if(bad.length)h2+=`<p class=err>${bad.length} catatan ditolak:</p><ul>`+bad.slice(0,15).map(g=>{const nt=inb(g.id);return `<li><b>${esc(g.id)}</b>${nt?' '+esc(nt.teks):''}<br>${g.err.slice(0,3).map(esc).join('<br>')}</li>`}).join('')+'</ul>';
 if(miss.length)h2+=`<p class=err>${miss.length} catatan belum tercakup di CSV: ${miss.map(x=>esc(x.id)).join(', ')}</p>`;
 if(Object.keys(tq).length)h2+=`<p class=err>${Object.keys(tq).length} pertanyaan dari AI:</p><ul>`+Object.keys(tq).map(i=>`<li><b>${esc(i)}</b>: ${esc(tq[i].join(' / '))}</li>`).join('')+'</ul>';
 if(bad.length||miss.length||Object.keys(tq).length)h2+=tombolLog;else if(commit&&!nUl)h2+='<p class=ok>✔ Semua catatan terekspor sudah masuk.</p>';
 h2+='</div>';
 if(commit){const tv=($('#teks')||{}).value,ai=$('#ai');show('catat');const t2=$('#teks');if(t2&&tv)t2.value=tv;const a2=$('#ai');if(a2)a2.open=true}
 $('#hasil').innerHTML=h2}
/* Alasan "lolos tapi tinjau ulang": jurnal sudah tercatat, tetapi pemrosesan AI sekali belum cukup. Maks 1 putaran tinjau ulang otomatis per catatan (v18). */
function alasanUlang(nt,rows,tq,rep,c,u2){const R=[],n=rep?(((nt.ulang||{}).n)||0)+1:0;
 const rr=rows.filter(r=>!r.cicilan_tenor&&r.akun_debit!='2-120');if(!rr.length||n>=1)return R;   // v18: maksimal 1 putaran tinjau ulang otomatis per catatan; berikutnya manual
 rr.forEach(r=>{const m=String(r.catatan_lain||'').match(/^\s*RAGU\s*:?\s*(.*)$/i);if(m&&!aturanCocok(nt,r))R.push('AI ragu: '+(m[1]||'perlu ditinjau').slice(0,100))});
 if(rr.some(r=>(r.akun_debit=='5-900'&&!pastiLain(r.keterangan,r.item))||/\?\s*$/.test(r.keterangan)))R.push('Kategori belum pasti (Beban Lain-lain)');
 const nos=[...new Set(rr.filter(r=>AK[r.akun_debit]&&AK[r.akun_debit][2]=='Beban'&&!r.subkategori&&r.akun_debit!='5-900').map(r=>r.item))];
 /* sub kategori yang belum cocok diklasifikasi lokal (Kelola > Sub Kategori); AI tidak bisa memperbaikinya, jadi tidak memicu tinjau ulang */
 try{const a=analisisHP(nt.teks,{jenis:nt.jenis,known:c&&c.known,S:c&&c.S});if(a&&a.jenis&&a.yakin!='tinggi')R.push('Arah utang/piutang kurang yakin')}catch(e){}
 if(tq&&tq.length)R.push('AI bertanya: '+tq[0].slice(0,100));
 (u2||[]).forEach(m=>R.push(m.slice(0,140)));
 return [...new Set(R)]}

/* ---------- LAPORAN ---------- */
function hitung(f){const M={};K.jurnal.filter(f).forEach(j=>{(M[j.akun_debit]=M[j.akun_debit]||{d:0,k:0}).d+=j.jumlah;(M[j.akun_kredit]=M[j.akun_kredit]||{d:0,k:0}).k+=j.jumlah});return M;}
const bal=(M,a)=>{const m=M[a[0]]||{d:0,k:0};return(a[2]=='Aset'||a[2]=='Beban')?m.d-m.k:m.k-m.d};
const grp=(M,t)=>COA.filter(a=>a[2]==t).map(a=>[a,bal(M,a)]).filter(x=>x[1]);
const tot=l=>l.reduce((s,x)=>s+x[1],0);
const tb=r=>'<table>'+r.map(x=>'<tr'+(x.b?' class=b':'')+'>'+x.c.map((v,i)=>`<td class="${i?'n':''}">${v}</td>`).join('')+'</tr>').join('')+'</table>';
const rows=l=>l.map(([a,v])=>({c:[nm(a[0]),rp(v)]}));
const gantiBulan=d=>{bulan=bln(bulan,d);show()};
function vLaporan(){
 const S=hitung(j=>j.tanggal<=bulan+'-31'),P=hitung(j=>j.tanggal.startsWith(bulan));
 const pen=grp(P,'Pendapatan'),beb=grp(P,'Beban'),A=grp(S,'Aset'),L=grp(S,'Liabilitas'),E=grp(S,'Ekuitas');
 const laba=tot(grp(S,'Pendapatan'))-tot(grp(S,'Beban')),eq=tot(E)+laba,ta=tot(A),tl=tot(L);
 const lr=tot(pen)-tot(beb),jr=K.jurnal.filter(j=>j.tanggal.startsWith(bulan)).sort((a,b)=>a.tanggal<b.tanggal?-1:1);
 return `<div class=mnav><button onclick="gantiBulan(-1)" aria-label=Sebelumnya>‹</button><input type=month value="${bulan}" onchange="bulan=this.value||bulan;show()"><button onclick="gantiBulan(1)" aria-label=Berikutnya>›</button></div>
 <div class=hero><small>Laba (Rugi) Bersih · ${bulan}</small><b class=big>${rp(lr)}</b><div class=stats><div><small>Pendapatan</small><b>${rp(tot(pen))}</b></div><div><small>Beban</small><b>${rp(tot(beb))}</b></div><div><small>Kekayaan</small><b>${rp(ta-tl)}</b></div></div></div>
 ${grafik(P,beb)}<div class=card><h3>Laba Rugi ${bulan}</h3>${tb([{c:['Pendapatan',''],b:1},...rows(pen),{c:['Total Pendapatan',rp(tot(pen))],b:1},{c:['Beban',''],b:1},...rows(beb),{c:['Total Beban',rp(tot(beb))],b:1},{c:['Laba (Rugi) Bersih',rp(lr)],b:1}])}
 ${tot(pen)?`<p class=muted>Rasio tabungan: ${Math.round(lr/tot(pen)*100)}%</p>`:''}</div>
 <div class=card><h3>Neraca per akhir ${bulan}</h3>${tb([{c:['Aset',''],b:1},...rows(A),{c:['Total Aset',rp(ta)],b:1},{c:['Liabilitas',''],b:1},...rows(L),{c:['Total Liabilitas',rp(tl)],b:1},{c:['Ekuitas',''],b:1},...rows(E),{c:['Laba Ditahan s.d. periode',rp(laba)],b:0},{c:['Total Ekuitas',rp(eq)],b:1},{c:['Liabilitas + Ekuitas',rp(tl+eq)],b:1}])}
 <p class="${ta==tl+eq?'ok':'err'}">${ta==tl+eq?'✔ Neraca seimbang':'✘ Neraca TIDAK seimbang (cek data)'}</p></div>
 <div class=card><h3>Buku Jurnal ${bulan} (${jr.length})</h3><div class=scroll>${tb(jr.map(j=>({c:[j.tanggal.slice(5)+' '+esc(j.keterangan)+vTag(j)+vMeta(j)+`<br><small>D ${j.akun_debit} · K ${j.akun_kredit}</small>`,rp(j.jumlah)]})))}</div></div>`;}

/* ---------- ATUR ---------- */
function vAtur(){const done=c=>K.jurnal.some(x=>x.id_input.startsWith('SA-'+c+'-')),shown={};
 const op=COA.filter(a=>(a[2]=='Aset'||a[2]=='Liabilitas')&&!['1-130','1-140','2-110','2-120'].includes(a[0])).map(a=>{const c=a[0],nb=SLOT.includes(c)&&!K.nama[c];
  if(done(c))return `<option disabled>${c} ${esc(nm(c))} - sudah diisi</option>`;
  if(nb){const t=c<'1-12'?'Bank':'E-Wallet';if(shown[t])return '';shown[t]=1;return `<option value="${c}">${t} (beri nama)</option>`}
  return `<option value="${c}">${c} ${esc(nm(c))}</option>`}).join('');
 return `${atSaran()}<div class=card><h3>Saldo Awal</h3><p class=muted>Tambah saldo awal untuk akun lain di sini; tiap akun hanya bisa diisi sekali (ubah nilainya lewat daftar di bawahnya atau batalkan lewat Undo). Hutang, piutang, cicilan, dan tabungan yang sudah berjalan dicatat lewat tab Catat.</p><select id=sa onchange="cekSA()">${op}</select><input id=sn maxlength=20 placeholder="Nama bank / e-wallet" style="display:none"><input id=sj type=number inputmode=numeric placeholder="Saldo (Rp)"><input id=st type=date value="${hariIni()}"><button class=pri onclick="saldoAwal()">Simpan saldo awal</button></div>
 ${atSaldoList()}${atNama()}${vAturanPribadi()}${atBudget()}<div class=card><h3>⚙️ Setelan</h3><label class=sw><input type=checkbox ${DUM?'checked':''} onchange="modeDummy(this.checked)"><i></i><span>Mode data dummy (uji coba)<br><small>${DUM?'AKTIF: data terpisah dari data asli.':'Mati: memakai data asli.'} Alat dummy muncul di tab Ekspor/Impor.</small></span></label></div><div class=card><h3>Data</h3><button onclick="backup()">⬇️ Backup JSON</button> <button onclick="expCSV()">⬇️ Jurnal CSV</button> <button onclick="periksaData()">🩺 Periksa data</button><br><label>Restore backup <input type=file accept=.json onchange="restore(this)"></label><br><button class=red onclick="reset()">Hapus semua data</button>
 <p class=muted>Data hanya tersimpan di perangkat ini. Backup rutin!</p></div>`;}
function atSaldoList(){const L=K.jurnal.map((j,i)=>[j,i]).filter(([j])=>String(j.id_input).startsWith('SA-'));if(!L.length)return '';
 return `<div class=card><h3>Saldo awal tercatat</h3><p class=muted>Ketuk Ubah untuk mengganti tanggal atau jumlah.</p>${L.map(([j,i])=>`<div class=gh style="align-items:center;margin:6px 0"><span>${esc(j.keterangan.replace('Saldo Awal ',''))}<br><small>${j.tanggal}</small></span><span>${rp(j.jumlah)} <button class=x onclick="ubahSA(${i})">✎ Ubah</button></span></div>`).join('')}</div>`}
function cekSA(){const c=$('#sa')&&$('#sa').value,e=$('#sn');if(e)e.style.display=c&&SLOT.includes(c)&&!K.nama[c]?'':'none'}
function namaValid(N){const s=new Set();for(const a of COA){const x=(N[a[0]]||a[1]).toLowerCase();if(s.has(x))return false;s.add(x)}return Object.values(N).every(v=>v.length<=20&&!/[,|"\n]/.test(v))}
function atNama(){if(!Object.keys(K.nama).length)return '';if(!namaBuka)return `<div class=card><h3>Nama Bank & E-Wallet</h3><button onclick="namaBuka=1;show()">✏️ Ubah nama akun</button></div>`;return `<div class=card><h3>Nama Bank & E-Wallet</h3><p class=muted>Nama dipakai di laporan dan menjadi alias di prompt ekspor.</p>${SLOT.map(c=>`<label class=bl>${AK[c][1]}<input data-n="${c}" maxlength=20 value="${esc(K.nama[c]||'')}" placeholder="(belum bernama)"></label>`).join('')}<button class=pri onclick="simpanNama()">Simpan nama</button> <button onclick="namaBuka=0;show()">Tutup</button></div>`}
function simpanNama(){const N={};document.querySelectorAll('[data-n]').forEach(e=>{const v=e.value.trim();if(v)N[e.dataset.n]=v});
 if(!namaValid(N))return info('Nama tidak valid: maks 20 karakter, tanpa koma/tanda kutip, tidak boleh kembar.');snap('Penamaan akun');K.nama=N;namaBuka=0;simpan();show();}
const saAda=()=>K.jurnal.some(x=>String(x.id_input).startsWith('SA-'));
const tulisSA=(a,j,t)=>{const ast=AK[a][2]=='Aset';K.jurnal.push(J({id_input:'SA-'+a+'-'+t,tanggal:t,keterangan:'Saldo Awal '+nm(a),akun_debit:ast?a:'3-100',akun_kredit:ast?'3-100':a,jumlah:j}))};
/* Kartu Saldo Awal di awal tab Catat: hilang otomatis setelah saldo awal diisi (ubah lewat Kelola > Pengaturan) */
function vSaldoAwal(){if(saAda()||K.saSkip)return '';
 const R=[['1-100','Kas Tunai',0],['1-110','Rekening Bank',1],['1-120','E-Wallet',1]];
 return `<div class=card id=sacard><h3>💰 Saldo awal</h3><p class=muted>Isi saldo yang Anda miliki sekarang agar laporan langsung benar. Boleh diisi sebagian. Setelah tersimpan, bagian ini hilang dan Catat kembali seperti semula; untuk mengubah atau menambah akun lain, buka Kelola › Pengaturan.</p>
 ${R.map(([c,l,s])=>`<label class=muted>${l}${s&&!K.nama[c]?`<input id="san_${c}" maxlength=20 placeholder="Nama (mis. BCA, GoPay)">`:s?` · <b>${esc(nm(c))}</b>`:''}<input id="sa_${c}" type=number inputmode=numeric min=0 placeholder="Saldo (Rp), kosongkan bila tidak ada"></label>`).join('')}
 <label class=muted>Tanggal saldo<input id=sat type=date value="${hariIni()}"></label>
 <button class=pri onclick="saldoAwalCatat()">Simpan saldo awal</button><button class=x style="width:100%;margin-top:6px" onclick="lewatSA()">Nanti saja (bisa diisi di Pengaturan)</button></div>`}
function saldoAwalCatat(){const t=$('#sat').value;if(!t)return info('Isi tanggal saldo.');
 const it=['1-100','1-110','1-120'].map(c=>({c,j:+$('#sa_'+c).value||0,n:SLOT.includes(c)&&$('#san_'+c)?$('#san_'+c).value.trim():''})).filter(o=>o.j);
 if(!it.length)return info('Isi minimal satu saldo (lebih dari 0).');
 if(it.some(o=>!Number.isInteger(o.j)||o.j<=0))return info('Saldo harus bilangan bulat lebih dari 0.');
 const N=Object.assign({},K.nama);for(const o of it){if(SLOT.includes(o.c)&&!N[o.c]){if(!o.n)return info('Beri nama untuk '+AK[o.c][1]+' (maks 20 karakter).');N[o.c]=o.n}}
 if(!namaValid(N))return info('Nama tidak valid: maks 20 karakter, tanpa koma/tanda kutip, tidak boleh kembar.');
 snap('Saldo awal');K.nama=N;it.forEach(o=>tulisSA(o.c,o.j,t));simpan();show();toast('Saldo awal tersimpan ✓')}
function lewatSA(){snap('Lewati saldo awal');K.saSkip=1;simpan();show()}
function ubahSA(i){edIdx=i;show('jurnal')}
function saldoAwal(){const a=$('#sa').value,j=+$('#sj').value,t=$('#st').value;if(!a)return;if(!(j>0))return info('Isi saldo > 0');if(!t)return info('Isi tanggal');
 if(K.jurnal.some(x=>x.id_input.startsWith('SA-'+a+'-')))return info('Akun ini sudah diisi. Batalkan lewat Undo.');
 let nama='';if(SLOT.includes(a)&&!K.nama[a]){nama=$('#sn').value.trim();if(!nama||!namaValid(Object.assign({},K.nama,{[a]:nama})))return info('Beri nama bank/e-wallet (maks 20 karakter, tanpa koma, tidak kembar).')}
 snap('Saldo awal '+(nama||nm(a)));if(nama)K.nama[a]=nama;

 tulisSA(a,j,t);simpan();show();toast('Saldo awal tersimpan ✓')}
function dl(n,t,m){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:m}));a.download=n;a.click();}
function backup(){K.lastBackup=hariIni();simpan();dl('backup-keuangan-'+hariIni()+'.json',JSON.stringify(K),'application/json');}
function expCSV(){const q=v=>/[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v;dl('jurnal-'+hariIni()+'.csv',[KOLOM.join(','),...K.jurnal.map(j=>KOLOM.map(c=>q(String(c=='mata_uang'?(j[c]||'IDR'):(j[c]??'')))).join(','))].join('\n'),'text/csv');}
function restore(el){el.files[0].text().then(t=>{let d;try{d=JSON.parse(t)}catch(e){return info('File tidak valid')}if(!d.jurnal||!d.inbox)return info('File tidak valid');
 ask('Timpa data saat ini dengan backup ini?',()=>{snap('Restore backup');Object.keys(K).forEach(k=>delete K[k]);Object.assign(K,BASE(),d);migrasi();simpan();show();toast('Backup dipulihkan')},0,'Timpa')});}
function reset(){ask('Hapus SEMUA data'+(DUM?' dummy':'')+'?',()=>ask('Benar-benar yakin? Aksi ini masih bisa dibatalkan lewat Undo.',()=>{snap('Reset data');Object.keys(K).forEach(k=>delete K[k]);Object.assign(K,BASE());simpan();show();toast('Data dihapus')},0,'Hapus semua'),0,'Lanjut')}
function modeDummy(on){ask(on?'Aktifkan mode DUMMY?\nAplikasi akan memakai data uji coba yang terpisah. Data asli tidak tersentuh.':'Kembali ke data ASLI?\nData dummy tetap tersimpan terpisah.',()=>{localStorage.setItem('keu-mode',on?'dummy':'');location.reload()},()=>show(),on?'Aktifkan':'Kembali')}

/* ---------- v18: "Perbaiki data v17"; v19: "Perbaiki data" (idempotent: pratinjau + Undo, tidak menyentuh apa pun tanpa konfirmasi) ---------- */
/* v19: jurnal "salah tapi lolos" dari putaran tinjau ulang v18 (a) catatan_lain "Asumsi", (b) bunga ke 1-140 padahal rekening disebut, (c) refund ke 5-900, (d) talangan pembelian terbaca uang masuk, (e) piutang kartu kredit memotong kas */
function rencanaV19(){const P={asumsi:[],bunga:[],refund:[],bk:[],kk:[]},ibx=id=>K.inbox.find(x=>x.id==id),ctx=ctxA(),sdh=new Set();
 K.jurnal.forEach((j,i)=>{const nt=ibx(j.id_input);if(!nt||/^(SA|CIC)-/.test(String(j.id_input)))return;
  if(j.akun_debit=='1-140'&&j.akun_kredit=='4-120'){const b=bungaBaca(nt.teks);if(b&&!b.tujuan&&b.akun&&b.eks){P.bunga.push({i,akun:b.akun});sdh.add(i)}}
  else if(j.akun_kredit=='5-900'&&REFUND_KET.test(j.keterangan||'')&&AK[j.akun_debit]&&AK[j.akun_debit][2]=='Aset'){const ra=refundAsal(nt.teks,j.tanggal,K.jurnal.filter((q,k)=>k!=i),AK);if(ra)P.refund.push({i,akun:ra.akun})}
  else if(AK[j.akun_debit]&&AK[j.akun_debit][2]=='Aset'&&!['1-130','1-140','1-200'].includes(j.akun_debit)&&j.akun_kredit=='2-110'&&j.pihak&&K.jurnal.filter(q=>q.id_input==j.id_input).length==1){const a=analisisHP(nt.teks,{known:ctx.known,S:ctx.S});
   if(a&&a.jenis=='BK'&&a.yakin=='tinggi'&&!a.tanya.length&&+j.jumlah==a.jumlah&&lawan2(a.pihak,j.pihak)){let tb=null;try{tb=tebakBeban(nt.teks)}catch(e){}P.bk.push({i,akun:a.debit||'5-900',item:tb&&tb.kw?tcSoft(tb.kw).slice(0,30):'Pembelian Ditalangi'})}}
  else if(j.akun_debit=='1-130'&&AK[j.akun_kredit]&&AK[j.akun_kredit][2]=='Aset'&&j.pihak&&K.jurnal.filter(q=>q.id_input==j.id_input).length==1){const a=analisisHP(nt.teks,{known:ctx.known,S:ctx.S});
   if(a&&a.jenis=='P'&&a.akun=='2-100'&&a.akunEks&&a.yakin=='tinggi'&&!a.tanya.length&&+j.jumlah==a.jumlah&&lawan2(a.pihak,j.pihak))P.kk.push({i})}});
 const asu=new Set();K.jurnal.forEach((j,i)=>{const c=String(j.catatan_lain||'');if(sdh.has(i)||!RE_ASUMSI.test(c)||/RAGU\s*:/i.test(c))return;const x=ibx(j.id_input);if(x&&x.st=='selesai')asu.add(j.id_input)});P.asumsi=[...asu];
 return P}
const lawan2=(a,b)=>{const x=String(a||'').toLowerCase(),y=String(b||'').toLowerCase();return !!x&&!!y&&(x==y||x.split(' ').every(t=>y.includes(t))||y.split(' ').every(t=>x.includes(t)))};
const adaV19=P=>P.asumsi.length+P.bunga.length+P.refund.length+P.bk.length+P.kk.length;
function rencanaV17(){
 const sk=[];K.jurnal.forEach((j,i)=>{if(/^catat selisih kas\b/i.test(j.keterangan||'')&&AK[j.akun_debit]&&AK[j.akun_debit][2]=='Beban'&&j.akun_debit!='5-900')sk.push(i)});
 const hapus=new Set(),tolak=[];
 auditData(K,AK).filter(t=>t.jenis=='mungkin_ganda').forEach(t=>{if(t.ids[0])hapus.add(t.ids[0])});
 [...hapus].forEach(id=>{const rows=K.jurnal.filter(j=>j.id_input==id);let why='';
  if(K.cicilan.some(c=>c.id==id&&((c.paid||0)>0||(c.bayarIds||[]).length)))why='rencana cicilan sudah punya pembayaran';
  else if(K.cicilan.some(c=>(c.bayarIds||[]).includes(id)))why='pembayaran cicilan berkode sudah dipakai sebagai acuan';
  else{const hp=rows.find(j=>(j.akun_kredit=='2-110'||j.akun_debit=='1-130')&&j.pihak);
   if(hp&&K.jurnal.some(j=>j.id_input!=id&&j.pihak==hp.pihak&&(j.akun_debit=='2-110'||j.akun_kredit=='1-130')))why='sudah ada pelunasan/pembayaran atas pihak '+hp.pihak+(/^Arisan /.test(hp.pihak)?' (arisan)':'')}
  if(why){tolak.push([id,why]);hapus.delete(id)}});
 const jr=K.jurnal.filter(j=>hapus.has(j.id_input)).length,ib=K.inbox.filter(x=>hapus.has(x.id)).length,rc=K.cicilan.filter(c=>hapus.has(c.id)).length;
 return Object.assign({sk,hapus,tolak,jr,ib,rc},{v19:rencanaV19()})}
function perbaikiV17(){const P=rencanaV17(),V=P.v19,n19=adaV19(V);
 if(!P.sk.length&&!P.hapus.size&&!P.tolak.length&&!n19){tutup();return info('Perbaiki data: tidak ada yang perlu diperbaiki.')}
 const jr=i=>{const j=K.jurnal[i];return '<p class=muted>'+esc(j.id_input)+' '+esc(j.keterangan)+' (D '+j.akun_debit+' K '+j.akun_kredit+', '+rp(+j.jumlah)+')</p>'};
 modal(`<h3>Perbaiki data</h3><p>${P.sk.length} baris selisih kas dikembalikan ke Beban Lain-lain (5-900).<br>${P.hapus.size} catatan ganda dihapus (${P.ib} catatan, ${P.jr} baris jurnal, ${P.rc} rencana cicilan).${V.bunga.length?`<br>${V.bunga.length} bunga tabungan dipindah dari Tabungan (1-140) ke rekening yang disebut catatan.`:''}${V.refund.length?`<br>${V.refund.length} refund dikreditkan ke akun belanja asal (bukan 5-900).`:''}${V.bk.length?`<br>${V.bk.length} talangan pembelian dijadikan belanja berutang (bukan uang masuk).`:''}${V.kk.length?`<br>${V.kk.length} piutang berkartu kredit memakai 2-100 (bukan kas).`:''}${V.asumsi.length?`<br>${V.asumsi.length} catatan berisi "Asumsi" AI masuk antrean tinjau ulang (jurnal tidak diubah).`:''}</p>${P.hapus.size?`<div style="max-height:25vh;overflow:auto">${[...P.hapus].slice(0,8).map(id=>{const x=K.inbox.find(y=>y.id==id);return `<p class=muted>🗑 ${esc(id)} ${esc(x?String(x.teks).slice(0,60):'')}</p>`}).join('')}${P.hapus.size>8?`<p class=muted>+${P.hapus.size-8} lainnya</p>`:''}</div>`:''}${n19?`<div style="max-height:25vh;overflow:auto">${[...V.bunga,...V.refund,...V.bk,...V.kk].slice(0,10).map(o=>jr(o.i)).join('')}${V.asumsi.slice(0,5).map(id=>'<p class=muted>🔁 '+esc(id)+'</p>').join('')}</div>`:''}${P.tolak.length?`<p class=err>${P.tolak.length} tidak dihapus karena dipakai sebagai acuan:</p><div style="max-height:20vh;overflow:auto">${P.tolak.slice(0,8).map(([id,w])=>`<p class=muted>${esc(id)}: ${esc(w)}</p>`).join('')}</div>`:''}<p class=muted>Aman dijalankan berulang; tidak ada yang berubah sebelum Anda menekan Perbaiki; bisa dibatalkan lewat Undo.</p><div class=mr><button onclick="tutup()">Batal</button>${P.sk.length||P.hapus.size||n19?'<button class=pri onclick="jalankanV17()">Perbaiki</button>':''}</div>`)}
function jalankanV17(){tutup();const P=rencanaV17(),V=P.v19;if(!P.sk.length&&!P.hapus.size&&!adaV19(V))return;snap('Perbaiki data');
 P.sk.forEach(i=>{const j=K.jurnal[i];j.akun_debit='5-900';terapSub(j)});
 V.bunga.forEach(o=>{const j=K.jurnal[o.i];j.akun_debit=o.akun;j.tujuan='';j.auto='bunga';if(RE_ASUMSI.test(j.catatan_lain||''))j.catatan_lain='Dikoreksi: rekening penerima disebut di catatan'});
 V.refund.forEach(o=>{const j=K.jurnal[o.i];j.akun_kredit=o.akun;j.auto='refund'});
 V.bk.forEach(o=>{const j=K.jurnal[o.i];j.akun_debit=o.akun;j.item=o.item;j.keterangan=bersih('Beli '+o.item+' Dengan Utang Ke '+j.pihak,60,true);j.auto='talangan';terapSub(j);if(RE_ASUMSI.test(j.catatan_lain||''))j.catatan_lain=''});
 V.kk.forEach(o=>{K.jurnal[o.i].akun_kredit='2-100';K.jurnal[o.i].auto='kartu-kredit'});
 V.asumsi.forEach(id=>{const x=K.inbox.find(y=>y.id==id);if(x&&x.st=='selesai'){x.st='ulang';x.ulang={r:['Asumsi AI di catatan_lain: tulis RAGU atau tanyakan; jangan mengarang'],n:0};delete x.bg}});
 if(P.hapus.size){K.inbox=K.inbox.filter(x=>!P.hapus.has(x.id));K.jurnal=K.jurnal.filter(j=>!P.hapus.has(j.id_input));K.cicilan=K.cicilan.filter(c=>!P.hapus.has(c.id))}
 simpan();show();toast('Data diperbaiki ✓')}
/* ---------- v18 P5: aturan pribadi + terima semua tinjau ulang ---------- */
const ATURAN_PRIBADI=[
 {id:'bonus',nama:'Bonus / THR',re:/\b(bonus|thr|tunjangan hari raya)\b/i,sisi:'k',akun:'4-120',teks:'Bonus / THR: Kredit 4-120 (Pendapatan Lain-lain)'},
 {id:'pajakbunga',nama:'Pajak bunga tabungan',re:/pajak\s+bunga/i,sisi:'d',akun:'5-190',teks:'Pajak bunga tabungan: Debit 5-190, Kredit 1-140 (isi tujuan tabungan)'},
 {id:'pbb',nama:'PBB',re:/\b(pbb|pajak bumi)/i,sisi:'d',akun:'5-130',teks:'PBB: Debit 5-130 (Tagihan & Utilitas)'},
 {id:'bungabank',nama:'Bunga tabungan masuk ke rekening yang disebut',re:/bunga\s+tabungan/i,teks:'Bunga tabungan yang menyebut rekening penerima (mis. masuk ke bank 1): Debit rekening itu, Kredit 4-120, tanpa tujuan tabungan'},
 {id:'tip',nama:'Tip',re:/\b(tip|tips|uang tip)\b/i,sisi:'d',akun:'5-180',teks:'Tip: Debit 5-180 (Donasi & Sosial)'}];
const aturanAktif=()=>ATURAN_PRIBADI.filter(a=>(K.aturan||[]).includes(a.id)),aturanTeks=()=>aturanAktif().map(a=>a.teks);
const aturanCocok=(nt,r)=>aturanAktif().find(a=>a.re.test(String(nt.teks||''))&&((a.sisi=='d'&&r.akun_debit==a.akun)||(a.sisi=='k'&&r.akun_kredit==a.akun)));
function aturanTerap(r,nt){aturanAktif().forEach(a=>{if(!a.re.test(String(nt.teks||'')))return;
 if(a.sisi=='d'&&AK[r.akun_debit]&&AK[r.akun_debit][2]=='Beban'&&r.akun_debit!=a.akun){r.akun_debit=a.akun;r.auto='aturan'}
 if(a.sisi=='k'&&AK[r.akun_kredit]&&AK[r.akun_kredit][2]=='Pendapatan'&&r.akun_kredit!=a.akun){r.akun_kredit=a.akun;r.auto='aturan'}});return r}
function toggleAturan(id){snap('Aturan pribadi');const s=new Set(K.aturan||[]);s.has(id)?s.delete(id):s.add(id);K.aturan=[...s];simpan();show()}
function vAturanPribadi(){return `<div class=card><h3>📐 Aturan pribadi</h3><p class=muted>Keputusan kebijakan Anda: dikirim ke AI sebagai "DAFTAR ATURAN PRIBADI" (menang atas aturan umum) dan dipakai lokal saat impor, jadi catatan yang cocok tidak lagi memicu tinjau ulang. Setelah mengubah, kirim ulang instruksi ke chat AI baru.</p>${ATURAN_PRIBADI.map(a=>`<label class=sw style="margin:6px 0"><input type=checkbox ${(K.aturan||[]).includes(a.id)?'checked':''} onchange="toggleAturan('${a.id}')"><i></i><span>${esc(a.nama)}<br><small>${esc(a.teks)}</small></span></label>`).join('')}</div>`}
function terimaSemua(){const L=K.inbox.filter(isUl);if(!L.length)return;
 ask('Terima apa adanya '+L.length+' catatan tinjau ulang?\n'+L.slice(0,8).map(x=>x.id+': '+String(x.teks).slice(0,50)+' ('+x.ulang.r[0].slice(0,40)+')').join('\n')+(L.length>8?'\n… +'+(L.length-8)+' lainnya':'')+'\nJurnalnya tetap seperti sekarang.',()=>{snap('Terima semua tinjau ulang');L.forEach(x=>{x.st='selesai';delete x.ulang;delete x.tanya;delete x.tolak});simpan();show();toast(L.length+' catatan diterima ✓')},0,'Terima semua')}
/* ---------- v18 P8: impor dari file, ekspor .txt per batch ---------- */
function imporFile(el){const f=el.files&&el.files[0];if(!f)return;f.text().then(t=>{bufSet(gabung(bufGet(),t));const b=$('#csv');if(b)b.value=bufGet();statBuf();impor(bufGet())})}
const ukBatch=()=>+lsGet('keu-bs')||0;
function setBatch(v){lsSet('keu-bs',String(+v||0));show()}
function unduhBag(mode,i){const q=PRT[mode][i];if(!q)return;dl('catat-oy-'+(q.k=='ins'?'instruksi':'data')+'-'+hariIni()+'.txt',q.t,'text/plain');sesudahSalin(mode,q);SALIN[mode+i+':'+q.t.length]=1;rendBag(mode);toast('File diunduh ✓')}

if(DUM){document.body&&document.body.classList.add('dummy');const b=$('#badge');if(b)b.textContent='DUMMY'}
show();
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).catch(()=>{});
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist();

function periksaData(){const T=auditData(K,AK);if(!T.length)return info('Periksa data: tidak ada temuan. Debit = kredit, jurnal dan catatan cocok, tidak ada saldo negatif.');
 const R=auditRingkas(T),krit=T.filter(t=>t.berat=='kritis').length;
 modal(`<h3>Periksa data</h3><p class=${krit?'err':'muted'}>${T.length} temuan (${krit} kritis)</p><p>${Object.entries(R).map(([k,v])=>esc(k)+': '+v).join('<br>')}</p><div style="max-height:40vh;overflow:auto">${T.slice(0,50).map(t=>`<p class=muted>${t.berat=='kritis'?'🔴':t.berat=='info'?'ℹ️':'🟡'} ${esc(t.pesan)}${t.saranSaldoAwal?' · saran saldo awal '+rp(t.saranSaldoAwal):''}</p>`).join('')}</div><div class=mr>${T.some(t=>t.jenis=='mungkin_ganda'||t.jenis=='asumsi_ai'||t.jenis=='beban_saldo_kredit')||K.jurnal.some(j=>/^catat selisih kas\b/i.test(j.keterangan||'')&&j.akun_debit!='5-900')||adaV19(rencanaV19())?'<button onclick="perbaikiV17()">🛠 Perbaiki data</button>':''}<button class=pri onclick="tutup()">OK</button></div>`)}

