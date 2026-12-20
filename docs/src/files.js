(() => {
  const {
    $,
    q,
    h,
    show,
    frac,
    style,
    acts,
    pic,
    ico,
    stage,
    top,
    tasks,
    cursor,
    rows,
    desktop,
    actual,
    icon,
    find,
    image,
    clamp,
  } = XP;
  const btn = (v, on = false) => '<b class="vBtn ' + (on ? 'hot' : '') + '">' + h(v) + '</b>';
  const tab = (arr, on) =>
    '<div class="vTabs">' +
    arr.map((v) => '<span class="' + (on === v ? 'active' : '') + '">' + h(v) + '</span>').join('') +
    '</div>';
  const meter = (r) => '<div class="vMeter"><i style="width:' + Math.round(r * 100) + '%"></i></div>';
  const footer = (items = ['确定', '取消', '应用(A)']) =>
    '<footer class="vFoot">' + items.map((a, i) => btn(a, !i)).join('') + '</footer>';
  const win = (title, ic, html, width = 396, left = (800 - width) / 2, y = 98, cls = '') =>
    '<section class="win vWin ' +
    cls +
    '" style="width:' +
    width +
    'px;left:' +
    left +
    'px;top:' +
    y +
    'px">' +
    top(title, ic) +
    '<div class="inside">' +
    html +
    '</div></section>';
  const box = (title, ic = 358, width = 396, x, y, cls = '') => {
    tasks('xp/' + (ic || 300), title);
    stage(win(title, ic, '', width, x, y, cls));
    return q('#stage .inside');
  };
  const table = (heads, items, sel = -1, icons = null) =>
    '<table class="vTable"><thead><tr>' +
    heads.map((a) => '<th>' + h(a) + '</th>').join('') +
    '</tr></thead><tbody>' +
    items
      .map(
        (r, i) =>
          '<tr class="' +
          (i === sel ? 'chosen' : '') +
          '">' +
          r.map((c, j) => '<td>' + (j === 0 && icons?.[i] ? pic(icons[i]) : '') + h(c) + '</td>').join('') +
          '</tr>',
      )
      .join('') +
    '</tbody></table>';
  const popup = (title, text, ic = 897, btns = ['确定'], y = 193) =>
    win(
      title,
      null,
      '<div class="vMessage">' + ico(ic) + '<span>' + h(text) + '</span></div>' + footer(btns),
      386,
      207,
      y,
      'vDialog',
    );
  const pin = (x, y, txt) => '<div class="vBalloon" style="left:' + x + 'px;top:' + y + 'px">' + txt + '</div>';
  const typed = (text, r) =>
    Array.from(text || '')
      .slice(0, Math.ceil(Array.from(text || '').length * clamp(r, 0, 1)))
      .join('');
  const move = (u, x = 463, y = 353) =>
    cursor(u, [
      [0, 384, 352],
      [0.22, x - 55, y - 35],
      [0.58, x, y],
      [0.85, x, y],
      [1, x + 12, y + 14],
    ]);
  function useMedia(el, f, time) {
    const src = f?.data;
    if (f?.kind === 'video' && src) {
      if (!el.querySelector('video')) {
        const v = document.createElement('video');
        v.muted = true;
        v.preload = 'auto';
        v.src = src;
        el.replaceChildren(v);
        v.onloadedmetadata = () => XP.syncVid(v, XP.videoPoint);
      }
      XP.videoPoint = time;
      XP.syncVid(el.firstChild, time);
    } else if (!el.children.length)
      el.innerHTML = '<img src="' + (image(f) || window.XP_IMAGES['bliss.bmp']) + '">';
  }
  Object.assign(XP, { win, box, btn, tab, meter, footer, table, popup, pin, typed, move, useMedia });
  const fileAt = (s, w = XP.activeWorld) =>
    actual(s, w) || { kind: 'folder', name: '桌面', id: '', x: 165, y: 130, date: w.day };
  const focusFile = (f) => q('#icons [data-file="' + f.id + '"]');
  function explore(w, f, s, trash = false) {
    const dir = f?.kind === 'folder' ? f.id : '',
      title = trash ? '回收站' : dir ? f.name : '桌面';
    const files = w.files.filter((a) =>
      trash ? a.trash : a.parent === dir && !a.trash && (w.hidden || s.hiddenMode === '显示' || !a.hidden),
    );
    const chosen = files.findIndex((a) => a.name === s.select || XP.displayName(a, w) === s.select);
    const tiles = s.view === '缩略图' || s.view === '图标';
    const list = tiles
      ? '<div class="vGallery ' +
        (s.view === '图标' ? 'mini' : '') +
        '">' +
        files
          .map(
            (a, j) =>
              '<div class="' +
              (chosen === j ? 'sel' : '') +
              '"><div>' +
              (s.view === '缩略图' && image(a)
                ? '<img class="thumbPicture" src="' + image(a) + '">'
                : pic(icon(a))) +
              '</div><span>' +
              h(s.view === '图标' ? XP.desktopLabel(a, w) : XP.displayName(a, w)) +
              '</span></div>',
          )
          .join('') +
        '</div>'
      : '<div class="exList"><header><span>名称　　　 ︿</span><span>大小</span><span>类型</span><span>修改日期</span></header><div class="items">' +
        files
          .map(
            (a, j) =>
              '<div style="opacity:' +
              (a.hidden ? 0.55 : 1) +
              '" class="' +
              (chosen === j ? 'sel' : '') +
              '"><span>' +
              pic(icon(a)) +
              '<em>' +
              h(XP.displayName(a, w)) +
              '</em></span><span>' +
              h(a.size) +
              '</span><span>' +
              h(XP.fileType(a)) +
              '</span><span>' +
              h(a.date) +
              '</span></div>',
          )
          .join('') +
        '</div></div>';
    XP.explorer(
      title,
      trash ? '回收站' : XP.path(w, dir ? f : null),
      list,
      trash
        ? [
            [318, '还原所有项目'],
            ['trash', '清空回收站'],
          ]
        : [
            [318, '创建一个新文件夹'],
            [307, '将这个文件夹发布到 Web'],
            [367, '共享这个文件夹'],
          ],
      '<b>' + h(title) + '</b><br>' + files.length + ' 个对象',
      files.length,
    );
    if (chosen > 11 && !tiles) q('#stage .items').style.top = (11 - chosen) * 22 + 'px';
  }
  function prop(w, f, s) {
    const children = XP.descendants(w, f),
      dirs = children.filter((a) => a.kind === 'folder').length;
    const values = children.length ? children : [f];
    const bytes = values.reduce(
      (sum, x) =>
        sum +
        (parseFloat(x.size) || 0) *
          (/GB/i.test(x.size) ? 1073741824 : /MB/i.test(x.size) ? 1048576 : /KB/i.test(x.size) ? 1024 : 1),
      0,
    );
    const table = [
      ['类型', XP.fileType(f)],
      ['位置', XP.path(w, find(w, f.parent))],
      ['大小', f.size || Math.round(bytes / 1024) + ' KB　(' + Math.round(bytes).toLocaleString() + ' 字节)'],
      ['占用空间', Math.max(0, Math.ceil(bytes / 4096) * 4) + ' KB'],
    ];
    if (f.kind === 'folder') table.push(['包含', children.length - dirs + ' 个文件，' + dirs + ' 个文件夹']);
    table.push(['创建时间', f.date || w.day]);
    const general =
      '<div class="propName">' +
      pic(icon(f)) +
      '<span class="vInput">' +
      h(XP.displayName(f, w)) +
      '</span></div><hr>' +
      table
        .map(([k, v]) => '<div class="propLine"><label>' + k + '：</label><span>' + h(v) + '</span></div>')
        .join('') +
      '<hr>属性：　 ' +
      (s.readOnly === '是' ? '☑' : '☐') +
      ' 只读(R)　 ' +
      (s.hideFile === '是' ? '☑' : '☐') +
      ' 隐藏(H)　 ' +
      btn('高级(D)…');
    return win(
      XP.displayName(f, w) + ' 属性',
      null,
      tab(['常规', '共享', '自定义'], s.page || '常规') +
        '<div class="vPage">' +
        (s.page === '共享'
          ? '<fieldset><legend>本地共享和安全</legend>要和这台计算机的其他用户共享这个文件夹，请将其拖到共享文档。<p>☐ 将这个文件夹设为专用</p></fieldset><fieldset><legend>网络共享和安全</legend>☐ 在网络上共享这个文件夹</fieldset>'
          : s.page === '自定义'
            ? '<fieldset><legend>您想要哪种文件夹？</legend><div class="vInput">文档（任何文件类型）　　　　▼</div></fieldset><fieldset><legend>文件夹图片</legend>' +
              ico(318) +
              '　' +
              btn('选择图片(P)…') +
              '</fieldset><fieldset><legend>文件夹图标</legend>' +
              btn('更改图标(I)…') +
              '</fieldset>'
            : general) +
        '</div>' +
        footer(),
      375,
      218,
      58,
      'vProps',
    );
  }
  acts.desk = (s) => {
    tasks(null);
    stage(
      (s.hint ? pin(501, 476, h(s.hint)) : '') +
        (s.tip === '显示' ? '<div class="imeFloat"><b>中</b>　智拼 ABC　 月　。，　▤</div>' : ''),
    );
    return (u) =>
      cursor(u, [
        [0, 396, 324],
        [0.22, 440, 323],
      ]);
  };
  acts.directory = (s) => {
    const w = XP.activeWorld;
    explore(w, find(w, s.source), s);
    return (u) => move(u, 325, 196);
  };
  acts.openFile = (s) => {
    const w = XP.activeWorld,
      f = fileAt(s);
    const mode =
      s.viewer === '自动'
        ? {
            folder: '资源管理器',
            text: '记事本',
            archive: '压缩包',
            image: '图片查看器',
            video: '播放器',
            audio: '播放器',
            shortcut: f.id === 'sys1' ? '我的电脑' : '资源管理器',
          }[f.kind === 'file' ? XP.fileKind(f.name) : f.kind] || '记事本'
        : s.viewer;
    let play = () => {},
      host;
    if (mode === '资源管理器') explore(w, f, s, f.id === 'sys3');
    else if (mode === '压缩包') {
      play = acts.rar({ ...XP.make('rar'), title: f.name, items: f.text || '', rarMode: '仅查看' });
    } else if (mode === '我的电脑') {
      play = acts.computer(XP.make('computer'));
      play(0.47);
    } else if (mode === '图片查看器')
      play = acts.photo({
        ...XP.make('photo'),
        file: f.name,
        zoom: 1,
        media: image(f) || window.XP_IMAGES['bliss.bmp'],
      });
    else if (mode === '记事本') {
      play = acts.note(
        { ...XP.make('note'), file: f.name, text: f.text || '', typing: '', highlight: '' },
        0,
        0,
        () => '',
      );
      host = $('notepad');
    } else if (f.kind === 'audio') {
      play = acts.music({
        ...XP.make('music'),
        sec: s.sec,
        title: f.name.replace(/\.\w+$/, ''),
        author: '',
        media: f.data,
      });
      host = $('music');
    } else play = acts.video({ ...XP.make('video'), file: f.name, media: f.data, sec: s.sec * 0.66 });
    return (u, t) => {
      const ready = u >= 0.34;
      show('stage', ready);
      if (host) host.hidden = !ready;
      $('tasks').style.visibility = ready ? '' : 'hidden';
      focusFile(f)?.classList.toggle('sel', u > 0.16 && u < 0.42);
      if (ready) {
        const a = frac(u, 0.34, 1);
        play(
          mode === '我的电脑' ? 0.47 : mode === '记事本' ? 0.58 : 0.11 + 0.875 * a,
          Math.max(0, t - s.sec * 0.34) + 0.11 * s.sec,
        );
      }
      cursor(u, [
        [0, 406, 334],
        [0.15, f.x + 36, f.y + 16],
        [0.26, f.x + 36, f.y + 16, 'busy'],
        [0.38, f.x + 36, f.y + 16],
        [0.62, 352, 232],
      ]);
    };
  };
  const contextList = [
    '打开(O)',
    '资源管理器(X)',
    '搜索(E)…',
    '剪切(T)',
    '复制(C)',
    '粘贴(P)',
    '删除(D)',
    '重命名(M)',
    '属性(R)',
  ];
  function menu(f, op) {
    const a = ['刷新', '新建文件夹', '新建文本文档', '粘贴'].includes(op)
      ? ['排列图标(I)　　　▸', '刷新(E)', '粘贴(P)', '粘贴快捷方式(S)', '新建(W)　　　　　▸', '属性(R)']
      : contextList;
    const x = clamp(f.x + 39, 0, 620),
      y = clamp(f.y + 25, 0, 360);
    const n = Math.max(
      0,
      a.findIndex((k) => k.startsWith(op?.slice(0, 2))),
    );
    return {
      x,
      y,
      n,
      html:
        '<div class="contextBox" style="left:' +
        x +
        'px;top:' +
        y +
        'px">' +
        a.map((v, j) => '<div class="' + (n === j ? 'chosen' : '') + '">' + v + '</div>').join('') +
        '</div>' +
        (op?.startsWith('新建')
          ? '<div class="contextBox" style="left:' +
            Math.min(630, x + 150) +
            'px;top:' +
            (y + 84) +
            'px">' +
            ['文件夹', '文本文档']
              .map(
                (k, j) =>
                  '<div class="' +
                  (op.includes(k) ? 'chosen' : '') +
                  '">' +
                  ico(j ? 327 : 318) +
                  ' ' +
                  k +
                  '</div>',
              )
              .join('') +
            '</div>'
          : ''),
    };
  }
  for (const k of ['properties', 'context', 'rename', 'drag', 'copyFiles', 'recycle', 'hidden', 'display'])
    acts[k] = (s, i) => {
      const w = XP.activeWorld,
        next = XP.worlds[i + 1],
        f = fileAt(s),
        op = s.operation || s.create || s.trashAction || '属性',
        m = menu(f, op);
      tasks(null);
      let last = '';
      const render = (html) => {
        if (last !== html) {
          stage(html);
          last = html;
        }
      };
      let done = null;
      return (u, t) => {
        const end = u >= (k === 'drag' ? 0.78 : k === 'properties' ? 0.98 : 0.86);
        if (end !== done) {
          desktop(end ? next : w);
          done = end;
        }
        focusFile(f)?.classList.toggle('sel', !end && u >= 0.16);
        const r = frac(u, 0.23, 0.84);
        cursor(u, [
          [0, 393, 310],
          [0.17, f.x + 34, f.y + 15],
          [0.3, f.x + 34, f.y + 15],
          [0.48, m.x + 90, m.y + 13 + m.n * 21],
          [0.54, m.x + 90, m.y + 13 + m.n * 21],
          [0.82, 438, 442],
        ]);
        if (k === 'drag') {
          const a = XP.pointer.drag(u, 0.15, 0.36, s.boxW, s.boxH),
            b = XP.pointer.drag(u, 0.48, 0.78, clamp(s.toX, 0, 723) - f.x, clamp(s.toY, 0, 504) - f.y);
          for (const z of selectedFiles(w, s)) {
            const el = focusFile(z);
            if (!el || end) continue;
            el.classList.toggle('sel', a > 0.7);
            el.style.transform =
              'translate(' +
              (clamp(s.toX, 0, 723) - f.x) * b +
              'px,' +
              (clamp(s.toY, 0, 504) - f.y) * b +
              'px)';
          }
          render(
            u > 0.15 && u < 0.42
              ? '<div class="vRect" style="left:' +
                  f.x +
                  'px;top:' +
                  f.y +
                  'px;width:' +
                  s.boxW * a +
                  'px;height:' +
                  s.boxH * a +
                  'px"></div>'
              : '',
          );
          cursor(u, [
            [0, 352, 300],
            [0.15, f.x, f.y],
            [0.36, f.x + s.boxW, f.y + s.boxH, 'arrow', 'drag'],
            [0.48, f.x + 38, f.y + 16],
            [0.78, clamp(s.toX, 0, 723) + 38, clamp(s.toY, 0, 504) + 16, 'arrow', 'drag'],
          ]);
          return;
        }
        if (k === 'display' || k === 'hidden') {
          const d = k === 'display';
          render(
            end
              ? ''
              : win(
                  d ? '显示 属性' : '文件夹选项',
                  null,
                  tab(
                    d
                      ? ['主题', '桌面', '屏幕保护程序', '外观', '设置']
                      : ['常规', '查看', '文件类型', '脱机文件'],
                    d ? '桌面' : '查看',
                  ) +
                    '<div class="vPage">' +
                    (d
                      ? '<center><div class="crt"><img src="' +
                        (image(find(w, s.source)) || window.XP_IMAGES['bliss.bmp']) +
                        '"></div></center>背景(K)：<div class="vList">（无）<br>Azul<br><div class="chosen">' +
                        h(s.title) +
                        '</div>Windesk XP</div>'
                      : '<fieldset><legend>文件夹视图</legend>' +
                        btn('应用到所有文件夹') +
                        '　' +
                        btn('重置所有文件夹') +
                        '</fieldset>高级设置：<div class="vList">☑ 在地址栏中显示完整路径<br>☑ 显示文件夹和桌面项的弹出式提示<br>▾ 隐藏文件和文件夹<br>　' +
                        (u < 0.54 || s.showHidden === '不显示' ? '◉' : '○') +
                        ' 不显示隐藏的文件和文件夹<br>　' +
                        (u >= 0.54 && s.showHidden === '显示' ? '◉' : '○') +
                        ' 显示所有文件和文件夹<br>' +
                        (s.extensions === '隐藏' ? '☑' : '☐') +
                        ' 隐藏已知文件类型的扩展名</div>') +
                    '</div>' +
                    footer(),
                  402,
                  190,
                  54,
                  'vProps',
                ),
          );
          move(u, 420, 462);
          return;
        }
        if (k === 'copyFiles') {
          const dest = find(w, s.destination);
          render(
            end
              ? ''
              : s.overwrite === '是' && u < 0.24
                ? popup('确认文件替换', '此文件夹已包含名为“' + f.name + '”的文件。\n是否替换现有文件？', 318, [
                    '是(Y)',
                    '全部(A)',
                    '否(N)',
                    '取消',
                  ])
                : win(
                    '正在' + s.fileAction + '…',
                    318,
                    '<div class="fly">' +
                      ico(318) +
                      '<span style="left:' +
                      (22 + 268 * ((r * 3) % 1)) +
                      'px;top:' +
                      (17 - 16 * Math.sin(Math.PI * ((r * 3) % 1))) +
                      'px">' +
                      pic(icon(f)) +
                      '</span>' +
                      ico(318) +
                      '</div><p>正在' +
                      s.fileAction +
                      ' ' +
                      h(f.name) +
                      ' 从 ' +
                      h(find(w, f.parent)?.name || '桌面') +
                      ' 到 ' +
                      h(dest?.name || '桌面') +
                      '</p>' +
                      meter(r) +
                      '剩余时间约 ' +
                      Math.ceil((1 - r) * s.sec) +
                      ' 秒　　　' +
                      h(s.speed) +
                      footer(['取消']),
                    380,
                    198,
                    166,
                  ),
          );
          move(u, 426, 373);
          return;
        }
        if (k === 'recycle' && op !== '删除') {
          explore(end ? next : w, null, s, true);
          if (u > 0.33 && !end)
            $('stage').insertAdjacentHTML(
              'beforeend',
              popup(
                op === '还原' ? '确认还原' : '确认删除',
                '确实要' + (op === '还原' ? '还原“' + f.name + '”吗？' : '永久删除所有项目吗？'),
                'trash',
                ['是(Y)', '否(N)'],
              ),
            );
          move(u, 416, 326);
          return;
        }
        let html = u < 0.19 ? '' : u < 0.53 ? m.html : '';
        if (u >= 0.53) {
          if (op === '属性') html = prop(w, f, s);
          if (op === '删除' && !end)
            html = popup('确认文件删除', '确认要把“' + f.name + '”放入回收站吗？', 'trash', ['是(Y)', '否(N)']);
          if ((op === '重命名' || op.startsWith('新建')) && !end) {
            const z = op === '重命名' ? f : next.files.at(-1);
            html =
              (op === '重命名' ? '' : XP.shortcut(z, w)) +
              '<div class="renameBox" style="left:' +
              z.x +
              'px;top:' +
              (z.y + 34) +
              'px">' +
              h(typed(XP.displayName(z, w), frac(u, 0.55, 0.84))) +
              '│</div>';
          }
          if (op === '刷新') show('icons', u < 0.54 || u > 0.6);
        }
        render(html);
      };
    };
  function selectedFiles(w, s) {
    return XP.selected(w, s);
  }

  acts.rar = (s) => {
    const list = rows(s.items);
    const b = box(s.title + ' - WinRarX', 'file-rar', '648', 55, 42, 'wideApp');
    b.innerHTML =
      '<div class="menubar">文件(F)　命令(C)　工具(S)　收藏夹(O)　选项(N)　帮助(H)</div><div class="rarBar">' +
      ['添加', '解压到', '测试', '查看', '删除', '查找', '向导', '信息']
        .map(
          (n, i) =>
            '<center>' + ico(['file-rar', 318, 367, 327, 'trash', 299, 300, 159][i]) + '<br>' + n + '</center>',
        )
        .join('') +
      '</div><div class="vInput">' +
      h(s.title) +
      '</div><div class="vList tall">' +
      table(
        ['名称', '大小', '类型', '修改时间'],
        list.map(([n, z]) => [n, z, XP.fileType({ kind: 'file', name: n }), XP.activeWorld.day]),
        0,
        list.map(([name]) => icon({ kind: 'file', name })),
      ) +
      '</div>　共 ' +
      list.length +
      ' 个文件';
    if (s.rarMode === '仅查看') return (u) => move(u, 321, 238);
    const overlay = document.createElement('div');
    $('stage').append(overlay);
    return (u) => {
      const r = frac(u, 0.37, 0.9);
      overlay.innerHTML =
        u < 0.2
          ? ''
          : s.rarMode === '输入密码' && u < 0.66
            ? win(
                '输入密码',
                null,
                '为加密文件输入密码<br>' +
                  h(list[0]?.[0]) +
                  '<p class="vInput">' +
                  '●'.repeat(clamp(u * s.digits * 1.55, 0, 25)) +
                  '</p>☐ 显示密码' +
                  footer(['确定', '取消']),
                340,
                221,
                188,
              )
            : s.rarMode === '文件损坏' && u > 0.53
              ? popup('WinRarX：诊断信息', s.title + '\n不可预料的压缩文件末端。')
              : win(
                  '正在解压 ' + s.title,
                  'file-rar',
                  '目标　' +
                    h(s.destination) +
                    '<p>' +
                    h(list[Math.floor(r * (list.length - 1))]?.[0]) +
                    '</p>' +
                    meter(r) +
                    '已处理 ' +
                    Math.round(100 * r) +
                    '%' +
                    footer(['后台', '暂停', '取消']),
                  365,
                  205,
                  182,
                );
      move(u, 385, 330);
    };
  };
  acts.searchXP = (s) => {
    const w = XP.activeWorld,
      filter = s.queryText.toLowerCase().replaceAll('*', '');
    const hits = s.items
      ? rows(s.items).map(([name, where, size]) => ({ kind: 'file', name, where, size }))
      : w.files.filter((f) => !f.trash && f.name.toLowerCase().includes(filter));
    const results = hits.map((f) => [XP.displayName(f, w), f.where ?? XP.path(w, find(w, f.parent)), f.size]);
    const resultTable = table(['名称', '所在文件夹', '大小'], results, 0, hits.map(icon));
    explore(w, null, s);
    q('#stage .exContent aside').innerHTML =
      '<div><header>搜索助理</header><article>全部或部分文件名：<div class="vInput" id="searchWord"></div>查找范围：<div class="vInput">' +
      h(s.location) +
      '</div><p>› 什么时候修改的？</p><p>› 大小是多少？</p><p>› 更多高级选项</p><br>' +
      btn('搜索(S)', true) +
      '</article></div><svg width="142" height="122" viewBox="0 0 142 122"><g fill="#ce8237" stroke="#673720" stroke-width="2"><ellipse cx="76" cy="90" rx="34" ry="26"/><ellipse cx="64" cy="53" rx="36" ry="32"/><path fill="#79431f" d="M39 28Q8 25 19 76Q33 95 40 39 M84 28Q124 21 112 80Q95 87 87 36"/><ellipse cx="60" cy="67" rx="25" ry="17" fill="#ffdfa5"/><path d="M48 80Q58 110 68 80" fill="#ee7263"/><g fill="#20170e"><circle cx="47" cy="47" r="4"/><circle cx="73" cy="47" r="4"/><ellipse cx="59" cy="61" rx="10" ry="6"/></g><path d="M37 88L94 86" stroke="#bc2616" stroke-width="6"/></g></svg>';
    return (u) => {
      XP.put('searchWord', XP.entries[XP.index](u));
      q('#stage .exMain').innerHTML =
        u < 0.4
          ? ''
          : u < 0.58
            ? '正在搜索…'
            : resultTable + '<p>　搜索已完成。找到 ' + results.length + ' 个文件。</p>';
      move(u, 159, 340);
    };
  };
  acts.usb = (s) => {
    tasks(null);
    return (u) => {
      stage(
        u < 0.32
          ? pin(508, 471, '<b>发现新硬件</b><br>USB Mass Storage Device')
          : win(
              s.title,
              551,
              'Windesk 可以在每次插入该设备时执行相同的操作。<p>您希望 Windesk 做什么？</p><div class="vList">' +
                [s.choice, '播放媒体文件', '查看图片', '不执行操作']
                  .map(
                    (v, j) =>
                      '<div class="' +
                      (!j ? 'chosen' : '') +
                      '">' +
                      ico([318, 846, 307, 300][j]) +
                      '　' +
                      h(v) +
                      '</div>',
                  )
                  .join('') +
                '</div>☐ 总是执行选择的操作' +
                footer(['确定', '取消']),
              387,
            ),
      );
      move(u, 446, 399);
    };
  };
  acts.drive = (s) => {
    const free = clamp(s.space, 0, Math.max(0.01, s.total)),
      r = clamp(free / s.total, 0, 1);
    box(s.disk + ' 属性', s.device === 'DVD 驱动器' ? 111 : 334, 375, 218, 51, 'vProps').innerHTML =
      tab(['常规', '工具', '硬件', '共享', '配额'], '常规') +
      '<div class="vPage">' +
      ico(334) +
      '　　 ' +
      h(s.disk) +
      '<hr>类型：　　　　 ' +
      h(s.device) +
      '<br>文件系统：　　 ' +
      h(s.system) +
      '<hr><span style="color:blue">■</span> 已用空间：　　 ' +
      (s.total - free).toFixed(2) +
      ' GB<br><span style="color:#cf21d9">■</span> 可用空间：　　 ' +
      free +
      ' GB<br>　 容量：　　　　 ' +
      s.total +
      ' GB<div class="vPie" style="background:conic-gradient(#f0f ' +
      r * 100 +
      '%,blue 0)"></div><center>' +
      h(s.disk) +
      '</center>' +
      btn('磁盘清理(D)') +
      '</div>' +
      footer();
    return (u) => move(u);
  };
  acts.openWith = (s) => {
    const f = fileAt(s),
      list = Array.from(
        new Set([s.choice, '记事本', 'Windesk 图片和传真查看器', 'Windesk Media Player', '画图']),
      );
    box('打开方式', null, 408, 184, 66).innerHTML =
      '请选择用来打开此文件的程序：<p class="openWithFile">' +
      pic(icon(f)) +
      '　' +
      h(f.name) +
      '</p>程序(P)：<div class="vList">' +
      list
        .map(
          (n, j) =>
            '<div class="' +
            (j ? '' : 'chosen') +
            '">' +
            ico([327, 307, 846, 358, 300][j]) +
            '　' +
            h(n) +
            '</div>',
        )
        .join('') +
      '</div>' +
      (s.remember === '是' ? '☑' : '☐') +
      ' 始终使用选择的程序打开这种文件' +
      footer(['确定', '取消', '浏览…']);
    return (u) => move(u, 375, 407);
  };
  acts.window = (s) => {
    tasks(null);
    if (!(s.target > 0 && s.target <= XP.index))
      stage(popup('切换窗口', '请在镜头设置中选择前面的窗口。', 300));
    return (u) =>
      cursor(u, [
        [0, 530, 315],
        [0.36, 267, 581],
        [0.44, 267, 581],
        [0.7, 433, 330],
      ]);
  };
})();
