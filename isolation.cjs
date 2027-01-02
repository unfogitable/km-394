'use strict';
// Same origin as the two Pages sites. Route their URLs to the exact local bytes.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const fs=require('node:fs'),crypto=require('node:crypto');
const root='https://unfogitable.github.io/',original=root+'km-394/',blood=root+'km-394-blood/';
const version=blood+'versions.html';
const files={[original]:'index.html',[blood]:'blood.html',[version]:'versions.html'};
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
 try{
  const c=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
  await c.route('**/*',route=>{
   const url=route.request().url().split(/[?#]/)[0],f=files[url];
   return route.fulfill(f?{path:f,contentType:'text/html;charset=utf-8'}:{status:204});
  });
  const p=await c.newPage(),errors=[];
  p.setDefaultTimeout(7500);
  p.on('pageerror',e=>errors.push(e.message));
  const welcome='[data-ob=returning]';
  await p.goto(original);
  await p.locator(welcome).click();
  const storage=()=>p.evaluate(()=>({...localStorage}));
  const saved=await storage();
  assert(Object.keys(saved).length);
  await p.goto(blood);
  assert.equal(await p.evaluate(()=>window.BloodTrainer.sha256),crypto.createHash('sha256').update(fs.readFileSync('engine.wasm')).digest('hex'));
  await p.locator(welcome).click();
  const extra=await storage();
  for(const key in saved)assert.equal(saved[key],extra[key]);
  assert(Object.keys(extra).some(key=>key.includes('.blood.')));
  await p.locator('a[href="./versions.html?original"]').click();
  const frame=()=>p.frames().find(f=>f.parentFrame());
  for(const [i,id] of ['original','blood','original'].entries()){
   await p.locator('#'+id+'[aria-current=page]').waitFor();
   await p.waitForLoadState('load');
   const f=frame();
   assert.equal(f.url(),id==='blood'?blood:original);
   assert.equal(await f.evaluate(()=>!!window.BloodTrainer),id==='blood');
   assert.equal(await f.locator(welcome).isVisible(),false);
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   if(i<2)await p.locator(i===0?'#blood':'#original').click();
  }
  assert.deepEqual(errors,[]);
  const q=await c.newPage();
  q.setDefaultTimeout(6000);
  await q.addInitScript(()=>{window.WebAssembly=undefined});
  await q.goto(blood);
  assert(await q.getByRole('link',{name:'Открыть Original'}).isVisible());
  assert.equal(await q.evaluate(()=>!!window.BloodTrainer),false);
  console.log('OK: isolated storage, embedded digest, switch Original/Blood/Original, no JS fallback');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
