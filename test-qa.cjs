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
    for (let i=1;i<=6;i++) {
      assert.equal(await page.locator('.obMeta span').textContent(),i+' из 6');
      for (const [width,height] of [[320,568],[844,390],[1024,540],[1360,820],[390,844]]) {
        await page.setViewportSize({width,height});
        await frame();
        const problem = await page.evaluate(i => {
          const box = s => document.querySelector(s).getBoundingClientRect();
          const ring=box('#obRing'), card=box('#obCard');
          const target=box(['#panel [data-valve]','#gbar,.kMeters','#tabs','.dsPaper,.kUnder','#trBar .trControls','#dsStudy>summary'][i-1]);
          if (card.top<0||card.left<0||card.right>innerWidth+1||card.bottom>innerHeight+1) return 'подсказка за экраном';
          if (card.left<ring.right&&card.right>ring.left&&card.bottom>ring.top&&card.top<ring.bottom) return 'перекрыт элемент';
          if (target.left<ring.left-3||target.right>ring.right+3||target.top<ring.top-3||target.bottom>ring.bottom+3) return 'неверная подсветка';
          const next = box('[data-ob=next]');
          if (!document.elementFromPoint(next.x+next.width/2,next.y+next.height/2)?.closest('[data-ob=next]')) return 'нельзя продолжить';
          return '';
        }, i);
        assert(!problem,label+' шаг '+i+' '+width+'×'+height+' '+problem);
      }
      await pick('next');
    }
    await closed();
    assert.equal(await page.locator('#trTime').textContent(),'00:00,0');
    await open('');
    await closed();
    await open(mode);
    await closed();
  }
  await page.reload();
  await frame();
  await closed();
  await page.locator('[data-act=help]').first().dispatchEvent('click');
  await pick('replay');
  await pick('skip');
  await closed();
  assert.deepEqual(errors,[]);
  await page.close();
  console.log('Знакомство. Урок, три независимых обзора, поворот экрана, повтор из справки');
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

