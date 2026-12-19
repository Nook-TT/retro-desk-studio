// All images are rendered locally from a small set of vector shapes.
(() => {
  const cache = new Map();
  const text = (v, color = '#fff', size = 22, y = 24) =>
    '<text x="16" y="' +
    y +
    '" text-anchor="middle" font-family="Arial, sans-serif" font-size="' +
    size +
    '" font-weight="bold" fill="' +
    color +
    '">' +
    v +
    '</text>';
  const symbols = {
    299: '⌕',
    up: '↑',
    back: '←',
    forward: '→',
    refresh: '↻',
    home: '⌂',
    stop: '×',
    history: '◷',
    290: '→',
    dropdown: '▾',
    edit: '✎',
    17: '▦',
    mail: '✉',
    MailButton: '✉',
    SearchButton: '⌕',
    MenuButton_Normal: '≡',
    690: '◀',
    214: '✓',
    693: '◉',
    896: '◎',
    ie: '◎',
    earth: '◎',
    network: '◎',
    747: '?',
    744: '★',
    74: '◷',
    897: '×',
    229: '!',
    note: '♪',
    IMMusicButton: '♪',
    IMBigToolbarMic: '♫',
    IMBigToolbarMail: '✉',
    IMBigToolbarVideo: '▶',
    IMBigToolbarSendFile: '➜',
    IMBigToolbarSpace: '★',
    IMBigToolbarInvite: '+',
    IMSmallToolbarFont: 'A',
    IMSmallToolbarFace: '☺',
    IMSmallToolbarPtt: '♪',
    group_open: '▾',
    StatusButton_Normal: '●',
    security_normal: '✓',
    payment: '◆',
  };
  function artwork(path) {
    if (cache.has(path)) return cache.get(path);
    const k = path.split('/').pop(),
      seed = Array.from(k).reduce((n, c) => n + c.charCodeAt(0), 0);
    const colors = ['#3f87db', '#419972', '#7c66af', '#c55a7c', '#1c96b1', '#d99028'];
    let paper = colors[seed % colors.length],
      size = path.includes('BigToolbar') || path.includes('panel-bar') ? 22 : 16;
    let body = '';
    const stroke = '#25496e';
    const rect = (x, y, w, h, fill, r = 2, border = stroke) =>
      '<rect x="' +
      x +
      '" y="' +
      y +
      '" width="' +
      w +
      '" height="' +
      h +
      '" rx="' +
      r +
      '" fill="' +
      fill +
      '" stroke="' +
      border +
      '" stroke-width="1.2"/>';
    const shape = (d, fill, border = 'none') =>
      '<path d="' +
      d +
      '" fill="' +
      fill +
      '" stroke="' +
      border +
      '" stroke-linejoin="round" stroke-width="1.4"/>';
    const circ = (x, y, r, fill) =>
      '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + fill + '"/>';
    const gloss =
      '<path d="M5 13Q12 3 27 10" stroke="#fff" opacity=".4" stroke-width="2.4" fill="none"/>';
    if (path.includes('avatar/')) {
      const n = Number(k),
        night = n % 2 === 1;
      const bg = ['#7accdd', '#7d8bc6', '#e7a267', '#89bb9d', '#9286b4', '#ea9982'][n % 6];
      body =
        rect(0.5, 0.5, 31, 31, bg, 1, '#526589') +
        circ(n % 3 ? 23 : 9, 9, 5, '#ffedaa') +
        shape('M1 24L9 11L16 19L21 14L31 25V31H1Z', night ? '#50537e' : '#b6dfce') +
        shape('M1 22Q11 26 17 22T31 23V31H1Z', night ? '#263863' : '#397b81') +
        shape('M8 27h11M15 29h8', 'none', '#a3d8d9');
      if (n % 4 === 1) body += shape('M9 9v16M3 19l6-10 6 10z', '#1d4856', '#21415a');
    } else if (/MinButton|MaxButton|CloseButton|ColorButton/.test(k)) {
      body =
        rect(1, 1, 30, 30, k.includes('Close') ? '#e95840' : '#417ac6', 4, '#edfaff') +
        text(k.includes('Min') ? '−' : k.includes('Close') ? '×' : '▫');
    } else if (['documents', 'folder', '318', '307', '308', '57'].includes(k)) {
      body =
        shape('M2 26V6h10l3 3h14v17z', '#eaa33d', '#955924') +
        rect(5, 9, 20, 13, '#fff', 1, '#a97124') +
        shape('M2 27l3-14h26l-3 14z', '#ffda74', '#a96926') +
        shape('M6 15h23', 'none', '#fffbcb');
      if (k === '307')
        body += rect(14, 16, 13, 10, '#81caff', 1) + shape('M15 25l5-6 3 3 3-3v6z', '#386e52');
    } else if (['computer', '159', '300', '358'].includes(k)) {
      body =
        rect(3, 3, 26, 20, '#e5edf7') +
        rect(6, 6, 20, 14, '#419adc', 0) +
        shape('M7 19l4-6 5 4 5-5 4 7z', '#abd693') +
        rect(13, 23, 6, 3, '#bbc7d8', 0) +
        rect(8, 26, 16, 2, '#e5eef5');
    } else if (['334', '111', '551'].includes(k)) {
      body =
        shape('M2 18l6-11h16l6 11v7H2Z', '#b4c0d1', stroke) +
        rect(2, 18, 28, 7, '#e6e8ef') +
        rect(21, 20, 5, 3, '#76bb76', 0);
      if (k === '111')
        body += circ(16, 12, 9, '#85a7d8') + circ(16, 12, 6, '#efddff') + circ(16, 12, 2, '#8598ab');
    } else if (['327', 'ie-paper'].includes(k)) {
      body =
        rect(6, 4, 21, 25, '#fff') +
        rect(6, 3, 21, 5, '#7dbbcc', 1) +
        shape('M10 13h12M10 17h11M10 21h8', 'none', '#6591aa');
    } else if (k === 'trash') {
      body =
        shape('M6 9h20l-3 19H9Z', '#e3eeef', stroke) +
        rect(4, 5, 24, 4, '#b3ddec') +
        text('↻', '#277659', 16, 24);
    } else if (k === 'chat' || k === 'icon') {
      body =
        shape('M3 7Q3 4 7 4h18q4 0 4 4v11q0 4-4 4h-8l-7 6v-6H7q-4 0-4-4Z', '#37a381', '#154c5c') +
        [10, 16, 22].map((x) => circ(x, 14, 1.8, 'white')).join('');
    } else if (k === 'windows' || k === 'windows-off' || k === '846') {
      body =
        circ(16, 16, 14, '#213e71') +
        circ(16, 16, 12, '#40b6cf') +
        shape('M12 8L25 16L12 24Z', '#fff') +
        gloss;
    } else {
      if (/^(897|229|stop)$/.test(k)) paper = '#d93336';
      if (/^(back|290|forward|up)$/.test(k)) paper = '#51a343';
      if (/^(ie|896|earth|network)$/.test(k)) paper = '#337fd8';
      if (k === '744') paper = '#ed9e21';
      if (k === '299' || k === 'SearchButton')
        body =
          circ(13, 12, 11, '#346384') +
          circ(13, 12, 9, '#b9e0f7') +
          shape('M19 22L22 19L31 28L28 31Z', '#345878');
      else
        body =
          circ(16, 16, 14.5, stroke) +
          circ(16, 16, 13.5, paper) +
          gloss +
          text(symbols[k] || ['✦', '◆', '☼', '•', '↗', '▪', '+'][seed % 7]);
    }
    const svg =
      '<svg xmlns="http://www.w3.org/2000/svg" width="' +
      size +
      '" height="' +
      size +
      '" viewBox="0 0 32 32">' +
      body +
      '</svg>';
    const uri = 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg).replaceAll("'", '%27');
    cache.set(path, uri);
    return uri;
  }
  XP.icon = artwork;
  XP.pic = (key) => '<img alt="" draggable="false" src="' + artwork(key) + '">';
})();
