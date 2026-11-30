const {run,ctx}=require('./muat')();
const r=run('ujiKalimat()','uji');
let gagal=0;
r.forEach(x=>{if(!x.ok){gagal++;console.log('GAGAL:',JSON.stringify(x.k),'| harapan',x.j,x.pihak||'',x.jml||'','| hasil',x.hasil)}});
console.log(r.length-gagal+'/'+r.length+' lolos');
process.exit(gagal?1:0);
