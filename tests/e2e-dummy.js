// Tes tombol Hapus & Reset data dummy; data asli tidak boleh tersentuh. Server statis port 8765.
const {chromium}=require('playwright');
const ok=(c,m)=>{console.log((c?'  ✔ ':'  ✘ ')+m);if(!c)process.exitCode=1};
(async()=>{const b=await chromium.launch(),pg=await b.newPage(),errs=[];pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('http://localhost:8765/index.html');await pg.evaluate(()=>{localStorage.clear();localStorage.setItem('keu',JSON.stringify({inbox:[{id:'ASLI',tgl:'2026-11-01',teks:'x',st:'baru'}],jurnal:[]}));localStorage.setItem('keu-mode','dummy')});await pg.reload();
 const yes=async()=>{await pg.waitForSelector('#modal:not([hidden]) button.pri, #modal:not([hidden]) button.red');await pg.evaluate(()=>{const bs=[...document.querySelectorAll('#modal button')];(bs.find(x=>/Hapus|Reset/.test(x.textContent))||bs[bs.length-1]).click()})};
 await pg.evaluate(()=>show('tukar'));
 ok(await pg.evaluate(()=>!!document.querySelector('[onclick="hapusDummy()"]')&&!!document.querySelector('[onclick="resetDummy()"]')),'tombol Hapus & Reset tampil di panel dummy');
 await pg.evaluate(()=>contohDummy());const n1=await pg.evaluate(()=>K.inbox.length);ok(n1>0,'contoh terisi ('+n1+')');
 await pg.evaluate(()=>hapusDummy());await yes();
 ok(await pg.evaluate(()=>K.inbox.length==0&&K.jurnal.length==0),'Hapus mengosongkan data dummy');
 await pg.evaluate(()=>resetDummy());await yes();
 ok(await pg.evaluate(n=>K.inbox.length==n&&K.jurnal.some(j=>j.id_input.startsWith('SA-')),n1),'Reset mengembalikan contoh + saldo awal');
 await pg.evaluate(()=>{contohDummy();resetDummy()});await yes();const a=await pg.evaluate(()=>K.inbox.length);ok(a===n1,'reset idempoten (dua kali = hasil sama)');
 ok(await pg.evaluate(()=>JSON.parse(localStorage.getItem('keu')).inbox[0].id==='ASLI'),'data asli tidak tersentuh');
 ok(errs.length==0,'tanpa galat JS '+errs.join(';'));await b.close()})();
