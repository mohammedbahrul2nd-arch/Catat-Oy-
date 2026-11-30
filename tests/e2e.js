// Uji ujung-ke-ujung di Chromium (butuh server statis di port 8765): node tests/e2e.js
const {chromium}=require('playwright');
const ok=(c,m)=>{console.log((c?'  ✔ ':'  ✘ ')+m);if(!c)process.exitCode=1};
(async()=>{
 const b=await chromium.launch(),pg=await b.newPage({viewport:{width:420,height:900}});const errs=[];
 pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()=='error')errs.push(m.text())});
 await pg.goto('http://localhost:8765/index.html');await pg.evaluate(()=>{localStorage.clear()});await pg.reload();
 ok(!/Pengeluaran|Pemasukan|Pindah saldo/.test(await pg.locator('#v').innerText()),'opsi Pengeluaran/Pemasukan/dll dihapus dari Catat');
 ok(await pg.locator('#ai').count()==1&&/Impor/.test(await pg.locator('#ai').textContent()),'bagian copy-paste prompt & output ada di tab Catat');
 const notes=['Membeli bakso Rp12.000 pakai tunai','meminjam 30k dari x','x meminjamkan 30K','meminjamkan 30k ke x','x meminjam 30k cash','Meminjam 20k','Membeli teh botol Rp7.000 tunai'];
 for(const t of notes){await pg.fill('#teks',t);await pg.evaluate(()=>tambah())}
 const ids=await pg.evaluate(()=>K.inbox.map(x=>x.id));ok(ids.length==7,'7 catatan tersimpan '+ids[0]);
 const html=await pg.locator('.list').innerHTML();ok(/UTANG|PIUTANG/.test(html)&&/⚠/.test(html),'daftar catatan menampilkan arah terbaca & peringatan info kurang');
 // ---- ekspor parsial
 for(const lim of [3000,5000,0]){await pg.evaluate(l=>{localStorage.setItem('keu-lim',l);show('tukar')},lim);
  const r=await pg.evaluate(()=>PRT.ekspor.map(q=>({n:q.t.length,ids:q.ids.length,k:q.k})));
  const cover=await pg.evaluate(()=>PRT.ekspor.flatMap(q=>q.ids).length);
  ok(cover==7,'lim '+lim+': '+r.length+' bagian, semua 7 catatan ada, ukuran maks '+Math.max(...r.map(x=>x.n)));
  if(lim) ok(Math.max(...r.map(x=>x.n))<=lim+50,'  tiap bagian <= batas '+lim);}
 await pg.evaluate(()=>{localStorage.setItem('keu-lim',5000);show('tukar')});
 const first=await pg.evaluate(()=>PRT.ekspor.find(q=>q.ids.length).t);
 ok(/ARAH=UTANG BARU/.test(first)&&/ARAH=PIUTANG BARU/.test(first),'petunjuk arah masuk ke DATA prompt');
 ok(/BELUM JELAS\/KURANG: Siapa/.test(first),'info kurang ("Meminjam 20k") ditandai di prompt');
 await pg.evaluate(()=>{const q=PRT.ekspor.findIndex(x=>x.ids.length);salinBag('ekspor',q)});await pg.waitForTimeout(300);
 ok(await pg.evaluate(()=>K.inbox.some(x=>x.st=='diekspor')),'menyalin bagian data menandai catatan "diekspor"');
 await pg.evaluate(()=>{const s=new Set(PRT.ekspor.flatMap(q=>q.ids));tandai([...s])}); // pengguna menyalin SEMUA bagian
 // ---- impor parsial dengan kesalahan arah
 const H='id_input,tanggal,keterangan,akun_debit,akun_kredit,jumlah,subkategori,item,mata_uang,jumlah_asing,kurs,cicilan_tenor,cicilan_per_bulan,cicilan_jatuh_tempo,cicilan_akun_bayar,pihak,tujuan';
 const g=await pg.evaluate(()=>K.inbox[0].tgl);
 const row=(i,ket,d,k,j,sub,item,pihak)=>[ids[i],g,ket,d,k,j,sub,item,'IDR','','','','','','',pihak,''].join(',');
 const csv=[H,row(0,'Beli Bakso','5-100','1-100',12000,'','Bakso',''),row(1,'Pinjam Dari X','1-100','2-110',30000,'','','X'),
  row(2,'Pinjamkan Ke X','1-130','1-100',30000,'','','X') /* SALAH: x meminjamkan = utang */,row(3,'Pinjamkan Ke X','1-130','1-100',30000,'','','X'),
  row(4,'Pinjamkan Ke X','1-130','1-100',30000,'','','X'),row(6,'Beli Teh Botol','5-100','1-100',7000,'','Teh Botol','')];
 const lines=csv;const c1=lines.slice(0,3).join('\n')+'\n'+lines[3].slice(0,40);          // terpotong di tengah baris
 const c2=lines[3].slice(40)+'\n'+lines.slice(4).join('\n')+'\n## PERTANYAAN\n'+ids[5]+': Siapa yang meminjamkan uang Rp20.000 ini?';
 await pg.evaluate(()=>show('tukar'));
 await pg.evaluate(t=>{bufSet(t);document.querySelector('#csv').value=t;statBuf()},c1);
 await pg.evaluate(t=>{const n=gabung(bufGet(),t);bufSet(n);document.querySelector('#csv').value=n;statBuf()},c2);
 const st=await pg.locator('#bufst').innerText();ok(/baris terbaca/.test(st),'status buffer: '+st.replace(/\n/g,' | '));
 await pg.evaluate(()=>imporBuf());
 const res=await pg.evaluate(()=>({st:K.inbox.map(x=>x.id.slice(-3)+':'+x.st),j:K.jurnal.length,tq:K.inbox.filter(x=>x.tanya).length,sub:K.jurnal.map(j=>j.subkategori)}));
 console.log('   ',JSON.stringify(res));
 ok(res.j==5&&res.st[2].endsWith('diekspor')&&res.st[5].endsWith('diekspor'),'5 baris valid masuk; 003 (arah salah) & 006 (info kurang) tetap tertunda');
 const hasil=await pg.locator('#hasil').innerText();
 ok(/ARAH TIDAK COCOK/.test(hasil)&&/003/.test(hasil),'arah terbalik (x meminjamkan dicatat piutang) DITOLAK dengan alasan');
 ok(/pertanyaan dari AI/.test(hasil)&&res.tq==1,'pertanyaan AI tersimpan di catatan');
 ok(res.sub.includes('Makan Di Luar')&&res.sub.includes('Minuman'),'sub kategori otomatis dari kata kunci: '+res.sub.filter(Boolean));
 // ---- log
 await pg.evaluate(()=>bukaLog());
 const lg=await pg.evaluate(()=>PRT.log.map(q=>q.t).join('\n'));
 ok(/INFORMASI YANG KURANG/.test(lg)&&/TANYAKAN dulu/.test(lg)&&/ARAH TIDAK COCOK/.test(lg),'log memuat MASALAH + INFORMASI YANG KURANG + perintah tanya dulu ke pengguna');
 ok(/DATA YANG DIPERBAIKI/.test(lg)&&!/Membeli bakso/.test(lg.slice(lg.lastIndexOf('DATA YANG DIPERBAIKI'))||''),'data perbaikan hanya catatan bermasalah');
 // ---- laporan drill-down
 await pg.evaluate(()=>{show('laporan');lapTab('kategori')});
 ok(await pg.locator('#drl .dr').count()>=1,'laporan: daftar kategori tampil');
 await pg.evaluate(()=>drOpen('5-100'));ok(/Makan Di Luar/.test(await pg.locator('#drl').innerText()),'ketuk kategori -> sub kategori');
 await pg.evaluate(()=>drOpen('5-100',encodeURIComponent('Makan Di Luar')));ok(/Bakso/.test(await pg.locator('#drl').innerText()),'ketuk sub -> pengeluaran per item');
 // ---- sub kategori page & simulasi
 await pg.evaluate(()=>show('subkat'));ok(/kata kunci/i.test(await pg.locator('#v').innerText()),'halaman Sub Kategori tampil');
 await pg.evaluate(()=>show('hutang'));await pg.fill('#simt','x meminjamkan 30K');await pg.evaluate(()=>simHP());
 const sm=await pg.locator('#simo').innerText();ok(/UTANG BARU/.test(sm)&&/2-110/.test(sm),'simulasi "x meminjamkan 30K" -> UTANG BARU');
 await pg.evaluate(()=>simUji());ok(/\d+\/\d+ lolos/.test(await pg.locator('#simu').textContent()),'uji kalimat bawaan jalan di browser');
 // ---- navigasi
 await pg.evaluate(()=>show('catat'));await pg.evaluate(()=>show('kelola'));await pg.evaluate(()=>show('atur'));
 await pg.evaluate(()=>goBack('kelola'));await pg.waitForTimeout(300);
 ok(await pg.evaluate(()=>tab)=='kelola','kembali dari Pengaturan -> Kelola (bukan Catat)');
 await pg.evaluate(()=>show('jurnal'));await pg.evaluate(()=>show('hutang'));await pg.evaluate(()=>history.back());await pg.waitForTimeout(300);
 ok(await pg.evaluate(()=>tab)=='jurnal','tombol back Android dari sub-halaman -> halaman asal (Jurnal)');
 await pg.evaluate(()=>show('tukar'));ok(await pg.evaluate(()=>tab)=='catat','tombol 🔄 membuka bagian AI di Catat');
 ok(errs.length==0,'tanpa galat JS'+(errs.length?': '+errs.join(' || '):''));
 await b.close();
})();
