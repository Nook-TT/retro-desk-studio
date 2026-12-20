(() => {
  const { $, q, h, show, put, style, acts } = XP;
  const entry = (s, index, start) => {
    if (XP.project.version === 4 && XP.typingTypes.includes(s.type)) return XP.makeEntry(s, index, start);
    const text = s.type === 'baidu' ? s.query : s.typing;
    if (!['chat', 'note', 'baidu'].includes(s.type) || (!text && !s.wrong)) return () => '';
    let tokens = (s.py || '')
      .split('|')
      .filter((v) => v !== '')
      .map((word) => {
        const [raw, ...others] = word.split(' ');
        return raw && others.length ? [raw, others.join(' ')] : ['', word];
      });
    if (tokens.map((v) => v[1]).join('') !== text) tokens = Array.from(text, (c) => ['', c]);
    const phases = { baidu: [0.1, 0.475], note: [0.07, 0.53], chat: [0.25, 0.735] };
    const [a, b] = phases[s.type],
      frames = [];
    let line = '',
      n = 0;
    const candidates = {
      y: '一 有 也 要',
      yu: '与 于 雨 鱼',
      x: '小 下 想 西',
      xi: '西 喜 系 细',
      xin: '新 心 信',
      q: '去 前 起 其',
      qi: '起 七 其 气',
      w: '我 为 问',
      z: '在 中 这',
    };
    function add(key, py = '', word = '') {
      frames.push({ key, py, word, line, n });
      n += [1, 0.93, 0.74, 1.12, 0.78, 0.91][frames.length % 6] + (key === 'Space' ? 0.65 : 0);
    }
    for (const c of s.wrong || '') {
      line += c;
      add('KeyE');
    }
    while (line) {
      line = Array.from(line).slice(0, -1).join('');
      add('Backspace');
    }
    if (s.editMode === '粘贴') {
      line = text || '';
      add('KeyV');
      tokens = [];
    }
    for (const [py, word] of tokens) {
      for (let j = 0; j < py.length; j++) {
        const cur = py.slice(0, j + 1);
        add('Key' + py[j].toUpperCase(), cur, j === py.length - 1 ? word : candidates[cur] || word);
      }
      line += word;
      add(
        py || word === ' ' ? 'Space' : word === '\n' ? 'Enter' : 'Key' + 'RETUIOASDFGHJKL'[frames.length % 15],
      );
    }
    if (s.editMode === '键入并删除')
      while (line) {
        line = Array.from(line).slice(0, -1).join('');
        add('Backspace');
      }
    frames.forEach((f) => {
      f.at = a + ((b - a) * f.n) / n;
      XP.cues.push([start + f.at * s.sec, 'key', f.key]);
    });
    return (u, id) => {
      const f = frames.findLast((k) => k.at <= u),
        el = $(id);
      const html = f?.py
        ? '<div class="candidates"><div>' +
          h(f.py) +
          '</div>' +
          f.word
            .split(' ')
            .map((w, i) => (i ? i + 1 + '.' + h(w) : '<span>1.' + h(w) + '</span>'))
            .join('　') +
          '　 &gt;</div>'
        : '';
      if (el.innerHTML !== html) el.innerHTML = html;
      return f?.line || '';
    };
  };
  XP.clock = (seconds, short = false) => {
    const sc = XP.project.scenes[XP.index];
    const adj = XP.activeWorld
      ? XP.worlds[XP.index + (seconds >= XP.starts[XP.index] + sc.sec * 0.74 ? 1 : 0)]?.adjust || 0
      : 0;
    const [hh, mm, ss] = XP.project.time.split(':').map(Number),
      v = 86400 + adj + hh * 3600 + mm * 60 + ss + Math.floor(seconds);
    return [(v / 3600) % 24, (v / 60) % 60, v % 60]
      .slice(0, short ? 2 : 3)
      .map((t) => String(t | 0).padStart(2, '0'))
      .join(':');
  };
  const clicks = {
    transfer: [0.34],
    computer: [0.17, 0.218, 0.582, 0.625, 0.919, 0.964],
    folder: [0.62, 0.87, 0.91],
    photo: [0.39, 0.55],
    baidu: [0.56, 0.947],
    tieba: [0.939],
    zone: [0.945],
    blog: [0.986],
    video: [0.11],
    error: [0.887],
    freeze: [0.158],
    note: [0.68, 0.825],
    chat: [0.88],
    music: [0.11],
  };
  let action;
  // Derive the start point from the previous shot, including cold seeks by render workers.
  const exits = new Map();
  function previousPosition(i) {
    if (!i) return null;
    const prev = XP.resolved[i - 1],
      current = XP.resolved[i];
    if (
      ['blue', 'power', 'shutdown', 'boot', 'saver'].includes(current.type) ||
      ['blue', 'power', 'shutdown', 'saver'].includes(prev.type) ||
      prev.lens !== current.lens ||
      current.frame
    )
      return null;
    if (!exits.has(i - 1)) {
      const play = XP.index === i - 1 ? action : XP.mount(i - 1);
      XP.pointer.origin = null;
      XP.pointer.pose = null;
      play(1, prev.sec);
      exits.set(i - 1, XP.$('cursor').hidden ? null : XP.pointer.pose);
    }
    return exits.get(i - 1);
  }

  function paint(time) {
    const p = XP.project,
      i = Math.max(
        0,
        XP.starts.findLastIndex((a) => time >= a - 1e-6),
      ),
      s = p.scenes[i],
      t = Math.max(0, time - XP.starts[i]);
    if (i !== XP.index) {
      XP.pointer.origin = previousPosition(i);
      XP.index = i;
      XP.mediaError = null;
      XP.videoPoint = 0;
      action = XP.mount(i);
    }
    put('beforeMidnight', XP.clock(time, true));
    XP.pointer.pose = null;
    action(Math.min(1, t / s.sec), t);
    XP.pointer.paint();
    XP.finishEra(s, i, t);
  }
  XP.setup = (project) => {
    const p = (XP.project = XP.clean(project));
    put('myname', p.me + ' (在线)');
    if (p.version !== 4 && q('#buddy0 p')) {
      q('#buddy0 p').textContent = p.friend;
      q('#buddy0 p+p').textContent = p.signature;
    }
    let total = 0;
    exits.clear();
    XP.pointer.origin = XP.pointer.pose = null;
    XP.cues = [];
    XP.starts = [];
    XP.index = -1;
    XP.entries = p.scenes.map((s, i) => {
      const start = total;
      XP.starts.push(start);
      for (const at of s.actions?.length ? [] : clicks[s.type] || [])
        XP.cues.push([start + s.sec * at, 'mouse']);
      const input = entry(s, i, start);
      total = Math.round((total + s.sec) * 1000) / 1000;
      return input;
    });
    XP.duration = total;
    XP.prepare(p);
    if (p.version === 3) {
      q('#buddy0 p').textContent = p.friend;
      q('#buddy0 p+p').textContent = p.signature;
    }
    XP.resolved.forEach((s, i) => XP.schedule?.(s, i, XP.starts[i]));
    $('film').dataset.duration = $('mix').dataset.duration = String(total);
    const monitor = $('screen');
    let time = 0;
    // A property setter keeps direct GSAP seeks, previews and render frames identical.
    Object.defineProperty(monitor, 'xpSeconds', {
      configurable: true,
      get: () => time,
      set: (v) => {
        const next = Number(v);
        if (time === next) return;
        time = next;
        paint(next);
      },
    });
    window.__timelines = window.__timelines || {};
    window.__timelines.xpfilm?.kill();
    const tl = (window.__timelines.xpfilm = gsap.timeline({ paused: true }));
    p.scenes.forEach((s, i) => {
      tl.addLabel('shot_' + (i + 1) + '_' + s.type, XP.starts[i]);
      tl.to(
        monitor,
        { xpSeconds: XP.starts[i] + s.sec, duration: s.sec, ease: 'none', lazy: false },
        XP.starts[i],
      );
    });
    XP.seek = (t) => {
      tl.seek(Math.min(total, Math.max(0, t)), false);
    };
    paint(0);
  };
  XP.ready = async () => {
    if (XP.mediaError) throw Error(XP.mediaError);
    const videos = [...document.querySelectorAll('#stage video,#ie video,#im video,#layers video')];
    for (const v of new Set(videos)) {
      const wait = (event) =>
        new Promise((resolve, reject) => {
          const done = () => {
            timer.removeEventListener('abort', bad);
            v.removeEventListener(event, ok);
            v.removeEventListener('error', bad);
          };
          const bad = () => {
              done();
              reject(Error('视频加载失败'));
            },
            ok = () => {
              done();
              resolve();
            };
          const timer = AbortSignal.timeout(8000);
          timer.addEventListener('abort', bad);
          v.addEventListener(event, ok);
          v.addEventListener('error', bad);
        });
      if (!v.readyState) await wait('loadedmetadata');
      const a = Math.min(Number(v.dataset.still ?? XP.videoPoint), Math.max(0, v.duration - 0.042));
      if (Math.abs(a - v.currentTime) > 0.012) v.currentTime = a;
      if (v.seeking) await wait('seeked');
      if (v.readyState < 2) await wait('loadeddata');
    }
    const imgs = Array.from(document.images).filter((i) => !i.complete || !i.naturalWidth);
    await Promise.all(imgs.map((el) => el.decode()));
  };
  XP.setup(window.PROJECT);
})();
