// Pemuat app lengkap (coa+audit+analisis+fitur+app) di Node tanpa browser: DOM & localStorage palsu.
// Dipakai tes v18 untuk memanggil impor() / cicCocok() dsb. langsung. Contoh: const A=require('./muat-app')({inbox:[...],jurnal:[...]});
const vm=require('vm'),fs=require('fs'),path=require('path');
module.exports=function(seed){
 const dir=path.join(__dirname,'..'),els={},LS={};
 const mk=sel=>{const o={innerHTML:'',value:'',textContent:'',style:{},dataset:{},className:'',hidden:false,open:false,disabled:false,classList:{add(){},remove(){}},
  scrollIntoView(){},focus(){},select(){},setSelectionRange(){},appendChild(){},removeChild(){},setAttribute(){}};
  return new Proxy(o,{get:(t,k)=>k in t?t[k]:(()=>[]),set:(t,k,v)=>(t[k]=v,true)})};
 const doc={querySelector:s=>els[s]||(els[s]=mk(s)),querySelectorAll:()=>[],createElement:()=>mk('x'),body:mk('body'),execCommand:()=>true,getElementById:s=>doc.querySelector('#'+s)};
 const ls={getItem:k=>k in LS?LS[k]:null,setItem:(k,v)=>{LS[k]=String(v)},removeItem:k=>{delete LS[k]},clear(){Object.keys(LS).forEach(k=>delete LS[k])}};
 if(seed)LS.keu=JSON.stringify(seed);
 const ctx=vm.createContext({console,Math,Date,JSON,Object,Array,Set,Map,RegExp,Number,String,parseInt,parseFloat,isFinite,isNaN,setTimeout:()=>0,clearTimeout(){},
  document:doc,localStorage:ls,navigator:{},location:{reload(){}},URL:{createObjectURL:()=>''},Blob:function(){},Promise,Error,Intl});
 ctx.window=ctx;
 ['coa.js','audit.js','analisis.js','fitur.js','app.js'].forEach(f=>{
  let c=fs.readFileSync(path.join(dir,f),'utf8');
  if(f=='app.js')c+='\n;globalThis.__K=K;';   // const K top-level tidak jadi properti global
  vm.runInContext(c,ctx,{filename:f})});
 const run=c=>vm.runInContext(c,ctx);
 return{ctx,run,K:ctx.__K,els,hasil:()=>doc.querySelector('#hasil').innerHTML,LS};
};
