// Проверка собранного тренажёра. Не требует сервера и доступа к GitHub.
// npm install --no-save playwright
// npx playwright install chromium
// node test-qa.cjs [путь к index.html]
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const assert = require('node:assert/strict');
const {chromium} = require('playwright');

const file = process.argv[2] || (fs.existsSync('dist/index.html') ? 'dist/index.html' : 'index.html');
const url = pathToFileURL(path.resolve(file)).href;

// Первое знакомство. Все переходы идут через настоящие кнопки и адреса.
async function checkWelcome(browser) {
  const page = await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  const start = new Date('2026-01-01T10:00:00Z');
  await page.clock.install({time:start});
  await page.clock.pauseAt(new Date(+start+60000));
  const frame = () => page.clock.runFor(96);
  const open = async hash => {
    await page.goto(url + (hash ? '#' + hash : ''));
    await frame();
  };
  const pick = async id => {
    const control = page.locator('[data-ob="'+id+'"]');
    assert(await control.isVisible(), 'Нет кнопки подсказки '+id);
    await control.dispatchEvent('click');
    await frame();
  };
  const closed = async () => assert.equal(await page.locator('dialog[open]').count(),0);
  const demo = async action => {
    const node=page.locator('#obFields [data-demo="'+action+'"]');
    assert(await node.isVisible(), 'Нет кнопки примера '+action);
    await node.dispatchEvent('click');
    await frame();
    assert.equal(await page.locator('#obFields [data-act]').count(),0);
  };
  const map = async (n,id,flows) => {
    await page.locator('[data-map="'+n+'"]').dispatchEvent('click');
    await frame();
    const actual=await page.locator('#obDiagram').evaluate(host=>{
      const svg=host.shadowRoot.querySelector('svg');
      const active=svg.kActiveKey?.split('|')||Array.from(svg.querySelectorAll('.trace.plus,.trace.minus'))
        .filter(lane=>getComputedStyle(lane).display!=='none').map(lane=>lane.dataset.lane);
      return {id:svg.id,active};
    });
    assert.equal(actual.id,id);
    for (const flow of flows) assert(actual.active.includes(flow),id+' не показан путь '+flow+' ('+actual.active+')');
  };
  await open('');
  await pick('new');
  await pick('lesson');
  await page.waitForURL(url+'#intro');
  assert(await page.locator('#dsIndex').isVisible());
  await closed();
  for (const [mode, label] of [['km394','КМ № 394'],['kvt254','КВТ № 254'],['train','КМ + КВТ']]) {
    await open(mode);
    assert.equal(await page.locator('.obMeta b').textContent(),label);
    await pick('next');
    await pick('back');
    for (let i=1;i<=9;i++) {
      assert.equal(await page.locator('.obMeta span').textContent(),i+' из 9');
      for (const [width,height] of [[320,568],[844,390],[1024,540],[1360,820],[390,844]]) {
        await page.setViewportSize({width,height});
        await frame();
        const problem = await page.evaluate(i => {
          const box = s => document.querySelector(s).getBoundingClientRect();
          const ring=box('#obRing,#obScene'),card=box('#obCard');
          const target=box(['#panel [data-valve]','#gbar,.kMeters','#tabs','.dsPaper,.kUnder','#obDiagram','#trBar .trControls','#fxButton','#obFields','#obFields'][i-1]);
          if (card.top<0||card.left<0||card.right>innerWidth+1||card.bottom>innerHeight+1) return 'подсказка за экраном';
          if (ring.top<0||ring.left<0||ring.right>innerWidth+1||ring.bottom>innerHeight+1||!target.height) return 'пример за экраном';
          for (const el of document.querySelectorAll('#obCard,#obScene,#obFields')) {
            if (el.scrollWidth>el.clientWidth+1) return 'по горизонтали не помещается '+el.id;
          }
          if (card.left<ring.right&&card.right>ring.left&&card.bottom>ring.top&&card.top<ring.bottom) return 'перекрыт элемент';
          if (target.left<ring.left-3||target.right>ring.right+3||target.top<ring.top-3||target.bottom>ring.bottom+3) return 'неверная подсветка';
          const next = box('[data-ob=next]');
          if (!document.elementFromPoint(next.x+next.width/2,next.y+next.height/2)?.closest('[data-ob=next]')) return 'нельзя продолжить';
          return '';
        }, i);
        assert(!problem,label+' шаг '+i+' '+width+'×'+height+' '+problem);
      }
      if(i===5){
        if(mode==='km394'){
          await map(0,'airSketch',['reservoir','via8','exit1','exit2']);
          await map(1,'airSketch',['main','under','discharge']);
        }else if(mode==='kvt254'){
          await map(0,'kvDiagram',['power','cylinders']);
          await map(1,'kvDiagram',['backTC','vent']);
        }else{
          await map(0,'kJoint',['apply','fill','toTC']);
          await map(1,'airSketch',['reservoir','main','discharge']);
          await map(2,'kvDiagram',['nipple','power','cylinders']);
        }
        await pick('back');
        await pick('next');
      }
      if(i===8){
        const preview=page.locator('#fxPreview');
        const before=await preview.innerText();
        await page.locator('#fxSelect').selectOption({index:1});
        assert.notEqual(await preview.innerText(),before);
        if(mode==='train'){
          await page.locator('#fxEdge').selectOption('0');
          assert.match(await preview.textContent(),/Локомотив/);
        }
        await demo('apply');
        await demo('example');
        const selected=await page.locator('#fxSelect').inputValue();
        await demo('quiz');
        await demo('study');
        assert.equal(await page.locator('#fxSelect').inputValue(),selected);
        if(mode==='train')assert.equal(await page.locator('#fxEdge').inputValue(),'0');
      }
      if(i===9){
        const correct={km394:'check',kvt254:'seat',train:'both'}[mode];
        await demo('random');
        const guess=page.locator('#fxGuess'),result=page.locator('#fxResult');
        await demo('guess');
        assert.match(await result.innerText(),/выбери/i);
        await guess.selectOption({index:1});
        await demo('guess');
        assert.match(await result.innerText(),/ещё раз/);
        await guess.selectOption(correct);
        await demo('guess');
        assert.equal(await result.innerText(),'Верно!');
        await demo('reveal');
        assert.equal(await result.innerText(),await guess.locator('option:checked').innerText());
        await demo('off');
        await pick('back');
        await demo('quiz');
      }
      await pick('next');
    }
    await closed();
    assert.equal(await page.locator('#trTime').textContent(),'00:00,0');
    assert.equal(await page.locator('#fxButton span').textContent(),'Неисправности');
    assert.equal(await page.locator('#dsStudy[open],#obScene').count(),0);
    await open('');
    await closed();
    await open(mode);
    await closed();
  }
  await page.reload();
  await frame();
  await closed();
  // Подсказки должны приостановить текущую задачу, сохраняя её в секрете.
  const action = async id => {
    await page.locator('[data-act="'+id+'"]').first().dispatchEvent('click');
    await frame();
  };
  await action('fault-open');
  await action('fault-quiz');
  await action('fault-random');
  await page.clock.runFor(720);
  await action('lab-view2');
  await action('help');
  const before=await page.locator('#trTime').textContent();
  await pick('replay');
  for(let i=1;i<9;i++)await pick('next');
  await demo('random');
  await demo('reveal');
  assert.equal(await page.locator('#trTime').textContent(),before);
  await pick('skip');
  await closed();
  assert.equal(await page.locator('#fxButton').getAttribute('data-mode'),'quiz');
  await action('fault-open');
  assert(await page.locator('#fxGuess').isVisible());
  assert.equal(await page.locator('#fxResult').innerText(),'');
  assert.deepEqual(errors,[]);
  await page.close();
  console.log('Знакомство. Урок, три обзора, семь видов схем, изучение, пробная диагностика, поворот экрана и повтор');
}


async function check(browser) {
  const page = await browser.newPage({
    viewport: {width: 390, height: 844}, isMobile: true, hasTouch: true
  });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  // Часы останавливаются до загрузки приложения. Тест управляет только временем
  // и интерфейсом. Давления, запись и положения ручек рассчитывает сам сайт.
  const start = new Date('2026-01-01T10:00:00Z');
  await page.clock.install({time: start});
  await page.clock.pauseAt(new Date(+start + 60000));
  const run = ms => page.clock.runFor(ms);
  const el = id => page.locator('#' + id);
  const text = id => el(id).textContent();
  // На сверхзарядке прибор показывает и тысячные доли.
  const gauge = async id => Number((await text(id)).replace(',','.'));
  const press = async (...keys) => {
    for (const key of keys) {
      const button = page.locator('[data-act="' + key + '"]').first();
      assert(await button.count(), 'Отсутствует кнопка ' + key);
      assert(await button.isEnabled(), 'Заблокирована кнопка ' + key);
      await button.dispatchEvent('click');
    }
    assert.deepEqual(errors, []);
  };
  const open = async hash => {
    await page.goto(url + '#' + hash);
    await run(128);
    assert.deepEqual(errors, []);
  };
  const fit = async () => {
    const bad = await page.evaluate(() => {
      const problems = [];
      for (const item of document.querySelectorAll('html,#panel>.dsPanel,#worktabs,#trBar,#trSteps,.dsBody,.kUnder')) {
        if (item.clientWidth && item.scrollWidth > item.clientWidth + 2)
          problems.push(item.id || item.className);
      }
      for (const key of document.querySelectorAll('#panel [data-valve] button')) {
        const {x,y,width,height} = key.getBoundingClientRect();
        if (width && !key.contains(document.elementFromPoint(x+width/2,y+height/2)))
          problems.push(key.dataset.act);
      }
      return problems;
    });
    assert.deepEqual(bad, [], JSON.stringify(page.viewportSize()));
  };

  await open('km394');
  const returning = page.locator('[data-ob=returning]');
  assert(await returning.isVisible());
  await returning.dispatchEvent('click');
  assert(!await el('modal').isVisible());
  await page.reload();
  await run(128);
  assert(!await el('modal').isVisible());
  console.log('Знакомство. Прямая ссылка, опытный пользователь и перезагрузка');
  for (const [i, initial] of [5,0,3.5,6].entries()) {
    await press('init', 'start' + i, 'pos1');
    await run(512);
    await press('desk-view', 'desk-open-replay');
    assert.equal(await gauge('numur'), initial);
    assert.equal(await gauge('numtm'), initial);
  }
  await press('desk-reset','exFill');
  await run(512);
  await press('desk-view','desk-open-replay');
  assert.equal(await gauge('numur'), 3.5);
  console.log('КМ. Четыре исходных давления и повтор подзарядки');

  await press('desk-reset','pos4');
  await run(1800);
  await press('trace-play','trace-toggle','trace-back','trace-toggle');
  assert.equal(await text('trState'), 'Просмотр');
  const before = await text('trTime');
  await press('trace-play');
  await run(256);
  assert.notEqual(await text('trTime'),before);
  assert(!await el('airSketch').evaluate(svg => svg.animationsPaused()));
  assert(!/^Пауза/.test(await text('dyna')));
  await press('trace-play');
  assert(await el('airSketch').evaluate(svg => svg.animationsPaused()));
  await fit();
  console.log('КМ. Потоки при повторе записи и паузе');

  await open('kvt254');
  await press('lab-H5');
  await run(4000);
  await press('trace-play');
  const tc = () => gauge('kmtrtc');
  assert(await tc() >= 3.5, 'ТЦ не достигли 3,5 за 4 секунды модели');
  await press('lab-H1','trace-play');
  await run(7000);
  assert(await tc() <= .4);
  await press('desk-reset','lab-vr2');
  await run(6200);
  assert.equal(await tc(), 2);
  await press('lab-vr0');
  await run(6200);
  assert.equal(await tc(), 0);
  console.log('КВТ. Наполнение, отпуск и повторитель');

  await press('lab-tab3','lab-jump4');
  for (const [btn,n] of [['next',6],['lab-prev',5],['next',6],['next',7]]) {
    await press(btn);
    // У 3D-анимации важна конечная позиция после снятия каждой гайки.
    await page.clock.fastForward(720);
    assert.match(await page.locator('#panel .row .label').first().textContent(), new RegExp('Шаг '+n+' из'));
  }
  console.log('КВТ. Проход через крепёж крышки и возврат назад');

  await open('train');
  await press('fault-open');
  const joints = await el('fxSelect').locator('option').evaluateAll(nodes => nodes.map(n => n.value));
  assert(joints.includes('hose') && joints.length >= 5);
  await press('close');
  for (const id of joints) {
    await press('desk-reset','lab-M4');
    await run(1200);
    await press('fault-open');
    await el('fxSelect').selectOption(id);
    await el('fxEdge').selectOption('12');
    await press('fault-apply');
    await run(1300);
    const joint = await el('faultJoint').getAttribute('data-view');
    assert.equal(joint,id+'-12');
    await press('fault-open','fault-off');
    await run(400);
    await press('trace-play','trace-toggle','trace-back','trace-toggle');
    assert.equal(await el('faultJoint').getAttribute('data-view'),joint);
    await fit();
    await press('trace-end');
    assert(await el('dsConsist').isVisible());
  }
  console.log('Поезд. Перемотка через включение и снятие неисправности для всех стыковых сценариев');

  await press('trace-toggle','trace-back');
  await open('intro');
  assert(await el('dsConsist').isVisible());
  assert(!await el('trScreen').isVisible());
  for (const [width,height] of [[320,568],[568,320],[390,844],[844,390],[1360,820]]) {
    await page.setViewportSize({width,height});
    await run(128);
    await fit();
    const gap = await page.evaluate(() => document.querySelector('#panel [data-valve]').getBoundingClientRect().top -
      document.querySelector('#dsPrompt').getBoundingClientRect().bottom);
    assert(gap >= -1, 'Подсказка закрыта кнопками при ширине ' + width);
  }
  assert.deepEqual(errors, []);
  console.log('Первое занятие. Переход с графика и пять размеров экрана');
}

(async () => {
  const options = process.env.CHROMIUM_PATH ? {executablePath: process.env.CHROMIUM_PATH} : {};
  const browser = await chromium.launch(options);
  try { await checkWelcome(browser); await check(browser); } finally { await browser.close(); }
})().catch(err => {console.error(err); process.exitCode = 1;});

