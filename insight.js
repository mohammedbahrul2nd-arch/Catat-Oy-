/* Catat Oy! — tab Laporan › Insight. Semua dihitung lokal dari jurnal; tanpa AI. */
(function(){
if(typeof K==='undefined'||typeof hitung==='undefined')return;
const sum=R=>R.reduce((s,j)=>s+j.jumlah,0),isB=j=>AK[j.akun_debit]&&AK[j.akun_debit][2]=='Beban'&&j.akun_debit!='5-196';
const sg=n=>{const a=Math.abs(n),s=n<0?'-':'';return s+(a>=1e9?(a/1e9).toFixed(1).replace('.',',')+' M':a>=1e6?(a/1e6).toFixed(a>=1e7?0:1).replace('.',',')+' jt':a>=1e3?Math.round(a/1e3)+' rb':a)};
const HR=['Min','Sen','Sel','Rab','Kam','Jum','Sab'],dow=d=>new Date(d+'T00:00:00Z').getUTCDay();
const dim=m=>new Date(Date.UTC(+m.slice(0,4),+m.slice(5,7),0)).getUTCDate();
const bar=(p,c)=>`<div style="height:8px;border-radius:4px;background:var(--line);overflow:hidden"><i style="display:block;height:100%;width:${Math.max(2,Math.min(100,p))}%;background:${c||'var(--p)'};border-radius:4px"></i></div>`;
const row=(a,b,p,t,c)=>`<div style="margin:9px 0"><div class=gh><span>${a}</span><b>${b}</b></div>${p==null?'':bar(p,c)}${t?`<small class=muted>${t}</small>`:''}</div>`;
const kosong=t=>`<p class=muted>${t}</p>`;
const pad=n=>String(n).padStart(2,'0'),pc=(a,b)=>b>0?Math.round((a-b)/b*100):null;
const PL=['#0f766e','#f59e0b','#6366f1','#ec4899','#06b6d4','#84cc16','#f97316','#8b5cf6'];
const BNM=['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'],BLN=['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
const blbl=b=>BLN[+b.slice(5,7)-1]+' '+b.slice(0,4);
/* v20: "hari ini" untuk bulan yang sedang dilihat. Bulan berjalan = hari ini; bulan lampau = akhir bulan; bulan di masa depan (mis. data uji) = tanggal jurnal terakhir bulan itu.
   Sebelumnya semua hitungan memakai hariIni() sungguhan, sehingga data bertanggal setelah hari ini (atau bulan yang dilihat bukan bulan ini) menghasilkan pembagi 0. */
const tglAcuan=(b)=>{b=b||bulan;const now=hariIni(),nb=now.slice(0,7),akhir=b+'-'+pad(dim(b));
 if(b==nb)return now;if(b<nb)return akhir;
 const L=K.jurnal.filter(j=>j.tanggal.startsWith(b)).map(j=>j.tanggal).sort();return L.length?L[L.length-1]:akhir};
const bebM=m=>K.jurnal.filter(j=>j.tanggal.startsWith(m)&&isB(j));
const harian=(R,D)=>{const a=Array(D+1).fill(0);R.forEach(j=>{a[+j.tanggal.slice(8)]+=j.jumlah});return a};
const terbaru=()=>{const L=K.jurnal.map(j=>j.tanggal.slice(0,7)).sort();return L.length?L[L.length-1]:''};
const medT=a=>{const s=a.slice().sort((x,y)=>x-y),n=s.length;return n?(n%2?s[(n-1)/2]:(s[n/2-1]+s[n/2])/2):0};

function insProyeksi(){const now=hariIni().slice(0,7),R=K.jurnal.filter(j=>j.tanggal.startsWith(bulan)&&isB(j)),T=sum(R),D=dim(bulan);
 const cur=bulan==now,hari=cur?+hariIni().slice(8):D,sisaH=Math.max(0,D-hari),rata=hari?T/hari:0,proy=Math.round(rata*D);
 const B=Object.keys(K.budget||{}).reduce((s,k)=>s+(K.budget[k]>0?K.budget[k]:0),0);
 const pv=K.jurnal.filter(j=>j.tanggal.startsWith(bln(bulan,-1))&&isB(j));
 let h=`<div class=card><h3>Laju belanja</h3>`;
 if(!T)return h+kosong('Belum ada pengeluaran di bulan ini.')+'</div>';
 h+=row('Rata-rata per hari',rp(Math.round(rata)),null)+(cur&&hari>=5?row('Perkiraan akhir bulan',rp(proy),B?proy/B*100:(sum(pv)?proy/sum(pv)*100:null),B?'dibanding anggaran':'dibanding bulan lalu'):'');
 if(cur&&hari<5)h+=kosong('Perkiraan akhir bulan muncul setelah tanggal 5 (data masih terlalu sedikit).');
 else if(cur&&B){const j=Math.floor((B-T)/Math.max(1,sisaH));h+=`<p class="${proy>B?'err':'ok'}">${proy>B?'Dengan laju ini melewati anggaran '+rp(proy-B):'Aman terhadap anggaran '+rp(B)}</p><p class=muted>${B>T?'Jatah aman per hari sampai akhir bulan: <b>'+rp(j)+'</b> ('+sisaH+' hari lagi)':'Anggaran bulan ini sudah terlampaui.'}</p>`}
 else if(cur&&sum(pv))h+=`<p class=muted>Bulan lalu total ${rp(sum(pv))}; proyeksi ${proy>sum(pv)?'lebih tinggi':'lebih rendah'} ${Math.abs(Math.round((proy-sum(pv))/sum(pv)*100))}%.</p>`;
 return h+'</div>'}

/* statistik hari dalam seminggu: rata-rata belanja per hari kalender (hari tanpa belanja tetap dihitung 0) */
function statHari(){const ms=[0,1,2].map(i=>bln(bulan,-i)),ac=tglAcuan(),all=K.jurnal.map(j=>j.tanggal).sort(),awal=ms[2]+'-01',mulai=all.length&&all[0]>awal?all[0]:awal;
 const R=K.jurnal.filter(j=>isB(j)&&j.tanggal>=mulai&&j.tanggal<=ac&&ms.some(m=>j.tanggal.startsWith(m)));
 if(R.length<5)return null;
 const t=Array(7).fill(0),n=Array(7).fill(0),h=Array(7).fill(0),seen=new Set();
 R.forEach(j=>{t[dow(j.tanggal)]+=j.jumlah;seen.add(j.tanggal)});
 ms.forEach(m=>{for(let d=1;d<=dim(m);d++){const s=m+'-'+pad(d);if(s>=mulai&&s<=ac)n[dow(s)]++}});
 seen.forEach(s=>h[dow(s)]++);
 const av=t.map((v,i)=>n[i]?v/n[i]:0),tot=sum(R),hari=n.reduce((x,y)=>x+y,0),rata=hari?tot/hari:0,mx=Math.max(...av),top=av.indexOf(mx);
 const pos=av.map((v,i)=>[v,i]).filter(x=>n[x[1]]).sort((x,y)=>x[0]-y[0]),low=pos.length?pos[0][1]:top;
 const we=[0,6],wk=[1,2,3,4,5],ave=a=>{const T=a.reduce((x,i)=>x+t[i],0),N=a.reduce((x,i)=>x+n[i],0);return N?T/N:0};
 return{av,n,h,top,low,mx,rata,tot,hari,we:ave(we),wk:ave(wk),mulai,ac,ms}}
function insHari(){const S=statHari();
 if(!S)return `<div class=card><h3>Hari paling boros</h3><p class=muted>Butuh minimal 5 transaksi pengeluaran dalam 3 bulan yang berakhir di ${blbl(bulan)} (atau sampai tanggal terakhir yang tercatat). Terus catat; grafik muncul otomatis.</p></div>`;
 const idx=[1,2,3,4,5,6,0],{av,top,low,mx,rata}=S,sel=window.__hr==null?top:window.__hr;
 const w=330,h=150,pl=4,pt=22,pb=22,bw=(w-2*pl)/7,iw=bw*.62,ih=h-pt-pb;
 const bars=idx.map((i,k)=>{const x=pl+k*bw+(bw-iw)/2,bh=mx>0?Math.max(av[i]>0?3:1,av[i]/mx*ih):1,y=pt+ih-bh,isT=i==top,isS=i==sel;
  return `<g onclick="window.__hr=${i};show('laporan')" style="cursor:pointer"><rect x=${pl+k*bw} y=0 width=${bw} height=${h} fill=transparent />
  <rect x=${x} y=${y} width=${iw} height=${bh} rx=5 fill="${isT?'var(--p)':'var(--pt)'}" ${isS?'stroke="var(--p)" stroke-width=2':''}><title>${HR[i]}: rata-rata ${rp(Math.round(av[i]))} per hari</title></rect>
  <text x=${x+iw/2} y=${y-5} text-anchor=middle font-size=10.5 font-weight=${isS?700:500} fill="var(--t)">${sg(av[i])}</text>
  <text x=${x+iw/2} y=${h-6} text-anchor=middle font-size=11.5 font-weight=${isS?800:500} fill="${isS?'var(--p)':'var(--m)'}">${HR[i]}</text></g>`}).join('');
 const rl=pt+ih-(rata/mx)*ih,garis=mx>0?`<line x1=${pl} x2=${w-pl} y1=${rl} y2=${rl} stroke="var(--m)" stroke-dasharray="3 3" stroke-width=1 opacity=.7 /><text x=${w-pl} y=${rl-3} text-anchor=end font-size=9.5 fill="var(--m)">rata-rata ${sg(rata)}</text>`:'';
 const diff=pc(av[sel],rata);
 const ratio=S.wk>0?Math.round((S.we-S.wk)/S.wk*100):null;
 return `<div class=card><h3>Hari paling boros</h3><svg viewBox="0 0 ${w} ${h}" style="width:100%;display:block" role=img aria-label="Rata-rata pengeluaran per hari dalam seminggu">${garis}${bars}</svg>
 <div class=hint><b>${HR[sel]}</b>: rata-rata ${rp(Math.round(av[sel]))} per hari${diff==null?'':` · ${diff>=0?'<span class=err>'+diff+'% di atas</span>':'<span class=ok>'+Math.abs(diff)+'% di bawah'+'</span>'} rata-rata harian`} · belanja di ${S.h[sel]} dari ${S.n[sel]} ${HR[sel]}</div>
 <p class=muted>Rata-rata per hari kalender (hari tanpa belanja dihitung nol), ${S.ms[2]==S.ms[0]?'':lbl3(S.mulai)+' – '}${lbl3(S.ac)}. Tertinggi <b>${HR[top]}</b>, terendah <b>${HR[low]}</b>.${ratio==null?'':` Rata-rata ${Math.abs(ratio)}% ${ratio>=0?'lebih boros':'lebih hemat'} di akhir pekan dibanding hari kerja.`} Ketuk batang untuk detail.</p></div>`}
const lbl3=d=>(+d.slice(8))+' '+BNM[+d.slice(5,7)-1]+' '+d.slice(2,4);

function insKalender(){const R=K.jurnal.filter(j=>j.tanggal.startsWith(bulan)&&isB(j));if(!R.length)return '';
 const m={};R.forEach(j=>m[j.tanggal]=(m[j.tanggal]||0)+j.jumlah);const mx=Math.max(...Object.values(m)),D=dim(bulan),off=(dow(bulan+'-01')+6)%7;
 let c='';for(let i=0;i<off;i++)c+='<i></i>';
 for(let d=1;d<=D;d++){const s=bulan+'-'+String(d).padStart(2,'0'),v=m[s]||0,a=v?.18+.82*v/mx:0;c+=`<b title="${s}: ${rp(v)}" style="display:block;aspect-ratio:1;border-radius:6px;font-size:11px;font-weight:500;display:flex;align-items:center;justify-content:center;background:${v?`color-mix(in srgb,var(--p) ${Math.round(a*100)}%,var(--c))`:'var(--bg2)'};color:${a>.55?'#fff':'var(--m)'}">${d}</b>`}
 const top=Object.entries(m).sort((a,b)=>b[1]-a[1])[0];
 return `<div class=card><h3>Kalender belanja</h3><div style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px;text-align:center"><small class=muted>Sen</small><small class=muted>Sel</small><small class=muted>Rab</small><small class=muted>Kam</small><small class=muted>Jum</small><small class=muted>Sab</small><small class=muted>Min</small>${c}</div><p class=muted>Makin pekat makin besar. Hari tertinggi: <b>${+top[0].slice(8)}</b> (${rp(top[1])}). ${Object.keys(m).length} dari ${D} hari ada pengeluaran.</p></div>`}

function insTop(f,judul,ik,kosongT){const R=K.jurnal.filter(j=>isB(j)&&f(j)),M={};
 const pakai=R.filter(j=>j.tanggal.startsWith(bulan)).length?R.filter(j=>j.tanggal.startsWith(bulan)):R,lbl=pakai===R?'semua waktu':bulan;
 pakai.forEach(j=>{const o=M[f(j)]=M[f(j)]||{t:0,n:0};o.t+=j.jumlah;o.n++});
 const L=Object.entries(M).sort((a,b)=>b[1].t-a[1].t).slice(0,5),mx=L.length?L[0][1].t:1;
 return `<div class=card><h3>${judul}</h3>${L.length?L.map(([k,o])=>row(ik+' '+esc(k)+' <small class=muted>· '+o.n+'x</small>',rp(o.t),o.t/mx*100)).join('')+`<p class=muted>Periode: ${lbl}.</p>`:kosong(kosongT)}</div>`}

function insRutin(){const M={};K.jurnal.filter(isB).forEach(j=>{const k=(j.merek||j.item||j.keterangan).toLowerCase()+'|'+j.akun_debit;(M[k]=M[k]||{n:j.merek||j.item||j.keterangan,r:[]}).r.push(j)});
 const out=[];Object.values(M).forEach(o=>{const ms=[...new Set(o.r.map(j=>j.tanggal.slice(0,7)))].sort();if(ms.length<3)return;
  const jm=ms.map(m=>sum(o.r.filter(j=>j.tanggal.startsWith(m)))),md=medT(jm);if(md<10000||jm.filter(v=>Math.abs(v-md)<=md*.2).length<Math.min(3,ms.length))return;
  const gaps=[];for(let i=1;i<ms.length;i++)gaps.push((+ms[i].slice(0,4)-+ms[i-1].slice(0,4))*12+(+ms[i].slice(5,7)-+ms[i-1].slice(5,7)));if(gaps.filter(g=>g==1).length<gaps.length*.7)return;
  const tg=o.r.map(j=>j.tanggal).sort(),dd=Math.round(medT(o.r.map(j=>+j.tanggal.slice(8))));out.push({n:o.n,v:md,hari:dd,last:tg[tg.length-1].slice(0,7)})});
 if(!out.length)return '';out.sort((a,b)=>b.v-a.v);const T=out.reduce((s,x)=>s+x.v,0);
 return `<div class=card><h3>Langganan & tagihan rutin</h3>${out.slice(0,8).map(x=>row(esc(x.n)+' <small class=muted>· tiap tgl '+x.hari+'</small>',rp(x.v),x.v/out[0].v*100)).join('')}<p class=muted>Terdeteksi otomatis (muncul ≥3 bulan berturut-turut dengan nominal mirip). Komitmen bulanan ±<b>${rp(T)}</b>.</p></div>`}

function insKecil(){const R=K.jurnal.filter(j=>j.tanggal.startsWith(bulan)&&isB(j)),k=R.filter(j=>j.jumlah<30000);if(k.length<3)return '';
 const T=sum(R),t=sum(k),M={};k.forEach(j=>{const n=j.item||j.keterangan;M[n]=(M[n]||0)+j.jumlah});const top=Object.entries(M).sort((a,b)=>b[1]-a[1]).slice(0,3);
 return `<div class=card><h3>Jajan kecil</h3><p><b>${k.length}</b> transaksi di bawah Rp30.000 = <b>${rp(t)}</b> (${Math.round(t/T*100)}% dari pengeluaran)</p>${top.map(([n,v])=>row(esc(n),rp(v),v/top[0][1]*100)).join('')}<p class=muted>Receh yang terlihat sepele, tapi jumlahnya sering mengejutkan.</p></div>`}

function insTakBiasa(){const now=K.jurnal.filter(j=>j.tanggal.startsWith(bulan)&&isB(j)),ref=K.jurnal.filter(j=>isB(j)&&j.tanggal<bulan+'-01'&&j.tanggal>=bln(bulan,-3)+'-01');
 const out=[];now.forEach(j=>{const r=ref.filter(x=>x.akun_debit==j.akun_debit).map(x=>x.jumlah);if(r.length<4)return;const md=medT(r);if(j.jumlah>=100000&&j.jumlah>=md*3)out.push({j,md})});
 if(!out.length)return '';return `<div class=card><h3>Transaksi tak biasa</h3>${out.sort((a,b)=>b.j.jumlah-a.j.jumlah).slice(0,4).map(({j,md})=>row(esc(j.keterangan)+' <small class=muted>· '+j.tanggal.slice(5)+'</small>',rp(j.jumlah),null)+`<small class=muted>${Math.round(j.jumlah/md)}× tipikal ${esc(nm(j.akun_debit).replace('Beban ',''))} (±${rp(Math.round(md))})</small>`).join('')}</div>`}

function insKekayaan(){const ms=[0,1,2,3,4,5].map(i=>bln(bulan,i-5)),W=ms.map(m=>{const S=hitung(j=>j.tanggal<=m+'-31');return tot(grp(S,'Aset'))-tot(grp(S,'Liabilitas'))});
 if(!K.jurnal.length)return '';const mn=Math.min(...W,0),mx=Math.max(...W,1),w=320,h=110,pl=20,x=i=>pl+i*(w-2*pl)/5,y=v=>10+(h-30)*(1-(v-mn)/((mx-mn)||1));
 const pts=W.map((v,i)=>x(i)+','+y(v)).join(' '),BN=['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
 const liq=['1-100','1-105','1-110','1-111','1-112','1-113','1-114','1-120','1-121','1-122'],S=hitung(j=>j.tanggal<=tglAcuan()),likuid=liq.reduce((s,a)=>s+bal(S,AK[a]),0);
 const ac=tglAcuan(),r90=K.jurnal.filter(j=>isB(j)&&j.tanggal>addM(ac,-3)&&j.tanggal<=ac),perH=sum(r90)/90,run=perH>0?Math.floor(Math.max(0,likuid)/perH):0;
 return `<div class=card><h3>Kekayaan bersih</h3><svg viewBox="0 0 ${w} ${h}" style="width:100%" role=img aria-label="Kekayaan bersih 6 bulan"><polyline points="${pts}" fill=none stroke="var(--p)" stroke-width=2 stroke-linejoin=round stroke-linecap=round />${W.map((v,i)=>`<circle cx=${x(i)} cy=${y(v)} r=4 fill="var(--p)" stroke="var(--c)" stroke-width=2><title>${BN[+ms[i].slice(5,7)-1]}: ${rp(v)}</title></circle>`).join('')}${W.map((v,i)=>i==5||i==0?`<text x=${x(i)} y=${y(v)-9} text-anchor=${i?'end':'start'} font-size=11 fill="var(--t)">${sg(v)}</text>`:'').join('')}${ms.map((m,i)=>`<text x=${x(i)} y=${h-4} text-anchor=middle font-size=10 fill="var(--m)">${BN[+m.slice(5,7)-1]}</text>`).join('')}</svg>
 <p class=muted>Aset − liabilitas per akhir bulan. ${W[5]>=W[0]?'Naik':'Turun'} <b>${rp(Math.abs(W[5]-W[0]))}</b> dalam 6 bulan.</p>${perH>0?`<p>Dana tunai & bank per ${lbl3(ac)} <b>${rp(likuid)}</b> cukup ${run>365?'<b>lebih dari setahun</b>':'±<b>'+run+' hari</b>'} pada laju belanja 3 bulan terakhir (${rp(Math.round(perH))}/hari).</p>`:''}</div>`}

/* ===== v20: kartu baru ===== */
const spark=(pts,w,h,col)=>`<polyline points="${pts.map(p=>p.join(',')).join(' ')}" fill=none stroke="${col}" stroke-width=2.2 stroke-linejoin=round stroke-linecap=round />`;
const stack=(L,T)=>`<div style="display:flex;height:12px;border-radius:99px;overflow:hidden;gap:2px;margin:6px 0 4px" role=img aria-label="Komposisi">${L.map((x,i)=>`<i style="flex:${Math.max(0.0001,x.v)};background:${x.c||PL[i%PL.length]}" title="${esc(x.k)}: ${rp(x.v)}"></i>`).join('')}</div>`;
const lrow=(c,k,v,sub)=>`<div style="display:grid;grid-template-columns:12px 1fr auto;gap:2px 10px;align-items:center;padding:6px 2px;font-size:14px"><i style="width:12px;height:12px;border-radius:4px;background:${c}"></i><span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${k}</span><b style="font-weight:600">${v}</b>${sub?`<small style="grid-column:2/4;margin-top:-3px">${sub}</small>`:''}</div>`;

function statKum(){const cur=bulan,prv=bln(bulan,-1),D=dim(cur),Dp=dim(prv),ac=tglAcuan(),dA=ac.startsWith(cur)?+ac.slice(8):D;
 const a=harian(bebM(cur),D),b=harian(bebM(prv),Dp);let c=0,p=0;const ca=[],cb=[];
 for(let d=1;d<=D;d++){c+=a[d]||0;if(d<=dA)ca.push(c)}for(let d=1;d<=Dp;d++){p+=b[d]||0;cb.push(p)}
 return{ca,cb,dA,D,Dp,sekarang:ca.length?ca[ca.length-1]:0,lalu:cb.length?cb[Math.min(dA,Dp)-1]:0,totLalu:p,totNow:c}}
function insKum(){const S=statKum();if(!S.totNow&&!S.totLalu)return '';
 const w=330,h=150,pl=40,pr=10,pt=14,pb=22,iw=w-pl-pr,ih=h-pt-pb,N=Math.max(S.D,S.Dp),mx=Math.max(1,...S.ca,...S.cb),X=d=>pl+(d-1)/(N-1)*iw,Y=v=>pt+ih*(1-v/mx);
 const g=[0,.5,1].map(f=>`<line x1=${pl} x2=${w-pr} y1=${Y(mx*f)} y2=${Y(mx*f)} stroke="var(--line)" /><text x=${pl-5} y=${Y(mx*f)+3} text-anchor=end font-size=9.5 fill="var(--m)">${sg(mx*f)}</text>`).join('');
 const xs=[1,8,15,22,N].filter((v,i,a)=>a.indexOf(v)==i).map(d=>`<text x=${X(d)} y=${h-6} text-anchor=middle font-size=10 fill="var(--m)">${d}</text>`).join('');
 const lb=S.cb.map((v,i)=>[X(i+1),Y(v)]),ln=S.ca.map((v,i)=>[X(i+1),Y(v)]);
 const area=ln.length>1?`<polygon points="${ln[0][0]},${Y(0)} ${ln.map(p=>p.join(',')).join(' ')} ${ln[ln.length-1][0]},${Y(0)}" fill="var(--p)" opacity=.12 />`:'';
 const e=ln[ln.length-1],d=pc(S.sekarang,S.lalu);
 return `<div class=card><h3>Belanja kumulatif</h3><svg viewBox="0 0 ${w} ${h}" style="width:100%;display:block" role=img aria-label="Pengeluaran kumulatif bulan ini dibanding bulan lalu">${g}${xs}${lb.length>1?spark(lb,w,h,'var(--m)').replace('stroke-width=2.2','stroke-width=1.8 stroke-dasharray="4 4" opacity=.8'):''}${area}${ln.length?spark(ln,w,h,'var(--p)'):''}${e?`<circle cx=${e[0]} cy=${e[1]} r=4.5 fill="var(--p)" stroke="var(--c)" stroke-width=2 />`:''}</svg>
 <p class=muted><span style="color:var(--p)">━</span> ${BLN[+bulan.slice(5,7)-1]} &nbsp;<span>┅</span> ${BLN[+bln(bulan,-1).slice(5,7)-1]}</p>
 <p>Sampai tgl <b>${S.dA}</b>: <b>${rp(S.sekarang)}</b>${S.totLalu?` dibanding <b>${rp(S.lalu)}</b> bulan lalu${d==null?'':` (<span class="${d>0?'err':'ok'}">${d>0?'+':''}${d}%</span>)`}`:''}.</p></div>`}

function insMinggu(){const R=bebM(bulan);if(R.length<3)return '';const D=dim(bulan),ac=tglAcuan(),dA=ac.startsWith(bulan)?+ac.slice(8):D,a=harian(R,D),W=[[1,7],[8,14],[15,21],[22,28],[29,D]].filter(x=>x[0]<=D);
 const T=W.map(([x,y])=>{let t=0;for(let d=x;d<=y;d++)t+=a[d]||0;return{t,x,y,n:Math.max(0,Math.min(y,dA)-x+1),full:y<=dA}}),mx=Math.max(1,...T.map(x=>x.t)),top=T.findIndex(x=>x.t==Math.max(...T.map(x=>x.t)));
 const w=330,h=130,pt=20,pb=24,bw=(w-8)/T.length,iw=Math.min(44,bw*.6),ih=h-pt-pb;
 return `<div class=card><h3>Belanja per minggu</h3><svg viewBox="0 0 ${w} ${h}" style="width:100%;display:block" role=img aria-label="Pengeluaran per minggu">${T.map((x,i)=>{const bh=Math.max(x.t?3:1,x.t/mx*ih),cx=4+i*bw+bw/2;return `<rect x=${cx-iw/2} y=${pt+ih-bh} width=${iw} height=${bh} rx=5 fill="${i==top?'var(--p)':'var(--pt)'}" ${x.full||x.n<=0?'':'stroke-dasharray="3 3" stroke="var(--p)"'}><title>Tgl ${x.x}–${x.y}: ${rp(x.t)}</title></rect><text x=${cx} y=${pt+ih-bh-5} text-anchor=middle font-size=10.5 fill="var(--t)">${x.n>0?sg(x.t):'–'}</text><text x=${cx} y=${h-9} text-anchor=middle font-size=10.5 fill="var(--m)">${x.x}–${x.y}</text>`}).join('')}</svg>
 <p class=muted>Minggu paling boros: tgl <b>${T[top].x}–${T[top].y}</b> (${rp(T[top].t)}). ${T[0].t>=T[T.length-1].t*1.2&&T.length>3?'Pengeluaran cenderung besar di awal bulan.':T[T.length-2]&&T[T.length-2].t>T[0].t*1.2?'Pengeluaran cenderung membesar menjelang akhir bulan.':''}${T.some(x=>x.n>0&&!x.full)?' Batang putus-putus: minggu belum selesai.':''}</p></div>`}

function insNaikTurun(){const cur=bebM(bulan),prv=bebM(bln(bulan,-1));if(!cur.length||!prv.length)return '';
 const A={},B={};cur.forEach(j=>A[j.akun_debit]=(A[j.akun_debit]||0)+j.jumlah);prv.forEach(j=>B[j.akun_debit]=(B[j.akun_debit]||0)+j.jumlah);
 const L=[...new Set([...Object.keys(A),...Object.keys(B)])].map(k=>({k,d:(A[k]||0)-(B[k]||0),a:A[k]||0,b:B[k]||0})).filter(x=>Math.abs(x.d)>=1000);
 const up=L.filter(x=>x.d>0).sort((x,y)=>y.d-x.d).slice(0,3),dn=L.filter(x=>x.d<0).sort((x,y)=>x.d-y.d).slice(0,3),mx=Math.max(1,...[...up,...dn].map(x=>Math.abs(x.d)));
 if(!up.length&&!dn.length)return '';
 const r=(x,bad)=>row((bad?'▲ ':'▼ ')+esc(nm(x.k).replace('Beban ',''))+` <small class=muted>· ${rp(x.b)} → ${rp(x.a)}</small>`,`<span class="${bad?'err':'ok'}">${bad?'+':'-'}${rp(Math.abs(x.d))}</span>`,Math.abs(x.d)/mx*100,'',bad?'var(--er)':'var(--ok)');
 return `<div class=card><h3>Kategori naik &amp; turun</h3><p class=muted style="margin-top:-6px">${blbl(bulan)} dibanding ${blbl(bln(bulan,-1))}</p>${up.length?`<div class=sub2>Paling naik</div>${up.map(x=>r(x,1)).join('')}`:''}${dn.length?`<div class=sub2>Paling turun</div>${dn.map(x=>r(x,0)).join('')}`:''}</div>`}

function insSumber(){const R=bebM(bulan);if(!R.length)return '';const L=aggr(R,j=>j.akun_kredit).map(([k,o],i)=>({k:nm(k),v:o.t,n:o.n,c:PL[i%PL.length]})),T=sum(R);
 const kk=L.find(x=>/kartu|paylater/i.test(x.k));
 return `<div class=card><h3>Dibayar pakai apa</h3>${stack(L,T)}${L.slice(0,6).map(x=>lrow(x.c,esc(x.k),rp(x.v),Math.round(x.v/T*100)+'% · '+x.n+' transaksi')).join('')}${kk&&kk.v/T>=.25?`<p class=muted>Sebagian besar belanja (${Math.round(kk.v/T*100)}%) lewat kartu/paylater: pastikan tagihannya masuk rencana kas.</p>`:''}</div>`}

function insTerbesar(){const R=bebM(bulan).sort((a,b)=>b.jumlah-a.jumlah).slice(0,5);if(R.length<3)return '';const T=sum(bebM(bulan));
 return `<div class=card><h3>Pengeluaran terbesar</h3>${R.map(j=>row(esc(j.keterangan.replace(/\s*\?$/,''))+` <small class=muted>· tgl ${+j.tanggal.slice(8)} · ${esc(nm(j.akun_debit).replace('Beban ',''))}</small>`,rp(j.jumlah),j.jumlah/R[0].jumlah*100)).join('')}<p class=muted>5 transaksi ini = ${Math.round(sum(R)/T*100)}% dari pengeluaran bulan ini.</p></div>`}

function insTabung(){const ms=[0,1,2,3,4,5].map(i=>bln(bulan,i-5)),D=ms.map(m=>{const M=hitung(j=>j.tanggal.startsWith(m));return{m,p:tot(grp(M,'Pendapatan')),b:tot(grp(M,'Beban'))}});
 if(!D.some(x=>x.p||x.b))return '';const rate=D.map(x=>x.p>0?Math.round((x.p-x.b)/x.p*100):null),ok=rate.filter(v=>v!=null);
 const w=330,h=140,pt=18,pb=22,bw=(w-8)/6,iw=Math.min(34,bw*.6),lo=Math.min(0,...ok),hi=Math.max(10,...ok),ih=h-pt-pb,Y=v=>pt+ih*(1-(v-lo)/(hi-lo)),z=Y(0);
 const avg=ok.length?Math.round(ok.reduce((x,y)=>x+y,0)/ok.length):null;
 return `<div class=card><h3>Rasio tabungan</h3><svg viewBox="0 0 ${w} ${h}" style="width:100%;display:block" role=img aria-label="Persentase pendapatan yang tersisa per bulan"><line x1=4 x2=${w-4} y1=${z} y2=${z} stroke="var(--line)" />${D.map((x,i)=>{const v=rate[i],cx=4+i*bw+bw/2;if(v==null)return `<text x=${cx} y=${z-4} text-anchor=middle font-size=10 fill="var(--m)">–</text><text x=${cx} y=${h-6} text-anchor=middle font-size=10.5 fill="var(--m)">${BNM[+x.m.slice(5,7)-1]}</text>`;
  const y=Y(Math.max(v,0)),hh=Math.max(2,Math.abs(Y(v)-z));return `<rect x=${cx-iw/2} y=${v>=0?z-hh:z} width=${iw} height=${hh} rx=5 fill="${v>=0?'var(--ok)':'var(--er)'}" opacity=${i==5?1:.6}><title>${blbl(x.m)}: pendapatan ${rp(x.p)}, beban ${rp(x.b)}</title></rect><text x=${cx} y=${v>=0?z-hh-4:z+hh+11} text-anchor=middle font-size=10.5 font-weight=${i==5?700:500} fill="var(--t)">${v}%</text><text x=${cx} y=${h-6} text-anchor=middle font-size=10.5 fill="${i==5?'var(--p)':'var(--m)'}">${BNM[+x.m.slice(5,7)-1]}</text>`}).join('')}</svg>
 <p class=muted>Bagian pendapatan yang tersisa setelah beban (≥20% umumnya sehat).${avg==null?'':` Rata-rata <b class="${avg>=20?'ok':avg<0?'err':''}">${avg}%</b>.`} Bulan tanpa pendapatan tercatat ditandai –.</p></div>`}

function insKewajiban(){const S=hitung(j=>j.tanggal<=bulan+'-31'),L=grp(S,'Liabilitas').filter(x=>x[1]>0),utang=L.reduce((s,x)=>s+x[1],0),piu=Math.max(0,bal(S,AK['1-130']||['1-130','','Aset'])),
  cic=(K.cicilan||[]).filter(c=>c.paid<c.tenor&&c.mulai<=bulan+'-31');
 if(!utang&&!piu&&!cic.length)return `<div class=card><h3>Kewajiban</h3><p class=muted>Tidak ada utang, piutang, atau cicilan aktif per akhir ${blbl(bulan)}. 🎉</p></div>`;
 const aset=tot(grp(S,'Aset')),liq=['1-100','1-105','1-110','1-111','1-112','1-113','1-114','1-120','1-121','1-122'].reduce((s,a)=>s+(AK[a]?bal(S,AK[a]):0),0);
 let h=`<div class=card><h3>Kewajiban &amp; cicilan</h3>`;
 if(utang){h+=`<div class=gh><span>Total kewajiban</span><b class=err>${rp(utang)}</b></div>${stack(L.map(([a,v],i)=>({k:nm(a[0]),v,c:['#ef4444','#f97316','#f59e0b','#a16207'][i%4]})),utang)}${L.map(([a,v],i)=>lrow(['#ef4444','#f97316','#f59e0b','#a16207'][i%4],esc(nm(a[0])),rp(v))).join('')}`;
  if(aset>0)h+=`<p class=muted>Setara ${Math.round(utang/aset*100)}% dari total aset${liq>0?`; dana tunai &amp; bank ${liq>=utang?'<b class=ok>cukup</b> menutup seluruhnya':'baru menutup <b class=wa>'+Math.round(liq/utang*100)+'%</b>'}`:''}.</p>`}
 if(piu)h+=`<div class=gh style="margin-top:10px"><span>Piutang (uang di orang lain)</span><b>${rp(piu)}</b></div>`;
 if(cic.length){const per=cic.reduce((s,c)=>s+c.cicil,0);h+=`<div class=sub2>Cicilan berjalan · ${rp(per)}/bulan</div>${cic.map(c=>{const sisa=(c.tenor-c.paid)*c.cicil,nx=addM(c.mulai,c.paid);return row(esc(cicNama(c.nama))+` <small class=muted>· ${c.paid}/${c.tenor} bulan</small>`,rp(sisa),c.paid/c.tenor*100,'berikutnya '+nx+' · '+rp(c.cicil))}).join('')}`}
 return h+'</div>'}

function insTujuan(){const T=K.tabungan||{},ks=Object.keys(T);if(!ks.length)return '';const S=tbHitung(K.jurnal.filter(j=>j.tanggal<=bulan+'-31'));
 const rows=ks.map(k=>{const t=T[k].target||0,v=S['T|'+k]||0;return{k,t,v,p:t?Math.min(100,Math.round(v/t*100)):null,tg:T[k].tenggat}});
 return `<div class=card><h3>Tujuan tabungan</h3>${rows.map(x=>row(esc(x.k)+(x.p!=null?` <small class=muted>· ${x.p}%</small>`:''),rp(x.v)+(x.t?' <small class=muted>/ '+rp(x.t)+'</small>':''),x.p==null?null:x.p,x.t?'Sisa '+rp(Math.max(0,x.t-x.v)):'',x.p>=100?'var(--ok)':'var(--p)')).join('')}<p class=muted>Saldo per akhir ${blbl(bulan)}.${rows.some(x=>x.v<0)?' <span class=err>Ada saldo negatif: periksa penarikan.</span>':''}</p></div>`}

function insAset(){const S=hitung(j=>j.tanggal<=bulan+'-31'),A=grp(S,'Aset').filter(x=>x[1]>0),T=tot(A);if(!T)return '';
 const L=A.map(([a,v],i)=>({k:nm(a[0]),v,c:PL[i%PL.length]})),top=L.slice(0,5);const rest=L.slice(5).reduce((s,x)=>s+x.v,0);if(rest)top.push({k:'Lainnya',v:rest,c:'#94a3b8'});
 return `<div class=card><h3>Komposisi aset</h3>${stack(top,T)}${top.map(x=>lrow(x.c,esc(x.k),rp(x.v),Math.round(x.v/T*100)+'%')).join('')}<p class=muted>Total aset ${rp(T)} per akhir ${blbl(bulan)}.</p></div>`}

function insSorotan(){const it=[],cur=bebM(bulan);if(!cur.length)return '';const K1=statKum(),d=pc(K1.sekarang,K1.lalu);
 if(K1.totLalu&&d!=null)it.push([d>0?'📈':'📉',`Belanja sampai tgl ${K1.dA} <b>${rp(K1.sekarang)}</b>, ${Math.abs(d)}% ${d>0?'lebih tinggi':'lebih rendah'} dari bulan lalu pada titik yang sama.`,d>0?'err':'ok']);
 const A={},B={};cur.forEach(j=>A[j.akun_debit]=(A[j.akun_debit]||0)+j.jumlah);bebM(bln(bulan,-1)).forEach(j=>B[j.akun_debit]=(B[j.akun_debit]||0)+j.jumlah);
 const dk=Object.keys(A).map(k=>({k,d:A[k]-(B[k]||0)})).sort((x,y)=>y.d-x.d)[0];if(dk&&dk.d>=10000&&Object.keys(B).length)it.push(['⚠️',`Kenaikan terbesar: <b>${esc(nm(dk.k).replace('Beban ',''))}</b> (+${rp(dk.d)}).`,'']);
 const top=aggr(cur,j=>j.akun_debit)[0];if(top)it.push(['🏆',`Pos terbesar: <b>${esc(nm(top[0]).replace('Beban ',''))}</b>, ${Math.round(top[1].t/sum(cur)*100)}% dari pengeluaran.`,'']);
 const H=statHari();if(H&&H.mx>0)it.push(['📅',`Hari paling boros: <b>${['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'][H.top]}</b> (rata-rata ${rp(Math.round(H.mx))}).`,'']);
 const M=hitung(j=>j.tanggal.startsWith(bulan)),p=tot(grp(M,'Pendapatan')),b=tot(grp(M,'Beban'));if(p>0){const r=Math.round((p-b)/p*100);it.push([r>=20?'💰':r>=0?'🪙':'🚨',`Sisa pendapatan bulan ini <b class="${r>=20?'ok':r<0?'err':''}">${r}%</b> (${rp(p-b)}).`,'']);}
 if(!it.length)return '';
 return `<div class=card><h3>Sorotan ${BLN[+bulan.slice(5,7)-1]}</h3>${it.slice(0,5).map((x,i,A)=>`<div style="display:flex;gap:10px;align-items:flex-start;padding:7px 0;${i<A.length-1?'border-bottom:1px solid var(--line)':''}"><span style="font-size:18px;line-height:1.3">${x[0]}</span><span style="font-size:14px">${x[1]}</span></div>`).join('')}</div>`}


/* ===== v20: visualisasi baru ===== */
function insArus(){const M=hitung(j=>j.tanggal.startsWith(bulan)),pen=tot(grp(M,'Pendapatan')),R=bebM(bulan);if(pen<=0&&!R.length)return '';
 const L=aggr(R,j=>j.akun_debit).map(([a,o])=>({k:nm(a).replace('Beban ',''),v:o.t})),top=L.slice(0,5),rest=L.slice(5).reduce((x,y)=>x+y.v,0);if(rest)top.push({k:'Lainnya',v:rest});
 const beb=sum(R),sisa=pen-beb,base=Math.max(pen,beb,1);let sisaBar=pen;
 const row=(k,v,l,w,c,sub)=>`<div style="display:grid;grid-template-columns:88px 1fr 54px;gap:8px;align-items:center;margin:7px 0"><span style="font-size:12.5px;line-height:1.15;overflow:hidden;text-overflow:ellipsis">${k}</span><div style="position:relative;height:20px;background:var(--pt);border-radius:7px"><i style="position:absolute;top:0;bottom:0;left:${l/base*100}%;width:${Math.max(1.2,w/base*100)}%;background:${c};border-radius:6px"></i></div><b style="font-size:12.5px;font-weight:600;text-align:right">${v}</b></div>`;
 let h=row('Pendapatan',sg(pen),0,pen,'var(--ok)');
 top.forEach((x,i)=>{sisaBar-=x.v;h+=row(esc(x.k),'−'+sg(x.v),Math.max(0,sisaBar),x.v,PL[(i+1)%PL.length])});
 h+=row('<b>Sisa</b>',(sisa<0?'−':'')+sg(Math.abs(sisa)),sisa>=0?0:0,Math.abs(sisa),sisa>=0?'var(--p)':'var(--er)');
 return `<div class=card><h3>Arus uang ${BLN[+bulan.slice(5,7)-1]}</h3>${h}<p class=muted>${pen>0?`Dari setiap Rp100 pendapatan, <b>Rp${Math.round(beb/pen*100)}</b> habis untuk belanja; ${sisa>=0?'tersisa <b class=ok>Rp'+Math.round(sisa/pen*100)+'</b>':'<b class=err>kurang Rp'+Math.round(-sisa/pen*100)+'</b>'}.`:'Belum ada pendapatan tercatat bulan ini.'} Beban penyusutan (non-tunai) tidak dihitung.</p></div>`}

function insTrenKat(){const ms=[0,1,2,3,4,5].map(i=>bln(bulan,i-5)),T={};
 ms.forEach((m,i)=>bebM(m).forEach(j=>{const o=T[j.akun_debit]=T[j.akun_debit]||Array(6).fill(0);o[i]+=j.jumlah}));
 const L=Object.entries(T).map(([a,v])=>({a,v,t:v.reduce((x,y)=>x+y,0)})).sort((x,y)=>y.t-x.t).slice(0,6);if(L.length<2)return '';
 const w=96,h=30,bw=w/6;
 const rows=L.map((x,i)=>{const mx=Math.max(1,...x.v),prev=x.v.slice(0,5),av=prev.reduce((s,y)=>s+y,0)/5,d=av>0?Math.round((x.v[5]-av)/av*100):null;
  const sp=x.v.map((v,k)=>{const bh=Math.max(v?2:1,v/mx*(h-2));return `<rect x=${k*bw+1.2} y=${h-bh} width=${bw-2.4} height=${bh} rx=1.5 fill="${k==5?PL[i%PL.length]:'var(--pt)'}" stroke="${k==5?'none':PL[i%PL.length]}" stroke-opacity=.35 stroke-width=.6 />`}).join('');
  return `<div style="display:grid;grid-template-columns:1fr ${w}px 66px;gap:8px;align-items:center;padding:7px 0;border-bottom:1px solid var(--line)"><div style="min-width:0"><div style="font-size:13.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(nm(x.a).replace('Beban ',''))}</div><small class=muted>rata-rata ${sg(av)}</small></div><svg viewBox="0 0 ${w} ${h}" width=${w} height=${h} role=img aria-label="6 bulan terakhir">${sp}</svg><div style="text-align:right"><b style="font-size:13.5px">${sg(x.v[5])}</b>${d==null?'':`<div class="${d>10?'err':d<-10?'ok':'muted'}" style="font-size:11.5px">${d>0?'▲':d<0?'▼':'•'} ${Math.abs(d)}%</div>`}</div></div>`}).join('');
 return `<div class=card><h3>Tren kategori</h3><p class=muted style="margin-top:-6px">6 bulan s/d ${blbl(bulan)} · batang terakhir = bulan ini, persen = dibanding rata-rata 5 bulan sebelumnya</p>${rows}</div>`}

function insKalender2(){const ac=tglAcuan(),S=hpHitung(K.jurnal.filter(j=>j.tanggal<=ac)),it=[],batas=addDay(ac,60);
 (K.cicilan||[]).filter(c=>c.paid<c.tenor).forEach(c=>{for(let i=c.paid;i<c.tenor;i++){const d=addM(c.mulai,i);if(d>batas)break;if(d>ac)it.push({d,t:'c',k:cicNama(c.nama),v:+c.cicil})}});
 const jt={};K.jurnal.filter(j=>j.jatuh_tempo&&j.pihak&&j.tanggal<=ac&&j.jatuh_tempo>ac&&j.jatuh_tempo<=batas&&(j.akun_kredit=='2-110'||j.akun_debit=='1-130')).forEach(j=>{const u=j.akun_kredit=='2-110'?'U':'P',k=u+'|'+j.pihak;if(!jt[k]||jt[k].d<j.jatuh_tempo)jt[k]={d:j.jatuh_tempo,u,p:j.pihak}});
 Object.values(jt).forEach(o=>{const v=S[o.u+'|'+o.p]||0;if(v>0)it.push({d:o.d,t:o.u=='U'?'u':'p',k:(o.u=='U'?'Bayar utang ke ':'Tagih piutang dari ')+o.p,v})});
 if(!it.length)return `<div class=card><h3>Kalender kewajiban</h3><p class=muted>Tidak ada cicilan atau utang/piutang jatuh tempo dalam 60 hari setelah ${lbl3(ac)}.</p></div>`;
 it.sort((a,b)=>a.d<b.d?-1:1);const keluar=it.filter(x=>x.t!='p').reduce((s,x)=>s+x.v,0),masuk=it.filter(x=>x.t=='p').reduce((s,x)=>s+x.v,0);
 const hari=d=>Math.round((Date.parse(d)-Date.parse(ac))/864e5),B=[[7,'Minggu depan'],[30,'Bulan depan'],[60,'Setelahnya']];
 let h='',last=-1;it.slice(0,14).forEach(x=>{const n=hari(x.d),b=B.findIndex(q=>n<=q[0]);if(b!=last){last=b;h+=`<div class=sub2>${B[b][1]}</div>`}
  h+=`<div style="display:grid;grid-template-columns:44px 1fr auto;gap:10px;align-items:center;padding:7px 0"><div style="text-align:center;line-height:1.05"><b style="font-size:17px">${+x.d.slice(8)}</b><br><small class=muted>${BNM[+x.d.slice(5,7)-1]}</small></div><div style="min-width:0"><div style="font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(x.k)}</div><small class=muted>${x.t=='c'?'Cicilan':x.t=='u'?'Utang':'Piutang'} · ${n} hari lagi</small></div><b class="${x.t=='p'?'ok':''}">${x.t=='p'?'+':''}${rp(x.v)}</b></div>`});
 const S2=hitung(j=>j.tanggal<=ac),liq=['1-100','1-110','1-111','1-112','1-113','1-114','1-120','1-121','1-122'].reduce((s,a)=>s+(AK[a]?bal(S2,AK[a]):0),0);
 return `<div class=card><h3>Kalender kewajiban</h3><p style="margin:-4px 0 4px">Keluar <b class=err>${rp(keluar)}</b>${masuk?` · masuk <b class=ok>${rp(masuk)}</b>`:''} dalam 60 hari. Dana tunai &amp; bank ${rp(liq)} ${liq>=keluar?'<b class=ok>cukup</b>':'<b class=err>kurang '+rp(keluar-liq)+'</b>'}.</p>${h}${it.length>14?`<small class=muted>+${it.length-14} jadwal lain</small>`:''}</div>`}
const addDay=(d,n)=>{const t=new Date(d+'T00:00:00Z');t.setUTCDate(t.getUTCDate()+n);return t.toISOString().slice(0,10)};

function insProyCic(){const C=(K.cicilan||[]).filter(c=>c.paid<c.tenor);if(!C.length)return '';const ac=tglAcuan(),m0=ac.slice(0,7),N=12,M={};let akhir='';
 C.forEach(c=>{for(let i=c.paid;i<c.tenor;i++){const d=addM(c.mulai,i),m=d.slice(0,7);if(m<=m0&&d<=ac)continue;M[m]=(M[m]||0)+ +c.cicil;if(m>akhir)akhir=m}});
 const ms=[...Array(N)].map((_,i)=>bln(m0,i+1)),V=ms.map(m=>M[m]||0),mx=Math.max(1,...V),sisa=C.reduce((s,c)=>s+(c.tenor-c.paid)*c.cicil,0);if(!sisa)return '';
 const w=330,h=120,pt=16,pb=20,bw=(w-8)/N,iw=bw*.66,ih=h-pt-pb;
 const bars=V.map((v,i)=>{const bh=v?Math.max(3,v/mx*ih):0,x=4+i*bw+(bw-iw)/2;return `<rect x=${x} y=${pt+ih-bh} width=${iw} height=${bh} rx=3.5 fill="${v?'var(--p)':'var(--pt)'}" opacity=${v?1:.5}><title>${blbl(ms[i])}: ${rp(v)}</title></rect>${i%2==0||i==N-1?`<text x=${x+iw/2} y=${h-6} text-anchor=middle font-size=9.5 fill="var(--m)">${BNM[+ms[i].slice(5,7)-1]}</text>`:''}${v&&(i==0||v!=V[i-1])?`<text x=${x+iw/2} y=${pt+ih-bh-4} text-anchor=middle font-size=9.5 fill="var(--t)">${sg(v)}</text>`:''}`}).join('');
 const turun=V[0]>0&&V[N-1]<V[0]?Math.round((1-V[N-1]/V[0])*100):0;
 return `<div class=card><h3>Proyeksi bebas cicilan</h3><svg viewBox="0 0 ${w} ${h}" style="width:100%;display:block" role=img aria-label="Tagihan cicilan 12 bulan ke depan">${bars}</svg><p class=muted>Sisa cicilan <b>${rp(sisa)}</b>${akhir?` · lunas semua pada <b>${blbl(akhir)}</b>`:''}${V[0]?` · tagihan bulan depan ${rp(V[0])}`:''}${turun?`, turun ${turun}% dalam 12 bulan`:''}. ${C.length} cicilan berjalan.</p></div>`}

/* ===== navigasi Insight: chip (geser ke samping) ===== */
const IGRP=[['semua','Semua'],['belanja','Belanja'],['pola','Pola'],['kekayaan','Kekayaan'],['kewajiban','Kewajiban']];
let IG='semua';
window.insTab=g=>{IG=g;show('laporan')};
window.lompatBulan=b=>{bulan=b;show('laporan');try{scrollTo({top:0,behavior:'instant'})}catch(e){}};
window.tabInsight=function(){
 if(!K.jurnal.length)return `<div class="card emp"><span class=big>💡</span><h3>Insight muncul setelah ada jurnal</h3><p class=muted>Catat transaksi dan proses lewat AI dulu.</p></div>`;
 const hasMerek=K.jurnal.some(j=>j.merek),hasTempat=K.jurnal.some(j=>j.tempat);
 const adaBulan=K.jurnal.some(j=>j.tanggal.startsWith(bulan)),tb=terbaru();
 if(!adaBulan)return `<div class="card emp"><span class=big>🗓️</span><h3>Belum ada data di ${blbl(bulan)}</h3><p class=muted>Jurnal Anda terakhir tercatat pada ${blbl(tb)}.</p><button class=pri onclick="lompatBulan('${tb}')">Lihat ${blbl(tb)}</button></div>`;
 const merek=hasMerek?insTop(j=>j.merek,'Merek & produk teratas','🏷','Belum ada.'):`<div class=card><h3>Merek & produk</h3><p class=muted>Kolom merek baru. Setelah AI mengisinya (mis. Indomie, Pertamax, Samsung), 5 merek teratas tampil di sini.</p></div>`;
 const C={arus:insArus,trenkat:insTrenKat,kal2:insKalender2,proycic:insProyCic,sorotan:insSorotan,proy:insProyeksi,kum:insKum,hari:insHari,kal:insKalender,mgg:insMinggu,nt:insNaikTurun,sum:insSumber,besar:insTerbesar,kek:insKekayaan,tab:insTabung,aset:insAset,tuj:insTujuan,kw:insKewajiban,merek:()=>merek,tempat:()=>hasTempat?insTop(j=>j.tempat,'Tempat belanja teratas','📍','Belum ada.'):'',rutin:insRutin,kecil:insKecil,tak:insTakBiasa};
 const G={semua:['sorotan','arus','proy','kum','hari','kal','mgg','nt','trenkat','sum','besar','kek','tab','kw','kal2','proycic','tuj','aset','merek','tempat','rutin','kecil','tak'],
  belanja:['sorotan','arus','proy','kum','nt','trenkat','sum','besar','kecil','tak','merek','tempat'],pola:['hari','kal','mgg','trenkat','rutin','kecil'],kekayaan:['kek','arus','tab','aset','tuj'],kewajiban:['kw','kal2','proycic','rutin']};
 if(!G[IG])IG='semua';
 const nav=`<div class=chips role=tablist aria-label="Kelompok insight">${IGRP.map(([k,l])=>`<button role=tab aria-selected="${k==IG}" class="chip${k==IG?' on':''}" onclick="insTab('${k}')">${l}</button>`).join('')}</div>`;
 return nav+`<div class=lgrid>${G[IG].map(k=>C[k]()).join('')}</div>`};
})();
