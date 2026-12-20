// Offline typing and deterministic views shared by the studio and the renderer.
(() => {
  const { $, q, h, rows, lines, put, secs, clamp, acts, cursor } = XP;
  const segment = globalThis.Intl?.Segmenter ? new Intl.Segmenter('zh-CN', { granularity: 'word' }) : null;
  const reading = (str) => pinyinPro.pinyin(str, { toneType: 'none', type: 'array', nonZh: 'spaced' });
  const soundBank = new Map();
  function homophones() {
    if (soundBank.size) return;
    // The core GB2312 character block is in frequency groups. Prefer common input choices first.
    const decoder = new TextDecoder('gb18030');
    let chars =
      '的我你了是在不人有这他大来上个国到说们为子和小下生就会要出时好地那去看得可么她中年想能多家天道自己都事后过心样也还没做学校照片见明白啊爱吧文件发今毕业纪念册周末起其期气齐奇妻骑汽';
    const bytes = [];
    for (let hi = 0xb0; hi <= 0xd7; hi++) for (let lo = 0xa1; lo <= 0xfe; lo++) bytes.push(hi, lo);
    chars = Array.from(new Set(chars + decoder.decode(Uint8Array.from(bytes)))).join('');
    const py = reading(chars);
    Array.from(chars).forEach((c, i) => {
      const k = py[i];
      if (!k) return;
      if (!soundBank.has(k)) soundBank.set(k, []);
      soundBank.get(k).push(c);
    });
  }
  function phraseTokens(str, mode, manual) {
    const provided = (manual || '')
      .split('|')
      .filter(Boolean)
      .map((a) => {
        const m = a.match(/^([a-zA-ZüÜ']+) (.+)$/u);
        return m ? [m[1], m[2]] : ['', a];
      });
    if (provided.length && provided.map((a) => a[1]).join('') === str) return provided;
    const words =
      segment && mode === '词组' ? [...segment.segment(str)].map((a) => a.segment) : Array.from(str);
    const out = [];
    for (const word of words) {
      if (!/^\p{Script=Han}+$/u.test(word)) {
        for (const ch of word) out.push(['', ch]);
        continue;
      }
      const a = Array.from(word),
        syll = reading(word);
      for (let j = 0; j < a.length; j += 3) {
        let part = a.slice(j, j + 3).join(''),
          py = syll
            .slice(j, j + 3)
            .join('')
            .replaceAll('ü', 'v');
        out.push([/^[a-z]+$/i.test(py) ? py : '', part, syll[j]]);
      }
    }
    return out;
  }
  const phases = {
    note: [0.07, 0.53],
    chat: [0.25, 0.735],
    baidu: [0.1, 0.475],
    duSearch: [0.12, 0.49],
    duTopic: [0.39, 0.72],
    group: [0.49, 0.84],
    dialogue: [0.49, 0.84],
    customApp: [0.06, 0.44],
    hao: [0.1, 0.45],
    searchXP: [0.09, 0.37],
  };
  const skin = (s) =>
    s.inputOverride && s.inputOverride !== '跟随全片' ? s.inputOverride : XP.project.inputSkin;
  XP.makeEntry = (s, i, start) => {
    const p = XP.project,
      [a, b] = phases[s.type] || [0.26, 0.84],
      frames = [];
    const text = s.typing ?? s.query ?? s.draft ?? s.replyText ?? s.queryText ?? '';
    if (
      (s.type === 'duSearch' && ['只展示首页', '只展示结果'].includes(s.searchMode)) ||
      (s.type === 'duTopic' && s.submitMode === '仅浏览')
    )
      return () => '';
    let line = '',
      weight = 0;
    const manual = new Map(
      rows(s.wordList || '').map(([key, ...v]) => [
        key.toLowerCase(),
        v.join(' ').split(/\s+/).filter(Boolean),
      ]),
    );
    function add(key, py = '', items = null, w = 1) {
      frames.push({ key, line, py, items, weight });
      weight += w * [1, 0.89, 0.83, 1.23, 0.8, 0.92][frames.length % 6];
    }
    const del = () => {
      const delChars = Array.from(line);
      while (delChars.length) {
        delChars.pop();
        line = delChars.join('');
        add('Backspace');
      }
    };
    const enter = (str, spec) => {
      for (const [py, word, first] of phraseTokens(str, p.imeGroup, spec)) {
        if (py) {
          for (let j = 0; j < py.length; j++)
            add('Key' + py[j].toUpperCase(), py.slice(0, j + 1), null, j === py.length - 1 ? 1.65 : 1);
          homophones();
          const extra = manual.get(py.toLowerCase()) || [];
          const items = [
            ...new Set([word, ...extra, ...(soundBank.get(first || reading(word)[0]) || [])]),
          ].slice(0, +p.imeCount);
          add('Space', word, items, 2.4);
        }
        line += word;
        add(
          py
            ? null
            : word === ' '
              ? 'Space'
              : word === '\n'
                ? 'Enter'
                : 'Key' + (/^[a-z]$/i.test(word) ? word.toUpperCase() : 'ASDFGHJKL'[frames.length % 9]),
          '',
          null,
          py ? 1.15 : 1,
        );
      }
    };
    if (s.wrong || s.mistake) {
      enter(s.wrong || s.mistake, '');
      del();
    }
    if (s.editMode === '粘贴' || s.sendMode === '直接粘贴') {
      line = text;
      add('KeyV');
    } else enter(text, s.py);
    if (s.editMode === '键入并删除' || s.sendMode === '逐字删除') del();
    frames.forEach((f) => {
      f.at = a + ((b - a) * f.weight) / weight;
      if (f.key) XP.cues.push([start + s.sec * f.at, 'key', f.key]);
    });
    const entry = (u) => entry.frame(u)?.line || '';
    entry.frame = (u) => frames.findLast((f) => f.at <= u);
    entry.active = (u) => !!frames.length && u >= a - 0.02 && u < b + 0.028;
    return entry;
  };
  const caretSelectors = {
    note: '#pen',
    duTopic: '#replyCaret',
    baidu: '#bPen',
    duSearch: '#bPen',
    word: '#stage article span',
    customApp: '#stage footer span',
    searchXP: '#searchWord',
    hao: '#site .vInput',
  };
  function coord(el) {
    if (!el || !el.getClientRects().length) return null;
    const rect = $('desk').getBoundingClientRect(),
      z = 800 / rect.width;
    let box = el.getBoundingClientRect();
    if (el.textContent && el.firstChild?.nodeType === 3) {
      const range = document.createRange();
      range.selectNodeContents(el);
      box = Array.from(range.getClientRects()).at(-1) || box;
    }
    return [(box.right - rect.left) * z, (box.bottom - rect.top) * z];
  }
  function inputOverlay(s, i, u) {
    const p = XP.project,
      entry = XP.entries[i],
      f = entry.frame?.(u),
      name = skin(s);
    const bar =
      name !== '隐藏输入法' &&
      p.imeBar !== '隐藏' &&
      (p.imeBar === '常驻' || entry.active?.(u) || s.tip === '显示') &&
      !['boot', 'power', 'shutdown', 'saver', 'blue', 'logon'].includes(s.type);
    let panel = $('entryBar');
    if (bar && !panel) {
      $('fx').insertAdjacentHTML(
        'beforeend',
        '<div id="entryBar"><b>' +
          (name === '智拼 ABC' ? '中' : name === '微雨拼音' ? '拼' : 'S') +
          '</b><span>' +
          h(name) +
          '</span><em>' +
          (name === '智拼 ABC' ? '标准' : '中') +
          '</em><i></i><em>。，</em>⌨</div>',
      );
      panel = $('entryBar');
    }
    if (panel) panel.hidden = !bar;
    const el = q(caretSelectors[s.type] || '#caret'),
      pt = coord(el);
    let win = $('imeBox');
    if (f?.py && name !== '隐藏输入法' && pt) {
      if (!win) {
        win = document.createElement('div');
        win.id = 'imeBox';
        $('fx').append(win);
      }
      win.hidden = false;
      win.dataset.style = name;
      win.innerHTML =
        '<div class="composing">' +
        h(f.py) +
        '<i></i></div>' +
        (f.items
          ? '<div class="choices">' +
            f.items.map((v, n) => '<span><b>' + (n + 1) + '.</b>' + h(v) + '</span>').join('') +
            '<em>◂</em><em>▸</em></div>'
          : '');
      let [x, y] = pt;
      if (p.imePlace !== '跟随光标') {
        x = p.imePlace === '桌面右下' ? 800 : 3;
        y = 503 - win.offsetHeight;
      } else if (y + win.offsetHeight > 563) y -= win.offsetHeight + 23;
      win.style.left = Math.round(clamp(x, 3, 797 - win.offsetWidth)) + 'px';
      win.style.top = Math.round(clamp(y + 3, 1, 565 - win.offsetHeight)) + 'px';
    } else if (win) win.hidden = true;
    return pt;
  }
  const originalList = $('listing').innerHTML,
    originalTT = acts.music;
  XP.eraReset = (p, s, i) => {
    $('desk').style.transform = '';
    q('.imTop img').style.filter = '';
    $('desk').dataset.font = p.qqType || '大字';
    $('desk').dataset.stamp = p.qqStamp || '时分秒';
    $('lang').dataset.mode = skin(s) === '隐藏输入法' ? '隐藏' : p.imeBadge || '精简';
    q('#lang span').textContent = p.version === 4 ? (skin(s) === '隐藏输入法' ? '' : skin(s)) : '智拼 ABC';
    $('ie').classList.toggle(
      'wideIE',
      !!(
        p.version === 4 &&
        XP.webTypes.includes(s.type) &&
        (s.shotView && s.shotView !== '跟随全片' ? s.shotView : p.browserView) === '最大化'
      ),
    );
    put('loaded', '完毕');
    if (!p.cast) q('.qqWeather')?.remove();
    $('music').classList.remove('crystal');
    $('equalizer').hidden = false;
    $('listing').innerHTML = originalList;
    put('lrcInfo', '纯音乐，请欣赏');
    $('words').classList.remove('followLyrics');
  };
  XP.eraRoster = (p, modern) => {
    const top = q('.rosterTop');
    q('.qqWeather')?.remove();
    if (!modern) return;
    top.dataset.account = 'OO 2008';
    top.insertAdjacentHTML(
      'beforeend',
      '<div class="qqWeather"><div class="qqLevel">☀ ' +
        h(p.cast[0].level) +
        '　★</div>' +
        (p.qqWeather === '隐藏'
          ? ''
          : '<div class="weatherIcon ' + (p.qqWeather === '多云' ? 'cloudy' : '') + '"></div>') +
        '<div class="findPal">搜索我的好友…<i>⌕</i></div></div>',
    );
  };
  function playClock(root, s, pos) {
    const total = XP.musicLen?.get(s.media) || 25.17,
      elapsed = pos % total;
    const get = (id) => root.querySelector('#' + id);
    get('counter').textContent = secs(elapsed);
    const progress = Math.round(((root.classList.contains('crystal') ? 181 : 143) * elapsed) / total);
    get('posKnob').style.left = 16 + progress + 'px';
    root.style.setProperty('--track-played', progress + 'px');
    if (s.lyrics?.trim()) {
      const lyric = lines(s.lyrics),
        n = Math.floor((elapsed * lyric.length) / total);
      get('words').classList.add('followLyrics');
      get('lrcTitle').textContent = lyric[n - 1] || s.title;
      get('lrcArtist').textContent = lyric[n];
      get('lrcInfo').textContent = lyric[n + 1] || '';
    }
  }
  acts.music = (s, ...args) => {
    const classic = originalTT(s, ...args);
    if (XP.project.version !== 4) return classic;
    const compact = s.ttSkin !== '显示均衡器',
      xx = XP.activeWorld.roster ? 260 : 230,
      yy = compact ? 72 : 34;
    XP.tasks('tt/TTPlayer', '万万静听');
    const music = $('music');
    music.classList.toggle('crystal', s.ttTone !== '浅蓝经典');
    Object.assign(music.style, { left: xx + 'px', top: yy + 'px', height: (compact ? 387 : 486) + 'px' });
    $('equalizer').hidden = compact;
    const title = [s.author, s.title].filter(Boolean).join(' - ');
    put('song', '01. ' + title);
    $('listing').innerHTML = [[title, ''], ...rows(s.playlist || '')]
      .slice(0, 3)
      .map(
        ([name, len], i) =>
          '<div><span>0' + (i + 1) + '.</span><span>' + h(name) + '</span><span>' + h(len) + '</span></div>',
      )
      .join('');
    return (u, t) => {
      classic(u, t);
      playClock(music, s, Math.max(0, t - 0.11 * s.sec));
      cursor(u, [
        [0, xx + 43, yy + 172],
        [0.09, xx + 156, yy + 122],
        [0.15, xx + 156, yy + 122],
        [0.38, xx + 214, yy + 216],
      ]);
    };
  };
  XP.finishEra = (s, i, t) => {
    const p = XP.project;
    if (p.version !== 4) return;
    if (!document.getElementById('im').hidden) $('editor').scrollTop = 9999;
    const point = inputOverlay(s, i, t / s.sec);
    for (const root of document.querySelectorAll('#layers > #music')) {
      const n = +root.dataset.shot,
        old = XP.resolved[n];
      if (old?.musicExtra && XP.starts[i] < XP.starts[n] + old.sec + old.musicExtra) {
        const pos = XP.starts[i] + t - XP.starts[n] - 0.11 * old.sec;
        playClock(root, old, pos);
        const band = XP.spectra?.get(old.media) || window.SPECTRUM;
        const bars = band[Math.floor(pos * 15) % band.length];
        root
          .querySelector('#bands')
          .setAttribute('d', bars.map((b, i) => 'M' + i * 4 + ' 31v-' + b + 'h3v' + b + 'z').join(''));
      }
    }
    if (s.lens && s.lens !== '全景') {
      const [x, y] = {
        输入特写: point ? [point[0] + 90, point[1] + 18] : [340, 421],
        聊天记录特写: [312, 214],
        好友面板特写: [703, 186],
        网页正文特写: [354, 302],
      }[s.lens] || [400, 300];
      const z = s.lens === '网页正文特写' ? 1.27 : 1.58;
      $('desk').style.transform =
        'translate(' +
        Math.round(clamp(400 - x * z, 800 * (1 - z), 0)) +
        'px,' +
        Math.round(clamp(300 - y * z, 600 * (1 - z), 0)) +
        'px) scale(' +
        z +
        ')';
    }
  };
})();

// The two empty avatar slots of a period chat window. Member lists and live video use their own panel.
XP.lookPair = (p, s) => {
  const view = s.qqPanelShot && s.qqPanelShot !== '跟随全片' ? s.qqPanelShot : p.qqPanel;
  if (view === '隐藏') return;
  const im = XP.$('im');
  im.classList.add(view === '收起' ? 'folded' : 'imPortraits');
  const person =
    '<svg viewBox="0 0 88 160" aria-hidden="true"><path fill="currentColor" d="M33 41C17 38 23 6 39 4C58-1 72 15 64 34L59 42L51 46L53 51L67 57Q73 61 76 76L81 97Q82 105 76 104L68 88L64 76L61 86L66 100L61 102L59 146L68 153Q70 157 61 157H50L44 109L39 157H20Q17 153 29 147L27 102L22 100L27 82L24 69L13 95Q9 108 6 101L11 77Q13 61 22 56L35 51L37 45Z"/></svg>';
  const slot = (label) =>
    '<section><header><i></i>' +
    label +
    '</header><div>' +
    person +
    '<strong>点击这里<br>免费开通OO秀</strong></div></section>';
  im.insertAdjacentHTML(
    'beforeend',
    '<aside id="lookPair">' + slot('对方形象') + slot('我的形象') + '</aside>',
  );
};
