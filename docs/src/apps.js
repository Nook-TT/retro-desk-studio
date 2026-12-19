(() => {
  const el = (id) => document.getElementById(id);
  const m = {
    ...XP.presets.music,
    artist: '青灯社',
    duration: 16,
    list: ['青灯社 - 街角', '盛夏的风 - 纯音乐', '夜班电台 - 未接来电'],
  };
  el('deck').insertAdjacentHTML(
    'beforeend',
    '<div class="transport"><span>■</span><span>◀◀</span><span id="ttplay">▶</span><span id="ttpause">Ⅱ</span><span>▶▶</span><span>≋</span></div>',
  );
  el('equalizer').innerHTML =
    '<div class="sliders">' +
    [20, 29, 38, 28, 16, 21, 32, 42, 23, 18, 14]
      .map((y) => '<i style="--offset:' + y + 'px"></i>')
      .join('') +
    '</div>';
  const pad = (n) => String(n).padStart(2, '0');
  el('song').textContent = '01. ' + m.artist + ' - ' + m.title;
  el('lrcTitle').textContent = m.title;
  el('lrcArtist').textContent = m.artist;
  m.list.forEach((track, i) => {
    const r = document.createElement('div');
    for (const val of [
      pad(i + 1) + '.',
      track,
      [pad(Math.floor(m.duration / 60)) + ':' + pad(m.duration % 60), '04:16', '03:58'][i],
    ]) {
      const tag = document.createElement('span');
      tag.textContent = val;
      r.append(tag);
    }
    el('listing').append(r);
  });
  // Notepad. The status bar counts the caret position from 1.
  for (const [title, shortcut] of [
    ['新建(N)', 'Ctrl+N'],
    ['打开(O)...', 'Ctrl+O'],
    ['保存(S)', 'Ctrl+S'],
    ['另存为(A)...', ''],
    [],
    ['页面设置(U)...', ''],
    ['打印(P)...', 'Ctrl+P'],
    [],
    ['退出(X)', ''],
  ]) {
    const r = document.createElement(title ? 'div' : 'hr');
    if (title) {
      const k = document.createElement('span');
      k.textContent = shortcut;
      r.append(title, k);
      if (shortcut === 'Ctrl+S') r.id = 'saveItem';
    }
    el('fileMenu').append(r);
  }
})();
