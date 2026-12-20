// npm run render. Local Edge reads the exact same HTML used in the viewer.
import { chromium } from 'playwright-core';
import { spawn, spawnSync } from 'node:child_process';
import { once } from 'node:events';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { mkdirSync, writeFileSync, renameSync } from 'node:fs';
import '../docs/src/library.js';
import '../docs/src/catalog.js';
import { readFileSync as read, existsSync, mkdtempSync, unlinkSync } from 'node:fs';
import { makeSound } from './sound.mjs';
process.chdir(fileURLToPath(new URL('..', import.meta.url)));
const arg = process.argv.slice(2).find((a) => a.toLowerCase().endsWith('.json')),
  project = XP.clean(JSON.parse(read(arg || 'examples/starter.json', 'utf8').replace(/^\uFEFF/, '')));
const safe =
  project.title
    .replace(/[<>:"\/\\|?*\x00-\x1F]/g, '_')
    .trim()
    .replace(/[. ]+$/, '')
    .slice(0, 60) || '作品';
const title = /^(con|prn|aux|nul|com[0-9]|lpt[0-9])(\.|$)/i.test(safe) ? '_' + safe : safe;
const duration = project.scenes.reduce((a, r) => Math.round((a + r.sec) * 1000) / 1000, 0);
mkdirSync('.cache', { recursive: true });
const fps = project.exportRate === '30 fps' ? 30 : 60,
  cache = mkdtempSync('.cache/render-'),
  stills = process.argv.includes('--stills'),
  audioOnly = process.argv.includes('--audio');

let dir = process.argv.includes('--test') ? cache + '/test' : 'output/' + title;
{
  const base = dir;
  let k = 1;
  while (existsSync(dir)) dir = base + '-' + ++k;
}
mkdirSync(cache, { recursive: true });
const prefix = dir + '/' + title;
let html = read('docs/index.html', 'utf8').split('<!-- editor -->')[0].replace(/\?v=[\d.]+(?=")/g, '') + '</body></html>';
html = html.replace(
  /<title>.*?<\/title>/,
  () => '<title>' + title.replaceAll('&', '&amp;') + '</title>',
);
const json = (obj) => JSON.stringify(obj).replaceAll('<', '\\u003c');
html = html.replace('</head>', () => '<script>window.PROJECT=' + json(project) + ';</script></head>');
const track = cache + '/track.wav';
let engine = '';
const prepare = () =>
  writeFileSync(
    cache + '/index.html',
    html.replace('<head>', '<head><base href="../../docs/">' + engine),
  );
prepare();
function command(args) {
  const proc = spawnSync('ffmpeg', ['-nostdin', '-hide_banner', '-v', 'error', '-y', ...args], {
    stdio: 'inherit',
  });
  if (proc.error || proc.status !== 0) throw proc.error || Error('FFmpeg 编码失败');
}
const bin = process.env.BROWSER_PATH;
const browser = await chromium.launch({
  ...(bin ? { executablePath: bin } : { channel: process.platform === 'win32' ? 'msedge' : 'chrome' }),
  headless: true,
  args: [
    '--disable-background-timer-throttling',
    '--disable-renderer-backgrounding',
    '--disable-gpu',
    '--force-color-profile=srgb',
  ],
});
async function load() {
  const page = await browser.newPage({ viewport: { width: 1600, height: 1200 }, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(pathToFileURL(resolve(cache + '/index.html')).href, { waitUntil: 'load' });
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(Array.from(document.images, (i) => i.decode()));
    if (!window.XP?.seek) throw Error('时间轴未载入');
    const root = document.getElementById('scene');
    let changed = false;
    const obs = new MutationObserver(() => {
      changed = true;
    });
    obs.observe(root, { subtree: true, attributes: true, childList: true, characterData: true });
    window.drawFrame = async (t) => {
      changed = false;
      XP.seek(t);
      await XP.ready();
      return (
        changed ||
        obs.takeRecords().length > 0 ||
        !!document.querySelector('#desk video,#wmWell canvas')
      );
    };
  });
  if (errors.length) throw Error(errors.join('\n'));
  const cdp = await page.context().newCDPSession(page);
  return { page, cdp, errors };
}
async function part(n, begin, end) {
  const { page, cdp, errors } = await load();
  const filename = 'part' + n + '.mp4';
  const ff = spawn(
    'ffmpeg',
    [
      '-nostdin',
      '-hide_banner',
      '-v',
      'error',
      '-y',
      '-f',
      'image2pipe',
      '-framerate',
      String(fps),
      '-c:v',
      'mjpeg',
      '-threads',
      '2',
      '-i',
      'pipe:0',
      '-an',
      '-pix_fmt',
      'yuv420p',
      '-vf',
      'scale=in_range=full:out_range=tv:out_color_matrix=bt709',
      '-color_primaries',
      'bt709',
      '-color_trc',
      'bt709',
      '-colorspace',
      'bt709',
      '-c:v',
      'libx264',
      '-threads',
      '2',
      '-preset',
      'veryfast',
      '-crf',
      '14',
      '-g',
      '60',
      cache + '/' + filename,
    ],
    { stdio: ['pipe', 'inherit', 'inherit'] },
  );
  const done = once(ff, 'exit');
  let image,
    captures = 0;
  try {
    for (let i = begin; i < end; i++) {
      const changed = await page.evaluate((t) => window.drawFrame(t), i / fps);
      if (!image || changed) {
        const frame = await cdp.send('Page.captureScreenshot', {
          format: 'jpeg',
          quality: 99,
          fromSurface: true,
          optimizeForSpeed: true,
        });
        image = Buffer.from(frame.data, 'base64');
        captures++;
      }
      if (!ff.stdin.write(image)) await once(ff.stdin, 'drain');
      if ((i - begin) % 120 === 0) console.log('分段', n + 1, i - begin, '/', end - begin);
    }
  } finally {
    ff.stdin.end();
    await page.close();
  }
  const [code] = await done;

  if (errors.length || code !== 0) throw Error('分段失败 ' + errors.join('\n'));
  console.log(filename, end - begin, '帧，独立画面', captures);
  return "file '" + filename + "'";
}
try {
  const { page: source } = await load();
  const data = await makeSound(source, track);
  await source.close();
  if (data.bands.length) {
    engine = '<script>window.musicData=' + json(data) + '</script>';
    html = html.replace(
      '<script src="src/timeline.js"></script>',
      () =>
        engine +
        '<script>const songs=[...new Set(PROJECT.scenes.filter(x=>x.type==="music").map(x=>PROJECT.files?.find(f=>f.id===x.source)?.data||x.media).filter(Boolean))];XP.spectra=new Map(songs.map((s,i)=>[s,musicData.bands[i]]));XP.musicLen=new Map(songs.map((s,i)=>[s,musicData.lengths[i]]));</script><script src="src/timeline.js"></script>',
    );
    engine = '';
    prepare();
  }
  if (stills) {
    const { page } = await load();
    let at = 0;
    for (const [i, s] of project.scenes.entries()) {
      const t = at + s.sec * 0.72;
      await page.evaluate((v) => window.drawFrame(v), t);
      at += s.sec;
      await page.screenshot({ path: cache + '/' + (i + 1) + '-' + s.type + '.png' });
    }
    console.log('静帧目录', resolve(cache));
  } else if (!audioOnly) {
    mkdirSync(dir, { recursive: true });
    const frames = Math.ceil(duration * fps),
      jobs = Math.max(1, Math.min(5, Math.ceil(duration / 8)));
    const bounds = Array.from({ length: jobs + 1 }, (_, i) => Math.floor((frames * i) / jobs));
    const files = await Promise.all(bounds.slice(1).map((end, i) => part(i, bounds[i], end)));
    writeFileSync(cache + '/cuts.txt', files.join('\n'));
    finish();
    const { pack } = await import('./pack.mjs');
    pack(html, project, track, prefix + '.html', cache);
    writeFileSync(prefix + '.json', JSON.stringify(project, null, 2));
    // Only discard the intermediate files created for this successful export.
    for (const name of [
      'track.wav',
      'play.mp3',
      'index.html',
      'cuts.txt',
      ...files.map((_, n) => 'part' + n + '.mp4'),
    ]) {
      const intermediate = cache + '/' + name;
      if (existsSync(intermediate)) unlinkSync(intermediate);
    }
    console.log('已完成', resolve(dir));
  }
} finally {
  await browser.close();
}
function finish() {
  const tmp = cache + '/master.mp4';
  command([
    '-f',
    'concat',
    '-safe',
    '0',
    '-i',
    cache + '/cuts.txt',
    '-i',
    track,
    '-map',
    '0:v:0',
    '-map',
    '1:a:0',
    '-c:v',
    'copy',
    '-metadata',
    'comment=Retro Desk Studio | Keyboard sounds from Mechvibes (https://mechvibes.com), Hai Nguyen, CC BY 4.0 https://creativecommons.org/licenses/by/4.0/ . Trimmed, panned and mixed. QQ resources via mengkunsoft/QQ2006, TT Experience via GeekLee2012/jTTPlayer, XP via ShizukuIchi/winXP and bartekl1/windows-ui-assets. Boot graphics and startup sound by Microsoft. Study use. See THIRD_PARTY.md.',
    '-c:a',
    'aac',
    '-b:a',
    '224k',
    '-movflags',
    '+faststart',
    '-t',
    String(duration),
    tmp,
  ]);
  const output = prefix + '.mp4';
  renameSync(tmp, output);
  console.log('视频完成', output);
}
