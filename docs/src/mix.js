// Offline mixer used for both timeline previews and final rendering.
(() => {
  const library = new Map();
  const unpack = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  async function decoded(k) {
    if (!library.has(k)) {
      const data = unpack(k.startsWith('data:') ? k.substring(k.indexOf(',') + 1) : SAMPLES[k]);
      const ctx = new OfflineAudioContext(2, 1, 48000);
      library.set(k, ctx.decodeAudioData(data.buffer));
    }
    return await library.get(k);
  }
  XP.spectra = new Map();
  XP.musicLen = new Map();
  XP.mixSound = async () => {
    const s = { ...XP.project, scenes: XP.resolved },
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

    const sample = async (k) => (await decoded(k)).getChannelData(0);
    const ping = await sample('receive'),
      done = await sample('done'),
      warning = await sample('error');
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
        ramp(t, 0, 0.006) * (0.085 * tone(54 + 13 * dec(t, 0.32), t) + 0.033 * tone(110, t)) * dec(t, 0.36),
    );
    const snap = sound(0.13, (t) => noise() * 0.07 * dec(t, 0.018));
    let room = null;
    for (const [i, v] of s.scenes.entries()) {
      const a = XP.starts[i],
        d = v.sec,
        at = (u) => a + u * d;
      if (v.type !== 'blue' && v.type !== 'boot') {
        if (room === null) room = a;
        if (!s.scenes[i + 1] || ['blue', 'boot'].includes(s.scenes[i + 1].type)) {
          ambience(room, a + d - room, 0.09);
          room = null;
        }
      }
      if (v.type === 'boot' && v.volume > 0) {
        const { chime } = XP.bootTiming(d),
          src = await decoded('startup');
        const left = src.getChannelData(0),
          right = src.getChannelData(Math.min(1, src.numberOfChannels - 1));
        const start = Math.round((a + chime) * rate);
        const n = Math.min(src.length, Math.round((a + d) * rate) - start, length - start);
        const level = 0.76 * Math.min(1, v.volume / 100);
        for (let j = 0; j < n; j++) {
          // Short shots fade at their own boundary, so a following shot stays clean.
          const gain = level * Math.min(1, (n - j) / (rate * 0.075));
          L[start + j] += left[j] * gain;
          R[start + j] += right[j] * gain;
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
      if (v.type === 'shutdown' && v.volume > 0) {
        const g = 0.0015 * Math.min(100, v.volume);
        for (const [j, n] of [784, 587.33, 493.88, 392].entries())
          lay(
            at(0.46) + j * 0.19,
            sound(Math.min(1.5, d * 0.4), (t) => g * tone(n, t) * dec(t, 0.36) * ramp(t, 0, 0.016)),
            1,
            0,
            10,
          );
      }
      if (v.still) continue;
      const intro =
        v.type === 'openFile' && ['audio', 'video'].includes(v.playKind) ? 0.34 : XP.audioAt[v.type];
      const audio =
        v.type === 'music' ||
        ['voice', 'kugou', 'winamp', 'recorder', 'wall', 'mpsearch'].includes(v.type) ||
        v.playKind === 'audio';
      if (v.type === 'video' || v.type === 'music' || (intro != null && (v.media || audio))) {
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
            src = await decoded(v.media || 'song');
          } catch (e) {
            if (v.type === 'music') throw Error('音频不能解码，请改用 MP3 或 WAV');
            continue;
          }
          const left = src.getChannelData(0),
            right = src.getChannelData(Math.min(src.numberOfChannels - 1, 1));
          const offset = Math.round(rate * Math.max(0, v.offset || 0)),
            n = Math.round(
              rate *
                (d * (intro != null ? 1 - intro : v.type === 'music' ? 0.89 : 0.875) + (v.musicExtra || 0)),
            ),
            first = Math.round(rate * at(intro ?? 0.11));
          for (let j = 0; j < n; j++) {
            const k = audio ? (offset + j) % left.length : offset + j;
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
                      Math.round(4 * Math.log10(1 + 140 * Math.sqrt(Math.max(0, b * b + c * c - f * b * c)))),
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
    // Preserve the original timing and relative levels of the switch contacts.
    // Only the optional bright timbre uses the old layered samples.
    const bright = s.clickTone === '清脆';
    const volume = (s.clickVolume ?? XP.displayDefaults.clickVolume) / 100;
    const gainMouse = s.clickTone === '静音' ? 0 : volume * (s.clickTone === '轻声' ? 0.42 : 1);
    const events = XP.cues.filter((c) => c[1] === 'mouse').sort((a, b) => a[0] - b[0]);
    if (gainMouse && events.length) {
      const source = await sample(bright ? 'mouse' : 'mouseOriginal');
      // The original has its first transient at 305.6 ms and the return at 395.4 ms.
      // Fade just the quiet edges, never normalize or speed up the recording.
      const clip = (a, b) => {
        const part = source.slice(Math.round(a * rate), Math.round(b * rate));
        const end = part.length - 1;
        for (let j = 0; j < part.length; j++) part[j] *= Math.min(1, j / 48, (end - j) / 240);
        return part;
      };
      const whole = bright ? null : clip(0.304, 0.456);
      const down = bright ? source.subarray(0, 1728) : clip(0.304, 0.37);
      const up = bright ? source.subarray(1728, 3456) : clip(0.394, 0.456);
      // The shared master has a 1.82x pre-gain. Compensate before mixing this track.
      const gain = gainMouse / 1.82;
      for (let j = 0; j < events.length; j++) {
        const [at, , contact] = events[j];
        const gap = (events[j + 1]?.[0] ?? Infinity) - at;
        const pair = contact !== 'down' && contact !== 'up';
        if (whole && pair && gap >= 0.13) {
          lay(at, whole, gain);
          continue;
        }
        if (contact !== 'up') lay(at, down, gain);
        if (contact !== 'down') {
          const delay = pair ? Math.min(bright ? 0.052 : 0.09, gap * 0.55) : 0;
          lay(at + delay, up, gain * (bright ? 0.68 : 1));
        }
      }
    }
    // Keyboard sounds from Mechvibes (https://mechvibes.com), CC BY 4.0.
    // Read both halves of each recorded Cherry MX Blue switch separately.

    const config = SAMPLES.keymap,
      bank = await sample('cherry');
    for (const [t, code] of keys) {
      const group = (config[code] || config.KeyE).timing,
        heavy = ['Space', 'Enter', 'Backspace'].includes(code);
      const pan =
        code === 'Enter' || code === 'Backspace'
          ? 0.29
          : code === 'Space'
            ? 0
            : 'QWERTASDFGZXCVB'.includes(code.slice(-1))
              ? -0.17
              : 0.17;
      const hit = (heavy ? 0.277 : 0.205) * (0.9 + 0.26 * rand());
      const hold = (heavy ? 0.081 : 0.049) + rand() * 0.033;
      for (let part = 0; part < 2; part++) {
        const [start, end] = group[part],
          from = Math.round(start * 48),
          count = Math.round(end * 48) - from;
        const seg = bank.slice(from, from + count);
        let peak = 0.025;
        for (let i = 0; i < seg.length; i++) {
          seg[i] *= Math.min(1, i / 22, (seg.length - 1 - i) / 78);
          peak = Math.max(peak, Math.abs(seg[i]));
        }
        const gain = (hit * (part === 0 ? 1 : 0.56)) / peak;
        lay(t + part * hold, seg, gain, pan, 3);
        lay(t + part * hold + 0.019, seg, gain * 0.054, -pan, 13);
      }
    }

    for (const [t, k] of XP.cues) {
      if (k === 'ping') lay(t, ping, 0.7);
      else if (k === 'done') lay(t, done, 0.6);
      else if (k === 'warning') lay(t, warning, 0.7);
      else if (k === 'shake') for (let j = 0; j < 3; j++) lay(t + j * 0.11, snap, 1.5);
      else if (k === 'power') lay(t, snap, 0.9);
    }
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
