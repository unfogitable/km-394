'use strict';
// Extra checks for bounds, numerical drift, past regressions and fault recovery.
const {load}=require('./compare.cjs'), assert=require('node:assert/strict');
const engines=['index.html','blood.html'].map(load);
const metrics={lengths:0,states:0,readings:0,maxError:0};
function verify([l,r]){
 const keys=['pm','tm','over','ur'];
 const values=x=>[...keys.map(k=>x.s[k]),x.vr,x.kdo,x.tc,x.zr,...(x.s.train?[...x.s.train.pipe,...x.s.train.cylinder,...x.s.train.spare]:[])];
 const a=values(l),b=values(r);
 assert.equal(a.length,b.length);
 for(let i=0;i<a.length;i++){
  const diff=Math.abs(a[i]-b[i]);
  assert(diff<1e-10&&a[i]>=-1e-10&&a[i]<10,'Invalid reading '+i+' '+a[i]+' '+b[i]);
  metrics.maxError=Math.max(metrics.maxError,diff);
  metrics.readings++;
 }
 metrics.states++;
}
function newPair(mode,n){
 return engines.map(e=>{
  e.setConsist(mode,[0,n,n]);
  const l=e.freshLab(true);
  assert.equal(l.s.train?.n??0,n);
  return l;
 });
}
for(const [mode,limit] of [[0,0],[1,120],[2,30]]){
 for(let n=mode?1:0;n<=limit;n++){
  const labs=newPair(mode,n);
  for(let i=0;i<32;i++){
   engines.forEach((e,j)=>{
    const l=labs[j];
    if(i===2)e.setCombined(l,4);
    if(i===6)e.setCombined(l,3);
    if(n&&i===9)l.s.fault={id:'hose',line:e.connectFault(l.s,n-1,[75,75],true,true)};
    if(i===14)l.s.fault=null;
    if(i===15)e.setCombined(l,0);
    if(i===17)e.setCombined(l,1);
    if(i===20)e.setKvt(l,4);
    if(i===24)e.setKvt(l,0);
    if(i===29)e.setKvt(l,1);
    e.labAdvance(l,.35);
   });
   verify(labs);
  }
  metrics.lengths++;
 }
}
const long=newPair(1,22);
for(const l of long){
 const s=l.s;
 s.ur=s.tm=s.over=s.signal=6;
 s.train.pipe.fill(6);s.train.spare.fill(6);
 s.train.reference.fill(6);s.train.localMin.fill(6);
 l.sensor.reference.fill(6);l.sensor.localMin.fill(6);l.zr=6;
}
let peakTC=0;
for(let i=0;i<780;i++){
 engines.forEach((e,j)=>e.labAdvance(long[j],1));
 verify(long);
 peakTC=Math.max(peakTC,long[0].tc,...long[0].s.train.cylinder);
}
const {ur,tm,train}=long[0].s;
metrics.overcharge={seconds:780,ur,tm,tail:train.pipe.at(-1),peakTC};
assert(peakTC<.001);
assert(Math.abs(ur-5)<.01&&Math.abs(tm-5)<.01&&Math.abs(train.pipe.at(-1)-5)<.01);
console.log(JSON.stringify(metrics,null,2));
