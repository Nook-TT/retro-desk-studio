import { chromium } from 'playwright-core';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { readFileSync, mkdtempSync, mkdirSync } from 'node:fs';
import assert from 'node:assert/strict';
mkdirSync('.cache', { recursive: true });
const path = mkdtempSync('.cache/editor-');
const browser = await chromium.launch(
  process.env.BROWSER_PATH
    ? { executablePath: process.env.BROWSER_PATH }
    : { channel: process.platform === 'win32' ? 'msedge' : 'chrome' },
);
try {
  const errors = [];
  const p = await browser.newPage({ viewport: { width: 1366, height: 768 } });
  p.setDefaultTimeout(6000);
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('dialog', (d) => d.accept());
  p.on('request', (r) => {
    if (/^https?:/.test(r.url())) errors.push(r.url());
  });
  await p.goto(pathToFileURL(resolve('docs/index.html')).href);
  const click = (sel) => p.locator(sel).click();
  const add = async (type) => {
    await click('#addScene');
    await click('[data-kind="' + type + '"]');
  };
  const select = (key, value) => p.selectOption('[data-key="' + key + '"]', value);
  const field = (key, value) => p.fill('[data-prop="' + key + '"]', value);
  const drag = async (sel, dx, dy) => {
    const b = await p.locator(sel).boundingBox();
    if (!b) throw Error('不可拖动 ' + sel);
    await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
    await p.mouse.down();
    await p.mouse.move(b.x + b.width / 2 + dx, b.y + b.height / 2 + dy, { steps: 10 });
    await p.mouse.up();
  };
  await click('#newDoc');
  await click('#fromEmpty');
  await click('#libraryBtn');
  await click('[data-add="folder"]');
  await field('name', '工作资料');
  await click('[data-add="text"]');
  await field('name', '便签.txt');
  await field('text', '明天放假');
  await drag('#arrange .shortcut.sel', 90, 61);
  await p.setInputFiles('#fileInput', {
    name: '照片.png',
    mimeType: 'image/png',
    buffer: readFileSync('preview.png'),
  });
  await p.waitForFunction(() => document.querySelector('[data-prop=name]').value === '照片.png');
  await click('#applyLib');
  const files = await p.evaluate(() =>
    XP.project.files.slice(-3).map((f) => [f.id, f.name, f.x, f.y, f.data.length]),
  );
  assert.ok(files[1][2] > 140);
  assert.equal(files[1][1], '便签.txt');
  assert.ok(files[2][4] > 100);
  const [[dir], [txt], [img]] = files;
  await click('#castBtn');
  await field('name', '小云');
  await click('[data-avatar="54"]');
  await click('#applyLib');
  assert.equal(await p.evaluate(() => XP.project.friend), '小云');
  await add('note');
  await select('source', txt);
  await p.fill('[data-key=typing]', '一起出发。');
  await click('#arrangeWin');
  await drag('.editHandle', 41, 23);
  await click('#finishWin');
  await click('#recordAction');
  await p.fill('#actionAt', '1.5');
  await p.locator('#directEdit').click({ position: { x: 176, y: 130 } });
  await click('#doneActs');
  assert.equal(await p.evaluate(() => XP.project.scenes[1].actions[0].at), 1.5);
  assert.ok(await p.evaluate(() => XP.project.scenes[1].frame.x > 100));
  await add('sendImage');
  await select('source', img);
  await select('keep', '保留');
  assert.ok(
    await p.evaluate(() => document.querySelector('#layers #pageA').textContent.includes('明天放假一起出发。')),
  );
  await add('photo');
  await select('source', img);
  await add('rename');
  await select('source', txt);
  await p.fill('[data-key=newName]', '旅行.txt');
  await add('copyFiles');
  await select('source', txt);
  await select('destination', dir);
  await add('recycle');
  await select('source', txt);
  await add('recycle');
  await select('trashAction', '还原');
  await select('source', txt);
  await add('openFile');
  await select('source', txt);
  await click('#displayTab');
  await select('clickTone', '轻声');
  await p.fill('[data-key=clickVolume]', '24');
  await select('pointerSpeed', '快速');
  await select('exportRate', '30 fps');
  await click('#thisTab');
  const saved = p.waitForEvent('download');
  await click('#saveDoc');
  const download = await saved;
  await download.saveAs(path + '/round.json');
  const data = JSON.parse(readFileSync(path + '/round.json', 'utf8'));
  assert.equal(data.files.filter((f) => f.data).length, 1);
  assert.ok(!data.scenes.some((s) => s.media));
  assert.equal(data.friend, '小云');
  assert.equal(data.clickTone, '轻声');
  assert.equal(data.clickVolume, 24);
  assert.equal(data.pointerSpeed, '快速');
  assert.equal(data.exportRate, '30 fps');
  await click('#newDoc');
  await click('#reuse');
  assert.deepEqual(
    await p.evaluate(() => [XP.project.scenes.length, XP.project.files.length, XP.project.friend]),
    [1, 10, '小云'],
  );
  await p.setInputFiles('#readDoc', path + '/round.json');
  await p.waitForFunction(() => XP.project.scenes.length === 9);
  assert.deepEqual(
    await p.evaluate(() => [
      XP.project.clickTone,
      XP.project.clickVolume,
      XP.project.pointerSpeed,
      XP.project.exportRate,
    ]),
    ['轻声', 24, '快速', '30 fps'],
  );
  const result = await p.evaluate(async (txt) => {
    const last = XP.worlds.at(-1);
    const seq = [];
    for (const i of [8, 3, 1, 8]) {
      XP.seek(XP.starts[i] + XP.project.scenes[i].sec * 0.78);
      await XP.ready();
      seq.push(document.querySelector('#pageA').textContent);
    }
    return [
      last.files.filter((f) => f.name === '旅行.txt').length,
      last.files.find((f) => f.id === txt).trash,
      seq[0],
      seq[3],
    ];
  }, txt);
  assert.deepEqual(result, [2, false, '明天放假一起出发。', '明天放假一起出发。']);
  await p.setInputFiles('#readDoc', 'examples/demo.json');
  await p.waitForFunction(() => XP.project.version === 3 && XP.project.scenes.length === 14);
  await p.evaluate(async () => {
    for (const i of XP.starts.keys()) {
      XP.seek(XP.starts[i] + 0.68 * XP.project.scenes[i].sec);
      await XP.ready();
    }
  });
  await click('#sampleBtn');
  await click('#surf');
  assert.deepEqual(await p.evaluate(() => [XP.project.title, XP.duration, XP.project.scenes.length]), [
    'OO与百渡',
    42,
    8,
  ]);
  await click('#sampleBtn');
  await click('#fileDemo');
  assert.deepEqual(await p.evaluate(() => [XP.duration, XP.project.fileExtensions]), [15, '隐藏']);
  const icons = await p.evaluate(async () => {
    XP.seek(1);
    await XP.ready();
    return [...document.querySelectorAll('#icons [data-file]')]
      .slice(-3)
      .map((el, i) => [
        el.querySelector('span').textContent,
        el.querySelector('img').src === window.ART['xp/file-' + ['jpg', 'txt', 'rar'][i]],
        el.classList.contains('link'),
      ]);
  });
  assert.deepEqual(icons, [
    ['DSC01273', true, false],
    ['新建\n文本文档 (2)', true, false],
    ['魔界插件', true, false],
  ]);
  await click('#libraryBtn');
  await click('[data-add=text]');
  await click('[data-add=text]');
  assert.equal(await p.inputValue('[data-prop=name]'), '新建文本文档 (3).txt');
  await click('[data-add=image]');
  await click('[data-add=archive]');
  await field('name', '我的档案.rar');
  await field('text', '风景.jpg | 43 KB');
  await p.selectOption('[data-prop=fileExtensions]', '显示');
  await p.setInputFiles('#fileInput', {
    name: '整理.ZIP',
    mimeType: 'application/zip',
    buffer: Buffer.from('do not embed archive contents'),
  });
  await p.waitForFunction(() => document.querySelector('[data-prop=name]').value === '整理.ZIP');
  await click('#applyLib');
  const files414 = await p.evaluate(() => {
    const a = XP.clean(JSON.parse(JSON.stringify(XP.project)));
    const f = a.files.at(-1);
    return [a.fileExtensions, f.kind, f.name, f.data, f.text, a.files.at(-2).text, a.files.at(-3).kind];
  });
  assert.deepEqual(files414, ['显示', 'archive', '整理.ZIP', '', '', '风景.jpg | 43 KB', 'image']);
  const fileViews = await p.evaluate(async () => {
    const p = XP.fileDemo();
    p.scenes.push(
      ...['图标', '详细信息', '缩略图'].map((view) => ({ ...XP.make('directory'), view })),
      { ...XP.make('rar'), source: 'bundle', rarMode: '仅查看' },
      { ...XP.make('hidden'), extensions: '显示' },
      XP.make('desk'),
    );
    XP.setup(p);
    const at = async (i) => {
      XP.seek(XP.starts[i] + XP.project.scenes[i].sec * 0.72);
      await XP.ready();
    };
    const types = ['jpg', 'txt', 'rar'].map((k) => window.ART['xp/file-' + k]);
    const matches = (sel) =>
      [...document.querySelectorAll(sel)].slice(-3).every((im, i) => im.src === types[i]) &&
      document.querySelectorAll(sel).length >= 3;
    await at(3);
    const opened =
      document.querySelector('.vTable')?.textContent.includes('安装说明.txt') &&
      document.querySelector('#stage .xpTop img').src === types[2];
    await at(5);
    const tiles = matches('.vGallery.mini img');
    await at(6);
    const detail = matches('.exList img');
    await at(7);
    const thumb = document.querySelector('.vGallery img.thumbPicture')?.src === XP.card;
    await at(8);
    const linked =
      XP.resolved[8].title === '魔界插件.rar' &&
      document.querySelector('.vTable').innerText.includes('资源包.zip');
    await at(10);
    const shown = document.querySelector('#icons [data-file=bundle] span').textContent === '魔界插件.rar';
    await at(0);
    const hidden = document.querySelector('#icons [data-file=bundle] span').textContent === '魔界插件';
    return { opened, tiles, detail, thumb, linked, shown, hidden };
  });
  for (const [view, ok] of Object.entries(fileViews)) assert.ok(ok, view + ' failed');
  console.log('文件图标、扩展名、同名编号、压缩包清单和导入检查通过。');
  assert.deepEqual(errors, []);
  console.log('桌面拖放、角色、关联素材、窗口、动作点、复制、回收站、模板复用、保存重开及第三版兼容检查通过。');
} finally {
  await browser.close();
}
