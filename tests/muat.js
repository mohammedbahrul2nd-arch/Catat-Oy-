// Pemuat bersama untuk tes Node: menjalankan coa.js + analisis.js dalam satu konteks (tanpa browser).
const vm=require('vm'),fs=require('fs'),path=require('path');
module.exports=function(extra){
 const dir=path.join(__dirname,'..');
 const ctx=vm.createContext({console,Math,Date,JSON,Object,Array,Set,Map,RegExp,Number,String,parseInt,parseFloat,isFinite});
 const run=(code,name)=>vm.runInContext(code,ctx,{filename:name});
 run('const K={nama:{},tabungan:{},jurnal:[],inbox:[],sub:{}};const hpHitung=()=>({});const nm=c=>c;','stub');
 ['coa.js','analisis.js'].forEach(f=>run(fs.readFileSync(path.join(dir,f),'utf8'),f));
 if(extra)run(extra,'extra');
 return{ctx,run};
};
