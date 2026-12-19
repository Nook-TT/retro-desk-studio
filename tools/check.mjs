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
  assert.equal(await editor.locator('[data-kind]').count(), 18);
  await editor.locator('[data-kind="chat"]').click();
  await editor.locator('#copy').click();
  await editor.locator('#undo').click();
  // Frame seeking, offline startup audio, mute and short-clip isolation.
  const bootTest=await editor.evaluate(async()=>{
    const first=XP.project;
    XP.setup({...first,scenes:[XP.make('boot'),XP.make('desktop')]});
    const read=t=>{
      XP.seek(t);
      const visible=id=>!!document.getElementById(id)?.getClientRects().length;
      return [visible('bootLogo'),visible('bootWelcome'),visible('taskbar'),visible('roster'),document.getElementById('bootBlocks')?.style.transform];
    };
    const initial=read(.36),advance=read(.84),welcome=read(3),ready=read(6.8),desktop=read(7.5),again=read(.36);
    const audible=async volume=>{
      XP.setup({...first,scenes:[{...XP.make('boot'),sec:2,volume},{...XP.make('boot'),sec:1,volume:0}]});
      const pcm=new Int16Array(await (await XP.mixSound()).arrayBuffer(),44);
      const start=Math.round(XP.bootTiming(2).chime*48000)*2;
      const sound=(a,b)=>pcm.subarray(a,b).some(n=>Math.abs(n)>32);
      return [sound(0,start),sound(start,192000),sound(192000)];
    };
    const active=await audible(85),muted=await audible(0);
    XP.setup(first);await XP.ready();
    return {initial,advance,welcome,ready,desktop,again,active,muted};
  });
  assert.equal(bootTest.initial[0],true);
  assert.notEqual(bootTest.initial[4],bootTest.advance[4]);
  assert.deepEqual(bootTest.initial,bootTest.again);
  assert.deepEqual(bootTest.welcome.slice(0,4),[false,true,false,false]);
  for(const row of [bootTest.ready,bootTest.desktop]) assert.deepEqual(row.slice(0,4),[false,false,true,true]);
  assert.deepEqual(bootTest.active,[false,true,false]);
  assert.deepEqual(bootTest.muted,[false,false,false]);
  console.log('开机动画、欢迎屏、开机音与静音检查通过');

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
