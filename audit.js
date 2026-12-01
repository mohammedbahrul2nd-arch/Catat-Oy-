// Audit data (v16, Fase 0). Fungsi murni: auditData(K, AK) -> daftar temuan. Dipakai di aplikasi (Kelola > Periksa data) dan tests/audit.js.
// Temuan: {jenis, berat:'kritis'|'peringatan', pesan, ids:[id_input], idx:[indeks jurnal]}
function auditData(K,AK){
 const T=[],J=K.jurnal||[],IB=K.inbox||[];
 const add=(jenis,berat,pesan,ids,idx)=>T.push({jenis,berat,pesan,ids:ids||[],idx:idx||[]});
 const sistem=id=>/^(SA|CIC)-/.test(String(id));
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
 IB.filter(x=>x.st==='selesai'&&!adaJ.has(x.id)).forEach(x=>add('inbox_tanpa_jurnal','kritis','Catatan berstatus selesai tapi tidak punya jurnal: '+x.id,[x.id]));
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
 return T;
}
function auditRingkas(T){const m={};T.forEach(t=>{m[t.jenis]=(m[t.jenis]||0)+1});return m}
if(typeof module!=='undefined')module.exports={auditData,auditRingkas};
