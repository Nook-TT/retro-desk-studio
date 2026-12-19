import { chromium } from 'playwright-core';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';
const b = await chromium.launch({
  ...(process.env.BROWSER_PATH
    ? { executablePath: process.env.BROWSER_PATH }
    : { channel: process.platform === 'win32' ? 'msedge' : 'chrome' }),
  headless: true,
  args: ['--disable-gpu'],
});
try {
  const errors = [];
  // Detect broken assets, stale frames and unrelated network requests.
  async function open(file, width = 1366, height = 768) {
    const p = await b.newPage({ viewport: { width, height } });
    p.on('pageerror', (e) => errors.push(e.message));
    p.on('request', (req) => {
      if (/^https?:/i.test(req.url())) errors.push('外部请求 ' + req.url());
    });
    await p.goto(pathToFileURL(resolve(file)).href);
    return p;
  }
  const editor = await open('docs/index.html');
  await editor.locator('#playShot').click();
  await editor.waitForFunction(() => document.querySelector('audio').currentTime > 0.1);
  await editor.locator('#play').click();
  await editor.locator('#addScene').click();
  assert.equal(await editor.locator('[data-kind]').count(), 17);
  await editor.locator('[data-kind="chat"]').click();
  await editor.locator('#copy').click();
  await editor.locator('#undo').click();
  const counts = await editor.evaluate(async () => {
    const { presets, make, setup, ready } = XP;
    const all = Object.keys(presets).map(make);
    setup({ ...XP.demo, scenes: all });
    for (const rev of [false, true]) {
      for (const i of Array.from(all.keys()).map((n) => (rev ? all.length - 1 - n : n))) {
        for (const u of rev ? [0.93, 0.41, 0.06] : [0, 0.27, 0.74, 0.95]) {
          const sec = XP.starts[i] + all[i].sec * u;
          XP.seek(sec);
          await ready();
          if (XP.index !== i)
            throw Error(
              '镜头跳转不准确 ' + i + ' ' + sec + ' -> ' + XP.index + ' rev ' + rev + ' at ' + u,
            );
          const missing = [...document.images].filter((el) => !el.naturalWidth);
          if (missing.length) throw Error('有素材未载入');
        }
      }
    }
    return [all.length, XP.duration];
  });
  console.log('正放、倒序、跳转检查通过', counts);
  await editor.close();
  for (const file of process.argv.slice(2)) {
    const p = await open(file, 1280, 960);
    const r = await p.evaluate(async () => {
      const count = XP.project.scenes.length;
      for (const i of [...XP.starts.keys()].reverse()) {
        XP.seek(XP.starts[i] + XP.project.scenes[i].sec * 0.69);
        await XP.ready();
        if (XP.index !== i) throw Error('跳转失败 ' + i);
      }
      return [count, XP.duration];
    });
    assert.equal(await p.locator('#jump option').count(), r[0] + 1);
    await p.locator('#toggle').click();
    await p.waitForFunction(() => document.querySelector('audio').currentTime > 0.1);
    await p.locator('#jump').selectOption({ index: r[0] });
    await p.waitForFunction(() => XP.index === XP.project.scenes.length - 1);
    await p.keyboard.press('Home');
    await p.waitForFunction(() => XP.index === 0);
    console.log('离线网页检查通过', file, ...r);
    await p.close();
  }
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
