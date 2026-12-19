(() => {
  const { $, h, put, secs, pic, presets, fields, options } = XP;
  const player = $('mix'),
    holder = $('holder'),
    list = $('shotList'),
    panel = $('fields'),
    modal = $('modal'),
    scrub = $('scrub');
  const glyph = {
    transfer: 'im/im/IMBigToolbarSendFile',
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
    chat: 'im/chat',
    music: 'music/note',
    forum: 'xp/896',
    desktop: 'xp/159',
  };
  const groups = {
    文件与媒体: ['computer', 'folder', 'photo', 'video', 'music', 'note'],
    网页: ['baidu', 'tieba', 'zone', 'blog', 'forum'],
    聊天与桌面: ['transfer', 'chat', 'desktop'],
    系统异常: ['error', 'freeze', 'blue'],
  };
  const textFields = ['text', 'files', 'folders', 'results', 'posts', 'comment', 'excerpt', 'typing'];
  const hints = {
    files: '每行一项，用半角竖线分隔。',
    text: '',
    py: '例如 wo 我|jia 家。分词后的汉字需要和现场输入或搜索词一致，留空时逐字上屏。',
    select: '和上方文件名一致时，鼠标会自动定位。',
    offset: '画面与原声同步截取，短视频播完会保持末帧。',
    time: '24 小时制，例如 23:59:00。',
    stamp: '时间部分使用两位时、分、秒。',
  };
  const labels = { time: '片头桌面时间', me: '我的 昵称', friend: '好友昵称', signature: '好友签名' };
  const posFor = {
    baidu: 0.81,
    computer: 0.53,
    video: 0.86,
    blog: 0.74,
    note: 0.94,
    photo: 0.31,
    zone: 0.37,
    chat: 0.75,
  };
  let doc = XP.clean(XP.demo),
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
      past.push({ doc: { ...doc, scenes: doc.scenes.map((s) => ({ ...s })) }, idx });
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
      if (editedKey === 'floor' || editedKey === 'plate' || editedKey === 'highlight') target = 0.94;
      draw(XP.starts[idx] + s.sec * target);
      highlight();
    }
    ok('改动已应用。播放时会自动更新音效。');
  }
  function change(fn) {
    pause();
    saveUndo();
    fn();
    refresh();
  }
  function buildProps() {
    const s = doc.scenes[idx],
      obj = global ? doc : s;
    $('globalTab').classList.toggle('active', global);
    $('thisTab').classList.toggle('active', !global);
    panel.innerHTML =
      '<div class="propHeading">' +
      pic(global ? 'xp/300' : glyph[s.type]) +
      '<b>' +
      (global ? '全片设置' : presets[s.type].caption) +
      '</b></div>';
    const keys = global
      ? Object.keys(labels)
      : [
          'caption',
          'sec',
          ...Object.keys(presets[s.type]).filter((k) => !['caption', 'sec'].includes(k)),
        ];
    for (const k of keys) {
      const label = document.createElement('label'),
        v = obj[k];
      const title =
        k === 'text' && s.type === 'chat'
          ? '每行填写 我或好友 | 消息'
          : k === 'comment' && s.type === 'blog'
            ? '每行填写 昵称 | 回复'
            : fields[k] || labels[k];
      if (k === 'media') {
        const accept = {
          photo: '.png,.jpg,.jpeg,.webp',
          video: '.mp4,.webm',
          music: '.mp3,.wav,.ogg,.m4a',
        }[s.type];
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
      const control = options[k]
        ? '<select>' + options[k].map((n) => '<option>' + h(n) + '</option>').join('') + '</select>'
        : textFields.includes(k)
          ? '<textarea rows="' +
            Math.max(3, Math.min(10, v.split('\n').length + Math.ceil(v.length / 29))) +
            '"></textarea>'
          : '<input type="' + type + '"' + (type === 'number' ? ' step="0.1"' : '') + '>';
      label.innerHTML =
        '<span>' +
        h(title) +
        '</span>' +
        control +
        (hints[k] ? '<small>' + h(hints[k]) + '</small>' : '');
      const el = label.children[1];
      el.value = v;
      el.dataset.key = k;
      el.oninput = () => {
        let value = el.value;
        if (type === 'number') {
          if (!value || !isFinite(+value)) {
            failure(Error('请输入数字。'));
            return;
          }
          value = +value;
          const limits = {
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
        obj[k] = value;
        if (k === 'typing' || k === 'query') {
          s.py = '';
          panel.querySelector('[data-key=py]').value = '';
        }
        refresh(false, k);
      };
      el.onfocus = pause;
      el.onblur = () => {
        lastEdit = '';
        if (String(el.value) !== String(obj[k])) el.value = obj[k];
      };
      panel.append(label);
      if (k === 'sec') panel.append(document.createElement('hr'));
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
    put('dialogTitle', title);
    $('dialogContent').innerHTML = html;
    modal.showModal();
  }
  $('cancel').onclick = dismiss;
  $('addScene').onclick = () => {
    dialog(
      '添加到当前镜头之后',
      Object.entries(groups)
        .map(
          ([group, types]) =>
            '<h4>' +
            group +
            '</h4><div class="choices">' +
            types
              .map(
                (t) =>
                  '<button data-kind="' + t + '">' + pic(glyph[t]) + presets[t].caption + '</button>',
              )
              .join('') +
            '</div>',
        )
        .join(''),
    );
    modal.querySelectorAll('[data-kind]').forEach(
      (el) =>
        (el.onclick = () => {
          dismiss();
          change(() => doc.scenes.splice(++idx, 0, XP.make(el.dataset.kind)));
        }),
    );
  };
  $('copy').onclick = () =>
    change(() => {
      const s = doc.scenes[idx];
      doc.scenes.splice(++idx, 0, { ...s, caption: s.caption + ' 副本' });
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
  $('newDoc').onclick = () => load({ ...XP.demo, title: '新一集', scenes: [XP.make('desktop')] }, true);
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
      '<p>1　保存当前剧本，图片、音频和视频素材会一起写入 JSON。</p><p>2　下载工程到本地并按 README 安装渲染环境。Windows 可把 JSON 拖到 <b>export.cmd</b> 上，其他系统请运行 <b>npm run render -- 剧本.json</b>。</p><p>3　在 <b>项目目录 → output</b> 中找到 MP4、可离线播放的网页和剧本。同名作品会另建编号文件夹。</p><button class="primary" id="downloadNow">下载剧本</button>',
    );
    $('downloadNow').onclick = () => {
      save();
      dismiss();
    };
  };
  $('tips').onclick = () =>
    dialog(
      '使用说明',
      '<p>点击左侧镜头切换预览。添加的镜头会插入选中镜头之后。↑ 和 ↓ 调整顺序，支持撤销。每个镜头的动作随时长等比例变化。</p><p>右侧可以替换文字和本地素材。画面里的路径和网址只供剧情显示。网页和聊天可用半角竖线分隔字段。不同镜头的文件名、链接、门牌等细节需要分别填写。</p><p>空格播放或暂停。左右键移动一秒。Ctrl+S 保存剧本。重新打开本页后，用「打开剧本」继续制作。</p><p>Retro Desk Studio · MIT 许可。请使用有权分享的图片与音频。项目文件会包含所选素材和文件名，分享前请检查。</p>',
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
  $('projectName').value = doc.title;
  buildList();
  select(0, false);
})();
