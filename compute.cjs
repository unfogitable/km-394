'use strict';
const {load}=require('./compare.cjs'), assert=require('node:assert/strict');
const engines=['index.html','blood.html'].map(load);
function run(e,mode,n){
 e.setConsist(mode,[0,n,n]);
 const l=e.freshLab(true);
 let checksum=0;
 const start=performance.now();
 for(let i=0;i<3600;i++){
  if(i===0||i===1500)e.setCombined(l,4);
  if(i===156||i===1680)e.setCombined(l,3);
  if(i===610)e.setKvt(l,4);
  if(i===745)e.setKvt(l,1);
  if(i===910||i===2580)e.setCombined(l,1);
  if(i===2100)e.setCombined(l,5);
  e.labAdvance(l,1/60);
  const x=e.kJointState(l);
  checksum+=l.tc+l.s.ur+l.s.tm+Number(x.flow.apply)+(l.s.train?.cylinder?.at(-1)||0);
 }
 assert(Number.isFinite(checksum));
 return {ms:performance.now()-start,checksum};
}
const median=xs=>{const s=xs.slice().sort((a,b)=>a-b);return (s[4]+s[5])/2};
const results=[];
for(const [mode,n] of [[0,0],[1,22],[2,30],[1,120]]){
 const times=[[],[]];
 let checksum;
 for(let r=-2;r<10;r++){
  const out=[];
  for(const id of r%2?[1,0]:[0,1]){
   out[id]=run(engines[id],mode,n);
   if(r>=0)times[id].push(out[id].ms);
  }
  checksum=out[0].checksum;
  assert.equal(checksum,out[1].checksum);
 }
 results.push({mode,n,ms:times.map(median),checksum,times});
}
console.log(JSON.stringify({node:process.version,results},null,2));
