/* Catat Oy! — tab Laporan › Insight. Semua dihitung lokal dari jurnal; tanpa AI. */
(function(){
if(typeof K==='undefined'||typeof hitung==='undefined')return;
const sum=R=>R.reduce((s,j)=>s+j.jumlah,0),isB=j=>AK[j.akun_debit]&&AK[j.akun_debit][2]=='Beban';
const sg=n=>{const a=Math.abs(n),s=n<0?'-':'';return s+(a>=1e9?(a/1e9).toFixed(1).replace('.',',')+' M':a>=1e6?(a/1e6).toFixed(a>=1e7?0:1).replace('.',',')+' jt':a>=1e3?Math.round(a/1e3)+' rb':a)};
const HR=['Min','Sen','Sel','Rab','Kam','Jum','Sab'],dow=d=>new Date(d+'T00:00:00Z').getUTCDay();
const dim=m=>new Date(Date.UTC(+m.slice(0,4),+m.slice(5,7),0)).getUTCDate();
const bar=(p,c)=>`<div style="height:8px;border-radius:4px;background:var(--line);overflow:hidden"><i style="display:block;height:100%;width:${Math.max(2,Math.min(100,p))}%;background:${c||'var(--p)'};border-radius:4px"></i></div>`;
const row=(a,b,p,t)=>`<div style="margin:9px 0" title="${esc(t||'')}"><div class=gh><span>${a}</span><b>${b}</b></div>${p==null?'':bar(p)}</div>`;
const kosong=t=>`<p class=muted>${t}</p>`;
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

function insHari(){const ms=[0,1,2].map(i=>bln(bulan,-i)),R=K.jurnal.filter(j=>ms.some(m=>j.tanggal.startsWith(m))&&isB(j));
 if(R.length<5)return '';const t=Array(7).fill(0),n=Array(7).fill(0),seen=new Set();
 R.forEach(j=>{const d=dow(j.tanggal);t[d]+=j.jumlah;seen.add(j.tanggal)});
 ms.forEach(m=>{for(let d=1;d<=dim(m);d++){const s=m+'-'+String(d).padStart(2,'0');if(s<=hariIni())n[dow(s)]++}});
 const av=t.map((v,i)=>n[i]?v/n[i]:0),mx=Math.max(...av,1),top=av.indexOf(Math.max(...av)),idx=[1,2,3,4,5,6,0];
 return `<div class=card><h3>Hari paling boros</h3><div style="display:flex;gap:6px;align-items:flex-end;height:110px">${idx.map(i=>`<div style="flex:1;text-align:center" title="${HR[i]}: rata-rata ${rp(Math.round(av[i]))} per hari"><small class=muted>${sg(av[i])}</small><div style="height:${Math.max(3,av[i]/mx*80)}px;background:${i==top?'var(--p)':'var(--pt)'};border-radius:4px 4px 0 0;margin-top:2px"></div><small>${HR[i]}</small></div>`).join('')}</div><p class=muted>Rata-rata pengeluaran per hari, 3 bulan terakhir. Tertinggi: <b>${HR[top]}</b>.</p></div>`}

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
 if(!K.jurnal.length)return '';const mn=Math.min(...W,0),mx=Math.max(...W,1),w=320,h=110,pl=6,x=i=>pl+i*(w-2*pl)/5,y=v=>10+(h-30)*(1-(v-mn)/((mx-mn)||1));
 const pts=W.map((v,i)=>x(i)+','+y(v)).join(' '),BN=['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
 const liq=['1-100','1-105','1-110','1-111','1-112','1-113','1-114','1-120','1-121','1-122'],S=hitung(j=>j.tanggal<=hariIni()),likuid=liq.reduce((s,a)=>s+bal(S,AK[a]),0);
 const r90=K.jurnal.filter(j=>isB(j)&&j.tanggal>addM(hariIni(),-3)&&j.tanggal<=hariIni()),perH=sum(r90)/90,run=perH>0?Math.floor(Math.max(0,likuid)/perH):0;
 return `<div class=card><h3>Kekayaan bersih</h3><svg viewBox="0 0 ${w} ${h}" style="width:100%" role=img aria-label="Kekayaan bersih 6 bulan"><polyline points="${pts}" fill=none stroke="var(--p)" stroke-width=2 stroke-linejoin=round stroke-linecap=round />${W.map((v,i)=>`<circle cx=${x(i)} cy=${y(v)} r=4 fill="var(--p)" stroke="var(--c)" stroke-width=2><title>${BN[+ms[i].slice(5,7)-1]}: ${rp(v)}</title></circle>`).join('')}${W.map((v,i)=>i==5||i==0?`<text x=${x(i)} y=${y(v)-9} text-anchor=${i?'end':'start'} font-size=11 fill="var(--t)">${sg(v)}</text>`:'').join('')}${ms.map((m,i)=>`<text x=${x(i)} y=${h-4} text-anchor=middle font-size=10 fill="var(--m)">${BN[+m.slice(5,7)-1]}</text>`).join('')}</svg>
 <p class=muted>Aset − liabilitas per akhir bulan. ${W[5]>=W[0]?'Naik':'Turun'} <b>${rp(Math.abs(W[5]-W[0]))}</b> dalam 6 bulan.</p>${perH>0?`<p>Dana tunai & bank saat ini <b>${rp(likuid)}</b> cukup ${run>365?'<b>lebih dari setahun</b>':'±<b>'+run+' hari</b>'} pada laju belanja 3 bulan terakhir (${rp(Math.round(perH))}/hari).</p>`:''}</div>`}

window.tabInsight=function(){
 if(!K.jurnal.length)return `<div class="card emp"><span class=big>💡</span><h3>Insight muncul setelah ada jurnal</h3><p class=muted>Catat transaksi dan proses lewat AI dulu.</p></div>`;
 const hasMerek=K.jurnal.some(j=>j.merek),hasTempat=K.jurnal.some(j=>j.tempat);
 return `<div class=lgrid>${insProyeksi()}${insKekayaan()}${insHari()}${insKalender()}${hasMerek?insTop(j=>j.merek,'Merek & produk teratas','🏷','Belum ada.'):`<div class=card><h3>Merek & produk</h3><p class=muted>Kolom merek baru. Setelah AI mengisinya (mis. Indomie, Pertamax, Samsung), 5 merek teratas tampil di sini.</p></div>`}${hasTempat?insTop(j=>j.tempat,'Tempat belanja teratas','📍','Belum ada.'):''}${insRutin()}${insKecil()}${insTakBiasa()}</div>`};
})();
