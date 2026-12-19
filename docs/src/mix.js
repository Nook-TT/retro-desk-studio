// Offline mixer used for both timeline previews and final rendering.
(() => {
  const library = new Map();
  const unpack = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  async function decoded(k) {
    if (!library.has(k)) {
      const data = unpack(k.substring(k.indexOf(',') + 1));
      const ctx = new OfflineAudioContext(2, 1, 48000);
      library.set(k, ctx.decodeAudioData(data.buffer));
    }
    return await library.get(k);
  }
  XP.spectra = new Map();
  XP.musicLen = new Map();
  XP.mixSound = async () => {
    const s = XP.project,
      keys = XP.cues.filter((a) => a[1] === 'key').map(([t, k, key]) => [t, key]);
    const rate = 48000,
      length = Math.round(XP.duration * rate);
    const media = s.scenes.map((v) => v.media).filter(Boolean);
    for (const map of [library, XP.spectra, XP.musicLen])
      for (const key of map.keys()) if (key.startsWith('data:') && !media.includes(key)) map.delete(key);
    const L = new Float32Array(length),
      R = new Float32Array(length);
    let seed = 145622;
    function rand() {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    }
    const noise = () => 2 * rand() - 1,
      tau = 2 * Math.PI,
      tone = (freq, t) => Math.sin(tau * freq * t);
    const ramp = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
    const dec = (t, d) => Math.exp(-t / d);
    function lay(a, data, gain = 1, pan = 0, shift = 0) {
      const first = Math.round(rate * a),
        gL = gain * Math.sqrt(1 - pan),
        gR = gain * Math.sqrt(1 + pan);
      for (let i = 0; i < data.length && i + first < length; i++) {
        const idx = first + i;
        L[idx] += data[i] * gL;
        if (idx + shift < length) R[idx + shift] += data[i] * gR;
      }
    }
    function sound(n, fn) {
      const data = new Float32Array(Math.round(n * rate));
      for (let i = 0; i < data.length; i++) data[i] = fn(i / rate, i);
      return data;
    }

    // Short, independent chimes with a soft attack.
    function chime(notes, level) {
      return sound(0.66, (t) =>
        notes.reduce((sum, f, i) => {
          const x = t - i * 0.083;
          return x < 0
            ? sum
            : sum + level * ramp(x, 0, 0.004) * dec(x, 0.115) * (tone(f, x) + 0.23 * tone(f * 2.01, x));
        }, 0),
      );
    }
    const ping = chime([850, 1190], 0.12),
      done = chime([620, 780, 990], 0.088),
      warning = chime([574, 455, 287], 0.15);
    function ambience(start, duration, level) {
      let n = 0;
      lay(
        start,
        sound(duration, (t) => {
          n += 0.035 * (noise() - n);
          return (
            Math.min(1, t / 0.14, (duration - t) / 0.15) *
            (0.0025 * tone(100.7, t) +
              0.025 * n +
              level * (0.014 * tone(55.1, t) + 0.013 * tone(56.7, t) + 0.006 * tone(109.6, t)))
          );
        }),
        1,
        0,
        7,
      );
    }
    const bell = sound(
      1.87,
      (t) =>
        ramp(t, 0, 0.012) *
        (0.071 * tone(858, t) * dec(t, 0.5) +
          0.049 * tone(1715, t) * dec(t, 0.124) +
          0.025 * tone(1285, t) * dec(t, 0.36)),
    );
    const hit = sound(
      1.3,
      (t) =>
        ramp(t, 0, 0.006) *
        (0.085 * tone(54 + 13 * dec(t, 0.32), t) + 0.033 * tone(110, t)) *
        dec(t, 0.36),
    );
    const snap = sound(0.13, (t) => noise() * 0.07 * dec(t, 0.018));
    let room = null;
    for (const [i, v] of s.scenes.entries()) {
      const a = XP.starts[i],
        d = v.sec,
        at = (u) => a + u * d;
      if (v.type !== 'blue') {
        if (room === null) room = a;
        if (!s.scenes[i + 1] || s.scenes[i + 1].type === 'blue') {
          ambience(room, a + d - room, 0.09);
          room = null;
        }
      }
      if (v.type === 'transfer') {
        lay(a + 0.06, ping, 0.78, 0.1, 4);
        lay(at(0.81), done, 0.69, 0.08, 5);
      }
      if (v.type === 'chat') lay(a + 0.04, ping, 0.78, 0.1, 4);
      if (v.type === 'error' && v.sound !== '无')
        lay(at(0.055), v.sound === '消息' ? ping : warning, 0.72, 0.12, 4);
      if (v.type === 'blue') {
        lay(a, snap, 0.68);
        lay(a, hit, 0.9);
      }
      if (v.type === 'freeze') {
        const n = Math.round(rate * 0.076),
          cycle = sound(
            0.076,
            (t) => 0.045 * tone(78.947, t) + 0.019 * tone(157.894, t) + 0.013 * noise() * dec(t, 0.007),
          );
        lay(
          at(0.155),
          sound(d * 0.845, (t, i) => cycle[i % n] * Math.min(1, t / 0.02)),
          0.86,
          0.05,
          6,
        );
      }
      if (v.type === 'blog') ambience(at(0.51), d * 0.49, 0.58);
      if (v.type === 'video' || v.type === 'music') {
        const vol = Math.max(0, Math.min(1, v.volume / 100));
        if (v.type === 'video' && !v.media) {
          const f = (x) => at(0.11 + 0.875 * x);
          lay(f(0.26), bell, vol);
          lay(f(0.356), hit, vol * 0.66);
          lay(f(0.734), hit, vol * 0.9);
          let m = 0;
          const lift = sound(d * 0.875, (t) => {
            const u = t / (d * 0.875),
              gate = ramp(u, 0.336, 0.413) * (1 - ramp(u, 0.66, 0.75));
            m += 0.21 * (noise() - m);
            return (
              Math.min(1, t / 0.09, (d * 0.875 - t) / 0.11) *
              (0.015 * tone(72, t) +
                0.012 * tone(73.27, t) +
                0.004 * noise() +
                gate * (0.062 * m + 0.025 * tone(142, t) + 0.017 * tone(436, t)))
            );
          });
          lay(at(0.11), lift, vol, 0, 9);
          const doorbell = sound(
            1.33,
            (t) =>
              0.069 * (tone(694, t) + tone(867, t) * 0.62) * dec(t, 0.31) +
              0.085 * tone(552, t) * ramp(t, 0.41, 0.43) * dec(Math.max(0, t - 0.41), 0.31),
          );
          lay(f(0.806), doorbell, vol, 0.34, 10);
        } else {
          let src;
          try {
            src = v.media ? await decoded(v.media) : XP.song();
          } catch (e) {
            if (v.type === 'music') throw Error('音频不能解码，请改用 MP3 或 WAV');
            continue;
          }
          const left = src.getChannelData(0),
            right = src.getChannelData(Math.min(src.numberOfChannels - 1, 1));
          const offset = Math.round(rate * Math.max(0, v.offset || 0)),
            n = Math.round(rate * d * (v.type === 'music' ? 0.89 : 0.875)),
            first = Math.round(rate * at(0.11));
          for (let j = 0; j < n; j++) {
            const k = v.type === 'music' ? (offset + j) % left.length : offset + j;
            if (k >= left.length) break;
            const gain = vol * (v.media ? 0.51 : 1.25) * Math.min(1, j / 300, (n - j) / 3600);
            L[first + j] += left[k] * gain;
            R[first + j] += right[k] * gain;
          }
          if (v.type === 'music' && v.media && !XP.spectra.has(v.media)) {
            const bands = [];
            for (let j = 0; j < left.length; j += 3200) {
              const row = [];
              for (let k = 0; k < 37; k++) {
                let b = 0,
                  c = 0,
                  f = 2 * Math.cos((2 * Math.PI * 68 * 2 ** (k / 6)) / rate);
                for (let z = 0; z < 1536; z++) {
                  const p = (left[j + z] || 0) + f * b - c;
                  c = b;
                  b = p;
                }
                row.push(
                  Math.min(
                    29,
                    Math.max(
                      1,
                      Math.round(
                        4 * Math.log10(1 + 140 * Math.sqrt(Math.max(0, b * b + c * c - f * b * c))),
                      ),
                    ),
                  ),
                );
              }
              bands.push(row);
            }
            XP.spectra.set(v.media, bands);
            XP.musicLen.set(v.media, src.duration);
          }
        }
      }
    }
    function plastic(at, kind) {
      const scale = (kind === 'mouse' ? 1.8 : kind === 'enter' ? 0.73 : 1) * (0.92 + rand() * 0.18);
      const level = { mouse: 0.8, letter: 0.72, enter: 1.32, key: 1.0 }[kind] * (1.12 + 0.29 * rand());
      const pan = kind === 'mouse' ? 0.38 : noise() * 0.17;
      for (const [delay, vol, pitch] of [
        [0, 1, 1],
        [kind === 'mouse' ? 0.052 : 0.043 + rand() * 0.025, 0.47, 1.46],
      ]) {
        let f = 0;
        const click = sound(0.115, (t) => {
          f += 0.44 * (noise() - f);
          const x = t * scale * pitch;
          return (
            ramp(t, 0, 0.0006) *
            (0.22 * f * dec(x, 0.004) +
              0.035 * noise() * dec(x, 0.0024) +
              (0.053 * tone(771, x) + 0.038 * tone(1334, x) + 0.029 * tone(2317, x)) * dec(x, 0.0068) +
              0.059 * tone(292, x) * dec(x, 0.014) +
              0.045 * tone(176, x) * dec(x, 0.012))
          );
        });
        lay(at + delay, click, vol * level, pan);
        lay(at + delay + 0.017, click, vol * level * 0.11, -pan, 15);
      }
    }
    // A mechanical switch has a short click, a lower body resonance and a separate release.
    for (const [at, code] of keys) {
      const heavy = ['Space', 'Enter', 'Backspace'].includes(code);
      const pan = code === 'Enter' ? 0.3 : code === 'Space' ? 0 : noise() * 0.18;
      const pitch = (heavy ? 0.76 : 1) * (0.94 + 0.13 * rand());
      for (const up of [false, true]) {
        const delay = up ? 0.053 + rand() * 0.025 : 0;
        let last = 0;
        const tick = sound(0.115, (t) => {
          const x = t * pitch * (up ? 1.25 : 1);
          const n = noise(),
            high = n - last;
          last = n;
          const mechanism =
            0.063 * high * dec(x, 0.003) +
            0.05 * tone(3190, x) * dec(x, 0.0025) +
            0.031 * tone(1855, x) * dec(x, 0.0052);
          const impact =
            0.06 * tone(427, x) * dec(x, 0.013) +
            0.053 * tone(246, x) * dec(x, 0.019) +
            0.046 * n * dec(x, 0.008);
          return ramp(t, 0, 0.00035) * (mechanism + impact);
        });
        lay(at + delay, tick, (up ? 0.59 : 1) * (heavy ? 1.18 : 0.98), pan, 3);
      }
    }
    for (const [t, k] of XP.cues) if (k === 'mouse') plastic(t, 'mouse');
    const data = new Int16Array(length * 2);
    for (let i = 0; i < length; i++) {
      data[i * 2] = Math.round(30146 * Math.tanh(L[i] * 1.82));
      data[i * 2 + 1] = Math.round(30146 * Math.tanh(R[i] * 1.82));
    }
    const header = new ArrayBuffer(44),
      v = new DataView(header),
      tag = (at, s) => [...s].forEach((c, i) => v.setUint8(at + i, c.charCodeAt(0)));
    tag(0, 'RIFF');
    v.setUint32(4, 36 + data.byteLength, true);
    tag(8, 'WAVEfmt ');
    v.setUint32(16, 16, true);
    v.setUint16(20, 1, true);
    v.setUint16(22, 2, true);
    v.setUint32(24, rate, true);
    v.setUint32(28, rate * 4, true);
    v.setUint16(32, 4, true);
    v.setUint16(34, 16, true);
    tag(36, 'data');
    v.setUint32(40, data.byteLength, true);
    return new Blob([header, data], { type: 'audio/wav' });
  };
})();
