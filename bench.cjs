'use strict';
const fs=require('node:fs'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const files=['index.html','blood.html'];
const bodies=files.map(f=>fs.readFileSync(f));
const server=http.createServer((req,res)=>{
 const k=files.indexOf(req.url.slice(1));
 if(k===-1){res.writeHead(204);res.end();return}
 res.writeHead(200,{'Content-Type':'text/html;charset=utf-8','Content-Length':bodies[k].length,'Cache-Control':'no-store'});
 res.end(bodies[k]);
});
async function fps(page,spin=false){
 return page.evaluate(spin=>new Promise(resolve=>{
  const c=document.querySelector('#model');
  let start,count=0;
  function tick(time){
   start??=time;
   if(spin)c.dispatchEvent(new PointerEvent('pointermove',{pointerId:1,pointerType:'mouse',clientX:160+90*Math.sin(time/300),clientY:190,buttons:1}));
   if(time-start>=2400){resolve(1000*count/(time-start));return}
   count++;requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
 }),spin);
}
async function run(browser,round,id,mobile){
 const page=await browser.newPage(mobile?{viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true,isMobile:true}:{viewport:{width:1366,height:768},deviceScaleFactor:1});
 try{
  const cdp=await page.context().newCDPSession(page);
  if(mobile)await cdp.send('Emulation.setCPUThrottlingRate',{rate:2});
  const errors=[];page.on('pageerror',err=>errors.push(err.message));
  const result={round,file:files[id],mobile};
  const url='http://127.0.0.1:'+server.address().port+'/'+files[id];
  const trigger=act=>page.locator('[data-act="'+act+'"]').first().dispatchEvent('click',{timeout:6000});
  await page.goto(url);
  result.readyMs=await page.evaluate(async()=>{
   await document.fonts.ready;
   await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
   return performance.now();
  });
  await page.locator('[data-ob=returning]').click({timeout:8000});
  await page.goto(url+'#train');
  await trigger('lab-M4');
  result.trainFps=await fps(page);
  if(id)assert(await page.evaluate(()=>window.BloodTrainer.stats()[1]>0));
  const used=await cdp.send('Runtime.getHeapUsage');
  result.heapMiB=used.usedSize/1048576;
  const info=await browser.newBrowserCDPSession();
  const processes=(await info.send('SystemInfo.getProcessInfo')).processInfo.filter(p=>p.type==='renderer');
  result.renderers=processes.length;
  result.rssMiB=processes.reduce((a,p)=>a+Number(fs.readFileSync('/proc/'+p.id+'/status','utf8').match(/VmRSS:\s*(\d+)/)[1]),0)/1024;
  assert(result.rssMiB>0);
  await info.detach();
  if(round<Number(process.env.SPIN_ROUNDS||2)){
   await page.goto(url+'#kvt254');
   await trigger('lab-tab3');
   const canvas=page.locator('#model');
   await canvas.waitFor({state:'visible',timeout:8000});
   const box=await canvas.boundingBox();
   await page.mouse.move(box.x+box.width*.5,box.y+box.height*.52);
   await page.mouse.down();
   assert(await canvas.evaluate(c=>c.hasPointerCapture(1)));
   result.spinFps=await fps(page,true);
   await page.mouse.up();
  }
  assert.deepEqual(errors,[]);
  return result;
 }finally{await page.context().close()}
}
function median(arr){arr.sort((a,b)=>a-b);return (arr[(arr.length-1)>>1]+arr[arr.length>>1])/2}
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--enable-unsafe-swiftshader','--enable-precise-memory-info']});
 try{
  const runs=[],summary=[];
  for(let round=0;round<Number(process.env.ROUNDS||4);round++)
   for(const mobile of [false,true])for(const id of round%2?[1,0]:[0,1]){
    const result=await run(browser,round,id,mobile);
    runs.push(result);console.error(JSON.stringify(result));
   }
  for(const mobile of [false,true])for(const file of files){
   const rows=runs.filter(r=>r.mobile===mobile&&r.file===file);
   const item={mobile,file};
   for(const k of ['readyMs','trainFps','heapMiB','rssMiB','spinFps'])item[k]=median(rows.map(r=>r[k]).filter(Number.isFinite));
   summary.push(item);
  }
  console.log(JSON.stringify({version:browser.version(),summary,runs},null,2));
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1}).finally(()=>server.close());
