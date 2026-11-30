// Uji fitur v9 (saldo awal di Catat, lolos-tapi-reprompt, anti-duplikat, kolom baru, logo). Butuh server statis port 8765: node tests/e2e2.js
const {chromium}=require('playwright');
const ok=(c,m)=>{console.log((c?'  ✔ ':'  ✘ ')+m);if(!c)process.exitCode=1};
const H='id_input,tanggal,keterangan,akun_debit,akun_kredit,jumlah,subkategori,item,mata_uang,jumlah_asing,kurs,cicilan_tenor,cicilan_per_bulan,cicilan_jatuh_tempo,cicilan_akun_bayar,pihak,tujuan,tempat,kegiatan,catatan_lain';
(async()=>{
 const b=await chromium.launch(),pg=await b.newPage({viewport:{width:420,height:900}}),errs=[];
 pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()=='error')errs.push(m.text())});
 await pg.goto('http://localhost:8765/index.html');await pg.evaluate(()=>{localStorage.clear()});await pg.reload();
 // ---- logo
 const lg=await pg.locator('header svg.logo').boundingBox();ok(lg&&lg.width>=28&&lg.height>=28,'logo tampil di header (inline SVG, tanpa file terpisah)');
 await pg.screenshot({path:process.env.SHOT||'/tmp/shot1.png'});
 // ---- saldo awal di awal Catat
 ok(await pg.locator('#sacard').count()==1,'kartu Saldo awal ada di awal tab Catat');
 ok(await pg.evaluate(()=>document.querySelector('#v').firstElementChild.id)=='sacard','kartu Saldo awal paling atas');
 await pg.fill('#sa_1-100','100000');await pg.fill('#san_1-110','BCA');await pg.fill('#sa_1-110','500000');
 await pg.evaluate(()=>saldoAwalCatat());
 ok(await pg.locator('#sacard').count()==0,'setelah diisi, kartu Saldo awal hilang');
 ok(await pg.evaluate(()=>K.jurnal.filter(j=>j.id_input.startsWith('SA-')).length)==2&&await pg.evaluate(()=>K.nama['1-110'])=='BCA','2 jurnal saldo awal + nama bank tersimpan');
 ok(/Catat transaksi/.test(await pg.locator('#v').innerText())&&await pg.locator('#teks').count()==1,'Catat kembali seperti semula');
 await pg.evaluate(()=>show('atur'));ok(/Saldo awal tercatat/.test(await pg.locator('#v').innerText()),'Pengaturan memuat daftar saldo awal untuk diedit');
 await pg.evaluate(()=>ubahSA(K.jurnal.findIndex(j=>j.id_input.startsWith('SA-1-100'))));
 ok(await pg.locator('#e_jm').count()==1,'Ubah saldo awal membuka form edit (tanggal & jumlah)');
 await pg.evaluate(()=>{edIdx=-1;show('catat')});
 await pg.evaluate(()=>{ask=(m,y)=>y();undo()});ok(await pg.locator('#sacard').count()==1,'Undo saldo awal -> kartu muncul lagi');
 await pg.evaluate(()=>lewatSA());ok(await pg.locator('#sacard').count()==0,'"Nanti saja" menyembunyikan kartu');
 // ---- reprompt
 await pg.evaluate(()=>{['Membayar Pak Eko Rp150.000, tunai.','Membeli bakso Rp12.000 di Warung Dedi saat makan siang tim, tunai.'].forEach(t=>{document.querySelector('#teks').value=t;tambah()})});
 const ids=await pg.evaluate(()=>K.inbox.map(x=>x.id));
 await pg.evaluate(()=>{const q=PRT.ekspor;});await pg.evaluate(()=>{show('tukar');salinBag('ekspor',0)});await pg.waitForTimeout(200);
 const row=(i,ket,d,k,j,sub,item,tmp,keg,cat)=>[ids[i],K0,ket,d,k,j,sub,item,'IDR','','','','','','','','',tmp||'',keg||'',cat||''].join(',');
 var K0=await pg.evaluate(()=>K.inbox[0].tgl);
 const csv1=[H,row(0,'Bayar Pak Eko ?','5-900','1-100',150000,'','Jasa Pak Eko','','','RAGU: tujuan tidak disebut'),row(1,'Beli Bakso','5-100','1-100',12000,'','Bakso','Warung Dedi','Makan Siang Tim','')].join('\n');
 await pg.evaluate(t=>{bufSet(t);impor(t)},csv1);
 let st=await pg.evaluate(()=>({n:K.inbox.map(x=>x.st),j:K.jurnal.filter(j=>!j.id_input.startsWith('SA-')).length,ul:K.inbox[0].ulang,bk:K.jurnal.find(j=>j.item=='Bakso')}));
 ok(st.j==2&&st.n[0]=='ulang'&&st.n[1]=='selesai','lolos tapi reprompt: 2 jurnal masuk, catatan ragu berstatus "ulang", yang jelas "selesai" ('+JSON.stringify(st.n)+')');
 ok(st.ul&&st.ul.r.some(r=>/AI ragu/.test(r))&&st.ul.r.some(r=>/Kategori belum pasti/.test(r)),'alasan tinjau ulang tercatat: '+(st.ul&&st.ul.r.join(' | ')));
 ok(st.bk.tempat=='Warung Dedi'&&st.bk.kegiatan=='Makan Siang Tim','kolom tempat & kegiatan tersimpan di jurnal');
 const li=await pg.locator('.list').innerText();ok(/tinjau ulang/i.test(li)&&!/Warung Dedi saat makan siang tim, tunai\.\s*\n.*tinjau/.test(li),'daftar Catat menandai catatan yang perlu tinjau ulang');
 await pg.evaluate(()=>show('tukar'));
 const ex=await pg.evaluate(()=>PRT.ekspor.map(q=>q.t).join('\n'));
 ok(/TINJAU ULANG \(alasan:/.test(ex)&&/JURNAL SAAT INI: Bayar Pak Eko/.test(ex),'salinan prompt berikutnya memuat catatan tinjau-ulang + jurnal saat ini');
 ok(!/Membeli bakso Rp12.000 di Warung Dedi/.test(ex.split('# DATA')[1]||''),'catatan yang sudah beres tidak ikut diekspor lagi');
 ok(/DAFTAR TEMPAT REFERENSI\nWarung Dedi/.test(ex),'daftar tempat referensi masuk prompt');
 // impor ulang: ganti, bukan tambah
 await pg.evaluate(()=>salinBag('ekspor',0));
 const csv2=[H,row(0,'Bayar Servis Ac Kamar','5-120','1-100',150000,'Perbaikan Rumah','Servis Ac','Rumah Bu Rina','Servis Ac Kamar','Titipan dari Bu Rina')].join('\n');
 await pg.evaluate(t=>{bufSet(t);impor(t)},csv2);
 st=await pg.evaluate(()=>({n:K.inbox.map(x=>x.st),j:K.jurnal.filter(j=>!j.id_input.startsWith('SA-')),dd:K.jurnal.filter(j=>j.id_input.indexOf('-001')>0)}));
 ok(st.j.length==2&&st.n[0]=='selesai','tinjau ulang menggantikan baris lama: tetap 2 jurnal (tidak ada duplikat), status kembali "selesai"');
 const pe=st.j.find(j=>j.item=='Servis Ac');ok(pe&&pe.akun_debit=='5-120'&&pe.catatan_lain=='Titipan dari Bu Rina'&&!st.j.some(j=>j.item=='Jasa Pak Eko'),'baris lama diganti isi baru (kategori, tempat, kegiatan, catatan lain)');
 // impor CSV yang sama lagi -> dilewati
 await pg.evaluate(t=>{bufSet(t);impor(t)},csv2);
 ok(await pg.evaluate(()=>K.jurnal.filter(j=>!j.id_input.startsWith('SA-')).length)==2,'impor ulang CSV yang sama: tetap 2 jurnal');
 await pg.evaluate(t=>{bufSet(t);impor(t)},csv1);
 ok(await pg.evaluate(()=>K.jurnal.filter(j=>!j.id_input.startsWith('SA-')).length)==2&&await pg.evaluate(()=>K.jurnal.some(j=>j.item=='Servis Ac')),'CSV lama (versi ragu) tidak bisa menimpa/menggandakan catatan yang sudah selesai');
 // sub kategori: terapkan ulang tidak menambah baris
 const n0=await pg.evaluate(()=>K.jurnal.length);await pg.evaluate(()=>{terapkanUlang();tetapkanItem&&0});
 ok(await pg.evaluate(()=>K.jurnal.length)==n0,'pemetaan subkategori ulang tidak menambah/menggandakan baris');
 ok(await pg.evaluate(()=>idxDup().length)==0,'penjaga duplikasi: tidak ada baris ganda');
 // duplikat sengaja -> banner + hapus
 await pg.evaluate(()=>{K.jurnal.push(Object.assign({},K.jurnal.find(j=>j.item=='Bakso'),{subkategori:'Jajanan'}));show('jurnal')});
 ok(/baris jurnal ganda/.test(await pg.locator('#v').innerText()),'baris ganda (beda subkategori saja) terdeteksi & ada tombol hapus');
 await pg.evaluate(()=>{ask=(m,y)=>y();hapusDup()});ok(await pg.evaluate(()=>K.jurnal.filter(j=>j.item=='Bakso').length)==1,'hapus duplikat -> tinggal satu transaksi');
 // minta tinjau ulang manual dari Jurnal
 await pg.evaluate(()=>{edIdx=K.jurnal.findIndex(j=>j.item=='Bakso');show('jurnal');mintaUlangForm()});await pg.fill('#ulr','ini sebenarnya makan bersama klien');await pg.evaluate(()=>mintaUlang(K.jurnal.find(j=>j.item=='Bakso').id_input));
 const u2=await pg.evaluate(()=>K.inbox[1]);ok(u2.st=='ulang'&&/klien/.test(u2.ulang.r[0]),'tombol "Tinjau ulang dengan AI" dari Jurnal memasukkan catatan ke antrean');
 await pg.evaluate(()=>show('tukar'));ok(/klien/.test(await pg.evaluate(()=>PRT.ekspor.map(q=>q.t).join('\n'))),'alasan pengguna ikut di prompt');
 // terima apa adanya
 await pg.evaluate(()=>{show('catat');terimaUl(K.inbox[1].id)});ok(await pg.evaluate(()=>K.inbox[1].st)=='selesai','tombol ✓ menerima apa adanya');
 // batas 2 putaran: sub tidak cocok
 await pg.evaluate(()=>{K.inbox.push({id:'T-991231-001',tgl:'2026-11-30',teks:'Membeli sesuatu aneh Rp5.000 tunai',st:'baru'});simpan();show('catat')});
 const rr=(it)=>[H,['T-991231-001','2026-11-30','Beli Barang Aneh','5-900','1-100',5000,'',it,'IDR','','','','','','','','','','',''].join(',')].join('\n');
 for(let i=0;i<4;i++){await pg.evaluate(t=>{bufSet(t);impor(t)},rr('Barang Aneh'+(i?' '+'X'.repeat(i):'')))}
 const cap=await pg.evaluate(()=>K.inbox.find(x=>x.id=='T-991231-001'));ok(cap.st=='selesai'&&!cap.ulang&&await pg.evaluate(()=>K.jurnal.filter(j=>j.id_input=='T-991231-001').length)==1,'putaran tinjau ulang dibatasi (maks 2) lalu selesai; tetap 1 jurnal');
 // prompt: contoh CSV 20 kolom
 const pr=await pg.evaluate(()=>buatPrompt([{id:'T-1',tgl:'2026-01-01',teks:'x'}],[],{},[],[],[],{},[]));
 const ex2=pr.split('## CONTOH')[1].split('```csv')[1].split('```')[0].trim().split('\n');
 ok(ex2.every(l=>l.split(',').length==20),'semua baris contoh CSV di prompt tepat 20 kolom ('+ex2.length+' baris)');
 ok(/catatan_lain/.test(pr)&&/RAGU/.test(pr)&&/TINJAU ULANG/.test(pr),'prompt memuat aturan kolom baru + RAGU + TINJAU ULANG');
 // impor CSV lama 17 kolom masih terbaca
 await pg.evaluate(()=>{K.inbox.push({id:'T-991231-002',tgl:'2026-11-30',teks:'Membeli teh botol Rp7.000 tunai',st:'baru'});simpan()});
 const old17=H.split(',').slice(0,17).join(',')+'\nT-991231-002,2026-11-30,Beli Teh Botol,5-100,1-100,7000,,Teh Botol,IDR,,,,,,,,';
 await pg.evaluate(t=>{bufSet(t);impor(t)},old17);ok(await pg.evaluate(()=>K.inbox.find(x=>x.id=='T-991231-002').st)=='selesai','CSV lama 17 kolom tetap bisa diimpor');
 // laporan & jurnal menampilkan tempat/kegiatan
 await pg.evaluate(()=>show('jurnal'));ok(/Warung Dedi/.test(await pg.locator('#v').innerText()),'tempat/kegiatan tampil di daftar Jurnal');

 // ---- saran update
 const bal=[H,['T-991231-002','2026-11-30','Beli Teh Botol','5-100','1-100',7000,'','Teh Botol','IDR','','','','','','','','','','',''].join(','),'```','## PERTANYAAN','T-991231-009: Berapa nominalnya?','## SARAN UPDATE','- [KOLOM BARU] Metode bayar: 6 catatan menyebut voucher','2. [AKUN BARU] Refund: 3 catatan refund masuk 4-120'].join('\n');
 await pg.evaluate(()=>{K.saran=[];K.saranArsip=[];show('tukar')});
 await pg.evaluate(t=>{impor('```csv\n'+t.split('\n').slice(0,2).join('\n')+'\n```\n'+t.split('\n').slice(3).join('\n'))},bal);
 let sr=await pg.evaluate(()=>({s:K.saran.map(x=>x.t),tq:K.inbox.some(x=>x.tanya)}));
 ok(sr.s.length==2&&/Metode bayar/.test(sr.s[0])&&/Refund/.test(sr.s[1]),'saran update dari balasan AI tersimpan ('+sr.s.length+')');
 await pg.evaluate(()=>{show('tukar');impor('## SARAN UPDATE\n- [KOLOM BARU] Metode bayar: 6 catatan menyebut voucher')});
 ok(await pg.evaluate(()=>K.saran.length)==2,'saran sama tidak digandakan');
 await pg.evaluate(()=>show('atur'));const at=await pg.locator('#v').innerText();ok(/Saran pembaruan \(2\)/.test(at)&&/Salin saran update/.test(at),'Pengaturan memuat kartu saran + tombol salin');
 const tx=await pg.evaluate(()=>teksSaran());ok(/1\. \[KOLOM BARU\]/.test(tx)&&/2\. \[AKUN BARU\]/.test(tx),'teks salinan berisi semua saran');
 await pg.evaluate(()=>tolakSaran(K.saran[0].k));ok(await pg.evaluate(()=>K.saran.length)==1,'saran bisa dibuang satu per satu');
 await pg.evaluate(()=>{show('tukar');impor('## SARAN UPDATE\n- [KOLOM BARU] Metode bayar: 6 catatan menyebut voucher')});
 ok(await pg.evaluate(()=>K.saran.length)==1,'saran yang ditolak tidak muncul lagi');
 const p2=await pg.evaluate(()=>{show('tukar');return PRT.ekspor.length?PRT.ekspor.map(q=>q.t).join('\n'):buatPrompt([{id:'T-1',tgl:'2026-01-01',teks:'x'}],[],{},[],[],[],{},[],['DITOLAK: Metode bayar'])});
 ok(/SARAN UPDATE/.test(p2)&&/DAFTAR SARAN YANG SUDAH DITANGANI/.test(p2),'prompt memuat aturan saran + daftar yang sudah ditangani');
 await pg.evaluate(()=>{ask=(m,y)=>y();show('atur');selesaiSaran('selesai')});
 ok(await pg.evaluate(()=>K.saran.length)==0&&!/Saran pembaruan/.test(await pg.locator('#v').innerText()),'setelah ditandai dikerjakan, bagian saran hilang dari Pengaturan');
 ok(errs.length==0,'tanpa galat JS'+(errs.length?': '+errs.join(' || '):''));
 await b.close();
})();
