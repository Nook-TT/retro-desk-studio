(() => {
  const { $, h, put, secs, pic, presets, fields, options } = XP;
  const player = $('mix'),
    holder = $('holder'),
    list = $('shotList'),
    panel = $('fields'),
    modal = $('modal'),
    scrub = $('scrub');
  const glyph = {
    transfer: 'qq/im/IMBigToolbarSendFile',
    computer: 'xp/computer',
    folder: 'xp/318',
    photo: 'xp/307',
    baidu: 'ie/299',
    tieba: 'xp/ie',
    zone: 'ie/744',
    blog: 'xp/327',
    video: 'xp/846',
    error: 'xp/897',
    freeze: 'xp/74',
    blue: 'xp/229',
    note: 'xp/327',
    chat: 'qq/qq',
    music: 'tt/TTPlayer',
    forum: 'xp/896',
    desktop: 'xp/159',
  };
  const groups = {
    文件与媒体: ['computer', 'folder', 'photo', 'video', 'music', 'note'],
    网页: ['baidu', 'tieba', 'zone', 'blog', 'forum'],
    'OO 与桌面': ['transfer', 'chat', 'desktop'],
    系统异常: ['error', 'freeze', 'blue'],
  };
  Object.assign(groups, XP.groups);
  Object.assign(glyph, XP.glyph);
  glyph.boot = 'xp/windows-off';
  const textFields = [
    'topics',
    'headlines',
    'deck',
    'columnNotes',
    'videoLabels',
    'promoText',
    'sideLinks',
    'wordList',
    'lyrics',
    'playlist',
    'promos',
    'replyText',
    'items',
    'notice',
    'draft',
    'queryText',
    'reply',
    'stroke',
    'text',
    'files',
    'folders',
    'results',
    'posts',
    'comment',
    'excerpt',
    'typing',
  ];
  const hints = {
    files: '每行一项，用半角竖线分隔。',
    text: '',
    fileExtensions: '隐藏时，桌面和资源管理器只显示文件名，文件库仍保留完整名称。',
    clickTone: '原声保留真实按下和回弹。清脆加强脆响，轻声进一步压低原声。',
    clickVolume: '只调鼠标声，键盘和其他声音保持不变。',
    pointerSpeed: '移动快慢按距离计算。点击时刻、阅读时间和镜头时长保持不变。',
    exportRate: '60 fps 移动更连贯，30 fps 导出较快。',
    qqPanel: '私聊时显示两块形象栏。群聊和视频会话使用专属面板。',
    imeBadge: '精简只显示 CH，浮动状态条单独设置。',
    leadArt: '绑定文件库图片后，优先用你选的图片。',
    headlines: '每行一个标题。竖线后可以追加红色链接。',
    wordList: '可以写 zhoumo | 周末 周默。要输入的词排在第一位，每行对应一组拼音。',
    musicTail: '继续播放时，后续镜头要保留或最小化窗口，网页也可选沿用浏览器。',
    playlist: '第一行自动显示当前曲目，另可显示两行曲目。音频由本镜绑定的文件提供。',
    lyrics: '字幕按音频时长均分，跟随播放进度。',
    py: '例如 wo 我|jia 家。分词后的汉字需要和现场输入或搜索词一致，第四版留空时自动生成拼音。',
    select: '和上方文件名一致时，鼠标会自动定位。',
    offset: '画面与原声同步截取，短视频播完会保持末帧。',
    time: '24 小时制，例如 23:59:00。',
    stamp: '时间部分使用两位时、分、秒。',
  };
  const labels = { time: '片头桌面时间', me: '我的 OO 昵称', friend: '好友昵称', signature: '好友签名' };
  const posFor = {
    duSearch: 0.8,
    duTopic: 0.67,
    dialogue: 0.64,
    baidu: 0.81,
    computer: 0.53,
    video: 0.86,
    blog: 0.74,
    note: 0.94,
    photo: 0.31,
    zone: 0.37,
    chat: 0.75,
  };
  let doc = XP.clean(XP.blank(true)),
    idx = 0,
    position = 0,
    playing = false,
    global = false,
    edited = false,
    needsAudio = true,
    blob = '',
    stop = 0,
    gen = 0,
    raf = 0,
    lastEdit = '',
    loading = false;
  Object.assign(posFor, {
    boot: 0.2,
    context: 0.36,
    drag: 0.58,
    rename: 0.71,
    properties: 0.78,
    notify: 0.32,
    capture: 0.51,
    shake: 0.45,
    offline: 0.94,
    shutdown: 0.31,
    power: 0.83,
    logon: 0.43,
    startXP: 0.33,
    loginQQ: 0.42,
    usb: 0.6,
    copyFiles: 0.65,
    dialogue: 0.92,
    group: 0.92,
    sendImage: 0.81,
  });
  const past = [];
  holder.append($('film'));
  function fit() {
    const s = Math.min($('preview').clientWidth / 1600, $('preview').clientHeight / 1200);
    holder.style.width = 1600 * s + 'px';
    holder.style.height = 1200 * s + 'px';
    $('film').style.transform = 'scale(' + s + ')';
  }
  new ResizeObserver(fit).observe($('preview'));
  fit();
  const flag = (v = true, label) => {
    edited = v;
    put('saveFlag', label || (v ? '未保存' : '已保存'));
  };
  const info = (t) => put('info', t);
  const failure = (e) => {
    info(e.message || String(e));
    $('info').style.color = '#ffab92';
  };
  const ok = (t) => {
    $('info').style.color = '';
    info(t);
  };
  function pause() {
    gen++;
    cancelAnimationFrame(raf);
    player.pause();
    playing = loading = false;
    put('play', '继续');
    put('playShot', '▶ 播本镜');
    put('playAll', '从头播放');
  }
  function draw(t) {
    position = Math.max(0, Math.min(t, XP.duration));
    XP.seek(position);
    const changed = idx !== XP.index;
    idx = XP.index;
    if (changed) {
      if (!global) buildProps();
      highlight(true);
    }
    put('now', secs(position));
    put('exportRate', XP.project.exportRate || '60 fps');
    if ($('actionAt')) $('actionAt').value = (position - XP.starts[idx]).toFixed(2);
    scrub.value = position;
    if (XP.mediaError) failure(new Error(XP.mediaError));
  }
  function update() {
    if (!playing) return;
    if (player.ended || player.currentTime >= stop - 0.002) {
      pause();
      draw(stop >= XP.duration ? XP.duration : stop - 0.003);
      return;
    }
    draw(player.currentTime);
    raf = requestAnimationFrame(update);
  }
  async function play(mode) {
    if ((playing || loading) && mode === 'resume') {
      pause();
      return;
    }
    pause();
    const token = gen;
    if (mode === 'shot') draw(XP.starts[idx]);
    else if (mode === 'all' || position >= XP.duration - 0.02) draw(0);
    stop = mode === 'shot' ? XP.starts[idx] + doc.scenes[idx].sec : XP.duration;
    try {
      loading = true;
      if (needsAudio) {
        ok('正在按新分镜合成声音…');
        const wav = await XP.mixSound();
        if (token !== gen) return;
        if (blob) URL.revokeObjectURL(blob);
        player.src = blob = URL.createObjectURL(wav);
        needsAudio = false;
      }
      if (player.readyState < 1)
        await new Promise((resolve, reject) => {
          player.onloadedmetadata = resolve;
          player.onerror = () => reject(Error('音轨载入失败'));
        });
      if (token !== gen) return;
      player.currentTime = position;
      await player.play();
      if (token !== gen) return;
      loading = false;
      playing = true;
      put('play', '暂停');
      ok(mode === 'shot' ? '正在预览单个镜头。' : '正在连续预览。');
      update();
    } catch (e) {
      if (token === gen) {
        pause();
        failure(e);
      }
    }
  }
  function highlight(scroll = false) {
    const s = doc.scenes[idx];
    put('shotName', String(idx + 1).padStart(2, '0') + '　' + s.caption);
    [...list.children].forEach((b, j) => b.classList.toggle('active', j === idx));
    [...$('ticks').children].forEach((b, j) => b.classList.toggle('active', j === idx));
    if (scroll) list.children[idx]?.scrollIntoView({ block: 'nearest' });
    $('up').disabled = !idx;
    $('down').disabled = idx === doc.scenes.length - 1;
    $('remove').disabled = doc.scenes.length < 2;
    $('undo').disabled = !past.length;
  }
  function select(j, preview = true) {
    pause();
    idx = j;
    global = false;
    lastEdit = '';
    const s = doc.scenes[j];
    draw(XP.starts[j] + (preview ? s.sec * (posFor[s.type] ?? 0.69) : 0));
    buildProps();
    highlight(true);
  }
  function buildList() {
    const y = list.scrollTop;
    list.innerHTML = doc.scenes
      .map(
        (s, j) =>
          '<button class="shot" data-index="' +
          j +
          '"><i>' +
          String(j + 1).padStart(2, '0') +
          '</i>' +
          pic(glyph[s.type]) +
          '<span><strong>' +
          h(s.caption || presets[s.type].caption) +
          '</strong><small>' +
          secs(XP.starts[j]) +
          '<span>' +
          s.sec +
          ' s</span></small></span></button>',
      )
      .join('');
    list.scrollTop = y;
    $('ticks').innerHTML = doc.scenes.map((s) => '<i style="flex:' + s.sec + '"></i>').join('');
    put('count', doc.scenes.length + ' 镜');
    scrub.max = XP.duration;
    put('end', '/ ' + secs(XP.duration));
    highlight();
  }
  list.onclick = (e) => {
    const b = e.target.closest('button');
    if (b) select(+b.dataset.index);
  };
  function saveUndo(key = '') {
    if (!key || lastEdit !== key) {
      past.push({ doc: XP.draft(doc), idx });
      if (past.length > 32) past.shift();
    }
    lastEdit = key;
  }
  function refresh(rebuild = true, editedKey = '') {
    pause();
    const s = doc.scenes[idx],
      ratio = (position - XP.starts[idx]) / XP.project.scenes[idx]?.sec;
    XP.setup(doc);
    needsAudio = true;
    flag();
    buildList();
    if (rebuild) select(idx);
    else {
      let target = ratio >= 0 && ratio <= 1 ? Math.min(0.995, ratio) : 0.69;
      if (editedKey === 'results' || editedKey === 'comment' || editedKey === 'link') target = 0.86;
      if (['query', 'py', 'typing'].includes(editedKey)) target = editedKey === 'py' ? 0.3 : 0.63;
      if (
        [
          'inputSkin',
          'inputOverride',
          'imeCount',
          'imePlace',
          'imeGroup',
          'wordList',
          'py',
          'draft',
          'replyText',
        ].includes(editedKey) &&
        XP.entries[idx].frame
      ) {
        const frame = Array.from({ length: 95 }, (_, i) => i / 100).find(
          (n) => XP.entries[idx].frame(n)?.items,
        );
        if (frame != null) target = frame;
      }
      if (editedKey === 'floor' || editedKey === 'plate' || editedKey === 'highlight') target = 0.94;
      if (editedKey === 'welcome') target = XP.bootTiming(s.sec).chime / s.sec + 0.025;
      draw(XP.starts[idx] + s.sec * target);
      highlight();
    }
    ok('改动已应用。播放时会自动更新音效。');
  }
  function change(fn) {
    pause();
    saveUndo();
    const targets = doc.scenes.filter((a) => a.type === 'window').map((a) => [a, doc.scenes[a.target - 1]]);
    fn();
    for (const [a, target] of targets)
      if (doc.scenes.includes(a) && target) a.target = doc.scenes.indexOf(target) + 1;
    refresh();
  }
  function buildProps() {
    const s = doc.scenes[idx],
      obj = global ? doc : s;
    shop.leave();
    if (doc.version === 4) XP.sceneProps(s, doc);
    $('globalTab').classList.toggle('active', global === true);
    $('displayTab').classList.toggle('active', global === 'display');
    $('thisTab').classList.toggle('active', !global);
    panel.innerHTML =
      '<div class="propHeading">' +
      pic(global ? 'xp/300' : glyph[s.type]) +
      '<b>' +
      (global === 'display' ? '界面设置 · 全片' : global ? '全片设置' : presets[s.type].caption) +
      '</b></div>';
    const keys =
      global === 'display'
        ? XP.displayKeys
        : global
          ? [...Object.keys(labels), ...(doc.version === 4 ? ['day', 'skinQQ', 'rosterMode'] : [])]
          : [
              ...new Set([
                'caption',
                'sec',
                ...XP.extraFields(s).filter((k) => ['source', 'actor'].includes(k)),
                ...Object.keys(presets[s.type]),
                ...XP.extraFields(s),
              ]),
            ];
    for (const k of keys) {
      const label = document.createElement('label'),
        v = obj[k] ?? XP.displayDefaults[k] ?? (k === 'builtin' ? '电梯监控' : (options[k]?.[0] ?? ''));
      const selectList = XP.choices(k, s, doc, idx);
      if (!global && k === 'builtin' && (s.source || s.media)) continue;
      if (
        !global &&
        ['floor', 'plate', 'stamp'].includes(k) &&
        (s.source || s.media || (s.builtin && s.builtin !== '电梯监控'))
      )
        continue;
      if (
        !global &&
        s.source &&
        (['media', 'file'].includes(k) ||
          (k === 'text' && s.type === 'note') ||
          (s.type === 'rar' && ['title', 'items'].includes(k)) ||
          (k === 'title' && ['music', 'winamp', 'kugou'].includes(s.type)))
      )
        continue;
      const title =
        k === 'skinQQ'
          ? 'OO 界面'
          : k === 'rosterMode'
            ? '好友面板'
            : k === 'total' && s.type === 'drive'
              ? '磁盘容量 GB'
              : k === 'space' && s.type === 'drive'
                ? '可用空间 GB'
                : k === 'text' && ['group', 'dialogue', 'history'].includes(s.type)
                  ? '每行填写 人物 | 消息 | 时间（选填）'
                  : k === 'volume' && s.type === 'boot'
                    ? '开机音量（0 至 100）'
                    : k === 'text' && s.type === 'chat'
                      ? '每行填写 我或好友 | 消息'
                      : k === 'comment' && s.type === 'blog'
                        ? '每行填写 昵称 | 回复'
                        : fields[k] || labels[k];
      if (k === 'media') {
        const accept = { photo: '.png,.jpg,.jpeg,.webp', video: '.mp4,.webm', music: '.mp3,.wav,.ogg,.m4a' }[
          s.type
        ];
        label.innerHTML =
          '<span>' +
          title +
          '</span><input id="pick" type="file" accept="' +
          accept +
          '" hidden><button type="button" id="chooseFile">选择本地' +
          { photo: '图片', music: '音频', video: '视频' }[s.type] +
          '</button> ' +
          (v ? '<button id="resetFile">恢复内置</button>' : '') +
          '<small>' +
          h(s.assetName || '使用内置素材') +
          '<br>' +
          accept.replaceAll(',', '　') +
          '</small>';
        panel.append(label);
        $('chooseFile').onclick = (e) => {
          e.preventDefault();
          $('pick').click();
        };
        $('pick').onchange = (e) => replaceMedia(e.target.files[0], s);
        if (v)
          $('resetFile').onclick = (e) => {
            e.preventDefault();
            change(() => {
              s.media = '';
              delete s.assetName;
            });
          };
        continue;
      }
      const type = typeof v === 'number' ? 'number' : 'text';
      const control = selectList
        ? '<select>' +
          selectList
            .map((a) =>
              Array.isArray(a)
                ? '<option value="' + h(a[0]) + '">' + h(a[1]) + '</option>'
                : '<option>' + h(a) + '</option>',
            )
            .join('') +
          '</select>'
        : options[k]
          ? '<select>' + options[k].map((n) => '<option>' + h(n) + '</option>').join('') + '</select>'
          : textFields.includes(k)
            ? '<textarea rows="' +
              Math.max(3, Math.min(10, v.split('\n').length + Math.ceil(v.length / 29))) +
              '"></textarea>'
            : '<input type="' + type + '"' + (type === 'number' ? ' step="0.1"' : '') + '>';
      label.innerHTML =
        '<span>' + h(title) + '</span>' + control + (hints[k] ? '<small>' + h(hints[k]) + '</small>' : '');
      const el = label.children[1];
      el.value = v;
      el.dataset.key = k;
      if (
        k === 'source' &&
        ['openFile', 'properties', 'context', 'drag', 'recycle', 'copyFiles', 'rename'].includes(s.type) &&
        !s.source
      ) {
        const tip = document.createElement('small');
        tip.textContent = '未绑定时优先使用桌面第一份素材。';
        label.append(tip);
      }
      if (s.type === 'boot' && k === 'welcome') el.maxLength = 20;
      if (s.type === 'boot' && k === 'sec') {
        const tip = document.createElement('small');
        tip.textContent = '建议 7 秒以上，便于完整播放开机声。音量设为 0 可静音。';
        label.append(tip);
      }
      el.oninput = () => {
        let value = el.value;
        if (type === 'number') {
          if (!value || !isFinite(+value)) {
            failure(Error('请输入数字。'));
            return;
          }
          value = +value;
          const limits = {
            clickVolume: [0, 100],
            sec: [1, 300],
            zoom: [1, 3],
            volume: [0, 100],
            copies: [1, 18],
            offset: [0, 3600],
          }[k];
          if (limits && (value < limits[0] || value > limits[1])) {
            failure(Error(title + '的范围为 ' + limits.join(' 到 ')));
            return;
          }
        }
        if (k === 'time' && !/^([01]\d|2[0-3]):[0-5]\d:[0-5]\d$/.test(value)) {
          failure(Error('时间格式为 23:59:00'));
          return;
        }
        if (obj[k] === value) return;
        saveUndo(idx + ':' + k);
        if (doc.version !== 4 && (global === 'display' || XP.extraFields(s).includes(k)))
          Object.assign(doc, XP.upgrade(doc));
        obj[k] = value;
        if (k === 'builtin') {
          refresh();
          return;
        }
        if (k === 'source') {
          if (value) {
            s.media = '';
            delete s.assetName;
          }
          refresh();
          return;
        }
        if (doc.cast && global) {
          doc.cast[0].name = doc.me;
          doc.cast[1].name = doc.friend;
          doc.cast[1].signature = doc.signature;
        }
        if (['typing', 'draft', 'query', 'queryText', 'replyText'].includes(k)) {
          s.py = '';
          if (panel.querySelector('[data-key=py]')) panel.querySelector('[data-key=py]').value = '';
        }
        refresh(false, k);
      };
      el.onfocus = pause;
      el.onblur = () => {
        lastEdit = '';
        if (String(el.value) !== String(obj[k])) el.value = obj[k];
      };
      panel.append(label);
      if (k === 'sec') {
        panel.append(document.createElement('hr'));
        shop.tools(panel, s);
      }
      if (k === 'source') {
        const b = document.createElement('button');
        b.textContent = '管理文件 / 导入素材';
        b.className = 'bindAsset';
        b.onclick = () => shop.manage(false, s.source || undefined);
        panel.append(b);
      }
    }
    panel.scrollTop = 0;
  }
  async function replaceMedia(f, s) {
    if (!f) return;
    pause();
    ok('正在读取本地素材…');
    try {
      let data = await new Promise((res, rej) => {
        const r = new FileReader();
        r.onload = () => res(r.result);
        r.onerror = () => rej(Error('读取失败'));
        r.readAsDataURL(f);
      });
      const mime = {
        jpg: 'image/jpeg',
        jpeg: 'image/jpeg',
        png: 'image/png',
        webp: 'image/webp',
        mp4: 'video/mp4',
        webm: 'video/webm',
        mp3: 'audio/mpeg',
        wav: 'audio/wav',
        ogg: 'audio/ogg',
        m4a: 'audio/mp4',
      }[f.name.split('.').at(-1).toLowerCase()];
      if (mime) data = data.replace(/^data:[^;]*;/, 'data:' + mime + ';');
      const kind = s.type === 'photo' ? 'img' : s.type === 'music' ? 'audio' : 'video';
      const el = document.createElement(kind);
      await new Promise((res, rej) => {
        el.onload = el.onloadedmetadata = res;
        el.onerror = () => rej(Error('无法播放该素材，请更换文件或转码。'));
        el.src = data;
      });
      XP.clean({ ...doc, scenes: [{ ...s, media: data }] });
      if (doc.scenes[idx] !== s) return;
      change(() => {
        s.media = data;
        s.assetName = f.name;
        if (s.file) s.file = f.name;
        if (s.type === 'music') s.title = f.name.replace(/\.[^.]+$/, '');
      });
      ok(
        '素材已载入' +
          (el.duration ? '，原时长 ' + el.duration.toFixed(1) + ' 秒。' : '。') +
          '保存剧本时会一并打包。',
      );
    } catch (e) {
      failure(e);
    }
  }
  const dismiss = () => modal.close();
  function dialog(title, html) {
    pause();
    modal.className = '';
    put('dialogTitle', title);
    $('dialogContent').innerHTML = html;
    modal.showModal();
  }
  $('cancel').onclick = dismiss;
  $('addScene').onclick = () => {
    modal.className = '';
    const intro =
      '<div class="searchShots"><input type="search" id="searchShots" placeholder="搜索 ' +
      Object.keys(presets).length +
      ' 种镜头，例如 文件、OO、网页" aria-label="搜索镜头"></div><div class="choices"><button data-kind="boot">' +
      pic(glyph.boot) +
      presets.boot.caption +
      '</button><small>插入片头，含开机声，可上下移动</small></div>';
    dialog(
      '添加镜头',
      intro +
        '<h4>插入当前镜头之后</h4>' +
        Object.entries(groups)
          .map(
            ([group, types]) =>
              '<h4>' +
              group +
              '</h4><div class="choices">' +
              types
                .map((t) => '<button data-kind="' + t + '">' + pic(glyph[t]) + presets[t].caption + '</button>')
                .join('') +
              '</div>',
          )
          .join(''),
    );
    modal.classList.add('picker');
    $('searchShots').oninput = (e) => {
      const key = XP.aliasQuery(e.target.value.trim()).toLowerCase();
      for (const n of modal.querySelectorAll('.choices')) {
        let any = false;
        for (const b of n.querySelectorAll('button')) {
          b.hidden = !(
            XP.aliasQuery(b.textContent) +
            (b.dataset.kind === 'loginQQ' ? ' OO 登录 ' : ' ') +
            b.dataset.kind +
            ' ' +
            (n.previousElementSibling?.textContent || '')
          )
            .toLowerCase()
            .includes(key);
          if (!b.hidden) any = true;
        }
        n.hidden = !any;
        if (n.previousElementSibling?.tagName === 'H4') n.previousElementSibling.hidden = !any;
      }
    };
    $('searchShots').focus();
    modal.querySelectorAll('[data-kind]').forEach(
      (el) =>
        (el.onclick = () => {
          dismiss();
          const type = el.dataset.kind;
          change(() => {
            if (XP.section[type]) Object.assign(doc, XP.upgrade(doc));
            idx = type === 'boot' ? 0 : idx + 1;
            doc.scenes.splice(idx, 0, XP.generic(type, doc, idx));
          });
        }),
    );
  };
  $('copy').onclick = () =>
    change(() => {
      const s = doc.scenes[idx];
      doc.scenes.splice(++idx, 0, {
        ...s,
        actions: s.actions?.map((a) => ({ ...a })),
        caption: s.caption + ' 副本',
      });
    });
  $('remove').onclick = () =>
    change(() => {
      doc.scenes.splice(idx, 1);
      idx = Math.min(idx, doc.scenes.length - 1);
    });
  function move(n) {
    change(() => {
      const a = doc.scenes;
      [a[idx], a[idx + n]] = [a[idx + n], a[idx]];
      idx += n;
    });
  }
  $('up').onclick = () => move(-1);
  $('down').onclick = () => move(1);
  $('undo').onclick = () => {
    const prev = past.pop();
    if (!prev) return;
    doc = prev.doc;
    idx = prev.idx;
    $('projectName').value = doc.title;
    refresh();
  };
  $('projectName').oninput = (e) => {
    saveUndo('projectName');
    doc.title = e.target.value;
    flag();
    $('undo').disabled = false;
  };
  $('globalTab').onclick = () => {
    global = true;
    buildProps();
  };
  $('displayTab').onclick = () => {
    global = 'display';
    buildProps();
  };
  $('thisTab').onclick = () => {
    global = false;
    buildProps();
  };
  $('playAll').onclick = () => play('all');
  $('play').onclick = holder.onclick = () => play('resume');
  $('playShot').onclick = () => play('shot');
  $('mute').onclick = () => {
    player.muted = !player.muted;
    put('mute', player.muted ? '开声音' : '静音');
  };
  scrub.oninput = () => {
    pause();
    draw(+scrub.value);
  };
  function load(raw, isNew) {
    const p = XP.clean(raw);
    if (edited && !confirm('当前改动尚未保存，仍要切换剧本吗？')) return;
    pause();
    past.length = 0;
    doc = p;
    idx = 0;
    needsAudio = true;
    $('projectName').value = p.title;
    XP.setup(doc);
    buildList();
    select(0, false);
    flag(isNew, isNew ? '新剧本' : '已打开');
    ok('当前剧本共 ' + doc.scenes.length + ' 个镜头。');
  }
  $('newDoc').onclick = () => {
    dialog(
      '新建剧本',
      '<div class="examples"><button id="fromEmpty">' +
        pic('xp/327') +
        '<b>空白剧本</b>从一张 XP 桌面开始</button><button id="reuse">' +
        pic('xp/318') +
        '<b>沿用桌面与角色</b>保留文件、壁纸、人物和时间，清空分镜</button><button id="fork">' +
        pic('xp/documents') +
        '<b>以当前剧本为模板</b>复制所有镜头和素材，使用新片名</button></div>',
    );
    $('fromEmpty').onclick = () => {
      dismiss();
      load(XP.blank(), true);
    };
    $('reuse').onclick = () => {
      dismiss();
      load({ ...XP.upgrade(doc), title: '新一集', scenes: [XP.make('desk')] }, true);
    };
    $('fork').onclick = () => {
      dismiss();
      load({ ...doc, title: doc.title + ' 副本' }, true);
    };
  };
  $('openDoc').onclick = () => $('readDoc').click();
  $('readDoc').onchange = async (e) => {
    try {
      const f = e.target.files[0];
      if (f) load(JSON.parse((await f.text()).replace(/^\uFEFF/, '')), false);
    } catch (err) {
      failure(err);
    } finally {
      e.target.value = '';
    }
  };
  function save() {
    const data = JSON.stringify(XP.clean(doc), null, 2),
      link = document.createElement('a');
    link.download = (doc.title.trim() || '新一集') + '.json';
    const url = (link.href = URL.createObjectURL(new Blob([data], { type: 'application/json' })));
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    flag(false, '已发起下载');
    ok('剧本已交给浏览器下载，文件名为 ' + link.download);
  }
  $('saveDoc').onclick = save;
  $('exportDoc').onclick = () => {
    dialog(
      '导出 4∶3 视频',
      '<p>1　保存当前剧本，图片、音频和视频素材会一起写入 JSON。</p><p>2　在资源管理器中，将下载的 JSON 拖到工程目录的 <b>export.cmd</b> 图标上。等待窗口提示完成。</p><p>3　在 <b>output → 片名</b> 中找到 MP4、可离线播放的网页和剧本。同名作品会另建编号文件夹。</p><button class="primary" id="downloadNow">下载剧本</button>',
    );
    $('downloadNow').onclick = () => {
      save();
      dismiss();
    };
  };
  $('tips').onclick = () =>
    dialog(
      '使用说明',
      '<p>点击左侧镜头切换预览。开机镜头插入片头，其余镜头插入选中镜头之后。↑ 和 ↓ 调整顺序，支持撤销。每个镜头的动作随时长等比例变化。</p><p>右侧可以替换文字和本地素材。画面里的路径和网址只供剧情显示。网页和聊天可用半角竖线分隔字段。在「桌面与文件」导入素材，多个镜头可关联同一文件。「角色」设置姓名、头像和好友组。「上一镜窗口」选择保留，或插入「切换已有窗口」指定镜头序号。右侧的「鼠标动作」可以在画面上放置关键点。</p><p>在「界面设置」调整点击声、输入法、OO 形象栏和浏览器。更改中文台词后会自动生成拼音。选定镜头后，在「本镜输入法」中可单独切换或隐藏候选框。</p><p>到「百渡与门户网站」添加搜索、主题列表、回帖或新闻。连续打开网页时，把「上一镜窗口」设为「沿用浏览器」。在万万静听镜头选择「继续播放」可让这几页共用一首歌。</p><p>空格播放或暂停。左右键移动一秒。Ctrl+S 保存剧本。重新打开本页后，用「打开剧本」继续制作。</p><p>请保留docs/index.html 旁的 src 文件夹。当前素材用于学习交流，商业使用前请替换受限素材或取得授权。</p>',
    );
  addEventListener('beforeunload', (e) => {
    if (edited) {
      e.preventDefault();
      e.returnValue = '';
    }
  });
  addEventListener('keydown', (e) => {
    if (modal.open) return;
    if (e.ctrlKey && e.key.toLowerCase() === 's') {
      e.preventDefault();
      save();
      return;
    }
    if (e.target.matches('input,textarea,select')) return;
    if (e.code === 'Space') {
      e.preventDefault();
      play('resume');
    }
    if (e.code === 'ArrowLeft' || e.code === 'ArrowRight') {
      e.preventDefault();
      pause();
      draw(position + (e.code === 'ArrowLeft' ? -1 : 1));
    }
  });
  const shop = XP.install({
    get: () => ({ doc, idx, position }),
    dialog,
    change,
    close: dismiss,
    load,
    report: ok,
    refresh,
    draw,
    pause,
    saveUndo,
    buildProps,
  });
  buildList();
  select(0, false);
})();
