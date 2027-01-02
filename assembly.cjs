'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
async function exercise(browser,file){
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 const errors=[],steps=[];
 page.on('pageerror',e=>errors.push(String(e)));
 try{
  const time=new Date('2026-01-01T10:00:00Z');
  await page.clock.install({time});
  await page.clock.pauseAt(new Date(+time+60000));
  const open=async hash=>{await page.goto(pathToFileURL(file).href+hash);await page.clock.runFor(96)};
  const press=async key=>{
   const el=page.locator('[data-act="'+key+'"]').first();
   assert(await el.count()&&await el.isEnabled(),key);
   await el.dispatchEvent('click');
  };
  await open('');
  await page.locator('[data-ob=returning]').dispatchEvent('click');
  for(const kvt of [true,false]){
   await open(kvt?'#kvt254':'#km394');await press(kvt?'lab-tab3':'learn');
   for(let unit=0;unit<(kvt?1:6);unit++){
    if(unit){await press('units');await press('unit'+unit)}
    for(const direction of ['out','in']){
     await press((kvt?'lab-':'')+direction);
     const n=await page.locator('#steps button').count();
     assert(n>0&&n<=100);
     for(let i=1;i<=n;i++){
      const label=await page.locator('#panel .row .label').first().textContent();
      assert(label.startsWith('Шаг '+i+' из '+n),label+' expected '+i);
      await press('next');
      await page.clock.fastForward(800);
      assert.deepEqual(errors,[]);
     }
     assert.equal(await page.locator('#panel [data-act="next"]').count(),0);
     const title=await page.locator('#panel h1').first().textContent();
     assert.match(title,/завершена|собран|разобран/);
     steps.push({kvt,unit,direction,n,title});
     console.error(file,kvt?'KVT':'KM',unit,direction,n,title);
    }
   }
  }
  return steps;
 }finally{await page.close()}
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--enable-unsafe-swiftshader']});
 try{
  const original=await exercise(browser,'index.html'),blood=await exercise(browser,'blood.html');
  assert.deepEqual(original,blood);
  console.log(JSON.stringify({original,blood,totalPerVersion:original.reduce((s,x)=>s+x.n,0)},null,2));
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
