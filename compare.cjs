'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
function load(file){
 const scripts=Array.from(fs.readFileSync(file,'utf8').matchAll(/<script>([\s\S]*?)<\/script>/g),x=>x[1]);
 const app=scripts[1],ctx=vm.createContext({});
 vm.runInContext(scripts[0],ctx); const window={};
 function part(a,b){ const i=app.indexOf(a), j=app.indexOf(b,i);assert(i>=0&&j>i,a+'/'+b);return app.slice(i,j)}
 const code=[part('const $=id=>','// These edges'),part('function flowState(s){','// Pressure held up'),
  part('const airCol=','function carsLabel('),part('const chamberRatio=','function rateOfTime('),
  part('const kSetpoints=','const kvLessons='),part('function kJointState(l){','function kJointUpdate('),
  'let sim={pos:1};return {sim,resetAir,evolve,valveState,setConsist,flowState,connectFault,runPreset,labAdvance,setKvt,setCombined,kMechanism,kJointState,freshLab,setAuxFault,overlapAt,stats:window.BloodTrainer?.stats}'
 ].join('\n');
 return new Function('THREE','window','"use strict";\n'+code)(ctx.THREE,window)
}
module.exports={load};if(require.main!==module)return;
const engines=['index.html',process.argv[2]||'blood.html'].map(load);
const metrics={scenarios:0,samples:0,numbers:0,angles:0,contacts:0,maxError:0};
let scope;
function check(a,b,key='state'){
 if(typeof a==='number' && typeof b==='number'){
  const diff=Math.abs(a-b);
  if(!(diff<=1e-10))throw Error(scope+' '+key+' '+a+' != '+b);
  metrics.maxError=Math.max(metrics.maxError,diff);
  metrics.numbers++;
  return;
 }
 if(a===b)return;
 if(a && b && typeof a==='object' && typeof b==='object'){
  if(a.length!==b.length)throw Error(scope+' '+key+' length '+a.length+' != '+b.length);
  for(const k of Object.keys(a))check(a[k],b[k],key+'.'+k);
  for(const k of Object.keys(b))if(!(k in a))check(undefined,b[k],key+'.'+k);
  return;
 }
 // Sparse UI flags default to false in the original implementation.
 if([false,undefined,0,null].includes(a)&&[false,undefined,0,null].includes(b))return;
 throw Error(scope+' '+key+' '+JSON.stringify(a)+' != '+JSON.stringify(b));
}
function km(mode,n,p,fault){
 metrics.scenarios++;
 for(const e of engines){
  e.setConsist(mode,[0,n,n]);
  const s=e.sim;
  e.resetAir(s,p);
  s.fault=fault&&fault!=='leak'?{id:fault}:null;
  s.leak=fault==='leak';
  s.pos=1;
 }
 for(const [pos,count] of [[0,13],[1,38],[4,12],[3,12],[2,14],[5,18],[1,27]]){
  for(const e of engines){e.sim.pos=pos;e.valveState(e.sim,0);e.evolve(0)}
  for(let i=0;i<count;i++){
   scope=['km',mode,n,p,fault,pos,i].join('/');
   for(const e of engines)e.evolve([.016,.03,.127,.5,.005,.009,.42][i%7]);
   check(...engines.map(e=>e.sim));
   check(...engines.map(e=>e.flowState(e.sim)));
   metrics.samples++;
  }
 }
}
const outs={hose:[75,75],both:[0,0],head:[0,2.4],tail:[2.4,0],seal:[1.45,1.45]};
function lab(mode,n,pair,preset=-1,fault='',edge=0){
 metrics.scenarios++;
 const labs=engines.map(e=>{
  e.setConsist(mode,[0,n,n]);
  const l=preset<0?e.freshLab(pair):e.runPreset(pair,preset);
  if(outs[fault])l.s.fault={id:fault,line:e.connectFault(l.s,edge,outs[fault],fault==='hose',fault!=='seal')};
  else if(fault)e.setAuxFault(l,{id:fault});
  return l;
 });
 for(let i=-1;i<180;i++){
  scope=['lab',mode,n,pair,preset,fault,edge,i].join('/');
  if(i>=0)engines.forEach((e,j)=>{
   const l=labs[j];
   if(i===20){if(pair)e.setCombined(l,4);else l.request=2}
   if(pair&&i===32)e.setCombined(l,3);
   if(i===53)e.setKvt(l,0);
   if(i===75)e.setKvt(l,1);
   if(i===82){if(pair)e.setCombined(l,1);else l.request=0}
   if(i===93&&fault&&!outs[fault])e.setAuxFault(l,null);
   if(i>=100&&i%10===0)e.setKvt(l,[2,3,4,5,0,1,3,1][i/10-10]);
   if(i===118&&pair)e.setCombined(l,5);
   if(i===136&&pair)e.setCombined(l,0);
   if(i===160&&pair)e.setCombined(l,1);
   e.labAdvance(l,[.017,.1,.31,.448,.005][i%5]);
  });
  check(...labs);
  for(const fn of ['kMechanism','kJointState'])check(...engines.map((e,j)=>e[fn](labs[j])),fn);
  metrics.samples++;
 }
}
for(const [mode,n] of [[0,0],[1,1],[1,22],[1,60],[1,120],[2,16],[2,30]]){
 for(const p of [0,3.5,5,6])km(mode,n,p);
 lab(mode,n,true);
}
for(const id of ['g','stab','ur','piston','check','leak'])km(1,22,5,id);
for(const pair of [true,false]){
 for(let p=0;p<6;p++)lab(1,22,pair,p);
 for(const id of ['nipple','shuttle','seat','tc'])lab(2,16,pair,-1,id);
}
for(const id of Object.keys(outs))for(const edge of [0,11,21])lab(1,22,true,-1,id,edge);
for(let t=0;t<=129;t+=.5){
 scope='angle '+t;
 const results=engines.map(e=>e.overlapAt(t));
 check(...results);
 metrics.angles++;metrics.contacts+=results[0].length;
}
metrics.calls=engines[1].stats();
assert(metrics.calls.every(n=>n>0));
console.log(JSON.stringify(metrics,null,2));
