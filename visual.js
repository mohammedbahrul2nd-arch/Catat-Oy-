/* Catat Oy! v11 — Laporan & pelaporan Kategori/Sub kategori yang tervisualisasi.
   Menimpa vLaporan() dan drillCard(); logika pembukuan (hitung/grp/tot) tetap dari app.js. */
(function(){
if(typeof K==='undefined'||typeof hitung==='undefined')return;

const PAL=['#0f766e','#f59e0b','#6366f1','#ec4899','#06b6d4','#84cc16','#f97316','#8b5cf6','#ef4444','#14b8a6','#a16207','#64748b'];
const GREY='#94a3b8',kl=i=>PAL[i%PAL.length];
const BN=['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
const BL=['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
const lbl=b=>BN[+b.slice(5,7)-1],lblP=b=>BL[+b.slice(5,7)-1]+' '+b.slice(0,4);
const sg=n=>{const a=Math.abs(n),s=n<0?'-':'';return s+(a>=1e9?(a/1e9).toFixed(1).replace('.',',')+' M':a>=1e6?(a/1e6).toFixed(a>=1e7?0:1).replace('.',',')+' jt':a>=1e3?Math.round(a/1e3)+' rb':a)};
const sum=R=>R.reduce((s,j)=>s+j.jumlah,0);
const pct=(a,b)=>b>0?Math.round(a/b*100):0;
const rowsM=(m,f)=>K.jurnal.filter(j=>j.tanggal.startsWith(m)&&f(j));
const isBeb=j=>AK[j.akun_debit]&&AK[j.akun_debit][2]=='Beban'&&j.akun_debit!='5-196';   // v20: penyusutan = beban non-tunai, bukan belanja
const mdata=m=>{const M=hitung(j=>j.tanggal.startsWith(m));return{pen:tot(grp(M,'Pendapatan')),beb:tot(grp(M,'Beban'))}};
window.bln0=()=>hariIni().slice(0,7);const bln0=window.bln0;

/* selisih terhadap bulan lalu; upBad=true: naik berarti buruk (beban) */
const dl=(a,b,upBad)=>{if(!a&&!b)return '';if(!b)return '<span class="dl nw" title="Belum ada di bulan lalu">baru</span>';const d=Math.round((a-b)/b*100);if(!d)return '<span class=dl title="Sama dengan bulan lalu">±0%</span>';const bad=upBad?d>0:d<0;return `<span class="dl ${bad?'bd':'gd'}" title="Dibanding bulan lalu">${d>0?'▲':'▼'} ${Math.abs(d)}%</span>`};

/* tombol lompat ke bulan data terakhir bila bulan yang dilihat kosong (mis. data uji bertanggal lain) */
const lompatBtn=()=>{const L=K.jurnal.map(j=>j.tanggal.slice(0,7)).sort(),t=L[L.length-1];return t&&!K.jurnal.some(j=>j.tanggal.startsWith(bulan))?`<button class=pri onclick="lompatBulan('${t}')">Lihat ${lblP(t)} (data terakhir)</button>`:''};
/* ---------- komponen SVG ---------- */
function donut(its,T,c1,c2){
 if(its.length>8){const r=its.slice(7),o={k:'Lainnya',v:sum2(r),c:GREY};its=[...its.slice(0,7),o]}
 const R=52,C=2*Math.PI*R;let off=0;
 const seg=its.map(x=>{const len=T?x.v/T*C:0,s=`<circle class=sgm cx=70 cy=70 r=${R} style="stroke:${x.c}" stroke-dasharray="${Math.max(0,len-(its.length>1?2:0))} ${C}" stroke-dashoffset="${-off}" transform="rotate(-90 70 70)"><title>${esc(x.k)}: ${rp(x.v)} (${pct(x.v,T)}%)</title></circle>`;off+=len;return s}).join('');
 return `<svg class=donut viewBox="0 0 140 140" role=img aria-label="Diagram lingkaran, total ${rp(T)}"><circle class=trk cx=70 cy=70 r=${R} />${seg}<text class=dc1 x=70 y=69 text-anchor=middle>${c1}</text><text class=dc2 x=70 y=85 text-anchor=middle>${c2}</text></svg>`}
const sum2=r=>r.reduce((s,x)=>s+x.v,0);
function ring(p,cls,c1){const R=34,C=2*Math.PI*R,f=Math.min(1,p/100);
 return `<svg class=ring viewBox="0 0 88 88" role=img aria-label="${c1}"><circle class=trk cx=44 cy=44 r=${R} style="stroke-width:10"/><circle class="arc ${cls}" cx=44 cy=44 r=${R} stroke-dasharray="${f*C} ${C}" transform="rotate(-90 44 44)"/><text class=dc1 x=44 y=49 text-anchor=middle style="font-size:16px">${c1}</text></svg>`}
const stk=(its,T)=>`<div class=stk role=img aria-label="Komposisi">${its.map(x=>`<i style="flex:${Math.max(0,x.v)};background:${x.c}" title="${esc(x.k)}: ${rp(x.v)}"></i>`).join('')||'<i style="flex:1"></i>'}</div>`;

function trenSvg(ms,D){
 const W=340,H=178,pl=36,pr=6,pt=16,pb=22,iw=W-pl-pr,ih=H-pt-pb,mx=Math.max(1,...D.flat()),st=iw/ms.length,bw=Math.min(15,st/2-3);
 const Y=v=>pt+ih*(1-v/mx);let g='',b='',x='';
 [0,.5,1].forEach(f=>{g+=`<line class=gl x1=${pl} x2=${W-pr} y1=${Y(mx*f)} y2=${Y(mx*f)} /><text class=tl x=${pl-5} y=${Y(mx*f)+3} text-anchor=end>${sg(mx*f)}</text>`});
 ms.forEach((m,i)=>{const cx=pl+st*i+st/2,cur=i==ms.length-1;
  if(cur)b+=`<rect class=hl x=${cx-st/2+1} y=${pt-6} width=${st-2} height=${ih+12} rx=8 />`;
  const hi=Math.max(1.5,ih*D[i][0]/mx),ho=Math.max(1.5,ih*D[i][1]/mx);
  b+=`<rect class=bi x=${cx-bw-1} y=${pt+ih-hi} width=${bw} height=${hi} rx=3><title>${lblP(m)} · Pendapatan ${rp(D[i][0])}</title></rect><rect class=bo x=${cx+1} y=${pt+ih-ho} width=${bw} height=${ho} rx=3><title>${lblP(m)} · Beban ${rp(D[i][1])}</title></rect>`;
  x+=`<text class="tl${cur?' cur':''}" x=${cx} y=${H-6} text-anchor=middle>${lbl(m)}</text>`;
  if(cur&&(D[i][0]||D[i][1]))x+=`<text class="tv" x=${cx} y=${Math.max(9,Y(Math.max(D[i][0],D[i][1]))-4)} text-anchor=middle>${sg(Math.max(D[i][0],D[i][1]))}</text>`});
 return `<svg class=tren2 viewBox="0 0 ${W} ${H}" role=img aria-label="Pendapatan dan beban 6 bulan terakhir">${g}${b}${x}</svg>`}

/* ---------- laporan per kategori ---------- */
function inner(x,tt){const p=pct(x.v,tt);return `<i class=dot style="background:${x.c}"></i><span class=dn><b>${esc(x.k)}</b><small>${x.n} transaksi${x.d?' · '+x.d:''}</small></span><span class=da><b>${rp(x.v)}</b><small>${p}%</small></span><span class=ch>›</span><span class=rb><i style="width:${p}%;background:${x.c}"></i></span>`}
const mk=(rows,prev,f,nf)=>aggr(rows,f).map(([k,o],i)=>({k:nf(k),key:k,v:o.t,n:o.n,c:kl(i),d:dl(o.t,sum(prev.filter(j=>f(j)==k)),1)}));
const split=(its,tt,c1,c2,list)=>`<div class=dsplit><div class=dchart>${donut(its,tt,c1,c2)}</div><div class=dlist>${list}</div></div>`;
const rowBtn=(x,tt,oc)=>`<div class="dr dr2" role=button tabindex=0 onclick="${oc}" onkeydown="if(event.key=='Enter'||event.key==' '){event.preventDefault();this.click()}">${inner(x,tt)}</div>`;
const trail=(a,b)=>`<div class=trail><button class=tr onclick="drOpen()">Semua kategori</button><span>›</span>${b?`<button class=tr onclick="drOpen('${DR.a}')">${esc(a)}</button><span>›</span><b>${esc(b)}</b>`:`<b>${esc(a)}</b>`}</div>`;

window.drillCard=function(){
 const R=rowsM(bulan,isBeb),T=sum(R),Pv=rowsM(bln(bulan,-1),isBeb);
 if(!R.length){DR={a:'',s:''};return `<div class="card emp" id=drl><span class=big>🧾</span><h3>Belum ada pengeluaran di ${lblP(bulan)}</h3><p class=muted>Catat transaksi di tab Catat; setelah diproses lewat Sinkron AI, rinciannya tampil di sini.</p>${lompatBtn()||`<button class=pri onclick="show('catat')">Buka Catat</button>`}</div>`}
 if(!DR.a||!AK[DR.a]){DR={a:'',s:''};
  const its=mk(R,Pv,j=>j.akun_debit,a=>nm(a).replace('Beban ','')),t0=its[0];
  return `<div class=card id=drl><h3>Pengeluaran per Kategori</h3><p class=muted>Terbesar: <b>${esc(t0.k)}</b> (${pct(t0.v,T)}%) · ${R.length} transaksi di ${lblP(bulan)}</p>${split(its,T,sg(T),'Total',its.map(x=>rowBtn(x,T,`drOpen('${x.key}')`)).join(''))}<p class=muted>Ketuk kategori untuk melihat sub kategorinya. Panah ▲▼ membandingkan dengan bulan lalu.</p></div>`}
 const Ra=R.filter(j=>j.akun_debit==DR.a),Ta=sum(Ra),kn=nm(DR.a).replace('Beban ',''),Pa=Pv.filter(j=>j.akun_debit==DR.a);
 if(!DR.s){const its=mk(Ra,Pa,j=>j.subkategori||'Lainnya',s=>s);
  return `<div class=card id=drl>${trail(kn)}<h3 class=dh>${esc(kn)} · ${rp(Ta)}</h3><p class=muted>${pct(Ta,T)}% dari total pengeluaran bulan ini</p>${split(its,Ta,sg(Ta),'Total',its.map(x=>rowBtn(x,Ta,`drOpen('${DR.a}','${enc(x.key)}')`)).join('')||'<p class=muted>Kosong.</p>')}${Ra.some(j=>!j.subkategori)?'<p class=muted>"Lainnya" = belum cocok kata kunci. Atur di Kelola › Sub Kategori.</p>':''}</div>`}
 const Rs=Ra.filter(j=>(j.subkategori||'Lainnya')==DR.s),Ts=sum(Rs);
 const its=mk(Rs,[],j=>j.item||'(Tanpa Item)',i=>i);
 const list=its.map(x=>`<details class=itm><summary>${inner(x,Ts)}</summary>${Rs.filter(j=>(j.item||'(Tanpa Item)')==x.key).sort((a,b)=>a.tanggal<b.tanggal?1:-1).map(j=>`<div class=tx2><small>${j.tanggal.slice(8)}/${j.tanggal.slice(5,7)}</small><span>${esc(j.keterangan)}${vMeta(j)}</span><b>${rp(j.jumlah)}</b></div>`).join('')}</details>`).join('');
 return `<div class=card id=drl>${trail(kn,DR.s)}<h3 class=dh>${esc(DR.s)} · ${rp(Ts)}</h3><p class=muted>${pct(Ts,Ta)}% dari ${esc(kn)} · ketuk item untuk melihat transaksinya</p>${split(its,Ts,sg(Ts),'Per item',list)}</div>`}

/* ---------- Laporan ---------- */
let LT='ringkas';
const SEG=[['ringkas','Ringkasan'],['insight','Insight'],['kategori','Kategori'],['keuangan','Keuangan'],['jurnal','Jurnal']];
window.lapTab=t=>{LT=t;show('laporan');try{scrollTo({top:0,behavior:'instant'})}catch(e){}};
const fr=(c,n,v,p)=>`<div class=fr><i class=dot style="background:${c}"></i><span class=dn>${esc(n)}</span><b>${rp(v)}</b>${p==null?'':`<span class=rb><i style="width:${Math.max(0,Math.min(100,p))}%;background:${c}"></i></span>`}</div>`;
const gClass=p=>p>100?'er':p>=80?'wa':'ok';

function tabRingkas(P,beb,pen,m){
 const T=tot(beb),I=tot(pen),pv=mdata(bln(bulan,-1)),mxv=Math.max(1,I,T);
 const pc=I?Math.round(T/I*100):(T?999:0),cls=!I&&T?'er':gClass(pc);
 let h='';
 if(!I&&!T)h+=`<div class="card emp"><span class=big>📭</span><h3>Belum ada transaksi di ${lblP(bulan)}</h3><p class=muted>Tulis transaksi di tab Catat. Grafik muncul setelah ada jurnal pada bulan ini.</p>${lompatBtn()||`<button class=pri onclick="show('catat')">Catat transaksi</button>`}</div>`;
 h+=window.cardSehat?window.cardSehat():'';
 /* arus kas */
 h+=`<div class=card><h3>Arus bulan ini</h3><div class=cf>${ring(pc>999?999:pc,cls,I?pc+'%':'–')}<div class=cfb><div class=cfr><span>Pendapatan ${dl(I,pv.pen,0)}</span><b>${rp(I)}</b></div><div class=hb><i class=g-ok style="width:${I/mxv*100}%"></i></div><div class=cfr><span>Beban ${dl(T,pv.beb,1)}</span><b>${rp(T)}</b></div><div class=hb><i class=g-er style="width:${T/mxv*100}%"></i></div></div></div><p class=muted>${I?(I>=T?`Terpakai ${pc}% dari pendapatan · sisa <b class=ok>${rp(I-T)}</b>`:`Beban melebihi pendapatan <b class=err>${rp(T-I)}</b>`):'Belum ada pendapatan tercatat.'}</p></div>`;
 /* anggaran */
 const B=K.budget,ad=Object.keys(B).filter(k=>B[k]>0&&AK[k]),re=k=>(beb.find(x=>x[0][0]==k)||[0,0])[1];
 if(ad.length){const tb2=ad.reduce((s,k)=>s+B[k],0),tr=ad.reduce((s,k)=>s+re(k),0),pa=Math.round(tr/tb2*100);
  h+=`<div class=card><h3>Anggaran vs Realisasi</h3><div class=cf>${ring(pa,gClass(pa),pa+'%')}<div class=cfb><b class=bgt>${rp(tr)} <small>dari ${rp(tb2)}</small></b><p class=muted style="margin:2px 0 0">${tb2>=tr?`Sisa ${rp(tb2-tr)}`:`Lewat ${rp(tr-tb2)}`} untuk ${ad.length} pos</p></div></div>${ad.map(k=>({k,v:re(k),p:Math.round(re(k)/B[k]*100)})).sort((a,b)=>b.p-a.p).map(x=>`<div class=ag><div class=gh><span>${esc(AK[x.k][1].replace('Beban ',''))}</span><span>${rp(x.v)} / ${rp(B[x.k])}</span></div><div class=hb><i class=g-${gClass(x.p)} style="width:${Math.min(100,x.p)}%"></i></div><small class="${x.p>100?'err':x.p>=80?'wa':'muted'}">${x.p}% · ${x.p>100?'lewat '+rp(x.v-B[x.k]):'sisa '+rp(B[x.k]-x.v)}</small></div>`).join('')}</div>`}
 else h+=`<div class=card><h3>Anggaran</h3><p class=muted>Belum ada anggaran. Tetapkan batas per kategori untuk melihat sisa dan peringatan di sini.</p><button onclick="show('atur')">Atur anggaran</button></div>`;
 /* komposisi pengeluaran */
 const R=rowsM(bulan,isBeb);
 if(R.length){const its=aggr(R,j=>j.akun_debit).map(([a,o],i)=>({k:nm(a).replace('Beban ',''),v:o.t,c:kl(i)}));
  h+=`<div class=card><h3>Ke mana uangnya pergi</h3>${stk(its,T)}${its.slice(0,4).map(x=>fr(x.c,x.k,x.v,pct(x.v,T))).join('')}<button class="lnk" onclick="lapTab('kategori')">Lihat semua kategori ›</button></div>`}
 /* tren */
 const ms=[0,1,2,3,4,5].map(i=>bln(bulan,i-5)),D=ms.map(x=>{const d=mdata(x);return[d.pen,d.beb]}),av=D.reduce((s,d)=>s+d[1],0)/6;
 h+=`<div class=card><h3>Tren 6 bulan</h3>${trenSvg(ms,D)}<p class=muted><span class=lg-ok>■</span> Pendapatan &nbsp;<span class=lg-er>■</span> Beban${av>0&&D[5][1]?` · beban bulan ini ${Math.abs(Math.round((D[5][1]-av)/av*100))}% ${D[5][1]>=av?'di atas':'di bawah'} rata-rata (${rp(Math.round(av))})`:''}</p></div>`;
 return `<div class=lgrid>${h}</div>`}

function tabKeuangan(P,S,pen,beb,A,L,E){
 const I=tot(pen),T=tot(beb),lr=I-T,laba=tot(grp(S,'Pendapatan'))-tot(grp(S,'Beban')),eq=tot(E)+laba,ta=tot(A),tl=tot(L),ok=ta==tl+eq;
 const col=(l,f)=>l.map(([a,v],i)=>fr(f?f:kl(i),nm(a[0]),v,pct(Math.max(0,v),Math.max(1,tot(l.filter(x=>x[1]>0))))));
 const ls=(l)=>l.filter(x=>x[1]>0).map(([a,v],i)=>({k:nm(a[0]),v,c:kl(i)}));
 const lrC=`<div class=card><h3>Laba Rugi · ${lblP(bulan)}</h3><div class=sub>Pendapatan</div>${col(pen,'#15803d').join('')||'<p class=muted>Belum ada.</p>'}<div class=sum><span>Total Pendapatan</span><b>${rp(I)}</b></div><div class=sub>Beban</div>${beb.map(([a,v],i)=>fr(kl(i),nm(a[0]),v,pct(v,T))).join('')||'<p class=muted>Belum ada.</p>'}<div class=sum><span>Total Beban</span><b>${rp(T)}</b></div><div class="sum big2 ${lr<0?'err':'ok'}"><span>Laba (Rugi) Bersih</span><b>${rp(lr)}</b></div>${I?`<p class=muted>Rasio tabungan ${Math.round(lr/I*100)}% dari pendapatan</p>`:''}</div>`;
 const aS=ls(A),pS=ls([...L,...E]);
 const nrC=`<div class=card><h3>Neraca · akhir ${lblP(bulan)}</h3><div class=sub>Aset <b>${rp(ta)}</b></div>${stk(aS,ta)}${A.map(([a,v],i)=>fr(kl(i),nm(a[0]),v)).join('')||'<p class=muted>Belum ada.</p>'}<div class=sub>Liabilitas + Ekuitas <b>${rp(tl+eq)}</b></div>${stk([...L.filter(x=>x[1]>0).map(([a,v],i)=>({k:nm(a[0]),v,c:'#ef4444'})),...E.filter(x=>x[1]>0).map(([a,v])=>({k:nm(a[0]),v,c:'#6366f1'})),{k:'Laba ditahan',v:Math.max(0,laba),c:'#15803d'}],tl+eq)}${L.map(([a,v])=>fr('#ef4444',nm(a[0]),v)).join('')}${E.map(([a,v])=>fr('#6366f1',nm(a[0]),v)).join('')}${fr('#15803d','Laba Ditahan s.d. periode',laba)}${ta?`<p class=muted>Utang ${pct(tl,ta)}% dari aset</p>`:''}<p class="chk ${ok?'ok':'err'}">${ok?'✔ Neraca seimbang':'✘ Neraca TIDAK seimbang (cek data)'}</p></div>`;
 return `<div class=lgrid>${lrC}${nrC}${window.cardAset?window.cardAset():''}</div>`}

function tabJurnal(jr){
 if(!jr.length)return `<div class="card emp"><span class=big>📒</span><h3>Jurnal ${lblP(bulan)} kosong</h3><p class=muted>Belum ada jurnal pada bulan ini.</p></div>`;
 const G={};jr.forEach(j=>(G[j.tanggal]=G[j.tanggal]||[]).push(j));
 const hr=d=>new Date(d+'T00:00:00').toLocaleDateString('id-ID',{weekday:'short',day:'numeric',month:'short'});
 return `<div class=lgrid>${Object.keys(G).sort().reverse().map(d=>`<div class=card><div class=jh><b>${hr(d)}</b><small>${G[d].length} baris · ${rp(sum(G[d]))}</small></div>${G[d].map(j=>`<div class=jr><span>${esc(j.keterangan)}${vTag(j)}${vMeta(j)}<br><small>D ${j.akun_debit} · K ${j.akun_kredit}</small></span><b>${rp(j.jumlah)}</b></div>`).join('')}</div>`).join('')}</div>`}

window.vLaporan=function(){
 const S=hitung(j=>j.tanggal<=bulan+'-31'),P=hitung(j=>j.tanggal.startsWith(bulan));
 const pen=grp(P,'Pendapatan'),beb=grp(P,'Beban'),A=grp(S,'Aset'),L=grp(S,'Liabilitas'),E=grp(S,'Ekuitas');
 const lr=tot(pen)-tot(beb),ta=tot(A),tl=tot(L),jr=K.jurnal.filter(j=>j.tanggal.startsWith(bulan)).sort((a,b)=>a.tanggal<b.tanggal?-1:1);
 if(!SEG.some(s=>s[0]==LT))LT='ringkas';
 const body=LT=='ringkas'?tabRingkas(P,beb,pen):LT=='insight'?window.tabInsight():LT=='kategori'?`<div class=lgrid1>${drillCard()}</div>`:LT=='keuangan'?tabKeuangan(P,S,pen,beb,A,L,E):tabJurnal(jr);
 const hero=`<div class=hero><small>Laba (Rugi) Bersih · ${lblP(bulan)}</small><b class=big>${rp(lr)}</b><div class=stats><div><small>Pendapatan</small><b>${rp(tot(pen))}</b></div><div><small>Beban</small><b>${rp(tot(beb))}</b></div><div><small>Kekayaan</small><b>${rp(ta-tl)}</b></div></div></div>`;
 return `<div class=lapbar><div class=mnav><button onclick="gantiBulan(-1)" aria-label="Bulan sebelumnya">‹</button><input type=month value="${bulan}" aria-label="Pilih bulan" onchange="bulan=this.value||bulan;show()"><button onclick="gantiBulan(1)" aria-label="Bulan berikutnya">›</button>${bulan!=bln0()?`<button class="now" onclick="bulan=bln0();show()">Bulan ini</button>`:''}</div><div class=seg role=tablist aria-label="Bagian laporan">${SEG.map(([k,l])=>`<button role=tab aria-selected="${k==LT}" class="${k==LT?'on':''}" onclick="lapTab('${k}')">${l}${k=='jurnal'&&jr.length?`<em>${jr.length}</em>`:''}</button>`).join('')}</div></div>${LT=='ringkas'?hero:''}${body}`};

/* geser kiri/kanan untuk pindah bagian laporan */
let tx=0,ty=0,tg=null;
document.addEventListener('touchstart',e=>{tg=e.target;const t=e.touches[0];tx=t.clientX;ty=t.clientY},{passive:true});
document.addEventListener('touchend',e=>{if(typeof tab==='undefined'||tab!='laporan'||!tg||tg.closest('.scroll,input,textarea,select,.seg,.mb'))return;
 const t=e.changedTouches[0],dx=t.clientX-tx,dy=t.clientY-ty;if(Math.abs(dx)<80||Math.abs(dy)>Math.abs(dx)*.5)return;
 const i=SEG.findIndex(s=>s[0]==LT),n=SEG[i+(dx<0?1:-1)];if(n)lapTab(n[0])},{passive:true});

/* ---------- Pembaruan & pasang aplikasi ---------- */
let dip=null,updAda=false;
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();dip=e;if(tab=='kelola')show()});
addEventListener('appinstalled',()=>{dip=null;toast('Aplikasi terpasang ✓');if(tab=='kelola')show()});
const swV=t=>(String(t).match(/V\s*=\s*'([^']+)'/)||[])[1]||'';
async function lokalV(){try{return((await caches.keys())[0])||''}catch(e){return ''}}
async function remoteV(){try{const r=await fetch('sw.js?cek='+Date.now(),{cache:'no-store'});return r.ok?swV(await r.text()):''}catch(e){return ''}}
window.appInfo=async()=>{const l=await lokalV(),r=await remoteV();updAda=!!(l&&r&&l!=r);return{l,r}};
window.muatBaru=async()=>{toast('Memperbarui…');try{if('serviceWorker'in navigator){const rg=await navigator.serviceWorker.getRegistrations();await Promise.all(rg.map(x=>x.unregister()))}if(window.caches){const k=await caches.keys();await Promise.all(k.map(x=>caches.delete(x)))}}catch(e){}
 location.replace(location.pathname+'?u='+Date.now()+location.hash)};
window.cekUpdate=async()=>{toast('Memeriksa pembaruan…');const{l,r}=await appInfo();
 if(!r){ask('Tidak bisa memeriksa versi terbaru (offline atau file lokal). Muat ulang paksa untuk mengambil file terbaru? Data Anda tetap aman.',muatBaru,0,'Muat ulang');return}
 if(l&&l!=r)ask('Versi baru tersedia ('+r+'). Perbarui sekarang? Data Anda tetap aman.',muatBaru,0,'Perbarui');
 else ask('Aplikasi sudah versi terbaru'+(r?' ('+r+')':'')+'. Kalau tampilan di web masih lama, muat ulang paksa sekarang?',muatBaru,0,'Muat ulang paksa')};
window.pasangApp=()=>{
 if(standalone())return info('Aplikasi sudah terpasang dan sedang dibuka sebagai aplikasi.');
 if(dip){const p=dip;dip=null;p.prompt();p.userChoice.finally(()=>{if(tab=='kelola')show()});return}
 const ios=/iphone|ipad|ipod/i.test(navigator.userAgent);
 info(ios?'Di iPhone/iPad: buka lewat Safari, ketuk tombol Bagikan (kotak dengan panah ke atas), lalu pilih "Tambah ke Layar Utama".':'Buka menu browser (⋮ atau ⋯), lalu pilih "Instal aplikasi" atau "Tambahkan ke layar utama". Jika menunya tidak ada, buka lewat Chrome/Edge dengan alamat https.')};
window.appTiles=()=>{const T=(fn,ic,j,sub,pill)=>`<button class=tile onclick="${fn}"><span class=ti>${ic}</span><span class=tx><b>${j}</b><small>${sub}</small></span>${pill||''}<span class=ch>›</span></button>`;
 return `<div class=sec>Aplikasi</div>`+T('cekUpdate()','⬆️','Perbarui aplikasi',updAda?'Versi baru tersedia, ketuk untuk memperbarui':'Periksa dan muat versi terbaru dari web',updAda?'<span class="pill s-baru">baru</span>':'')+T('pasangApp()','📲','Pasang ke ponsel',standalone()?'Sudah terpasang':(dip?'Tambahkan ke layar utama':'Cara menambahkan ke layar utama'),standalone()?'<span class="pill s-selesai">terpasang</span>':'')};
setTimeout(()=>appInfo().then(()=>{if(updAda){toast('Pembaruan tersedia: buka Kelola › Perbarui aplikasi');if(tab=='kelola')show()}}),2500);
})();
