(() => {
  const $ = (id) => document.getElementById(id),
    q = (s) => document.querySelector(s);
  const h = (v) =>
    String(v ?? '').replace(
      /[&<>"']/g,
      (a) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[a],
    );
  const lines = (s) => s.trim().split(/\r?\n/).filter(Boolean),
    rows = (s) => lines(s).map((v) => v.split('|').map((t) => t.trim()));
  const pic = XP.pic,
    ico = (n) => pic('xp/' + n);
  const put = (id, v) => {
    const e = $(id);
    if (e.textContent !== String(v)) e.textContent = v;
  };
  const show = (id, b) => {
    if ($(id).hidden === !!b) $(id).hidden = !b;
  };
  const style = (e, k, v) => {
    if (e.style[k] !== v) e.style[k] = v;
  };
  const toggle = (id, name, b) => {
    const e = $(id);
    if (e.classList.contains(name) !== !!b) e.classList.toggle(name, !!b);
  };
  const frac = (u, a = 0, b = 1) => Math.max(0, Math.min(1, (u - a) / (b - a)));
  const top = (title, icon, small = false) =>
    '<div class="xpTop">' +
    (icon ? ico(icon) : '') +
    '<span>' +
    h(title) +
    '</span><div class="xpControls">' +
    (small ? '' : '<i></i><i></i>') +
    '<i></i></div></div>';
  const scroll = '<div class="vscroll"><b></b><span></span><b></b></div>';
  const stage = (html) => ($('stage').innerHTML = html);
  const fileIcon = (f) =>
    /\.(avi|mp4|wmv|asf|rmvb|mp3|wav|mpeg|mov|wma|webm)$/i.test(f)
      ? 846
      : /\.(jpg|jpeg|png|gif|bmp|webp)$/i.test(f)
        ? 307
        : /\.[A-Za-z0-9]+$/.test(f)
          ? 327
          : 318;
  const secs = (t) =>
    [Math.floor(t / 60), Math.floor(t % 60)].map((n) => String(n).padStart(2, '0')).join(':');
  const acts = {};
  const task = (icon, title, active = true) =>
    '<div class="task' +
    (active ? ' active' : '') +
    '">' +
    pic(icon) +
    '<span>' +
    h(title) +
    '</span></div>';
  const tasks = (icon, title) => {
    $('tasks').innerHTML =
      (icon === null ? '' : task(icon, title)) +
      (icon === 'im/im/icon' ? '' : task('im/im/icon', '与 ' + XP.project.friend + ' 聊天中', false));
  };
  const cursor = (u, points) => {
    let i = 0;
    while (i + 1 < points.length && points[i + 1][0] <= u) i++;
    const a = points[i],
      b = points[i + 1] || a,
      f = a === b ? 0 : frac(u, a[0], b[0]),
      e = 1 - (1 - f) ** 2 * (1 + 2 * f);
    const x = Math.round(a[1] + (b[1] - a[1]) * e),
      y = Math.round(
        a[2] + (b[2] - a[2]) * e + Math.sin(f * Math.PI) * Math.min(10, Math.abs(a[1] - b[1]) * 0.05),
      );
    style($('cursor'), 'transform', 'translate(' + x + 'px, ' + y + 'px)');
    const k = a[3] || 'arrow';
    for (const id of ['arrow', 'finger', 'ibeam']) style($(id), 'opacity', id === k ? '1' : '0');
    toggle('cursor', 'busy', k === 'busy');
  };
  Object.assign(XP, {
    $,
    q,
    h,
    pic,
    ico,
    put,
    show,
    style,
    frac,
    toggle,
    rows,
    lines,
    task,
    tasks,
    acts,
    stage,
    top,
    cursor,
    secs,
  });
  function msg(name, at, text, mine = false) {
    return (
      '<div class="msg ' +
      (mine ? 'mine' : '') +
      '"><div>' +
      h(name) +
      '<span>' +
      h(at) +
      '</span></div><p>' +
      h(text) +
      '</p></div>'
    );
  }
  function buddyIcon() {
    show('im', true);
    show('roster', true);
    const p = XP.project;
    tasks('im/im/icon', '与 ' + p.friend + ' 聊天中');
    put('imTitle', '与 ' + p.friend + ' 聊天中');
    put('motto', p.friend + '：' + p.signature);
    put('typed', '');
    style($('caret'), 'opacity', '1');
    $('ime').replaceChildren();
    toggle('send', 'pressed', false);
  }
  acts.transfer = (s, i, start) => {
    buddyIcon();
    const incoming = s.direction === '接收',
      dir = incoming ? '接收' : '发送',
      f = s.form === '文件夹' ? 318 : fileIcon(s.file);
    $('messages').innerHTML =
      msg(incoming ? XP.project.friend : XP.project.me, XP.clock(start), s.text, !incoming) +
      '<div id="transfer"><div class="transName">' +
      ico(f) +
      '<div><b>' +
      h(s.file) +
      '</b>　(' +
      h(s.size) +
      ')<br><span id="fileState"></span></div></div><div id="transProgress"><div id="transBar"></div></div><div id="transLink"></div></div>';
    return (u) => {
      const a = frac(u, 0.34, 0.81),
        p = Math.round((a * 0.78 + 0.22 * a * a) * 100);
      put(
        'fileState',
        a === 0
          ? (incoming ? '对方给您发送了一个' : '准备向对方发送') + s.form
          : a < 1
            ? '正在' + dir + '…　' + p + '%　 ' + Math.floor(673 + Math.sin(p * 0.19) * 43) + ' KB/秒'
            : dir + '完成。' + (incoming ? '保存在 ' + s.path + s.file : '对方已成功接收。'),
      );
      put(
        'transLink',
        a === 0
          ? dir + '　　' + (incoming ? '另存为…　　拒绝' : '取消')
          : a < 1
            ? '取消'
            : '打开　　打开所在文件夹',
      );
      $('logClip').scrollTop = 9999;
      show('transProgress', a > 0 && a < 1);
      style($('transBar'), 'width', p + '%');
      cursor(u, [
        [0, 415, 404],
        [0.13, 397, 379],
        [0.29, 148, 290, 'finger'],
        [0.35, 148, 291],
        [0.49, 306, 324],
        [0.73, 306, 324],
        [1, 210, 357],
      ]);
      style($('caret'), 'opacity', Math.floor(u * s.sec * 2) % 2 ? '0' : '1');
    };
  };
  function explorer(title, path, body, side, info, count, home = false) {
    tasks(home ? 'xp/computer' : 'xp/318', title);
    stage(
      '<section class="win explorer">' +
        top(title, home ? 'computer' : 318) +
        '<div class="ieMenu"><b></b>文件(F)　 编辑(E)　 查看(V)　 收藏(A)　 工具(T)　 帮助(H)' +
        pic('ie/windows') +
        '</div><div class="ieTools"><b></b>' +
        pic('ie/back') +
        '后退 ▾' +
        pic('ie/forward') +
        '▾' +
        ico('up') +
        '<i></i>' +
        pic('ie/299') +
        '搜索　' +
        ico(318) +
        '文件夹<i></i>' +
        ico(358) +
        '▾</div>' +
        '<div class="address"><b></b>地址(D)<div class="url">' +
        ico(home ? 'computer' : 318) +
        h(path) +
        pic('ie/dropdown') +
        '</div>' +
        pic('ie/290') +
        '转到</div><div class="exContent"><aside>' +
        [
          [home ? '系统任务' : '文件和文件夹任务', side],
          [
            '其它位置',
            [
              [home ? 358 : 'computer', home ? '控制面板' : '我的电脑'],
              ['documents', '我的文档'],
              [307, '共享文档'],
              ['network', '网上邻居'],
            ],
          ],
        ]
          .map(
            ([t, links]) =>
              '<div><header><b>︽</b>' +
              t +
              '</header>' +
              links.map(([icn, l]) => '<p>' + ico(icn) + l + '</p>').join('') +
              '</div>',
          )
          .join('') +
        '<div><header><b>︽</b>详细信息</header><article>' +
        info +
        '</article></div></aside><div class="exMain">' +
        body +
        '</div></div><div class="exFoot"><span>' +
        count +
        ' 个对象</span>' +
        ico('computer') +
        ' 我的电脑</div></section>',
    );
  }
  const tile = (name, id, icon, desc = '') =>
    '<div class="tile" id="' +
    id +
    '">' +
    ico(icon) +
    '<span>' +
    h(name) +
    (desc ? '<small>' + h(desc) + '</small>' : '') +
    '</span></div>';
  acts.computer = (s) => {
    const folders = lines(s.folders),
      drive = s.disk.match(/[a-z]:/i)?.[0] || 'D:';
    const home = () =>
      explorer(
        '我的电脑',
        '我的电脑',
        '<h3>存储在这台计算机上的文件</h3><div class="tiles">' +
          tile('共享文档', 'share', 307) +
          tile('我的文档', 'docs', 'documents') +
          '</div><h3>硬盘驱动器</h3><div class="tiles">' +
          tile('本地磁盘 (C:)', 'local', 334, '本地磁盘') +
          tile(s.disk, 'drive', 334, '本地磁盘') +
          '</div><h3>有可移动存储的设备</h3><div class="tiles">' +
          tile('3½ 软盘 (A:)', 'usb', 551) +
          tile('DVD 驱动器 (E:)', 'dvd', 111) +
          '</div>',
        [
          [300, '查看系统信息'],
          [358, '添加/删除程序'],
          [367, '更改一个设置'],
        ],
        '<b>' +
          h(s.disk) +
          '</b><br>本地磁盘<br>可用空间　' +
          h(s.space) +
          '<br>总大小　　' +
          h(s.total),
        6,
        true,
      );
    const disk = () =>
      explorer(
        s.disk,
        drive + '\\',
        '<div class="tiles driveTiles">' +
          folders.map((n, i) => tile(n, 'folder' + i, 318)).join('') +
          '</div>',
        [
          [318, '创建一个新文件夹'],
          [307, '将这个文件夹发布到 Web'],
          [367, '共享这个文件夹'],
        ],
        '<b>' + h(s.disk) + '</b><br>本地磁盘<br>文件系统　NTFS<br>可用空间　' + h(s.space),
        folders.length,
      );
    const shortcut = q('#icons .shortcut:nth-child(2)');
    let prev = -1;
    return (u) => {
      const n = u < 0.24 ? 0 : u < 0.64 ? 1 : 2;
      if (prev !== n) {
        prev = n;
        if (!n) {
          stage('');
          tasks(null);
        } else if (n === 1) home();
        else disk();
      }
      shortcut.classList.toggle('sel', u >= 0.172 && u < 0.24);
      if (n === 1) toggle('drive', 'sel', u > 0.574);
      if (n === 2 && folders.length) toggle('folder0', 'sel', u > 0.916);
      cursor(u, [
        [0, 210, 357],
        [0.15, 39, 106],
        [0.245, 39, 106, 'busy'],
        [0.29, 40, 106],
        [0.53, 541, 309],
        [0.65, 541, 309, 'busy'],
        [0.68, 541, 309],
        [0.87, 310, 170],
        [1, 310, 170],
      ]);
    };
  };
  acts.folder = (s) => {
    const rr = rows(s.files),
      idx = Math.max(
        0,
        rr.findIndex((r) => r[0] === s.select),
      ),
      item = rr[idx] || ['', ''],
      name = s.path.split('\\').filter(Boolean).at(-1) || '文件夹';
    const format = (f) =>
      ({ 318: '文件夹', 307: '图像文件', 846: '媒体文件', 327: '文本文档' })[fileIcon(f)];
    explorer(
      name,
      s.path,
      '<div class="exList"><header><span>名称　　　 ︿</span><span>大小</span><span>类型</span><span>修改日期</span></header><div class="items">' +
        rr
          .map(
            ([n, z, d], j) =>
              '<div id="item' +
              j +
              '"><span>' +
              ico(fileIcon(n)) +
              '<em>' +
              h(n) +
              '</em></span><span>' +
              h(z) +
              '</span><span>' +
              format(n) +
              '</span><span>' +
              h(d) +
              '</span></div>',
          )
          .join('') +
        '</div></div>',
      [
        [318, '创建一个新文件夹'],
        [307, '将这个文件夹发布到 Web'],
        [367, '共享这个文件夹'],
      ],
      '<b>' +
        h(item[0]) +
        '</b><br>' +
        format(item[0]) +
        '<br>大小　' +
        h(item[1]) +
        '<br>修改　' +
        h(item[2]),
      rr.length,
    );
    const fromBlog = XP.project.scenes[XP.index - 1]?.type === 'blog';
    const scrollBy = Math.max(0, idx - 12);
    q('.items').style.top = -scrollBy * 22 + 'px';
    return (u) => {
      if (rr.length) toggle('item' + idx, 'sel', u > 0.62);
      cursor(u, [
        [0, fromBlog ? 733 : 310, fromBlog ? 40 : 170],
        [0.28, 448, 228],
        [0.56, 310, 175 + (idx - scrollBy) * 22],
        [0.92, 310, 175 + (idx - scrollBy) * 22, 'busy'],
      ]);
    };
  };
  function picture(s, id, video) {
    const host = $(id);
    if (!s.media) {
      const c = document.createElement('canvas');
      host.append(c);
      XP.camera(c, s);
      return c;
    }
    const el = document.createElement(video ? 'video' : 'img');
    el.src = s.media;
    el.muted = true;
    el.preload = 'auto';
    host.append(el);
    el.onerror = () => (XP.mediaError = '无法解码素材 ' + s.assetName);
    return el;
  }
  acts.photo = (s) => {
    const title = s.file + ' - 图片浏览器';
    tasks('xp/307', s.file);
    stage(
      '<div class="win photo">' +
        top(title, 307) +
        '<div id="imageWell"></div><div class="photoTools">' +
        ['←', '→', '|', '▣', '↔', '▧', '|', '⊕', '⊖', '|', '↶', '↷', '|', '✖', '▤', '▥', '✎', '|', '?']
          .map((a, i) => (a === '|' ? '<b></b>' : '<i id="ph' + i + '">' + a + '</i>'))
          .join('') +
        '</div></div>',
    );
    const el = picture(s, 'imageWell', false);
    el.style.transformOrigin = '50% ' + ({ 上方: '12%', 中间: '50%', 下方: '88%' }[s.focus] || '50%');
    return (u) => {
      const z = u < 0.39 ? 1 : u < 0.55 ? Math.sqrt(s.zoom) : s.zoom;
      style(el, 'transform', 'scale(' + Math.max(1, Math.min(3, z || 1)) + ')');
      toggle('ph7', 'sel', u > 0.32 && u < 0.61);
      cursor(u, [
        [0, 310, 175],
        [0.3, 348, 516],
        [0.6, 348, 516],
        [0.76, 543, 355],
        [1, 543, 355],
      ]);
    };
  };
  function wm(s) {
    tasks('xp/846', '微光影音');
    stage(
      '<div class="win wm">' +
        top('微光影音', 846) +
        '<div class="wmMenu">文件(F)　 查看(V)　 播放(P)　 工具(T)　 帮助(H)</div><div class="wmHead">' +
        ico(846) +
        '<strong>正在播放 ⌄</strong>　 媒体库　　 翻录　　 刻录　　 同步　　 指南</div><div class="wmBody"><div id="wmWell"></div><aside><b>正在播放列表　 ▾</b><div>▸ ' +
        h(s.file) +
        '</div></aside></div><div class="wmStatus"><span id="wmClock"></span><i></i>' +
        h(s.file) +
        '</div><div id="wTrack"><div id="wFill"></div></div><div id="wBottom"><strong id="playPause">▶</strong>　◼　│　◀◀　 ▶▶　　 ◀)))　<span></span><b>▣</b></div></div>',
    );
    return picture(s, 'wmWell', true);
  }
  function syncVid(el, t) {
    if (!el.duration || el.readyState < 1) return;
    const to = Math.min(t, Math.max(0, el.duration - 0.042));
    if (Math.abs(to - el.currentTime) > 0.012) el.currentTime = to;
  }
  function movie(s, frozen = false) {
    const el = wm(s);
    let last = -1;
    if (el.tagName === 'VIDEO')
      el.addEventListener(
        'loadedmetadata',
        () => {
          if (el.isConnected) syncVid(el, XP.videoPoint);
        },
        { once: true },
      );
    return (u, t) => {
      const f = frac(u, 0.11, 0.985),
        time = Math.max(0, s.offset || 0) + f * s.sec * 0.875,
        now = Math.floor(time * 12);
      if (el.tagName === 'CANVAS') {
        if (now !== last) {
          const v = now / 12;
          XP.camera(el, s, frac((v - (s.offset || 0)) / (s.sec * 0.875)), v);
          last = now;
        }
      } else {
        XP.videoPoint = time;
        syncVid(el, time);
      }
      const done = u >= 0.985 || (Number.isFinite(el.duration) && time >= el.duration);
      put(
        'wmClock',
        (u < 0.11 ? '已停止' : done ? '播放完毕' : '正在播放') +
          '　 ' +
          secs(Math.min(time, el.duration || Infinity)) +
          ' / ' +
          secs(el.duration || s.sec * 0.875 + (s.offset || 0)),
      );
      style(
        $('wFill'),
        'width',
        Math.min(100, Math.round(100 * (el.duration ? time / el.duration : f))) + '%',
      );
      put('playPause', u < 0.11 || done ? '▶' : 'Ⅱ');
      if (!frozen)
        cursor(u, [
          [0, 310, 197],
          [0.08, 140, 526],
          [0.13, 140, 526],
          [0.23, 626, 436],
          [0.87, 626, 436],
          [1, 515, 389],
        ]);
    };
  }
  acts.video = (s) => movie(s);
  function behind(i) {
    const s =
      XP.project.scenes
        .slice(0, i)
        .reverse()
        .find((v) => v.type === 'video') || XP.presets.video;
    movie(s, true)(0.985, 0);
  }
  acts.error = (s, i) => {
    if (s.base === '播放器') behind(i);
    else tasks(null);
    $('stage').insertAdjacentHTML(
      'beforeend',
      '<section id="alertBox" class="win">' +
        top(s.title, null, true) +
        '<article>' +
        ico(897) +
        '<div>' +
        h(s.text) +
        '</div></article><footer><b id="ok">' +
        h(s.button) +
        '</b></footer></section>',
    );
    return (u) => {
      show('alertBox', u > 0.055);
      toggle('ok', 'pressed', u > 0.886 && u < 0.94);
      cursor(u, [
        [0, 515, 389],
        [0.32, 528, 296],
        [0.62, 470, 307],
        [0.82, 400, 350],
        [0.95, 400, 350, 'busy'],
      ]);
    };
  };
  acts.freeze = (s, i) => {
    behind(i);
    q('.wm .xpTop span').textContent = s.title + ' (没有响应)';
    const count = Math.min(18, Math.max(1, Math.round(s.copies)));
    $('stage').insertAdjacentHTML(
      'beforeend',
      '<div id="trails">' +
        Array.from(
          { length: count },
          (_, j) =>
            '<section class="win ghost" style="left:' +
            Math.round(123 + (244 * j) / count) +
            'px;top:' +
            Math.round(129 + (189 * j) / count) +
            'px">' +
            top('结束程序 - ' + s.title, null, true) +
            '<article>' +
            h(s.text) +
            '<div><i></i></div><b>立即结束(E)</b>　<b>取消</b></article></section>',
        ).join('') +
        '</div>',
    );
    return (u) => {
      toggle('stage', 'hung', u > 0.1);
      [...$('trails').children].forEach((g, j) => {
        if (g.hidden === u >= 0.16 + (0.56 * j) / count) g.hidden = !g.hidden;
      });
      cursor(u, [
        [0, 400, 350, 'busy'],
        [0.13, 200, 148, 'busy'],
        [0.17, 200, 148, 'busy'],
        [0.72, 436, 332, 'busy'],
        [0.8, 434, 332, 'busy'],
      ]);
    };
  };
  acts.blue = (s) => {
    stage(
      '<div id="blue"><pre>RETRO DESK    /    SESSION HALTED\n\nThe display has stopped. An unexpected event occurred.\nRecovery information follows.\n\n' +
        h(s.code) +
        '\n\nSystem clock        unavailable\nCurrent session     disconnected\nFile recovery       pending\n\nTechnical information\n\n   STOP  ' +
        h(s.stop) +
        '\n\n   File  ' +
        h(s.driver) +
        '\n\nWriting a diagnostic snapshot to the recovery volume.\n\n<span id="dump"></span></pre></div>',
    );
    show('taskbar', false);
    show('cursor', false);
    return (u) => {
      put(
        'dump',
        u < 0.83
          ? 'Dumping physical memory to disk: ' + Math.round(frac(u, 0.24, 0.83) * 100)
          : 'Physical memory dump complete.',
      );
      style($('black'), 'opacity', s.end === '黑场' && u > 0.9 ? '1' : '0');
    };
  };
  acts.desktop = (s) => {
    tasks(null);
    put('date', s.date);
    return (u) => {
      show('date', u > 0.59);
      cursor(u, [
        [0, 367, 255],
        [0.46, 773, 584],
      ]);
    };
  };
  acts.chat = (s, i, start, typing) => {
    buddyIcon();
    const list = rows(s.text);
    $('messages').innerHTML =
      list
        .map(([who, words], j) =>
          msg(
            who === '我' ? XP.project.me : who === '好友' ? XP.project.friend : who,
            XP.clock(start + j * 0.5),
            words,
            who === '我',
          ),
        )
        .join('') + msg(XP.project.me, XP.clock(start + s.sec * 0.88), s.typing, true);
    return (u) => {
      const c = u < 0.88 ? typing(u, 'ime') : '';
      put('typed', c);
      style($('messages').lastChild, 'display', u >= 0.88 && s.typing ? 'block' : 'none');
      if (u >= 0.88) $('ime').replaceChildren();
      $('logClip').scrollTop = 9999;
      toggle('send', 'pressed', u > 0.864 && u < 0.9);
      cursor(u, [
        [0, 302, 311],
        [0.23, 291, 440, 'ibeam'],
        [0.71, 294, 440],
        [0.84, 522, 486],
      ]);
    };
  };
  acts.note = (s, i, start, typing) => {
    show('notepad', true);
    tasks('xp/327', s.file + ' - 记事本');
    q('#notepad .xpTop').childNodes[1].textContent = s.file + ' - 记事本';
    $('pageB').replaceChildren();
    let prev;
    return (u) => {
      const text = s.text + typing(u, 'noteIme'),
        a = text.lastIndexOf(s.highlight),
        sel = s.highlight && a >= 0 && u > 0.845,
        html = sel
          ? h(text.slice(0, a)) +
            '<mark>' +
            h(s.highlight) +
            '</mark>' +
            h(text.slice(a + s.highlight.length))
          : h(text) + '<i id="pen"></i>';
      if (prev !== html) {
        $('pageA').innerHTML = html;
        prev = html;
        $('noteClip').scrollTop = 9999;
      }
      if ($('pen')) {
        style($('pen'), 'opacity', Math.floor(s.sec * u * 2) % 2 ? '0' : '1');
        style($('noteIme'), 'left', Math.min(257, $('pen').offsetLeft + 6) + 'px');
        style(
          $('noteIme'),
          'top',
          Math.min(240, $('pen').offsetTop + 74 - $('noteClip').scrollTop) + 'px',
        );
      }
      const l = text.split('\n');
      put('coords', '第 ' + l.length + ' 行，第 ' + (l.at(-1).length + 1) + ' 列');
      show('fileMenu', u > 0.68 && u < 0.825);
      toggle('fileBtn', 'sel', u > 0.68 && u < 0.825);
      toggle('saveItem', 'sel', u > 0.77 && u < 0.825);
      cursor(u, [
        [0, 313, 329, 'ibeam'],
        [0.53, 313, 329],
        [0.658, 121, 151],
        [0.712, 121, 151],
        [0.786, 146, 214],
        [0.83, 146, 214],
        [1, 251, 314, 'ibeam'],
      ]);
    };
  };
  acts.music = (s) => {
    tasks('music/note', s.title);
    show('music', true);
    put('song', '01. ' + s.author + ' - ' + s.title);
    put('lrcTitle', s.title);
    put('lrcArtist', s.author);
    q('#listing div span:nth-child(2)').textContent = s.author + ' - ' + s.title;
    return (u, t) => {
      const pos = Math.max(0, t - 0.11 * s.sec);
      const band = XP.spectra?.get(s.media) || XP.stockBands,
        bars = band[Math.floor(pos * 15) % band.length];
      const d = bars
        .map((b, i) => 'M' + i * 4 + ' 31v-' + (pos ? b : 1) + 'h3v' + (pos ? b : 1) + 'z')
        .join('');
      if ($('bands').getAttribute('d') !== d) $('bands').setAttribute('d', d);
      put('counter', secs(pos));
      show('ttplay', !pos);
      show('ttpause', !!pos);
      const total = XP.musicLen?.get(s.media) || 16;
      q('#listing div span:last-child').textContent = secs(total);
      style($('posKnob'), 'left', 16 + Math.round((143 * (pos % total)) / total) + 'px');
      cursor(u, [
        [0, 301, 223],
        [0.09, 332, 155],
        [0.15, 332, 155],
        [0.38, 479, 266],
      ]);
    };
  };
})();
