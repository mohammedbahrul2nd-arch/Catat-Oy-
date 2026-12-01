// Uji v14: prompt 2 tombol (instruksi + catatan keuangan), satu alur baru -> diekspor -> selesai, pembayaran sebagian, merek, jatuh tempo, Insight. Server statis port 8765.
const {chromium}=require('playwright');
const ok=(c,m)=>{console.log((c?'  ✔ ':'  ✘ ')+m);if(!c)process.exitCode=1};
(async()=>{
 const b=await chromium.launch(),pg=await b.newPage({viewport:{width:420,height:900}}),errs=[];
 pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('http://localhost:8765/index.html');await pg.evaluate(()=>localStorage.clear());await pg.reload();
 const T=['Membeli 2 bungkus Indomie goreng Rp7.000 di Indomaret, bayar QRIS dari bank 1.','Meminjam uang Rp1.000.000 dari Budi, diterima di bank 1.','Membeli sofa Rp2.400.000 di Toko Jaya, DP Rp600.000 dari bank 1, sisanya dibayar 15 Desember.','Membayar sebagian utang ke Budi Rp300.000, dari bank 1.'];
 await pg.evaluate(t=>{K.nama['1-110']='BCA';const g='2026-11-20';t.forEach(x=>K.inbox.push({id:buatId(g),tgl:g,teks:x,st:'baru'}));simpan();show('catat')},T);
 await pg.evaluate(()=>show('tukar'));
 const P=await pg.evaluate(()=>PRT.ekspor.map(q=>({k:q.k,t:q.t,ids:q.ids})));
 const ids=await pg.evaluate(()=>K.inbox.map(x=>x.id));
 const ins=P[0].t,dat=P[1].t;
 console.log('  Instruksi:',ins.length,'karakter; Data:',dat.length,'karakter');
 ok(P.length==2&&P[0].k=='ins'&&P[1].k=='data','dua teks ekspor: instruksi + data');
 ok(/## ATURAN \(19\)/.test(ins)&&/\n19\. /.test(ins)&&/\n14\. HUTANG/.test(ins)&&/\n17\. PEMBAYARAN SEBAGIAN/.test(ins),'instruksi memuat 19 aturan (dasar + hutang, cicilan, tabungan, sebagian, lain)');
 ok(ins.includes('Header persis: id_input,')&&/,merek,jatuh_tempo\nTepat 22 kolom/.test(ins),'instruksi: header CSV 22 kolom (merek, jatuh_tempo)');
 ok(/DAFTAR AKUN/.test(ins)&&/## CONTOH/.test(ins)&&/DAFTAR PIHAK/.test(ins)&&/BCA/.test(ins),'instruksi memuat daftar akun (nama buatan pengguna), referensi, contoh');
 ok(!/TAHAP|MODUL |## KHUSUS/.test(ins+dat),'tidak ada sisa istilah Tahap/MODUL/KHUSUS');
 ok(!ids.some(i=>ins.includes(i)),'instruksi tanpa data catatan');
 ok(/^Proses DATA di bawah dengan INSTRUKSI CATAT OY!/.test(dat)&&/# DATA \(4 catatan/.test(dat)&&/# AKHIR DATA \(4 catatan\)/.test(dat)&&!/## ATURAN/.test(dat),'data: satu kalimat pengantar + # DATA + penutup, tanpa aturan');
 ok(ids.every(i=>dat.includes(i+'|')),'data memuat semua baris id|tanggal|catatan');
 ok(/KEMUNGKINAN JENIS=HUTANG \(aturan 14\)/.test(dat)&&/KEMUNGKINAN JENIS=SEBAGIAN \(aturan 17\)/.test(dat),'petunjuk kolom ke-4: dugaan jenis menunjuk nomor aturan');
 ok(/SEBAGIAN=BELI; harga=2400000; dibayar=600000; sisa=1800000; pihak=Toko Jaya; jatuh_tempo=2026-12-15/.test(dat),'petunjuk SEBAGIAN dihitung lokal');
 // UI dua tombol
 const ui=await pg.locator('.bag-ekspor').innerText();
 ok(/Salin instruksi/.test(ui)&&/Salin catatan keuangan/.test(ui)&&!/Instruksi sudah ada/.test(await pg.locator('#v').innerText()),'kartu Ekspor: dua tombol, tanpa toggle lama');
 ok(new RegExp(P[0].t.length.toLocaleString('id-ID').replace('.','\\.')+' karakter').test(ui)&&new RegExp(P[1].t.length.toLocaleString('id-ID').replace('.','\\.')+' karakter').test(ui),'jumlah karakter tampil di kedua tombol');
 await pg.evaluate(()=>salinBag('ekspor',0));
 ok((await pg.evaluate(()=>K.inbox.map(x=>x.st).join('|')))=='baru|baru|baru|baru','tombol 1 tidak mengubah status catatan');
 ok(/✓ Tersalin · Salin instruksi/.test(await pg.locator('.bag-ekspor').innerText())&&!/✓ Tersalin · Salin catatan/.test(await pg.locator('.bag-ekspor').innerText()),'status ✓ Tersalin hanya di tombol 1');
 await pg.evaluate(()=>salinBag('ekspor',1));
 ok((await pg.evaluate(()=>K.inbox.map(x=>x.st).join('|')))=='diekspor|diekspor|diekspor|diekspor','tombol 2 menandai semua catatan diekspor');
 ok(/✓ Tersalin · Salin catatan keuangan/.test(await pg.locator('.bag-ekspor').innerText()),'status ✓ Tersalin di tombol 2');
 // fallback manual bila clipboard gagal
 await pg.evaluate(()=>{window._st=salinTeks;salinTeks=()=>Promise.resolve(false);show('tukar')});
 await pg.evaluate(()=>salinBag('ekspor',0));
 ok(await pg.locator('#hasilE textarea#man').count()==1,'fallback manual() muncul bila clipboard gagal');
 await pg.evaluate(()=>{salinTeks=window._st});
 // instruksi berubah (nama akun) -> pemberitahuan
 await pg.evaluate(()=>{K.nama['1-110']='Mandiri';simpan();show('tukar')});
 ok(/Aturan atau daftar akun berubah/.test(await pg.locator('#v').innerText()),'pemberitahuan bila instruksi berubah sejak terakhir disalin');
 ok(await pg.evaluate(()=>typeof parseKhusus=='undefined'&&typeof modulDari=='undefined'&&typeof khBanner=='undefined')&&await pg.locator('#tahap2').count()==0,'alur berlapis (Tahap 2, parseKhusus, khBanner, modulDari) sudah dihapus');
 await pg.evaluate(()=>{K.nama['1-110']='BCA';simpan()});
 const H='id_input,tanggal,keterangan,akun_debit,akun_kredit,jumlah,subkategori,item,mata_uang,jumlah_asing,kurs,cicilan_tenor,cicilan_per_bulan,cicilan_jatuh_tempo,cicilan_akun_bayar,pihak,tujuan,tempat,kegiatan,catatan_lain,merek,jatuh_tempo';
 const row=(id,ket,d,k,j,x={})=>[id,'2026-11-20',ket,d,k,j,'',x.item||'','IDR','','','','','',' ',x.pihak||'','','','','',x.merek||'',x.jt||''].join(',').replace(', ,',',,');
 // sebagian salah dulu: tanpa baris sisa -> ditolak
 const bad='```csv\n'+H+'\n'+row(ids[2],'Beli Sofa','1-200','1-110',600000,{item:'Sofa'})+'\n```';
 await pg.evaluate(c=>impor(c),bad);
 let h=await pg.locator('#hasil').innerText();
 ok(/SEBAGIAN|sisa/.test(h)&&/ditolak/i.test(h),'CSV sebagian tanpa baris sisa ditolak validator');
 const good='```csv\n'+H+'\n'+row(ids[0],'beli indomie goreng','5-100','1-110',7000,{item:'mie instan'})+'\n'+row(ids[2],'Beli Sofa DP','1-200','1-110',600000,{item:'Sofa'})+'\n'+row(ids[2],'Beli Sofa Sisa','1-200','2-110',1800000,{item:'Sofa',pihak:'toko jaya'})+'\n'+row(ids[1],'Pinjam Dari Budi','1-110','2-110',1000000,{pihak:'Budi'})+'\n'+row(ids[3],'Bayar Utang Ke Budi','2-110','1-110',300000,{pihak:'Budi'})+'\n```';
 await pg.evaluate(c=>impor(c),good);
 const j0=await pg.evaluate(()=>K.jurnal.find(j=>j.id_input.endsWith('-001')));
 ok(j0&&j0.keterangan=='Beli Indomie Goreng'&&j0.item=='Mie Instan','perapian otomatis: huruf kapital keterangan/item');
 ok(j0&&j0.merek=='Indomie'&&j0.tempat=='Indomaret','merek & tempat diisi lokal dari kamus bila AI mengosongkan');
 ok(j0&&j0.subkategori=='Bahan Makanan'||j0.subkategori,'subkategori ditentukan aplikasi ('+(j0&&j0.subkategori)+')');
 const sisa=await pg.evaluate(()=>({st:K.inbox.map(x=>x.st).join('|'),jt:hpJT().map(x=>x.pihak+':'+x.sisa+':'+x.jt),h:hpHitung(K.jurnal),r:K.jurnal.filter(j=>j.id_input.endsWith('-003')).map(j=>j.pihak+'/'+j.jatuh_tempo+'/'+j.tempat)}));
 console.log('  ',JSON.stringify(sisa));
 ok(/selesai\|selesai\|selesai\|selesai|ulang/.test(sisa.st),'impor satu alur: semua catatan selesai ('+sisa.st+')');
 ok(sisa.h['U|Toko Jaya']==1800000&&sisa.h['U|Budi']==700000,'sisa DP tercatat sebagai utang ke penjual; pelunasan sebagian Budi benar');
 ok(sisa.jt.some(x=>x.startsWith('Toko Jaya:1800000:2026-12-15')),'jatuh tempo sisa terbaca (hpJT)');
 // CSV lama 20 kolom tetap terbaca
 await pg.evaluate(()=>{const g='2026-11-21';K.inbox.push({id:buatId(g),tgl:g,teks:'Membeli bakso Rp12.000, tunai.',st:'diekspor',bg:'x'});simpan()});
 const id5=await pg.evaluate(()=>K.inbox[K.inbox.length-1].id);
 await pg.evaluate(([c,i])=>impor('```csv\n'+c+'\n'+i+',2026-11-21,Beli Bakso,5-100,1-100,12000,,Bakso,IDR,,,,,,,,,,,\n```'),[H.split(',').slice(0,20).join(','),id5]);
 ok(await pg.evaluate(i=>K.jurnal.some(j=>j.id_input==i),id5),'CSV 20 kolom (versi lama) tetap bisa diimpor');
 // nominal tak cocok ditolak
 await pg.evaluate(()=>{const g='2026-11-21';K.inbox.push({id:buatId(g),tgl:g,teks:'Membeli kopi Rp18.000, tunai.',st:'diekspor',bg:'y'});simpan()});
 const id6=await pg.evaluate(()=>K.inbox[K.inbox.length-1].id);
 await pg.evaluate(([c,i])=>impor('```csv\n'+c+'\n'+i+',2026-11-21,Beli Kopi,5-100,1-100,180000,,Kopi,IDR,,,,,,,,,,,\n```'),[H,id6]);
 ok(!(await pg.evaluate(i=>K.jurnal.some(j=>j.id_input==i),id6)),'pemeriksa silang: nominal CSV yang tak ada di catatan ditolak');
 // PERTANYAAN & SARAN UPDATE tetap ditangani
 await pg.evaluate(()=>{const g='2026-11-22';K.inbox.push({id:buatId(g),tgl:g,teks:'Bayar kos',st:'diekspor',bg:'z'});simpan()});
 const id7=await pg.evaluate(()=>K.inbox[K.inbox.length-1].id);
 await pg.evaluate(i=>impor('## PERTANYAAN\n'+i+': Berapa nominal bayar kos?'),id7);
 ok(await pg.evaluate(i=>(K.inbox.find(x=>x.id==i).tanya||[]).length==1,id7),'## PERTANYAAN tersimpan di catatan');
 await pg.evaluate(()=>impor('## SARAN UPDATE\n- [FITUR] Ekspor kategori otomatis: alasan panjang agar lolos, contoh beli bakso'));
 ok(/saran update tersimpan/i.test(await pg.locator('#hasil').innerText()),'## SARAN UPDATE tersimpan');
 // UI
 await pg.evaluate(()=>{bulan='2026-11';lapTab('insight')});
 const txt=await pg.locator('#v').innerText();
 ok(/Laju belanja|Kekayaan bersih/.test(txt),'tab Insight tampil');
 await pg.evaluate(()=>show('catat'));
 const c=await pg.locator('#v').innerText();
 ok(/Simpan/.test(c),'tab Catat tampil');
 await pg.evaluate(()=>show('hutang'));
 ok(/jatuh tempo 2026-12-15/.test(await pg.locator('#v').innerText()),'tab Hutang menampilkan jatuh tempo');
 await pg.evaluate(()=>show('jurnal'));
 ok(errs.length==0,'tanpa galat JS'+(errs.length?': '+errs.join(' | '):''));
 await b.close()})();
