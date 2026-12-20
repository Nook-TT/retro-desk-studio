(() => {
  const {
    $,
    h,
    put,
    q,
    tasks,
    pic,
    show,
    rows,
    stage,
    acts,
    cursor,
    face,
    frac,
    btn,
    box,
    win,
    footer,
    popup,
    typed,
    clamp,
    find,
    member,
    pin,
  } = XP;
  const loginDigits = (s) => Math.trunc(clamp(Number(s.digits) || 0, 0, 30));
  const logTypes = ['dialogue', 'group', 'history'];
  function messages(s) {
    const a = rows(s.text || '');
    return a.map(([who, body, stamp], j) => ({
      who,
      body: body ?? who,
      stamp,
      at: 0.035 + (0.43 * j) / Math.max(1, a.length - 1),
    }));
  }
  const mode = (s) => s.sendMode;
  XP.schedule = (s, i, start) => {
    const emit = (at, kind = 'mouse', key) => XP.cues.push([start + at * s.sec, kind, key]);
    for (const a of s.actions || []) {
      if (a.op === '移动' || a.op === '拖动窗口') continue;
      const contact = a.op === '按住' ? 'down' : a.op === '松开' ? 'up' : 'click';
      XP.cues.push([start + a.at, 'mouse', contact]);
      if (a.op === '双击') XP.cues.push([start + a.at + 0.145, 'mouse']);
    }
    const type = s.type;
    if (!XP.section[type]) return;
    const click = {
      desk: [],
      openFile: [0.17, 0.17 + Math.min(0.21 / s.sec, 0.1)],
      rename: [0.19, 0.53],
      properties: [0.19, 0.53],
      context: [0.19, 0.53],
      drag: [],
      copyFiles: [0.21],
      recycle: [0.19, 0.53, 0.86],
      window: [0.4],
      notify: [0.55],
      dialogue: [0.89],
      group: [0.89],
      capture: [0.82],
      sync: [0.38],
      startXP: [0.12, 0.46],
      shutdown: [0.4],
      power: [],
      saver: [],
      customWeb: [0.89],
      loginQQ: [0.59],
      duSearch: s.searchMode === '输入后搜索' ? [0.55, 0.945] : [],
      duList: [0.94],
      duTopic: s.submitMode === '发表并刷新' && s.replyText ? [0.79] : [],
      newsHub: s.hubMove === '向下浏览' ? [] : [0.94],
      gameHub: s.hubMove === '向下浏览' ? [] : [0.94],
      newsPaper: [],
      draftQQ: [],
    };
    if (!s.actions?.length) {
      const hold = (down, up) => {
        emit(down, 'mouse', 'down');
        emit(up, 'mouse', 'up');
      };
      if (type === 'drag') {
        hold(0.15, 0.36);
        hold(0.48, 0.78);
      }
      if (type === 'capture') hold(0.14, 0.53);
    }
    if (!s.actions?.length && s.notifyMode !== '仅闪烁') for (const at of click[type] || [0.18, 0.74]) emit(at);
    if (['dialogue', 'group'].includes(type)) {
      for (const m of messages(s)) if (m.who !== '我') emit(m.at, 'ping');
    }
    if (['notify', 'shake', 'request', 'offline', 'invite', 'draftQQ'].includes(type)) emit(0.045, 'ping');
    if (type === 'shake') emit(0.35, 'shake');
    if (['copyFiles', 'usb', 'download', 'install', 'balloon', 'sync'].includes(type))
      emit(type === 'usb' || type === 'balloon' ? 0.05 : 0.81, 'done');
    if (type === 'kicked' || s.finish === '卸载失败' || s.dialMode === '错误 691' || s.rarMode === '文件损坏')
      emit(0.54, 'warning');
    if (type === 'power') emit(0.19, 'power');
    if (type === 'offline' && s.delivery === '未送达') emit(0.9, 'warning');
    if (type === 'dialogue' && s.autoReply) emit(0.945, 'ping');
    const seq = {
      cmd: [s.command, 0.09, 0.43],
      loginQQ: ['x'.repeat(loginDigits(s)), 0.15, 0.51],
      logon: ['x'.repeat(clamp(s.digits, 0, 30)), 0.15, 0.51],
      rename: [s.newName, 0.55, 0.84],
      startXP: [s.startMode === '运行' ? s.command : '', 0.55, 0.85],
    };
    if (seq[type]) {
      const [text, a, b] = seq[type];
      Array.from(text).forEach((k, j) => emit(a + ((b - a) * j) / text.length, 'key', 'KeyR'));
    }
  };
  const selectText = (str, key, r = 1) => {
    const i = key ? str.indexOf(key) : -1;
    if (i < 0) return h(str);
    const end = i + Math.ceil(key.length * r);
    return h(str.slice(0, i)) + '<mark>' + h(str.slice(i, end)) + '</mark>' + h(str.slice(end));
  };
  XP.selectText = selectText;
  acts.loginQQ = (s) => {
    // Classic login stays independent of the roster and chat skin.
    const c = XP.project.cast[0],
      title = 'QQ 2006',
      digits = loginDigits(s);
    const b = box(title, null, 333, 226, 111, 'vLogin');
    tasks('qq/qq', title);
    const task = q('#tasks .task.active');
    b.innerHTML =
      '<div class="loginWave">' +
      pic('qq/qq') +
      ' ' +
      title +
      '</div><div class="loginFields"><img src="' +
      face(c) +
      '"><div>帐号：<div class="vInput">' +
      h(c.number) +
      '<span class="loginArrow">▼</span></div><br>密码：<div class="vInput" id="passDots"></div><br>☑ 记住密码　 ☐ 自动登录</div></div><div id="loginBottom"></div>';
    const loginBar = $('loginBottom');
    const controls = '状态　' + h(s.status) + '　　 ' + btn('登 录', true) + '　' + btn('设 置');
    let lastBar;
    return (u) => {
      const done = u >= 0.87;
      show('roster', done);
      show('trayQQ', done);
      show('stage', !done);
      task.classList.toggle('active', !done);
      task.hidden = done;
      // Match the first dot and all subsequent dots to the recorded key presses.
      const count = clamp(Math.floor(((u - 0.15 + 1e-7) * digits) / 0.36) + 1, 0, digits);
      put('passDots', '●'.repeat(count));
      $('passDots').classList.toggle(
        'loginCaret',
        u < 0.59 && (count > 0 || Math.floor(u * s.sec * 2) % 2 === 0),
      );
      const bar = u < 0.59 ? controls : '正在登录　' + '▪ '.repeat((Math.floor(u * 24) % 6) + 1);
      if (bar !== lastBar) {
        loginBar.innerHTML = bar;
        lastBar = bar;
      }
      loginBar.querySelector('.hot')?.classList.toggle('loginPressed', u >= 0.575);
      cursor(u, [
        [0, 384, 352],
        [0.14, 475, 272, 'ibeam'],
        [0.49, 475, 272],
        [0.57, 393, 340],
        [0.59, 393, 340, 'busy'],
        [0.87, 393, 340],
      ]);
    };
  };
  function emoji(s, u) {
    const blink = s.face === '眨眼' || (u * 4) % 1 > 0.84;
    return (
      '<span class="vSmile ' +
      (s.face === '难过' ? 'frown' : '') +
      '" style="transform:rotate(' +
      Math.round(Math.sin(u * 24) * 9) +
      'deg)"><i></i><i style="height:' +
      (blink ? 1 : 5) +
      'px"></i><em style="' +
      (s.face === '惊讶' ? 'border:1px solid;border-radius:50%;width:7px;left:10px;' : '') +
      '"></em></span>'
    );
  }
  function talk(s, i, start) {
    const p = XP.project,
      w = XP.activeWorld,
      who = member(p, s),
      k = s.type,
      group = k === 'group',
      list = messages(s);
    const pal =
      p.cast.find((c) => c.id === s.second) || p.cast.find((c) => c !== who && c !== p.cast[0]) || who;
    const source = find(w, s.source),
      img = XP.image(source) || window.XP_IMAGES['bliss.bmp'];
    XP.qq();
    if (group || k === 'invite') {
      $('im').classList.add('withShow');
      $('im').insertAdjacentHTML('beforeend', '<div id="showSide"></div>');
    }
    const sent = (c, words, at, mine = false) =>
      '<div class="msg ' +
      (mine ? 'mine' : '') +
      '"><div>' +
      h(c) +
      '<span>' +
      h(
        (p.qqStamp === '日期和时间' && !String(at).includes('-') ? w.day + ' ' : '') +
          (typeof at === 'string' ? at : XP.clock(start + at * s.sec)),
      ) +
      '</span></div><p>' +
      words +
      '</p></div>';
    const me = (html, at = 0.89) => sent(p.me, html, at, true);
    const cache = new Map();
    const css = (el, v) => {
      if (cache.get(el) !== v) {
        el.innerHTML = v;
        cache.set(el, v);
      }
    };
    let last = '';
    const crop = [clamp(s.cropX, 0, 780), clamp(s.cropY, 0, 550)];
    crop.push(clamp(s.cropW, 20, 800 - crop[0]), clamp(s.cropH, 20, 570 - crop[1]));
    return (u, t) => {
      const second = k === 'switchQQ' && u > 0.49,
        c = second ? pal : who,
        opened = k !== 'notify' || (u > 0.55 && s.notifyMode !== '仅闪烁'),
        online = k === 'offline' ? u < 0.27 : c.status !== '离线';
      const title = group ? s.title + '　群聊天' : '与 ' + c.name + ' 聊天中',
        flash = !opened && Math.floor(t * 3) % 2 === 0;
      const capture = k === 'capture' && u < 0.63;
      show('im', opened && !capture);
      show('trayMessage', flash);
      show('trayQQ', !flash);
      if (last !== title + opened + flash) {
        last = title + opened + flash;
        put('imTitle', title);
        q('#bio img').src = $('trayMessage').src = group ? window.ART['qq/qq'] : face(c);
        q('.imTop img').src = group ? window.ART['qq/qq'] : face(c);
        const old = [...$('tasks').querySelectorAll('.oldTask')];
        $('tasks').innerHTML =
          XP.task(group ? 'qq/qq' : 'qq/im/icon', title, opened, c) +
          (k === 'switchQQ'
            ? XP.task('qq/im/icon', '与 ' + (second ? who : pal).name + ' 聊天中', false, second ? who : pal)
            : '');
        $('tasks').append(...old);
        $('tasks').firstElementChild.classList.toggle('flash', flash);
        if ($('showSide'))
          $('showSide').innerHTML = group
            ? '<b>群公告</b><article>' +
              h(s.notice) +
              '</article><b>群成员 (' +
              p.cast.length +
              ')</b>' +
              p.cast.map((a) => '<p><img src="' + face(a) + '"> ' + h(a.name) + '</p>').join('')
            : '<b>' +
              '视频会话' +
              '</b><div id="qqPicture"><img src="' +
              face(c) +
              '"></div><center>' +
              h(c.name) +
              '</center>';
      }
      const typing = k === 'draftQQ' && u > 0.18 && u < 0.85;
      put(
        'motto',
        typing
          ? '对方正在输入…'
          : group
            ? s.notice
            : c.name + ' (' + c.number + ')　' + (online ? c.signature : '[离线]'),
      );
      for (const node of [q('#bio img'), q('.imTop img'), q('#tasks .task img')])
        if (node) node.style.filter = online && (group || c.status !== '离线') ? '' : 'grayscale(1)';
      let html = '',
        extra = '',
        input = XP.entries[i](u);
      const send = u >= 0.89 && ['发送', '直接粘贴', undefined].includes(mode(s));
      if (logTypes.includes(k))
        html = list
          .filter((a) => a.at <= u || k === 'history')
          .map((a) =>
            sent(
              a.who === '我' ? p.me : a.who === '好友' ? c.name : a.who,
              selectText(a.body, s.queryText || s.markText, frac(u, 0.66, 0.83)),
              a.stamp || a.at,
              a.who === '我',
            ),
          )
          .join('');
      else if (s.text) html = sent(c.name, h(s.text), 0.04);
      if (k === 'switchQQ' && second) html = sent(c.name, h(s.reply), 0.49);
      if (k === 'face' && u > 0.33) html += me(emoji(s, u), 0.33);
      if (k === 'shake') {
        const d = u > 0.35 && u < 0.64 ? 8 : 0;
        $('im').style.left =
          ($('im').classList.contains('imPortraits') ? 76 : 87) + Math.round(d * Math.sin(t * 87)) + 'px';
        $('im').style.top = 46 + Math.round(d * Math.cos(t * 76)) + 'px';
        if (u > 0.35) html += '<div class="vHint">对方给您发送了一个窗口抖动。</div>';
      }
      if (k === 'sendImage' && u > 0.41) {
        const a = '<img class="sentPicture" src="' + img + '">';
        html += s.direction === '接收' ? sent(c.name, a, 0.41) : me(a, 0.41);
      }
      if (k === 'capture') {
        const [x, y, width, height] = crop,
          r = XP.pointer.drag(u, 0.14, 0.53, width, height);
        if (capture)
          extra =
            '<div class="capScene"><img src="' +
            img +
            '"><div style="left:' +
            x +
            'px;top:' +
            y +
            'px;width:' +
            width * r +
            'px;height:' +
            height * r +
            'px"><span>' +
            Math.round(width * r) +
            ' × ' +
            Math.round(height * r) +
            '</span></div></div>';
        if (u > 0.82)
          html += me(
            '<div class="vCrop" style="width:' +
              width * 0.46 +
              'px;height:' +
              height * 0.46 +
              'px"><img src="' +
              img +
              '" style="left:' +
              -x * 0.46 +
              'px;top:' +
              -y * 0.46 +
              'px"></div>',
            0.82,
          );
      }
      if (k === 'voice')
        html +=
          '<div class="voiceWave">' +
          pic('qq/im/IMBigToolbarQQSQQ') +
          ' ' +
          (u > 0.29 ? '正在通话　' + XP.secs(t - s.sec * 0.29) : '正在等待对方接受…') +
          Array.from(
            { length: 18 },
            (_, j) =>
              '<i style="height:' +
              (u > 0.29 ? 4 + Math.round(17 * Math.abs(Math.sin(j * 7 + t * 11))) : 3) +
              'px"></i>',
          ).join('') +
          '</div>';
      if (k === 'history' && u > 0.19)
        extra = win(
          '消息管理器 - ' + c.name,
          327,
          '<div class="vInput">查找内容　' +
            h(s.queryText) +
            '　　 ' +
            h(s.historyDate) +
            '　　 ' +
            btn('查找') +
            '</div><div class="vList chatRecord">' +
            html +
            '</div>' +
            footer(['上一页', '下一页', '关闭']),
          520,
          90,
          75,
        );
      if (['invite', 'request'].includes(k)) {
        if (u < 0.57)
          extra = popup(
            k === 'invite' ? '视频邀请' : '验证消息',
            c.name + (k === 'invite' ? ' 邀请您进行视频聊天。' : ' 请求添加您为好友。\n附加消息：' + s.text),
            300,
            ['接受', '拒绝'],
          );
        else {
          html +=
            '<div class="vHint">您已' + h(s.answer) + (k === 'invite' ? '视频聊天。' : '好友请求。') + '</div>';
          if (k === 'invite' && s.answer === '接受') XP.useMedia($('qqPicture'), source, t - 0.57 * s.sec);
        }
      }
      if (k === 'kicked' && u > 0.49) extra = popup('滕讯OO', s.text, 897, ['重新登录', '关闭']);
      if (k === 'block') {
        if (u < 0.65)
          extra = popup('滕讯OO', '确定将 ' + c.name + ' ' + s.relation + ' 吗？', 300, ['确定', '取消']);
        else html = '<div class="vHint">已' + h(s.relation) + '</div>';
        const el = q('[data-contact="' + c.id + '"]');
        if (el) el.hidden = u > 0.65 && s.relation !== '重新添加';
      }
      if (send && input) {
        html += me(h(input));
        input = '';
      }
      if (k === 'dialogue' && send && c.status === '离线')
        html += '<div class="vHint">对方不在线，消息将会在对方下次登录时送达。</div>';
      if (k === 'dialogue' && u >= 0.945 && s.autoReply) html += sent(c.name, h(s.autoReply), 0.945);
      if (k === 'offline' && send)
        html +=
          '<div class="vHint">对方已离线，' +
          (s.delivery === '未送达' ? '消息未能发送。' : '已转为离线消息。') +
          '</div>';
      if (!opened) extra = pin(495, 459, '<b>' + h(c.name) + '</b><br>' + h(s.text));
      css($('messages'), html);
      css($('stage'), extra);
      $('logClip').scrollTop = 9999;
      put('typed', input);
      styleCaret(t);
      XP.toggle('send', 'pressed', u > 0.87 && u < 0.91);
      if (k === 'capture')
        cursor(u, [
          [0, 250, 351],
          [0.14, crop[0], crop[1]],
          [0.53, crop[0] + crop[2], crop[1] + crop[3], 'arrow', 'drag'],
          [0.82, 507, 482],
        ]);
      else if (k === 'notify' || k === 'switchQQ')
        cursor(u, [
          [0, 444, 338],
          [0.47, 255, 581],
          [0.57, 255, 581],
          [0.72, 332, 309],
        ]);
      else
        cursor(u, [
          [0, 422, 316],
          [0.34, 385, 420, 'ibeam'],
          [0.74, 347, 416],
          [0.87, $('im').classList.contains('imPortraits') ? 416 : 518, 491],
        ]);
    };
  }
  function styleCaret(t) {
    $('caret').style.opacity = Math.floor(t * 2) % 2 ? 0 : 1;
  }
  for (const k of XP.groups['OO 与通讯']) if (k !== 'loginQQ') acts[k] = talk;
})();
