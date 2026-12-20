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
  assert.equal(await editor.locator('[data-kind]').count(), 104);
  await editor.locator('[data-kind="chat"]').click();
  await editor.locator('#copy').click();
  await editor.locator('#undo').click();
  // Built-in icons must use the original bitmaps in the editor and in a self-contained player.
  async function checkArtwork(page) {
    const ok = await page.evaluate(() => {
      const keys = [
        'xp/boot',
        'xp/windows-off',
        'xp/896',
        'xp/ie',
        'ie/windows',
        'qq/qq',
        'qq/TTButton',
        'tt/TTPlayer',
        'qq/im/IMBigToolbarInvite',
        'qq/panel-bar/FriendButton',
      ];
      return (
        keys.every(
          (k) =>
            window.ART[k]?.startsWith('data:image/png;base64,') &&
            window.ART[k] === window.XP_IMAGES[k + '.png'],
        ) &&
        document.querySelector('#start img').src === window.ART['xp/windows-off'] &&
        document.querySelector('#ttLogo').src === window.ART['tt/TTPlayer'] &&
        document.querySelector('#trayQQ').src === window.ART['qq/qq']
      );
    });
    assert.ok(ok, '桌面图标没有沿用原版位图');
  }
  await checkArtwork(editor);
  // Frame seeking, offline startup audio, mute and short-clip isolation.
  const bootTest = await editor.evaluate(async () => {
    const first = XP.demo;
    XP.setup({ ...first, scenes: [XP.make('boot'), XP.make('desktop')] });
    const read = (t) => {
      XP.seek(t);
      const visible = (id) => !!document.getElementById(id)?.getClientRects().length;
      return [
        visible('bootLogo'),
        visible('bootWelcome'),
        visible('taskbar'),
        visible('roster'),
        document.getElementById('bootBlocks')?.style.transform,
      ];
    };
    const initial = read(0.36),
      advance = read(0.84),
      welcome = read(3),
      ready = read(6.8),
      desktop = read(7.5),
      again = read(0.36);
    const audible = async (volume) => {
      XP.setup({
        ...first,
        scenes: [
          { ...XP.make('boot'), sec: 2, volume },
          { ...XP.make('boot'), sec: 1, volume: 0 },
        ],
      });
      const pcm = new Int16Array(await (await XP.mixSound()).arrayBuffer(), 44);
      const start = Math.round(XP.bootTiming(2).chime * 48000) * 2;
      const sound = (a, b) => pcm.subarray(a, b).some((n) => Math.abs(n) > 32);
      return [sound(0, start), sound(start, 192000), sound(192000)];
    };
    const active = await audible(85),
      muted = await audible(0);
    XP.setup(first);
    await XP.ready();
    return { initial, advance, welcome, ready, desktop, again, active, muted };
  });
  assert.equal(bootTest.initial[0], true);
  assert.notEqual(bootTest.initial[4], bootTest.advance[4]);
  assert.deepEqual(bootTest.initial, bootTest.again);
  assert.deepEqual(bootTest.welcome.slice(0, 4), [false, true, false, false]);
  for (const row of [bootTest.ready, bootTest.desktop])
    assert.deepEqual(row.slice(0, 4), [false, false, true, true]);
  assert.deepEqual(bootTest.active, [false, true, false]);
  assert.deepEqual(bootTest.muted, [false, false, false]);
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
            throw Error('镜头跳转不准确 ' + i + ' ' + sec + ' -> ' + XP.index + ' rev ' + rev + ' at ' + u);
          const missing = [...document.images].filter((el) => !el.naturalWidth);
          if (missing.length) throw Error('有素材未载入');
        }
      }
    }
    return [all.length, XP.duration];
  });
  console.log('正放、倒序、跳转检查通过', counts);
  await editor.close();

  // Inspect the same scene state that the exported player consumes.
  const era = await open('docs/index.html');
  await era.locator('.shot[data-index="5"]').click();
  await era.click('#displayTab');
  await era.selectOption('[data-key="imeCount"]', '5');
  await era.selectOption('[data-key="inputSkin"]', '微雨拼音');
  await era.selectOption('[data-key="qqWeather"]', '多云');
  await era.click('#thisTab');
  await era.fill('[data-key="draft"]', '周末见！');
  await era.fill('[data-key="wordList"]', 'zhoumo | 周末 周默');
  await era.selectOption('[data-key="inputOverride"]', '搜鹿拼音');
  const preview = await era.evaluate(() => {
    const { $, q, project, entries, starts } = XP;
    const s = project.scenes[5];
    const pt = Array.from({ length: 1000 }, (_, i) => i / 1000).find(
      (u) => entries[5].frame(u)?.items?.[0] === '周末',
    );
    XP.seek(starts[5] + (pt + 0.002) * s.sec);
    return [
      q('#imeBox').dataset.style,
      q('#imeBox .choices').children.length - 2,
      q('#imeBox .choices span:nth-child(2)').innerText,
      entries[5](0.87),
      !!q('.weatherIcon.cloudy'),
      !!q('#showSide'),
      q('#lookPair')?.children.length,
      q('#lang').offsetWidth < 30,
      q('#tasks .task img').src === q('#bio img').src && q('.imTop img').src === XP.face(project.cast[1]),
    ];
  });
  assert.deepEqual(preview, ['搜鹿拼音', 5, '2.周默', '周末见！', true, false, 2, true, true]);
  const checks = await era.evaluate(async () => {
    const { $, q, setup, make, blank, clean } = XP;
    const p = JSON.parse(JSON.stringify(clean(XP.project)));
    const cfg = [p.inputSkin, p.scenes[5].inputOverride, p.scenes[5].wordList];
    const at = (k, u) => {
      const n = XP.project.scenes.findIndex((a) => a.type === k);
      XP.seek(XP.starts[n] + XP.project.scenes[n].sec * u);
    };
    setup(p);
    at('duSearch', 0.3);
    const home = q('.duHome').innerText.includes('百渡一下') && !!q('#ie.wideIE');
    at('duSearch', 0.87);
    const results =
      q('.duHit em').textContent === '毕业纪念册' &&
      q('#tasks').innerText.includes('万万静听') &&
      !!q('#tasks .oldTask');
    const counters = [q('#layers #music #counter').textContent];
    at('duList', 0.7);
    counters.push(q('#layers #music #counter').textContent);
    at('duTopic', 0.94);
    const post = q('#newPost').innerText.includes(p.me) && q('#newPost').innerText.includes('我找到了');
    at('duTopic', 0.41);
    const backward = $('newPost').hidden;
    setup({
      ...p,
      inputSkin: '隐藏输入法',
      scenes: [
        { ...make('switchQQ'), actor: 'friend', second: 'jay' },
        { ...make('duSearch'), shotView: '普通窗口' },
      ],
    });
    at('switchQQ', 0.75);
    const icons = Array.from($('tasks').querySelectorAll('img')).map(
      (img) => p.cast.find((c) => XP.face(c) === img.src)?.id,
    );
    at('duSearch', 0.33);
    const hidden = !q('#imeBox:not([hidden])') && !q('#entryBar:not([hidden])') && !q('#ie.wideIE');
    const audio = async (tail) => {
      setup({
        ...blank(true),
        scenes: [
          { ...make('music'), musicTail: tail, sec: 2 },
          { ...make('desk'), keep: '保留', sec: 2 },
          { ...make('desk'), sec: 2 },
        ],
      });
      const samples = new Int16Array(await (await XP.mixSound()).arrayBuffer(), 44);
      const mean = (t) =>
        samples.slice(t * 96000, (t + 0.6) * 96000).reduce((n, v) => n + Math.abs(v), 0) / 57600;
      return [mean(2.5), mean(4.5)];
    };
    const off = await audio('停止'),
      on = await audio('继续播放');
    return {
      cfg,
      home,
      results,
      tick: counters[0] !== counters[1],
      post,
      backward,
      icons,
      hidden,
      audio: on[0] > off[0] * 2 && Math.abs(on[1] - off[1]) < 1,
    };
  });
  assert.deepEqual(checks, {
    cfg: ['微雨拼音', '搜鹿拼音', 'zhoumo | 周末 周默'],
    home: true,
    results: true,
    tick: true,
    post: true,
    backward: true,
    icons: ['jay', 'friend'],
    hidden: true,
    audio: true,
  });
  const options412 = await era.evaluate(async () => {
    const { setup, make, blank, q, clean } = XP;
    const reload = (cfg, scenes) =>
      setup(clean(JSON.parse(JSON.stringify({ ...blank(true), ...cfg, scenes }))));
    const old = blank(true);
    old.files.find((file) => file.name === '滕讯OO').name = '腾讯QQ';
    old.files.find((file) => file.name === '万万静听').name = '千千静听';
    reload({ qqPanel: '隐藏', imeBadge: '完整', skinQQ: 'QQ 2008', files: old.files }, [
      { ...make('dialogue'), draft: 'QQ 这句对白由作者填写' },
      { ...make('dialogue'), qqPanelShot: '双栏' },
      { ...make('dialogue'), qqPanelShot: '收起' },
    ]);
    XP.seek(1);
    const oldNames = XP.project.files.map((f) => f.name);
    const migration =
      oldNames.includes('滕讯OO') &&
      oldNames.includes('万万静听') &&
      XP.project.skinQQ === 'OO 2008' &&
      XP.project.scenes[0].draft.startsWith('QQ ');
    const hidden = !q('#lookPair') && q('#lang').offsetWidth > 30;
    XP.seek(XP.starts[1] + 1);
    const override = q('#lookPair')?.offsetWidth === 120;
    XP.seek(XP.starts[2] + 1);
    const folded = q('#im.folded #lookPair')?.offsetWidth === 0;
    reload({ imeBadge: '隐藏' }, [
      {
        ...make('newsHub'),
        leadArt: '无图',
        source: 'photo',
        focusImage: 'photo',
        clipFirst: 'photo',
        clipSecond: 'photo',
        clipThird: 'photo',
        headlines: '新闻第一条 | 重点\n新闻第二条',
      },
      { ...make('gameHub'), hubMove: '向下浏览' },
      { ...make('newsPaper'), leadArt: '无图' },
    ]);
    XP.seek(XP.starts[1] - 0.15);
    await XP.ready();
    const images = [...document.querySelectorAll('.press .pressPhoto img')];
    await Promise.all(images.map((i) => i.decode()));
    const bound =
      images.length === 5 &&
      images.every((i) => i.naturalWidth > 0) &&
      q('.pressFeed .hotLink')?.textContent === '重点';
    const portal = !q('#lang').offsetWidth && q('.press .duClicked')?.textContent === '新闻第二条';
    XP.seek(XP.starts[1] + 1);
    const game = !!q('.press.arcade .pressHero i') && q('.pressClips').children.length === 3;
    XP.seek(XP.starts[2] + 1);
    const noPicture = !!q('.pressPaper') && !q('.pressFigure');
    const levels = [];
    let muted;
    for (const clickTone of ['清脆', '原声', '轻声', '静音']) {
      reload({ clickTone }, [{ ...make('desk'), sec: 1, actions: [{ at: 0.25, op: '双击', x: 103, y: 130 }] }]);
      const track = new Int16Array(await (await XP.mixSound()).arrayBuffer(), 44);
      const peak = (t) =>
        track.slice(t * 96000, (t + 0.027) * 96000).reduce((m, v) => Math.max(m, Math.abs(v)), 0);
      if (clickTone === '静音') muted = track;
      levels.push([peak(0.25), peak(clickTone === '清脆' ? 0.297 : 0.335), peak(0.395)]);
    }
    reload({}, [{ ...make('desk'), sec: 1, actions: [] }]);
    const ambient = new Int16Array(await (await XP.mixSound()).arrayBuffer(), 44);
    reload({ clickVolume: 0 }, [
      { ...make('desk'), sec: 1, actions: [{ at: 0.25, op: '单击', x: 103, y: 130 }] },
    ]);
    const zero = new Int16Array(await (await XP.mixSound()).arrayBuffer(), 44);
    const clicks =
      zero.every((v, i) => v === ambient[i]) &&
      levels[0].every((v, k) => Math.min(v, levels[1][k]) > levels[2][k] && levels[2][k] > levels[3][k] * 2) &&
      muted.every((v, i) => v === ambient[i]);
    const drag = [
      { at: 0.2, op: '按住', x: 100, y: 230 },
      { at: 0.4, op: '拖动窗口', x: 300, y: 240 },
      { at: 0.7, op: '松开', x: 300, y: 240 },
    ];
    reload({ clickTone: '原声' }, [{ ...make('desk'), sec: 1, actions: drag }]);
    const live = new Int16Array(await (await XP.mixSound()).arrayBuffer(), 44);
    const diff = (a, b) =>
      live.slice(a * 96000, b * 96000).some((v, i) => Math.abs(v - ambient[i + Math.round(a * 96000)]) > 1500);
    const contacts = XP.project.clickTone === '原声' && diff(0.2, 0.23) && !diff(0.25, 0.69) && diff(0.7, 0.73);
    const login = ['OO 2006', 'OO 2008'].every((skinQQ) => {
      reload({ skinQQ, rosterMode: '隐藏' }, [
        { ...make('loginQQ'), caption: 'OO 登录', digits: 9, sec: 6 },
        make('dialogue'),
      ]);
      const match = (t, count) => {
        XP.seek(t);
        return (
          q('#passDots').textContent.length === count &&
          q('.vLogin .xpTop').textContent.includes('QQ 2006') &&
          q('.loginWave').textContent.trim() === 'QQ 2006' &&
          q('#tasks .task').textContent === 'QQ 2006' &&
          q('#roster').hidden
        );
      };
      const keys = XP.cues.filter(([at, type]) => at < 6 && type === 'key');
      if (
        keys.length !== 9 ||
        !match(0.5, 0) ||
        !keys.every(([at], i) => match(at + 0.001, i + 1)) ||
        XP.project.scenes[0].caption !== 'QQ 2006 登录'
      )
        return false;
      XP.seek(4.1);
      if (!q('#loginBottom').textContent.includes('正在登录')) return false;
      XP.seek(5.8);
      if (!q('#stage').hidden || q('#roster').hidden || q('#trayQQ').hidden || !q('#tasks .task').hidden)
        return false;
      XP.seek(6.4);
      if (
        q('#im').hidden ||
        q('#im').classList.contains('aqua') !== (skinQQ === 'OO 2008') ||
        XP.project.skinQQ !== skinQQ
      )
        return false;
      return match(1.01, 1) && !q('#tasks .task').hidden;
    });
    setup(XP.fileDemo());
    const defaults =
      XP.project.clickTone === '原声' &&
      XP.project.clickVolume === 36 &&
      XP.project.pointerSpeed === '自然' &&
      XP.project.exportRate === '60 fps';
    const at = (t) => {
      XP.seek(t);
      const { x, y } = XP.pointer.pose;
      return [x, y];
    };
    const before = at(2.999),
      after = at(3),
      arrive = at(3.45),
      stop = at(3.75);
    const distance = ([x, y], [a, b]) => Math.hypot(x - a, y - b);
    const smooth =
      distance(before, after) < 0.1 && distance(arrive, stop) < 0.1 && distance(before, stop) > 100;
    const first = at(6.12);
    at(12.6);
    const seek = distance(first, at(6.12)) < 0.1;
    const times = ['快速', '自然', '舒缓'].map((pointerSpeed) => {
      reload({ pointerSpeed }, [
        {
          ...make('desk'),
          sec: 3,
          actions: [
            { at: 1, op: '移动', x: 110, y: 90 },
            { at: 2, op: '单击', x: 510, y: 90 },
          ],
        },
      ]);
      return [XP.pointer.duration(400), at(1.72)[0], at(2)[0]];
    });
    const speeds =
      times.every(([, , x]) => x === 510) && times[0][1] < times[1][1] && times[1][1] < times[2][1];
    return {
      migration,
      hidden,
      override,
      folded,
      bound,
      portal,
      game,
      noPicture,
      clicks,
      contacts,
      login,
      defaults,
      smooth,
      seek,
      speeds,
    };
  });
  for (const [label, passed] of Object.entries(options412)) assert.ok(passed, label + ' failed');
  console.log(
    '旧名称兼容、形象栏覆盖、门户图片与链接、鼠标双击、按住和松开、音量、QQ 2006 登录、移动速度和跨镜头定位检查通过',
  );
  await era.close();
  console.log('QQ 头像、输入法覆盖、离线分词、百渡检索和发帖、万万静听续播与停止检查通过');

  for (const file of process.argv.slice(2)) {
    const p = await open(file, 1280, 960);
    await checkArtwork(p);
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
