// Project editors keep a draft until the user applies changes.
(() => {
  const { $, h, ico, pic, clamp, coords, icon, blank, avatars, shortcut, person, fields, options } = XP;
  const text = (key, label, value, type = 'text') =>
    '<label>' +
    h(label) +
    (type === 'area'
      ? '<textarea rows="4" data-prop="' + key + '">' + h(value) + '</textarea>'
      : '<input data-prop="' + key + '" type="' + type + '" value="' + h(value) + '">') +
    '</label>';
  const select = (key, title, v, items) =>
    '<label>' +
    h(title) +
    '<select data-prop="' +
    key +
    '">' +
    items
      .map((k) => {
        const [id, name] = Array.isArray(k) ? k : [k, k];
        return '<option value="' + h(id) + '" ' + (v === id ? 'selected' : '') + '>' + h(name) + '</option>';
      })
      .join('') +
    '</select></label>';
  function extraFields(s) {
    const keys = ['keep', 'winEnd', 'lens'];
    if (XP.webTypes.includes(s.type)) keys.push('shotView');
    if (XP.typingTypes.includes(s.type)) keys.push('inputOverride', 'py', 'wordList');
    if (s.type === 'music') keys.push('ttTone', 'ttSkin', 'playlist', 'lyrics', 'musicTail');
    if (s.type === 'dialogue') keys.push('autoReply');
    if (
      ['chat', 'transfer', ...XP.groups['OO 与通讯']].includes(s.type) &&
      !['loginQQ', 'group', 'invite'].includes(s.type)
    )
      keys.push('qqPanelShot');
    if (['photo', 'video'].includes(s.type)) keys.unshift('builtin');
    if (['chat', 'transfer', ...XP.groups['OO 与通讯']].includes(s.type) && s.type !== 'loginQQ')
      keys.unshift('actor');
    if (['note', 'chat', 'baidu'].includes(s.type)) keys.unshift('editMode', 'wrong');
    if (XP.section[s.type] === '怀旧网页 · IV 6' || ['dialogue', 'group'].includes(s.type))
      keys.push('markText');
    if (['note', 'photo', 'music', 'video', 'transfer'].includes(s.type)) keys.unshift('source');
    return keys;
  }
  function sceneProps(s, p) {
    for (const key of extraFields(s)) s[key] ??= key === 'builtin' ? '电梯监控' : options[key]?.[0] || '';
    return s;
  }
  function choices(k, s, p, idx) {
    const files = (XP.worlds[idx]?.files || p.files || []).filter((a) => s.type === 'recycle' || !a.trash);
    if (['source', 'destination', 'focusImage', 'clipFirst', 'clipSecond', 'clipThird'].includes(k)) {
      const filter = k === 'destination' ? ['folder'] : XP.allowedSource[s.type];
      return [
        ['', k === 'destination' || s.type === 'directory' ? '桌面' : '不绑定 · 使用镜头内容或默认项'],
        ...files
          .filter((a) => !filter || filter.includes(a.kind))
          .map((f) => [f.id, (files.find((a) => a.id === f.parent)?.name || '桌面') + ' / ' + f.name]),
      ];
    }
    if (['actor', 'second'].includes(k))
      return [['', '默认联系人'], ...(p.cast || []).slice(1).map((c) => [c.id, c.name + '　' + c.number])];
    if (k === 'target') return p.scenes.slice(0, idx).map((a, i) => [String(i + 1), i + 1 + '　' + a.caption]);
    if (k === 'keep' && XP.webTypes.includes(s.type)) return [...options.keep, '沿用浏览器'];
    if (k === 'skinQQ') return ['OO 2006', 'OO 2008'];
    if (k === 'rosterMode') return ['显示', '隐藏'];
  }
  function generic(type, p, i) {
    const s = XP.make(type);
    if (p.version !== 4) return s;
    const map = {
      transfer: { text: '文件发给你了。', file: '资料', size: '1.35 MB' },
      computer: { folders: '我的文档\n照片\n下载' },
      folder: { path: 'D:\\资料', files: '说明.txt | 1 KB | ' + p.day, select: '说明.txt' },
      photo: { file: '照片.jpg', builtin: '毕业纪念卡' },
      video: { file: '录像.avi', builtin: '毕业纪念卡' },
      chat: { text: '好友 | 在吗？', typing: '在的。', py: '' },
      note: { text: '', file: '未命名.txt', typing: '', py: '', highlight: '' },
      baidu: { query: '校园网', py: '', results: '校园网首页 | 欢迎来到校园网 | school.example/' },
      zone: {
        site: p.friend + '的空间',
        author: p.friend,
        motto: p.signature,
        title: '周末计划',
        excerpt: '明天去郊游。',
        visitors: p.me,
        date: p.day,
        url: 'http://user.ozone.oo.example/',
      },
      tieba: {
        site: '同学吧',
        title: '周六有人去吗？',
        posts: p.friend + ' | 报名 | ' + p.day,
        link: '',
        url: 'http://post.baiduo.com/',
      },
      blog: {
        site: '我的博客',
        title: '周末',
        text: '天气晴。',
        date: p.day,
        comment: p.friend + ' | 来看看',
        author: p.me,
        url: 'http://blog.example/',
      },
      forum: {
        site: '校园论坛',
        title: '周末活动',
        text: '欢迎报名。',
        comment: '报名！',
        url: 'http://bbs.example/',
      },
      desktop: { date: p.day },
      window: { target: Math.max(1, i) },
      calendar: { day: p.day },
    };
    Object.assign(s, map[type] || {});
    const allowed = XP.allowedSource[type];
    const library = XP.worlds[i]?.files || p.files;
    if (allowed && !['note', 'directory', 'newsHub', 'gameHub', 'newsPaper'].includes(type))
      s.source = library.find((f) => allowed.includes(f.kind) && !f.trash)?.id || '';
    if (type === 'photo' && !s.source) {
      s.media = '';
      s.file = '照片.jpg';
    }
    if (
      ['openFile', 'rename', 'drag', 'properties', 'copyFiles', 'recycle', 'context', 'openWith'].includes(type)
    )
      s.source = library.find((f) => !f.parent && !f.trash && f.kind !== 'shortcut')?.id || '';
    if (['window', 'properties', 'notify', 'balloon'].includes(type)) s.keep = '保留';
    return sceneProps(s, p);
  }
  function upgrade(p) {
    if (p.version === 4) return p;
    const a = blank();
    a.cast[0].name = p.me;
    Object.assign(a.cast[1], { name: p.friend, signature: p.signature });
    return { ...a, rosterMode: '显示', ...p, version: 4 };
  }
  const draft = (p) => ({
    ...p,
    scenes: p.scenes.map((s) => ({
      ...s,
      actions: s.actions?.map((a) => ({ ...a })),
      frame: s.frame && { ...s.frame },
    })),
    cast: p.cast?.map((c) => ({ ...c })),
    files: p.files?.map((f) => ({ ...f })),
  });
  function install(api) {
    const { get, dialog, change, close, load, report, refresh, draw, saveUndo, pause, buildProps } = api;
    const root = $('dialogContent'),
      modal = $('modal'),
      holder = $('holder');
    $('sampleBtn').onclick = () => {
      dialog(
        '打开示例剧本',
        '<div class="examples"><button id="surf">' +
          pic('xp/ie') +
          '<b>OO与百渡</b>42 秒 · 聊天、听歌、搜索、回帖和门户</button><button id="starter">' +
          ico(307) +
          '<b>毕业纪念册</b>OO、万万静听与百渡贴吧</button><button id="classic">' +
          pic('qq/qq') +
          '<b>第七层</b>14 镜 · 保留第三版原始剧本</button><button id="empty">' +
          ico(327) +
          '<b>空白剧本</b>仅放入一个自由桌面镜头</button><button id="fileDemo">' +
          pic('xp/file-rar') +
          '<b>桌面上的三个文件</b>15 秒 · 双击打开 JPG、文本文档和压缩包</button></div>',
      );
      for (const [id, p] of [
        ['surf', XP.surf()],
        ['starter', blank(true)],
        ['fileDemo', XP.fileDemo()],
        ['classic', XP.demo],
        ['empty', blank()],
      ])
        $(id).onclick = () => {
          close();
          load(p, id === 'empty');
        };
    };
    $('libraryBtn').onclick = () => manage(false);
    $('castBtn').onclick = () => manage(true);
    function manage(isCast, selected) {
      const p = draft(upgrade(get().doc)),
        arr = isCast ? p.cast : p.files;
      let id = selected || arr[isCast ? 1 : 0]?.id;
      dialog(isCast ? '角色与 OO 外观' : '桌面与文件库', '');
      modal.classList.add('manage');
      const unique = () => 'item-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 9);
      const current = () => arr.find((f) => f.id === id);
      const getFace = (c) =>
        XP.image(p.files.find((a) => a.id === c.portrait)) || window.ART['qq/avatar/' + c.av];
      const imgs = [
        ['', '使用内置图片'],
        ...p.files.filter((a) => a.kind === 'image').map((a) => [a.id, a.name]),
      ];
      const pathName = (f) => (f.parent ? (p.files.find((a) => a.id === f.parent)?.name || '') + ' / ' : '');
      const controls = () =>
        isCast
          ? '<button data-add="person">＋ 新角色</button>' +
            select('skinQQ', '界面', p.skinQQ, ['OO 2006', 'OO 2008']) +
            select('rosterMode', '好友面板', p.rosterMode, ['显示', '隐藏'])
          : '<button data-add="folder">＋ 文件夹</button><button data-add="text">＋ 文本文档</button><button data-add="image">＋ JPG 图片</button><button data-add="archive">＋ 压缩包</button><button data-add="shortcut">＋ 快捷方式</button><button id="upload">导入文件</button><input type="file" id="fileInput" hidden multiple accept=".jpg,.jpeg,.webp,.png,.mp4,.webm,.mp3,.wav,.ogg,.m4a,.txt,.zip,.rar,.7z">' +
            select('fileExtensions', '扩展名', p.fileExtensions, XP.options.fileExtensions) +
            select('wallpaper', '壁纸', p.wallpaper, [
              ['', 'Bliss'],
              ...p.files.filter((a) => a.kind === 'image').map((a) => [a.id, a.name]),
            ]);
      function render() {
        const c = current(),
          pos = root.querySelector('.libList')?.scrollTop || 0;
        const list = arr
          .map(
            (a, j) =>
              '<button class="' +
              (id === a.id ? 'picked' : '') +
              '" data-select="' +
              a.id +
              '">' +
              (isCast ? '<img src="' + getFace(a) + '">' : pic(icon(a))) +
              '<span>' +
              h(isCast ? (j === 0 ? '我 · ' : j === 1 ? '默认 · ' : '') : pathName(a)) +
              h(a.name) +
              '</span></button>',
          )
          .join('');
        const background = XP.image(p.files.find((a) => a.id === p.wallpaper));
        const castPreview =
          isCast && c
            ? '<div class="casting"><div class="badgeQQ"><header>' +
              h(p.skinQQ) +
              '</header><img src="' +
              getFace(c) +
              '"><b>' +
              h(c.name) +
              '</b>　(' +
              h(c.status) +
              ')<p>' +
              h(c.signature) +
              '</p><small>' +
              h(c.number) +
              '　Lv.' +
              h(c.level) +
              '　' +
              h(c.group) +
              '</small></div><h4>选择头像</h4><div class="imPortraits">' +
              avatars
                .map(
                  (n) =>
                    '<button data-avatar="' +
                    n +
                    '" class="' +
                    (c.av == n && !c.portrait ? 'picked' : '') +
                    '">' +
                    pic('qq/avatar/' + n) +
                    '</button>',
                )
                .join('') +
              '</div><p>也可以从文件库选择照片作为头像。</p></div>'
            : '';
        const map =
          '<div class="mapBox"><div id="arrange" style="' +
          (background ? 'background-image:url(&quot;' + background + '&quot;)' : '') +
          '">' +
          p.files
            .filter((f) => !f.parent && !f.trash)
            .map((f) => shortcut(f, { extensions: p.fileExtensions === '显示' }))
            .join('') +
          '</div></div><p>拖动图标调整开场位置。隐藏扩展名不影响文件库中的完整名称。</p>';
        let form = '';
        if (c && isCast)
          form =
            text('name', '昵称', c.name) +
            text('number', 'OO 号', c.number) +
            text('signature', '签名', c.signature) +
            text('group', '分组 / 关系', c.group) +
            text('level', '等级', c.level) +
            select('status', '状态', c.status, ['在线', '隐身', '离线', '忙碌', '会员']) +
            select('portrait', '照片头像', c.portrait, imgs);
        if (c && !isCast) {
          const illegal = XP.descendants(p, c);
          const folders = [
            ['', '桌面'],
            ...p.files
              .filter((f) => f.kind === 'folder' && f !== c && !illegal.includes(f))
              .map((f) => [f.id, f.name]),
          ];
          form =
            text('name', '名称', c.name) +
            select('parent', '所在位置', c.parent, folders) +
            (c.kind === 'text' ? text('text', '文档内容', c.text, 'area') : '') +
            (c.kind === 'archive'
              ? text('text', '压缩包内文件（每行 名称 | 大小）', c.text, 'area') +
                '<small>仅模拟文件清单。导入 RAR、ZIP、7Z 时只取名称和大小，不读取包内内容。</small>'
              : '') +
            (c.kind === 'shortcut'
              ? select(
                  'icon',
                  '图标',
                  c.icon || icon(c),
                  Object.keys(window.ART)
                    .filter(
                      (k) => (k.startsWith('xp/') && k !== 'xp/boot') || ['qq/qq', 'tt/TTPlayer'].includes(k),
                    )
                    .map((k) => [k, k]),
                )
              : '') +
            text('size', '显示大小', c.size) +
            text('date', '创建时间', c.date) +
            (!c.parent
              ? '<div class="two">' + text('x', 'X', c.x, 'number') + text('y', 'Y', c.y, 'number') + '</div>'
              : '') +
            '<label><input type="checkbox" data-prop="hidden" ' +
            (c.hidden ? 'checked' : '') +
            '> 隐藏文件</label><label><input type="checkbox" data-prop="trash" ' +
            (c.trash ? 'checked' : '') +
            '> 放入回收站</label>';
        }
        if (!isCast && ['image', 'audio', 'video', 'text'].includes(c?.kind))
          form += '<button id="replaceAsset">替换内容</button> ';
        const allowRemove = c && (!isCast || arr.indexOf(c) > 1);
        root.innerHTML =
          '<div class="libTools">' +
          controls() +
          '</div><div class="libBody"><div class="libList">' +
          list +
          '</div><div class="libView">' +
          (isCast ? castPreview : map) +
          '</div><div class="libFields">' +
          form +
          (allowRemove ? '<button id="dropItem">移除</button>' : '') +
          '</div></div><div class="applyRow"><small id="libMsg">只修改本剧本，素材随 JSON 一起保存。</small><button id="applyLib" class="primary">应用到全片</button></div>';
        root.querySelector('.libList').scrollTop = pos;
        if (!isCast) {
          const el = $('arrange');
          el.querySelector('[data-file="' + id + '"]')?.classList.add('sel');
          const fit = () => {
            if (el.isConnected) el.style.transform = 'scale(' + el.parentNode.clientWidth / 800 + ')';
          };
          fit();
          requestAnimationFrame(fit);
          el.onpointerdown = (e) => {
            const icon = e.target.closest('[data-file]');
            if (!icon) return;
            e.preventDefault();
            const obj = arr.find((a) => a.id === icon.dataset.file),
              x = obj.x,
              y = obj.y;
            const ratio = 800 / el.getBoundingClientRect().width;
            el.setPointerCapture(e.pointerId);
            el.onpointermove = (m) => {
              obj.x = Math.round(clamp(x + (m.clientX - e.clientX) * ratio, 0, 723));
              obj.y = Math.round(clamp(y + (m.clientY - e.clientY) * ratio, 0, 504));
              icon.style.left = obj.x + 'px';
              icon.style.top = obj.y + 'px';
            };
            el.onpointerup = el.onpointercancel = () => {
              id = obj.id;
              render();
            };
          };
          let replace = false;
          if ($('replaceAsset'))
            $('replaceAsset').onclick = () => {
              replace = true;
              $('fileInput').multiple = false;
              $('fileInput').click();
            };
          $('upload').onclick = () => {
            replace = false;
            $('fileInput').multiple = true;
            $('fileInput').click();
          };
          $('fileInput').onchange = async (e) => {
            const input = [...e.target.files],
              parent = parentFor();
            $('applyLib').disabled = true;
            try {
              for (const f of input) {
                const ext = f.name.split('.').pop().toLowerCase(),
                  kind = /^(jpg|jpeg|png|webp)$/.test(ext)
                    ? 'image'
                    : XP.archiveName(f.name)
                      ? 'archive'
                      : /^(mp4|webm)$/.test(ext)
                        ? 'video'
                        : ext === 'txt'
                          ? 'text'
                          : 'audio';
                let data = '',
                  body = '';
                if (kind === 'text') body = await f.text();
                else if (kind !== 'archive') {
                  data = await new Promise((res, rej) => {
                    const r = new FileReader();
                    r.onload = () => res(r.result);
                    r.onerror = () => rej(Error('读取失败'));
                    r.readAsDataURL(f);
                  });
                  if (ext === 'm4a') data = data.replace(/^data:[^;]*;/, 'data:audio/mp4;');
                  if (!XP.formats[kind].test(data)) throw Error('格式不支持 ' + f.name);
                  const tag = document.createElement(kind === 'image' ? 'img' : kind);
                  await new Promise((res, rej) => {
                    tag.onerror = () => rej(Error('无法解码 ' + f.name));
                    tag.onload = tag.onloadedmetadata = res;
                    tag.src = data;
                  });
                }
                if (replace && kind !== c.kind) throw Error('替换时请选择同一类型的素材。');
                const a = replace ? c : addOne(kind, parent);
                Object.assign(a, {
                  name: replace ? c.name : f.name,
                  data,
                  art: '',
                  text: body,
                  size:
                    f.size > 1048576 ? (f.size / 1048576).toFixed(2) + ' MB' : Math.ceil(f.size / 1024) + ' KB',
                });
              }
              render();
            } catch (err) {
              render();
              $('libMsg').textContent = err.message;
            }
          };
        }
        function parentFor() {
          return c?.kind === 'folder' ? c.id : c?.parent || '';
        }
        function addOne(kind, parent) {
          let n = 0;
          while (
            n < 69 &&
            p.files.some(
              (a) => !a.parent && Math.abs(a.x - coords(n).x) < 42 && Math.abs(a.y - coords(n).y) < 35,
            )
          )
            n++;
          const base =
            {
              text: '新建文本文档.txt',
              folder: '新建文件夹',
              image: 'DSC01273.jpg',
              archive: '新建压缩文件.rar',
              shortcut: '快捷方式',
            }[kind] || '新素材';
          const suffix = base.match(/\.[^.]+$/)?.[0] || '';
          const used = new Set(
            arr.filter((a) => !a.trash && a.parent === parent).map((a) => a.name.toLowerCase()),
          );
          let name = base;
          for (let count = 2; used.has(name.toLowerCase()); count++) {
            name = base.slice(0, base.length - suffix.length) + ' (' + count + ')' + suffix;
          }
          const a = isCast
            ? person(unique(), '新角色', avatars[arr.length % avatars.length])
            : {
                id: unique(),
                name,
                kind,
                art: kind === 'image' ? 'summer' : '',
                parent,
                size:
                  kind === 'folder' ? '' : kind === 'image' ? '726 KB' : kind === 'archive' ? '727 KB' : '1 KB',
                text: kind === 'archive' ? 'DSC01273.jpg | 726 KB\n说明.txt | 1 KB' : '',
                date: p.day + ' ' + p.time.slice(0, 5),
                ...coords(n),
              };
          arr.push(a);
          id = a.id;
          return a;
        }
        for (const b of root.querySelectorAll('[data-add]'))
          b.onclick = () => {
            const kind = b.dataset.add;
            addOne(kind, '');
            render();
            root.querySelector('[data-prop="name"]').select();
          };
        for (const b of root.querySelectorAll('[data-select]'))
          b.onclick = () => {
            id = b.dataset.select;
            render();
          };
        for (const b of root.querySelectorAll('[data-avatar]'))
          b.onclick = () => {
            c.av = b.dataset.avatar;
            c.portrait = '';
            render();
          };
        for (const e of root.querySelectorAll('[data-prop]')) {
          const k = e.dataset.prop,
            target = e.closest('.libTools') ? p : c;
          e.oninput = () => {
            target[k] =
              e.type === 'checkbox'
                ? e.checked
                : e.type === 'number'
                  ? clamp(e.value, 0, k === 'x' ? 723 : 504)
                  : e.value;
          };
          if (e.tagName === 'SELECT' || e.type === 'checkbox') e.onchange = render;
          else
            e.onchange = () => {
              if (isCast) {
                const card = root.querySelector('.badgeQQ');
                card.querySelector('b').textContent = c.name;
                card.querySelector('p').textContent = c.signature;
                card.querySelector('small').textContent = c.number + '　Lv.' + c.level + '　' + c.group;
              }
              const n = root.querySelector('.libList .picked span');
              if (n) n.textContent = c.name;
              const icon = root.querySelector('[data-file="' + id + '"]');
              if (icon) {
                icon.querySelector('span').textContent = XP.desktopLabel(c, {
                  extensions: p.fileExtensions === '显示',
                });
                icon.style.left = c.x + 'px';
                icon.style.top = c.y + 'px';
              }
            };
        }
        if (allowRemove)
          $('dropItem').onclick = () => {
            const used = p.scenes.some((s) =>
              [
                s.source,
                s.destination,
                s.actor,
                s.second,
                s.focusImage,
                s.clipFirst,
                s.clipSecond,
                s.clipThird,
              ].includes(c.id),
            );
            if (used || p.wallpaper === c.id || p.cast.some((a) => a.portrait === c.id)) {
              $('libMsg').textContent = '正在被镜头、壁纸或头像引用，请先解除绑定。';
              return;
            }
            arr.splice(arr.indexOf(c), 1);
            if (!isCast) for (const a of arr) if (a.parent === id) a.parent = c.parent;
            id = arr[0]?.id;
            render();
          };
        $('applyLib').onclick = () => {
          try {
            p.me = p.cast[0].name;
            p.friend = p.cast[1].name;
            p.signature = p.cast[1].signature;
            const out = XP.clean(p);
            close();
            change(() => Object.assign(get().doc, out));
          } catch (e) {
            $('libMsg').textContent = e.message;
          }
        };
      }
      render();
    }

    const overlay = document.createElement('div');
    overlay.id = 'directEdit';
    overlay.hidden = true;
    holder.append(overlay);
    let mode = null;
    function leave() {
      overlay.hidden = true;
      overlay.innerHTML = '';
      mode = null;
    }
    function tools(panel, s) {
      leave();
      const area = document.createElement('div');
      area.className = 'directTools';
      area.innerHTML =
        '<div class="two"><button id="arrangeWin">移动 / 缩放窗口</button><button id="recordAction">鼠标动作' +
        (s.actions?.length ? ' · ' + s.actions.length : '') +
        '</button></div><div id="edMore"></div>';
      panel.append(area);
      const commit = (fn) => {
        const { idx, doc } = get();
        saveUndo();
        Object.assign(doc, upgrade(doc));
        fn(doc.scenes[idx]);
        refresh(false);
      };
      const map = (e) => {
        const b = overlay.getBoundingClientRect();
        return [
          Math.round(clamp(((e.clientX - b.left) * 800) / b.width, 0, 799)),
          Math.round(clamp(((e.clientY - b.top) * 600) / b.height, 0, 599)),
        ];
      };
      const handle = (f) =>
        '<div class="editHandle" style="left:' +
        f.x / 8 +
        '%;top:' +
        f.y / 6 +
        '%;width:' +
        f.w / 8 +
        '%;height:' +
        f.h / 6 +
        '%"><b></b></div>';
      $('arrangeWin').onclick = () => {
        pause();
        if (mode === 'win') {
          leave();
          $('edMore').innerHTML = '';
          return;
        }
        leave();
        if (!XP.bounds) {
          report('当前画面没有可移动的前景窗口。请先把进度拖到窗口出现时。');
          return;
        }
        mode = 'win';
        overlay.hidden = false;
        $('edMore').innerHTML =
          '<small>在画面上拖动窗口，拖右下角改变大小。</small><button id="resetWin">恢复默认</button> <button id="finishWin">完成</button>';
        $('resetWin').onclick = () => {
          commit((z) => delete z.frame);
          buildProps();
        };
        $('finishWin').onclick = buildProps;
        overlay.innerHTML = handle(XP.bounds);
        overlay.onpointerdown = (e) => {
          if (!e.target.closest('.editHandle')) return;
          e.preventDefault();
          overlay.setPointerCapture(e.pointerId);
          const [x, y] = map(e),
            base = { ...XP.bounds },
            size = e.target.tagName === 'B';
          let frame = { ...base };
          overlay.onpointermove = (a) => {
            const [m, n] = map(a);
            if (size) {
              frame.w = clamp(base.w + m - x, 135, 800);
              frame.h = clamp(base.h + n - y, 84, 570);
            } else {
              frame.x = clamp(base.x + m - x, 45 - base.w, 755);
              frame.y = clamp(base.y + n - y, 0, 536);
            }
            overlay.innerHTML = handle(frame);
          };
          overlay.onpointerup = overlay.onpointercancel = () => {
            overlay.onpointermove = null;
            overlay.onpointerup = null;
            commit((z) => (z.frame = frame));
            overlay.innerHTML = handle(frame);
          };
        };
      };
      $('recordAction').onclick = () => {
        pause();
        leave();
        mode = 'act';
        overlay.hidden = false;
        const time = () => Math.max(0, get().position - XP.starts[get().idx]).toFixed(2);
        let current = '单击';
        function controls() {
          const arr = s.actions || [];
          overlay.innerHTML = arr
            .map((a, j) => '<i style="left:' + a.x / 8 + '%;top:' + a.y / 6 + '%">' + (j + 1) + '</i>')
            .join('');
          $('edMore').innerHTML =
            '<small>选动作和秒数，再点画面放置。拖动窗口前先放一个「按住」点。动作会接管本镜鼠标。</small><div class="two"><select id="actionOp">' +
            XP.actions.map((a) => '<option>' + a + '</option>').join('') +
            '</select><input aria-label="动作秒数" id="actionAt" type="number" step=".1" min="0" max="' +
            s.sec +
            '" value="' +
            time() +
            '"></div><div class="actionList">' +
            arr
              .map(
                (a, j) =>
                  '<div><button data-go="' +
                  j +
                  '">' +
                  a.at.toFixed(2) +
                  's　' +
                  h(a.op) +
                  '　' +
                  a.x +
                  ', ' +
                  a.y +
                  '</button><button data-del="' +
                  j +
                  '">×</button></div>',
              )
              .join('') +
            '</div><button id="clearActs">清空</button> <button id="doneActs">完成</button>';
          $('actionOp').value = current;
          $('actionOp').onchange = (e) => (current = e.target.value);
          for (const b of $('edMore').querySelectorAll('[data-go]'))
            b.onclick = () => {
              draw(XP.starts[get().idx] + Math.min(s.sec - 0.005, arr[+b.dataset.go].at));
              $('actionAt').value = time();
            };
          for (const b of $('edMore').querySelectorAll('[data-del]'))
            b.onclick = () => {
              commit((z) => z.actions.splice(+b.dataset.del, 1));
              controls();
            };
          $('clearActs').onclick = () => {
            commit((z) => (z.actions = []));
            controls();
          };
          $('doneActs').onclick = buildProps;
        }
        overlay.onpointermove = overlay.onpointerup = null;
        overlay.onpointerdown = (e) => {
          e.preventDefault();
          const [x, y] = map(e),
            at = clamp($('actionAt').value, 0, s.sec - 0.01);
          commit((z) => {
            z.actions = [...(z.actions || []), { at, x, y, op: current }].sort((a, b) => a.at - b.at);
          });
          draw(XP.starts[get().idx] + at);
          controls();
          $('actionAt').value = Math.min(s.sec - 0.01, at + 0.6).toFixed(2);
        };
        controls();
      };
    }
    return { tools, manage, leave };
  }
  Object.assign(XP, { install, choices, upgrade, sceneProps, extraFields, draft, generic });
})();
