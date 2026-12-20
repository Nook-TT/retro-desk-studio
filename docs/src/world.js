// Pure scene boundaries. Rebuild from the project even when the playhead goes backwards.
(() => {
  const { $, q, show, put, h, pic, ico, frac, acts, cursor, stage, top, task, style } = XP;
  const saved = { icons: $('icons').innerHTML, people: $('people').innerHTML, group: q('.mygroup').innerHTML };
  const paths = ['xp/documents', 'xp/computer', 'xp/network', 'xp/trash', 'xp/ie', 'qq/qq', 'tt/TTPlayer'];
  const kindNames = {
    text: '文本文档',
    archive: 'WinRarX 压缩文件',
    image: '图像文件',
    video: '视频文件',
    audio: '音频文件',
    folder: '文件夹',
    file: '文件',
    shortcut: '快捷方式',
  };
  const image = (f) =>
    f?.kind === 'image' ? f.data || (f.art === 'summer' ? XP.card : window.XP_IMAGES['bliss.bmp']) : '';
  // A document's icon differs from the program that opens it.
  function fileKind(file) {
    if (XP.archiveName(file)) return 'archive';
    if (/\.(jpe?g|png|gif|bmp|webp)$/i.test(file)) return 'image';
    if (/\.(txt|log|ini)$/i.test(file)) return 'text';
    if (/\.(avi|mp4|wmv|asf|rmvb|mpeg|mov|webm)$/i.test(file)) return 'video';
    if (/\.(mp3|wav|wma|m4a|ogg)$/i.test(file)) return 'audio';
    return 'file';
  }
  const kindOf = (f) => (f.kind === 'file' ? fileKind(f.name) : f.kind);
  const icon = (f) => {
    if (f?.icon && Object.hasOwn(window.ART, f.icon)) return f.icon;
    if (!f) return 'xp/81';
    if (f.kind === 'shortcut') return paths[XP.icons.indexOf(f.name)] || 'xp/74';
    return (
      {
        folder: 'xp/318',
        video: 'xp/846',
        audio: 'tt/TTPlayer',
        image: 'xp/file-jpg',
        text: 'xp/file-txt',
        archive: 'xp/file-rar',
      }[kindOf(f)] || 'xp/81'
    );
  };
  const fileType = (f) => {
    const k = kindOf(f);
    if (k === 'image' && /\.jpe?g$/i.test(f.name)) return 'JPEG 图像';
    if (k === 'archive' && /\.zip$/i.test(f.name)) return 'ZIP 压缩文件';
    return kindNames[k] || '文件';
  };
  const face = (c) =>
    image(XP.project.files?.find((f) => f.id === c?.portrait)) || window.ART['qq/avatar/' + (c?.av || 45)];
  const name = (f, w) =>
    w?.extensions === false && !['folder', 'shortcut'].includes(f.kind) && fileKind(f.name) !== 'file'
      ? f.name.replace(/\.[a-z0-9]+$/i, '')
      : f.name;
  const desktopLabel = (f, w) => name(f, w).replace(/^新建\s*(文本文档 \(\d+\))$/, '新建\n$1');
  function path(w, f) {
    let a = f,
      n = [];
    while (a) {
      n.unshift(a.name);
      a = w.files.find((b) => b.id === a.parent);
    }
    return 'C:\\Documents and Settings\\' + XP.project.me + '\\桌面' + (n.length ? '\\' + n.join('\\') : '');
  }
  const shortcut = (f, w) =>
    '<div class="shortcut ' +
    (f.kind === 'shortcut' && !paths.slice(0, 4).includes(icon(f)) ? 'link' : '') +
    '" data-kind-file="' +
    h(kindOf(f)) +
    '" data-file="' +
    h(f.id) +
    '" style="position:absolute;left:' +
    f.x +
    'px;top:' +
    f.y +
    'px;opacity:' +
    (f.hidden ? 0.55 : 1) +
    '">' +
    pic(icon(f)) +
    '<span>' +
    h(desktopLabel(f, w)) +
    '</span></div>';
  const visible = (f, w) => !f.parent && !f.trash && (!f.hidden || w.hidden);
  function desktop(w) {
    $('icons').innerHTML = w.files
      .filter((f) => visible(f, w))
      .map((f) => shortcut(f, w))
      .join('');
    const bg = image(w.files.find((f) => f.id === w.wallpaper));
    $('desk').style.backgroundImage = bg ? 'url("' + bg + '")' : '';
  }
  const find = (w, id) => w.files.find((f) => f.id === id);
  const member = (p, s) => p.cast.find((c) => c.id === s.actor) || p.cast[1];
  const actual = (s, w) =>
    find(w, s.source) ||
    (s.type === 'recycle' && s.trashAction === '还原' ? w.files.find((f) => f.trash) : null) ||
    w.files.find((f) => f.kind !== 'shortcut' && !f.trash && !f.parent) ||
    w.files[0];
  const children = (w, id) => w.files.filter((f) => f.parent === id);
  const descendants = (w, f) => children(w, f.id).flatMap((a) => [a, ...descendants(w, a)]);
  function transition(w, s, i, p) {
    const next = { ...w, files: w.files.map((f) => ({ ...f })), blocked: [...w.blocked] };
    const f = s.source ? find(next, s.source) : actual(s, next),
      type = s.type,
      op = s.operation || s.create || s.trashAction;
    const vacant = () => {
      let k = 0;
      while (k < 69) {
        let xy = XP.coords(k++);
        if (!next.files.some((a) => visible(a, next) && Math.abs(a.x - xy.x) < 38 && Math.abs(a.y - xy.y) < 36))
          return xy;
      }
      return XP.coords(69);
    };
    const created = (kind) => ({
      id: 'new-' + i,
      name: s.newName || op,
      parent: '',
      kind,
      hidden: false,
      size: kind === 'text' ? '0 KB' : '',
      date: w.day + ' ' + XP.clock(XP.starts[i]),
      text: '',
      ...vacant(),
    });
    if (op?.startsWith('新建')) next.files.push(created(op.includes('文件夹') ? 'folder' : 'text'));
    if (f && op === '重命名' && s.newName) {
      const suffix = f.name.slice(name(f, w).length);
      f.name = s.newName + (suffix && !/\.[a-z0-9]+$/i.test(s.newName) ? suffix : '');
    }
    if (f && op === '删除') f.trash = true;
    if (f && op === '还原') f.trash = false;
    if (op === '清空回收站') {
      const gone = new Set(next.files.filter((a) => a.trash).flatMap((a) => [a, ...descendants(next, a)]));
      next.files = next.files.filter((a) => !gone.has(a));
    }
    if (f && op === '复制') next.clip = f.id;
    if ((op === '粘贴' || type === 'copyFiles') && f) {
      const src = op === '粘贴' ? find(next, next.clip) || f : f;
      const dest = find(next, s.destination);
      const parent = dest?.kind === 'folder' ? dest.id : '';
      if (src.id !== parent && !descendants(next, src).some((a) => a.id === parent)) {
        if (s.fileAction === '移动') {
          src.parent = parent;
          if (!parent) Object.assign(src, vacant());
        } else {
          const exists = next.files.find((a) => a.parent === parent && a.name === src.name && !a.trash);
          if (exists && s.overwrite === '是' && exists !== src && exists.kind !== 'folder')
            Object.assign(exists, { ...src, id: exists.id, parent, x: exists.x, y: exists.y });
          else {
            const tree = [src, ...descendants(next, src)];
            tree.forEach((a, j) =>
              next.files.push({
                ...a,
                ...(j ? {} : vacant()),
                id: 'cp-' + i + '-' + a.id,
                parent: j ? 'cp-' + i + '-' + a.parent : parent,
                name: !j && exists ? '复件 ' + a.name : a.name,
              }),
            );
          }
        }
      }
    }
    if (type === 'drag' && f)
      for (const a of selected(w, s)) {
        const b = find(next, a.id);
        b.x = XP.clamp(a.x + s.toX - actual(s, w).x, 0, 723);
        b.y = XP.clamp(a.y + s.toY - actual(s, w).y, 0, 504);
      }
    if (type === 'properties' && f && s.page === '常规') {
      f.readOnly = s.readOnly === '是';
      f.hidden = s.hideFile === '是';
    }
    if (type === 'hidden') {
      next.hidden = s.showHidden === '显示';
      next.extensions = s.extensions === '显示';
    }
    if (type === 'note' && s.source && f?.kind === 'text' && s.editMode !== '键入并删除') f.text += s.typing;
    if (type === 'block') {
      const id = member(p, s).id;
      next.blocked = next.blocked.filter((v) => v !== id);
      if (s.relation !== '重新添加') next.blocked.push(id);
    }
    if (type === 'display') next.wallpaper = s.source;
    if (type === 'calendar') next.day = s.day;
    if (
      ['calendar', 'sync'].includes(type) &&
      s.syncResult !== '失败' &&
      /^([01]\d|2[0-3]):[0-5]\d:[0-5]\d$/.test(s.newTime)
    ) {
      next.adjust =
        s.newTime.split(':').reduce((a, b) => a * 60 + Number(b), 0) -
        Math.floor(XP.starts[i] + s.sec * 0.74) -
        p.time.split(':').reduce((a, b) => a * 60 + Number(b), 0);
    }
    if (type === 'loginQQ') next.roster = true;
    if (type === 'kicked') next.roster = false;
    return next;
  }
  function selected(w, s) {
    const f = actual(s, w);
    if (!f) return [];
    return w.files.filter(
      (a) =>
        visible(a, w) &&
        a.x >= f.x - 3 &&
        a.x + 36 <= f.x + Math.max(39, s.boxW) &&
        a.y >= f.y - 3 &&
        a.y + 28 <= f.y + Math.max(29, s.boxH),
    );
  }
  function prepare(p) {
    XP.worlds = [];
    XP.stack = [];
    XP.resolved = [];
    XP.activeWorld = null;
    $('layers')?.remove();
    $('fx')?.remove();
    $('desk').insertAdjacentHTML('beforeend', '<div id="layers"></div><div id="fx"></div>');
    $('icons').innerHTML = saved.icons;
    $('people').innerHTML = saved.people;
    q('.mygroup').innerHTML = saved.group;
    q('.miniBio img').src = window.ART['qq/avatar/85'];
    q('#bio img').src = window.ART['qq/avatar/45'];
    $('trayMessage').src = window.ART['qq/avatar/45'];
    $('desk').style.backgroundImage = '';
    $('desk').classList.toggle('vfour', p.version === 4);
    $('roster').classList.remove('aqua');
    $('im').classList.remove('aqua');
    if (p.version !== 4) {
      XP.resolved = p.scenes;
      return;
    }
    let w = {
        files: p.files,
        extensions: p.fileExtensions === '显示',
        wallpaper: p.wallpaper,
        day: p.day,
        blocked: [],
        roster: p.rosterMode === '显示',
        adjust: 0,
      },
      stack = [];
    p.scenes.forEach((s, i) => {
      XP.worlds.push(w);
      if (s.type === 'window') {
        const idx = Math.floor(s.target) - 1;
        if (idx >= 0 && idx < i && p.scenes[idx].type !== 'window')
          stack = [...stack.filter((a) => a.idx !== idx), { idx, state: '保持' }];
      } else if (s.keep === '沿用浏览器' && XP.webTypes.includes(s.type))
        stack = stack.filter((a) => !XP.webTypes.includes(p.scenes[a.idx].type));
      else if (!['保留', '最小化'].includes(s.keep)) stack = [];
      else if (s.keep === '最小化') stack = stack.map((a) => ({ ...a, state: '最小化' }));
      XP.stack.push(stack);
      const end = s.actions?.filter((a) => ['最大化', '最小化', '关闭', '还原'].includes(a.op)).at(-1)?.op;
      const state =
        s.type === 'window' ? s.windowOp : s.winEnd && s.winEnd !== '保持' ? s.winEnd : end || '保持';
      const item = s.type === 'window' ? stack.at(-1) : { idx: i };
      if (item) {
        if (s.type === 'window') stack = stack.slice(0, -1);
        if (
          state !== '关闭' &&
          !['boot', 'blue', 'desk', 'desktop', 'power', 'shutdown', 'saver', 'logon', 'balloon'].includes(
            s.type,
          )
        )
          stack = [...stack, { ...item, state }];
      }
      const r = { ...s },
        f = find(w, s.source);
      if (f) {
        if ('file' in s) r.file = f.name;
        if (s.type === 'note') r.text = f.text;
        if (s.type === 'rar' && f.kind === 'archive') {
          r.title = f.name;
          r.items = f.text;
        }
        if (s.type === 'transfer') {
          r.size = f.size || '文件夹';
          r.form = f.kind === 'folder' ? '文件夹' : '文件';
        }
        if (f.kind === 'audio' && s.title) r.title = f.name.replace(/\.\w+$/, '');
        if (['audio', 'video', 'image'].includes(f.kind)) {
          r.media = f.kind === 'image' ? image(f) : f.data;
          r.assetName = f.name;
        }
      }
      if (s.type === 'openFile' && actual(s, w)) {
        const a = actual(s, w);
        r.media = a.data;
        r.assetName = a.name;
        r.volume = 80;
        r.playKind = a.kind;
      }
      if (!r.media && r.builtin && r.builtin !== '电梯监控' && ['photo', 'video'].includes(r.type)) {
        r.media = r.builtin === 'XP 壁纸' ? window.XP_IMAGES['bliss.bmp'] : XP.card;
        r.still = true;
      }
      XP.resolved.push(r);
      w = transition(w, s, i, p);
    });
    XP.worlds.push(w);
    XP.resolved.forEach((s, i) => {
      if (s.type !== 'music' || s.musicTail !== '继续播放') return;
      let n = i + 1;
      while (
        n < p.scenes.length &&
        XP.stack[n].some((l) => l.idx === i) &&
        !['music', 'shutdown', 'power', 'boot', 'winamp', 'kugou'].includes(p.scenes[n].type) &&
        XP.resolved[n].playKind !== 'audio'
      ) {
        s.musicExtra = (s.musicExtra || 0) + p.scenes[n].sec;
        if (p.scenes[n].type === 'window' && +p.scenes[n].target === i + 1 && p.scenes[n].windowOp === '关闭')
          break;
        n++;
      }
    });
  }
  function roster(w, s) {
    const p = XP.project,
      who = member(p, s),
      list = p.cast.slice(1).filter((c) => !w.blocked.includes(c.id)),
      modern = p.skinQQ === 'OO 2008';
    for (const id of ['roster', 'im']) $(id).classList.toggle('aqua', modern);
    XP.eraRoster(p, modern);
    show('roster', w.roster);
    show('trayQQ', w.roster);
    q('.miniBio img').src = face(p.cast[0]);
    q('#bio img').src = $('trayMessage').src = face(who);
    put('myname', p.me + ' (' + p.cast[0].status + ')');
    q('.mygroup').innerHTML =
      pic('qq/group_open') +
      (modern ? '全部好友' : '我的好友') +
      ' (' +
      list.filter((c) => c.status === '在线').length +
      '/' +
      list.length +
      ')';
    $('people').innerHTML = [...new Set(list.map((c) => c.group))]
      .map(
        (g) =>
          (modern || g !== '我的好友'
            ? '<div class="vGroup">▾ ' +
              h(g) +
              (modern
                ? ' <small>[' +
                  list.filter((c) => c.group === g && c.status !== '离线' && c.status !== '隐身').length +
                  '/' +
                  list.filter((c) => c.group === g).length +
                  ']</small>'
                : '') +
              '</div>'
            : '') +
          list
            .filter((c) => c.group === g)
            .map(
              (c) =>
                '<div data-contact="' +
                h(c.id) +
                '" class="buddy ' +
                (c.status === '离线' ? 'off' : c.status === '会员' ? 'vip' : '') +
                '"><img src="' +
                face(c) +
                '"><div><p>' +
                h(c.name) +
                ' <small>Lv.' +
                h(c.level) +
                '</small></p><p>' +
                h(c.signature || c.status) +
                '</p></div></div>',
            )
            .join(''),
      )
      .join('');
  }
  const reset = () => {
    for (const id of ['music', 'notepad', 'ie', 'im', 'trayMessage', 'zero', 'fileMenu', 'date'])
      show(id, false);
    for (const id of ['taskbar', 'cursor', 'roster', 'icons', 'trayQQ']) show(id, true);
    for (const id of ['im', 'notepad', 'music', 'ie']) $(id).style.cssText = '';
    show('stage', true);
    $('tasks').style.visibility = '';
    q('#bio img').style.filter = '';
    $('messages').removeAttribute('data-cache');
    $('stage').removeAttribute('data-cache');
    $('cursor').classList.remove('bootWait');
    style($('black'), 'opacity', '0');
    $('stage').replaceChildren();
    $('stage').className = '';
    q('#icons .shortcut:nth-child(2)')?.classList.remove('sel');
    $('ime').replaceChildren();
    $('noteIme').replaceChildren();
    $('tasks').replaceChildren();
    $('fx').replaceChildren();
    $('desk').classList.remove('dimmed');
    $('im').classList.remove('withShow');
    $('showSide')?.remove();
    $('im').classList.remove('imPortraits', 'folded');
    $('lookPair')?.remove();
    $('tasks').className = '';
  };
  const main = () =>
    q('#stage > .win:last-of-type') ||
    ['im', 'notepad', 'music', 'ie'].map($).find((e) => !e.hidden) ||
    q('#stage > .win');
  function positioned(el, s, t, state, guide = true) {
    if (!el) return;
    const x = el.offsetLeft,
      y = el.offsetTop,
      w = el.offsetWidth || 1,
      height = el.offsetHeight || 1;
    let f = { x, y, w, h: height, ...s.frame };
    let prev;
    for (const a of s.actions || []) {
      if (a.op === '拖动窗口' && prev && t >= prev.at) {
        const r = XP.pointer.drag(t, prev.at, a.at, a.x - prev.x, a.y - prev.y, 1);
        f.x += (a.x - prev.x) * r;
        f.y += (a.y - prev.y) * r;
      }
      if (a.at <= t && ['最小化', '关闭', '最大化', '还原'].includes(a.op)) state = a.op;
      prev = a;
    }
    if (s.winEnd && s.winEnd !== '保持' && t >= s.sec * 0.91) state = s.winEnd;
    if (state === '最大化') f = { x: 0, y: 0, w: 800, h: 570 };
    if (state === '最小化' || state === '关闭') el.style.visibility = 'hidden';
    else el.style.visibility = '';
    el.style.transformOrigin = '0 0';
    el.style.transform =
      'translate(' + (f.x - x) + 'px,' + (f.y - y) + 'px) scale(' + f.w / w + ',' + f.h / height + ')';
    if (guide) {
      XP.bounds = { ...f };
      const pose = XP.pointer.pose;
      if (pose && pose.x >= x && pose.x <= x + w && pose.y >= y && pose.y <= y + height) {
        pose.x = f.x + ((pose.x - x) * f.w) / w;
        pose.y = f.y + ((pose.y - y) * f.h) / height;
      }
    }
    return state;
  }
  function tasksFor(c) {
    $('tasks').innerHTML = XP.task('qq/im/icon', '与 ' + c.name + ' 聊天中', true, c);
    q('.imTop img').src = face(c);
  }
  function initOne(i) {
    const p = XP.project,
      w = XP.worlds[i],
      s = XP.resolved[i];
    XP.index = i;
    XP.activeWorld = w;
    reset();
    XP.eraReset(p, s, i);
    if (w) {
      desktop(w);
      roster(w, s);
    }
    const a = acts[s.type](s, i, XP.starts[i], XP.entries[i]);
    if (
      w &&
      ['chat', 'transfer', ...XP.groups['OO 与通讯']].includes(s.type) &&
      !['loginQQ', 'invite', 'group'].includes(s.type)
    )
      XP.lookPair(p, s);

    if (w) {
      if (!w.roster && s.type !== 'loginQQ') show('roster', false);
      if (['chat', 'transfer'].includes(s.type)) {
        const c = member(p, s);
        tasksFor(c);
        put('imTitle', '与 ' + c.name + ' 聊天中');
        put('motto', c.name + ' (' + c.number + ')：' + c.signature);
      }
    }
    return a;
  }
  function captureLayer(item) {
    const { idx, state } = item,
      s = XP.resolved[idx],
      a = initOne(idx);
    a(0.9999, s.sec - 0.001);
    const win = main();
    if (!win || win.closest('[hidden]')) return;
    const clone = win.cloneNode(true);
    const still = XP.videoPoint;
    const title = q('#tasks .task.active')?.cloneNode(true);
    const base = { x: win.offsetLeft, y: win.offsetTop, w: win.offsetWidth, h: win.offsetHeight };
    const scrolls = [...win.querySelectorAll('*')].map((e) => e.scrollTop);
    for (const [j, c] of clone.querySelectorAll('canvas').entries())
      c.getContext('2d').drawImage(win.querySelectorAll('canvas')[j], 0, 0);
    for (const v of clone.querySelectorAll('video')) {
      v.muted = true;
      v.dataset.still = String(still);
      v.onloadedmetadata = () => XP.syncVid(v, still);
    }
    return { item, s, clone, title, base, scrolls };
  }
  function mount(i) {
    const p = XP.project,
      s = XP.resolved[i],
      w = XP.worlds[i];
    $('layers').replaceChildren();
    XP.bounds = null;
    const back = (XP.stack[i] || []).map(captureLayer).filter(Boolean);
    const action = initOne(i);
    if (!w) return action;
    const layers = $('layers');
    back.forEach(({ clone, scrolls, title, item, s: old }, j) => {
      clone.classList.add('inactiveWindow');
      clone.dataset.shot = item.idx;
      clone.style.zIndex = j + 1;
      layers.append(clone);
      [...clone.querySelectorAll('*')].forEach((el, n) => {
        if (scrolls[n]) el.scrollTop = scrolls[n];
      });
      if (title) {
        title.classList.remove('active');
        title.classList.add('oldTask');
        $('tasks').append(title);
      }
      positioned(clone, { ...old, winEnd: '保持' }, old.sec, item.state, false);
    });
    const points = (s.actions || []).map((a) => [
      a.at,
      a.x,
      a.y,
      'arrow',
      a.op === '拖动窗口' ? 'drag' : 'manual',
    ]);
    if (points.length && points[0][0] > 0.01) points.unshift([0, 396, 324, 'arrow', 'start']);
    const popup = document.createElement('div');
    popup.id = 'actionPop';
    $('fx').append(popup);
    return (u, t) => {
      action(u, t);
      if (!w.roster && s.type !== 'loginQQ') {
        show('roster', false);
        show('trayQQ', false);
      }
      if (s.type === 'window' && s.target > i) XP.bounds = null;

      if (w.adjust || ['sync', 'calendar'].includes(s.type))
        put('beforeMidnight', XP.clock(XP.starts[i] + t, true));
      const active = q('#tasks .task.active');
      const root = main();
      if (!root || root.closest('[hidden]')) XP.bounds = null;
      const state = root && !root.closest('[hidden]') ? positioned(root, s, t, '保持') : '保持';
      if (active) {
        active.hidden = state === '关闭';
        active.classList.toggle('taskDim', state === '最小化');
      }
      if (s.type === 'window' && back.length) {
        const { clone, s: old, title } = back.at(-1),
          op = u > 0.4 ? s.windowOp : '保持';
        clone.classList.toggle('inactiveWindow', u < 0.4);
        if (title) {
          title.hidden = op === '关闭';
          title.classList.toggle('active', u > 0.4 && op !== '最小化');
        }
        positioned(
          clone,
          { ...old, actions: s.actions || [], frame: s.frame || old.frame, winEnd: s.winEnd || '保持' },
          t,
          op,
        );
      }
      if (points.length) {
        cursor(t, points, true);
        const a = s.actions.findLast((b) => b.at <= t);
        const on = a && ['右键', '属性'].includes(a.op) && t - a.at < 1.6;
        if (on) {
          popup.style.cssText = 'left:' + Math.min(545, a.x) + 'px;top:' + Math.min(375, a.y) + 'px';
          popup.innerHTML =
            a.op === '右键'
              ? '<div class="contextBox">打开(O)<br>复制(C)<br>删除(D)<hr>属性(R)</div>'
              : '<div class="win compact">' +
                top(s.caption + ' 属性', 318, true) +
                '<p>' +
                h(actual(s, w)?.name || s.caption) +
                '</p>创建时间　' +
                h(w.day) +
                '</div>';
        }
        popup.hidden = !on;
      }
    };
  }
  Object.assign(XP, {
    prepare,
    mount,
    selected,
    descriptor: kindNames,
    fileKind,
    fileType,
    desktopLabel,
    desktop,
    member,
    face,
    icon,
    actual,
    find,
    image,
    path,
    shortcut,
    descendants,
    displayName: name,
    clamp: (v, a, b) => Math.max(a, Math.min(b, Number(v) || 0)),
    main,
  });
})();
