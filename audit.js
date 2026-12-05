// Audit data (v16, Fase 0). Fungsi murni: auditData(K, AK) -> daftar temuan. Dipakai di aplikasi (Kelola > Periksa data) dan tests/audit.js.
// Temuan: {jenis, berat:'kritis'|'peringatan', pesan, ids:[id_input], idx:[indeks jurnal]}
function auditData(K,AK){
 const T=[],J=K.jurnal||[],IB=K.inbox||[];
 const add=(jenis,berat,pesan,ids,idx)=>T.push({jenis,berat,pesan,ids:ids||[],idx:idx||[]});
 const sistem=id=>/^(SA|CIC|DEP)-/.test(String(id));
 // 1. keutuhan baris + neraca seimbang
 let D=0,Kr=0;
 J.forEach((j,i)=>{const jm=+j.jumlah;
  if(!AK[j.akun_debit]||!AK[j.akun_kredit])add('akun_tak_dikenal','kritis','Akun tidak dikenal: '+j.akun_debit+' / '+j.akun_kredit,[j.id_input],[i]);
  else if(j.akun_debit===j.akun_kredit)add('debit_sama_kredit','kritis','Debit dan kredit akun sama ('+j.akun_debit+')',[j.id_input],[i]);
  if(!(jm>0)||!isFinite(jm))add('jumlah_tak_valid','kritis','Jumlah tidak positif: '+j.jumlah,[j.id_input],[i]);
  else{D+=jm;Kr+=jm}});
 if(D!==Kr)add('tak_seimbang','kritis','Total debit '+D+' ≠ total kredit '+Kr);
 // 2. inbox selesai <-> jurnal
 const adaJ=new Set(J.map(j=>j.id_input)),adaI=new Set(IB.map(x=>x.id));
 IB.filter(x=>x.st==='selesai'&&!x.lewat&&!adaJ.has(x.id)).forEach(x=>add('inbox_tanpa_jurnal','kritis','Catatan berstatus selesai tapi tidak punya jurnal: '+x.id,[x.id]));
 [...adaJ].filter(id=>!sistem(id)&&!adaI.has(id)).forEach(id=>add('jurnal_tanpa_inbox','peringatan','Jurnal tanpa catatan asal: '+id,[id]));
 // 3. saldo Aset negatif per hari (akhir hari); 1-140 dihitung per tujuan di cek 6
 const A={},urut=J.map((j,i)=>[j,i]).sort((a,b)=>String(a[0].tanggal).localeCompare(String(b[0].tanggal))||a[1]-b[1]),lapor={};
 for(let n=0;n<urut.length;n++){const [j,i]=urut[n];
  [[j.akun_debit,1],[j.akun_kredit,-1]].forEach(([a,s])=>{if(AK[a]&&AK[a][2]==='Aset'&&a!=='1-140')A[a]=(A[a]||0)+s*(+j.jumlah||0)});
  const akhirHari=!urut[n+1]||urut[n+1][0].tanggal!==j.tanggal;
  if(akhirHari)Object.keys(A).forEach(a=>{if(A[a]<0&&!lapor[a]){lapor[a]=1;add('saldo_negatif','kritis','Saldo '+a+' negatif ('+A[a]+') pada '+j.tanggal+' (saldo awal kurang / belum diisi)',[],[i]);lapor[a]={tgl:j.tanggal,min:A[a]}}else if(A[a]<0&&lapor[a]&&lapor[a].min!==undefined&&A[a]<lapor[a].min){lapor[a].min=A[a]}})}
 T.filter(t=>t.jenis==='saldo_negatif').forEach(t=>{const a=(t.pesan.match(/Saldo (\d-\d{3})/)||[])[1];if(a&&lapor[a]&&lapor[a].min!==undefined)t.saranSaldoAwal=-lapor[a].min});
 // 4. cicilan.paid = jumlah jurnal pembayaran berkode
 (K.cicilan||[]).forEach(c=>{const b=c.bayarIds||[],n=b.filter(id=>J.some(j=>j.id_input===id&&j.akun_debit==='2-120')).length;
  if((c.paid||0)!==n)add('cicilan_paid_selisih','kritis','Cicilan "'+c.nama+'": paid='+(c.paid||0)+' tetapi jurnal pembayaran berkode='+n,[c.id])});
 // 5. duplikat: id_input + isi sama = kritis; isi sama tapi catatan beda di hari sama = mungkin ganda
 const k1={},k2={};
 J.forEach((j,i)=>{if(sistem(j.id_input))return;
  const isi=[j.tanggal,j.keterangan,j.akun_debit,j.akun_kredit,j.jumlah,j.pihak||'',j.tujuan||''].join('|');
  const a=j.id_input+'#'+isi;if(k1[a]!==undefined)add('baris_duplikat','kritis','Baris ganda pada catatan '+j.id_input+': '+j.keterangan,[j.id_input],[i]);else k1[a]=i;
  if(k2[isi]!==undefined&&J[k2[isi]].id_input!==j.id_input&&!(K.sahGanda||{})[isi])add('mungkin_ganda','peringatan','Dua catatan identik pada '+j.tanggal+': '+j.keterangan,[j.id_input,J[k2[isi]].id_input],[i]);else if(k2[isi]===undefined)k2[isi]=i});
 // 6. saldo tabungan negatif per tujuan
 const S={};J.forEach((j,i)=>{const t=j.tujuan||'(tanpa tujuan)';if(j.akun_debit==='1-140')S[t]=(S[t]||0)+(+j.jumlah||0);if(j.akun_kredit==='1-140'){S[t]=(S[t]||0)-(+j.jumlah||0);if(S[t]<0)add('tabungan_negatif','kritis','Saldo tabungan "'+t+'" negatif ('+S[t]+') pada '+j.tanggal,[j.id_input],[i])}});
 // 7. isi jurnal harus cocok dengan teks catatan asal: minimal satu nominal (rupiah / jumlah asing / jumlah-selisih nominal) ada di teks
 const byId={};J.forEach((j,i)=>{if(sistem(j.id_input))return;(byId[j.id_input]=byId[j.id_input]||[]).push([j,i])});
 IB.forEach(x=>{const rows=byId[x.id];if(!rows||!x.teks||/\(kode T-/.test(x.teks))return;const N=angkaTeks(x.teks);if(!N.size)return;
  const ok=new Set(N);const L=[...N];L.forEach((a,i)=>L.forEach((b,k)=>{if(k>i){ok.add(a+b);ok.add(Math.abs(a-b))}}));ok.add(L.reduce((p,v)=>p+v,0));
  const tot=rows.reduce((p,[j])=>p+(+j.jumlah||0),0);
  if(!rows.some(([j])=>ok.has(+j.jumlah)||(+j.jumlah_asing>0&&ok.has(+j.jumlah_asing)))&&!ok.has(tot))add('jurnal_tak_cocok_teks','kritis','Jurnal '+x.id+' ("'+rows[0][0].keterangan+'", '+rows.map(([j])=>j.jumlah).join(' + ')+') tidak cocok dengan catatan asal: "'+String(x.teks).slice(0,70)+'"',[x.id],rows.map(r=>r[1]))});
 // 8. cicilan mirip (jangan-jangan ganda): pokok, tenor, cicilan per bulan sama, dibuka dalam 60 hari
 const C=K.cicilan||[],tglId={};J.forEach(j=>{if(!(j.id_input in tglId))tglId[j.id_input]=j.tanggal});C.forEach((a,i)=>C.forEach((b,k)=>{if(k<=i)return;   // v18: indeks tanggal per id (tanpa J.find berulang)
  if(+a.pokok==+b.pokok&&+a.tenor==+b.tenor&&+a.cicil==+b.cicil&&Math.abs(Date.parse(tglId[a.id]||0)-Date.parse(tglId[b.id]||0))<=60*864e5)
   add('cicilan_mirip','peringatan','Cicilan "'+a.nama+'" dan "'+b.nama+'" bernilai sama (pokok '+a.pokok+', '+a.tenor+' bulan, '+a.cicil+'/bulan): mungkin satu barang yang tercatat dua kali',[a.id,b.id])}));
 // 10. v18: catatan dilewati (info) dan selisih kurs manual yang berganda dengan baris otomatis
 IB.filter(x=>x.lewat).forEach(x=>add('inbox_dilewati','info','Dilewati '+x.id+': '+String(x.lewat).slice(0,100),[x.id]));
 {const sk=(j,i)=>/selisih kurs/i.test(j.keterangan||'')&&(j.akun_debit==='5-198'||j.akun_kredit==='4-120')?{j,i,oto:/^Otomatis:/.test(j.catatan_lain||''),key:j.tanggal+'|'+j.jumlah+'|'+(j.akun_debit==='5-198'?'R':'L')}:null,R=J.map(sk).filter(Boolean),autoId=new Set(R.filter(o=>o.oto).map(o=>o.j.id_input)),autoKey=new Map(R.filter(o=>o.oto).map(o=>[o.key,o.j.id_input]));
  R.filter(o=>!o.oto&&(autoId.has(o.j.id_input)||(autoKey.has(o.key)&&autoKey.get(o.key)!==o.j.id_input))).forEach(o=>add('selisih_kurs_ganda','peringatan','Selisih kurs dicatat manual ('+o.j.id_input+', '+o.j.jumlah+') padahal aplikasi sudah menghitungnya otomatis pada penjualan valas: kemungkinan dobel',[o.j.id_input],[o.i]))}
 // 11. v19: catatan diterima setelah batas 1 putaran dengan peringatan yang masih berlaku (info); catatan_lain berawalan "Asumsi" (AI mengarang); akun Beban bersaldo kredit
 IB.filter(x=>x.st==='selesai'&&(x.catatanApp||[]).length).forEach(x=>add('ulang_diterima','info','Diterima setelah 1 putaran, peringatan masih ada ('+x.id+'): '+x.catatanApp.join(' · ').slice(0,160),[x.id]));
 J.forEach((j,i)=>{const c=String(j.catatan_lain||'');if(/^\s*(dengan\s+asumsi|asumsi|diasumsikan)\b/i.test(c)&&!/RAGU\s*:/i.test(c))add('asumsi_ai','peringatan','Jurnal '+j.id_input+' ('+j.keterangan+') berisi asumsi AI: "'+c.slice(0,70)+'"',[j.id_input],[i])});
 {const B={};J.forEach(j=>{if(AK[j.akun_debit]&&AK[j.akun_debit][2]==='Beban')B[j.akun_debit]=(B[j.akun_debit]||0)+(+j.jumlah||0);if(AK[j.akun_kredit]&&AK[j.akun_kredit][2]==='Beban')B[j.akun_kredit]=(B[j.akun_kredit]||0)-(+j.jumlah||0)});
  Object.keys(B).forEach(a=>{if(B[a]<0)add('beban_saldo_kredit','peringatan','Akun Beban '+a+' bersaldo kredit ('+B[a]+'): kemungkinan refund dikreditkan ke akun yang bukan akun belanja asalnya',J.filter(j=>j.akun_kredit===a).map(j=>j.id_input).slice(0,5))})}
 // 9. kas valas (1-105) per mata uang tidak boleh negatif
 const V={};J.map((j,i)=>[j,i]).filter(([j])=>j.akun_debit=='1-105'||j.akun_kredit=='1-105').sort((a,b)=>String(a[0].tanggal).localeCompare(String(b[0].tanggal))||a[1]-b[1]).forEach(([j,i])=>{
  const m=j.mata_uang||'IDR';if(m=='IDR'||!(+j.jumlah_asing>0))return;V[m]=(V[m]||0)+(j.akun_debit=='1-105'?1:-1)*(+j.jumlah_asing);
  if(V[m]<-1e-9&&!V[m+'!']){V[m+'!']=1;add('valas_negatif','kritis','Kas valas '+m+' negatif ('+V[m]+') pada '+j.tanggal+': ada pemakaian/penjualan valas sebelum penukaran tercatat',[j.id_input],[i])}});
 // 12. v20: standar double-entry — liabilitas tidak boleh bersaldo debit (bayar melebihi utang), saldo per pihak tidak negatif, utang cicilan tidak melebihi pokok rencana
 {const Lb={},U={},P={};J.forEach(j=>{[[j.akun_debit,1],[j.akun_kredit,-1]].forEach(([a,sg])=>{if(AK[a]&&AK[a][2]==='Liabilitas')Lb[a]=(Lb[a]||0)-sg*(+j.jumlah||0)});
   if(j.pihak){if(j.akun_kredit==='2-110')U[j.pihak]=(U[j.pihak]||0)+(+j.jumlah||0);if(j.akun_debit==='2-110')U[j.pihak]=(U[j.pihak]||0)-(+j.jumlah||0);
    if(j.akun_debit==='1-130')P[j.pihak]=(P[j.pihak]||0)+(+j.jumlah||0);if(j.akun_kredit==='1-130')P[j.pihak]=(P[j.pihak]||0)-(+j.jumlah||0)}});
  Object.keys(Lb).forEach(a=>{if(Lb[a]<0)add('liabilitas_negatif','kritis','Akun '+a+' bersaldo debit ('+(-Lb[a])+'): pembayaran melebihi utang yang tercatat',J.filter(j=>j.akun_debit===a).map(j=>j.id_input).slice(0,5))});
  Object.keys(U).forEach(p=>{if(U[p]<0)add('pihak_utang_negatif','peringatan','Utang ke "'+p+'" bersaldo debit ('+(-U[p])+'): dibayar melebihi utang (atau pinjaman awal belum tercatat)',J.filter(j=>j.pihak===p).map(j=>j.id_input).slice(0,5))});
  Object.keys(P).forEach(p=>{if(P[p]<0)add('pihak_piutang_negatif','peringatan','Piutang ke "'+p+'" bersaldo kredit ('+(-P[p])+'): diterima melebihi piutang (atau piutang awal belum tercatat)',J.filter(j=>j.pihak===p).map(j=>j.id_input).slice(0,5))});
  const pk=(K.cicilan||[]).reduce((q,c)=>q+(+c.pokok||0),0);if(Lb['2-120']>pk&&Lb['2-120']>0)add('cicilan_saldo_melebihi','peringatan','Saldo Utang Cicilan (2-120) '+Lb['2-120']+' melebihi total pokok rencana cicilan '+pk+': ada utang cicilan tanpa rencana (mis. pembayaran ditolak) atau rencana terhapus')}
 return T;
}
/* semua bilangan yang tampak di teks catatan: 1.200.000 | 1,5jt | 12rb | 12k | 15 | 12300 */
function angkaTeks(t){const S=new Set(),low=String(t).toLowerCase();
 for(const m of low.matchAll(/(\d+(?:[.,]\d+)*)\s*(jt|juta|rb|ribu|k)?(?![a-z])/g)){const raw=m[1],suf=m[2]||'';let v;
  if(/^\d{1,3}([.,]\d{3})+$/.test(raw))v=+raw.replace(/[.,]/g,'');else if(/^\d{1,3}(\.\d{3})+,\d{1,2}$/.test(raw)){v=parseFloat(raw.replace(/\./g,'').replace(',','.'));S.add(Math.round(v))}else v=parseFloat(raw.replace(',','.'));
  if(!isFinite(v))continue;if(suf)v*=/^(jt|juta)$/.test(suf)?1e6:1e3;S.add(Math.round(v*100)/100)}
 return S}
function auditRingkas(T){const m={};T.forEach(t=>{m[t.jenis]=(m[t.jenis]||0)+1});return m}
if(typeof module!=='undefined')module.exports={auditData,auditRingkas};
