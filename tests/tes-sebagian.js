// Uji pembaca pembayaran sebagian, tanggal janji, dan triase (tanpa browser).
const {run}=require('./muat')();
let gagal=0,n=0;const bad=(m)=>{gagal++;console.log('GAGAL:',m)};
run('UJI_SEB','x').forEach(([k,arah,tot,byr,sisa,pihak])=>{n++;
 const r=run('sebagianBaca('+JSON.stringify(k)+')','x');
 if(arah===null){if(r)bad('harusnya BUKAN sebagian: '+k+' -> '+JSON.stringify(r));return}
 if(!r)return bad('tidak terbaca sebagian: '+k);
 if(r.arah!==arah||r.total!==tot||r.bayar!==byr||r.sisa!==sisa||(pihak&&r.pihak!==pihak))bad(k+'\n   hasil '+JSON.stringify({a:r.arah,t:r.total,b:r.bayar,s:r.sisa,p:r.pihak,q:r.tanya}))});
run('UJI_JT','x').forEach(([k,base,exp])=>{n++;const r=run('tglJanji('+JSON.stringify(k)+','+JSON.stringify(base)+')','x');if(r!==exp)bad('tglJanji "'+k+'" -> '+r+' (harapan '+exp+')')});
run('UJI_TRI','x').forEach(([k,exp])=>{n++;const r=run('triase({teks:'+JSON.stringify(k)+',tgl:"2026-11-30"})','x').slice().sort().join('+');if(r!==exp)bad('triase "'+k+'" -> '+r+' (harapan '+exp+')')});
console.log((n-gagal)+'/'+n+' lolos');process.exit(gagal?1:0);
