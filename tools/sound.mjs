import { appendFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
// The browser and the batch renderer use the same deterministic mixer.
export async function makeSound(page, file) {
  await page.addScriptTag({ path: resolve('docs/src/bank.js') });
  await page.addScriptTag({ path: resolve('docs/src/mix.js') });
  const size = await page.evaluate(async () => {
    window.wav = await XP.mixSound();
    return window.wav.size;
  });
  writeFileSync(file, '');
  for (let a = 0; a < size; a += 1024 * 1024) {
    const b64 = await page.evaluate(
      async (a) =>
        new Promise(async (resolve, reject) => {
          const r = new FileReader();
          r.onload = () => resolve(r.result.split(',')[1]);
          r.onerror = reject;
          r.readAsDataURL(window.wav.slice(a, a + 1024 * 1024));
        }),
      a,
    );
    appendFileSync(file, Buffer.from(b64, 'base64'));
  }
  const out = await page.evaluate(() => {
    window.wav = null;
    return {
      keys: XP.cues.filter((c) => c[1] === 'key').length,
      bands: Array.from(XP.spectra.values()),
      lengths: Array.from(XP.musicLen.values()),
    };
  });
  console.log('音轨完成，青轴按键', out.keys, '次');
  return out;
}
