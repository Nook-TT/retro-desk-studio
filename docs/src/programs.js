(() => {
  const {
    $,
    q,
    h,
    cursor,
    ico,
    pic,
    frac,
    acts,
    box,
    btn,
    tab,
    table,
    meter,
    move,
    rows,
    typed,
    footer,
    stage,
    win,
    popup,
    clamp,
    find,
    secs,
  } = XP;
  const smallIcons = (items) =>
    '<div class="smallBar">' +
    items.map(([n, v]) => '<span>' + ico(n) + ' ' + v + '</span>').join('') +
    '</div>';
  const appMenus = '<div class="menubar">文件(F)　 编辑(E)　 视图(V)　 工具(T)　 帮助(H)</div>';
  const officeBar =
    appMenus +
    '<div class="officeTools">　' +
    [327, 318, 308, 367, 299, 74, 358, 300, 307].map((n) => ico(n)).join('　') +
    '　　↶　 ↷　　100%　▾</div><div class="officeTools">　正文　　　 ▾　　宋体　　　　　 ▾　小四　 ▾　　 <b>B　<i>I</i>　<u>U</u></b>　　 ≡　 ≣　 ≡　　 A ▾</div>';
  const flat = (title, icon = 300, w = 626, x = 74, y = 44, cls = '') =>
    box(title, icon, w, x, y, 'wideApp ' + cls);
  const vid = (src, host, t) => XP.useMedia(host, src, t);
  const bars = (t, n = 36) =>
    Array.from(
      { length: n },
      (_, j) =>
        '<i style="height:' +
        Math.round(3 + Math.abs(Math.sin(t * 6.1 + j * 0.58) * Math.cos(t * 4 + j * 0.3)) * 31) +
        'px"></i>',
    ).join('');
  XP.bars = bars;
  const mail = (s, brand) =>
    '<div class="mailBox"><aside><strong>写 信　　 收 信</strong><p>收件箱 (1)</p>草稿箱<br>已发送<br>已删除<br>垃圾邮件<hr>通讯录<br>邮件搜索<br>我的文件夹</aside><main><header>回复　 回复全部　 转发　 删除　 标记为 ▾　 移动到 ▾</header><div class="letterHead"><b>' +
    h(s.title) +
    '</b><br>发件人：' +
    h(s.author) +
    ' &lt;' +
    h(s.address) +
    '&gt;<br>时　间：' +
    h(XP.activeWorld.day) +
    '　' +
    XP.clock(XP.starts[XP.index]) +
    '<br>收件人：' +
    h(XP.project.me) +
    '</div><article>' +
    h(s.text) +
    '</article><div class="attachment">' +
    ico(308) +
    '　' +
    h(s.file) +
    '　　 <u>下载</u>　<u>另存为</u></div></main></div>';
  XP.mail = mail;
  acts.foxmail = (s) => {
    flat('FozMail 6.0 - ' + s.title, 327, 690, 38).innerHTML =
      appMenus +
      smallIcons([
        [327, '撰写'],
        [318, '收取'],
        [74, '回复'],
        [308, '转发'],
        ['trash', '删除'],
        [299, '查找'],
      ]) +
      mail(s);
    return (u) => move(u, 363, 415);
  };
  for (const type of ['scan', 'rising', 'safe'])
    acts[type] = (s) => {
      const brand = s.title || (type === 'rising' ? '瑞光杀毒软件 2007' : '365 安全管家'),
        b = flat(brand, 367, 600, 85, 60, 'scan ' + type);
      const paths = s.items.split('\n');
      b.innerHTML =
        '<div class="softHeader">' +
        ico(367) +
        ' ' +
        h(brand) +
        '<span>设置　|　在线升级　|　帮助</span></div><div class="scanTabs">　系统状态　　 <b>病毒查杀</b>　　 实时监控　　 隔离区　　　 定时任务</div><div class="scanGrid"><aside><b>▾ 查杀范围</b><p>☑ 我的电脑</p>　☑ 本地磁盘 C:<p>　☑ 本地磁盘 D:</p>　☐ 光盘驱动器<hr>⊙ 快速扫描<p>○ 全盘扫描</p>○ 自定义扫描</aside><main><strong id="scanTitle"></strong><div id="scanPath"></div><div id="scanStats"></div><div class="vList" id="scanRecord"></div></main></div>' +
        footer(['暂停', '停止', '查看报告']);
      if (type === 'rising')
        $('stage').insertAdjacentHTML('beforeend', '<div class="vLion"><div><i>●　●<br>▼</i></div></div>');
      return (u, t) => {
        const r = frac(u, 0.1, 0.91),
          n = Math.floor(r * clamp(s.amount, 0, 9999999)),
          th = Math.floor(clamp(s.threats, 0, 999) * r);
        XP.put('scanTitle', r >= 1 ? '扫描完成' : '正在检查您的计算机…　' + Math.floor(r * 100) + '%');
        XP.put('scanPath', s.path + '\\' + paths[n % paths.length]);
        $('scanStats').innerHTML =
          meter(r) +
          '已扫描对象　 ' +
          n +
          '　　 用时　 ' +
          secs(t) +
          '<br>发现威胁　　 <b style="color:' +
          (th ? '#ce1d0a' : '#008226') +
          '">' +
          th +
          '</b>';
        $('scanRecord').innerHTML = table(
          ['扫描对象', '状态'],
          paths
            .slice(0, Math.ceil(r * paths.length))
            .slice(-4)
            .map((a, j) => [a, j < th ? '已隔离' : '正常']),
        );
        if (type === 'rising')
          q('.vLion').style.transform =
            'translateY(' +
            Math.round(4 * Math.sin(t * 6)) +
            'px) rotate(' +
            Math.round(6 * Math.sin(t * 2)) +
            'deg)';
        move(u, 527, 445);
      };
    };
  acts.customApp = (s) => {
    const b = flat(s.title, 300, 544, 98, 52, 'assistant ' + (s.skin === '浅色' ? 'light' : ''));
    b.innerHTML =
      '<div class="assistTop">＋　新对话　　　│　　 ' +
      h(s.title) +
      '　⌄</div><main></main><footer><span></span><b>' +
      h(s.button) +
      '</b></footer>';
    return (u) => {
      b.querySelector('main').innerHTML =
        u > 0.45
          ? '<p>' +
            h(s.queryText) +
            '</p><article>' +
            h(typed(s.reply, frac(u, 0.52, 0.9))) +
            (u < 0.91 ? '▋' : '') +
            '</article>'
          : '';
      b.querySelector('footer span').textContent =
        u > 0.45 ? '' : XP.entries[XP.index](u) + '│';
      move(u, 561, 450);
    };
  };
  acts.thunder = (s) => {
    const b = flat('迅霆 5 - 下载管理器', 690, 674, 44);
    b.innerHTML =
      appMenus +
      smallIcons([
        [318, '新建'],
        [846, '开始'],
        [300, '暂停'],
        ['trash', '删除'],
        [299, '搜索'],
        [358, '配置'],
      ]) +
      '<div class="thunder"><aside>▾ 我的下载<p>　 正在下载 (1)</p>　 已下载<p>　 垃圾箱</p>▸ 资源分类<hr>　 迅霆在线</aside><main><div></div></main></div>';
    return (u, t) => {
      let r = frac(u, 0.13, 0.94);
      b.querySelector('main div').innerHTML =
        table(
          ['文件名', '大小', '进度', '速度'],
          [[s.file, s.size, Math.floor(100 * r) + '%', r >= 1 ? '完成' : s.speed]],
          0,
        ) +
        '<div class="downBlocks">' +
        Array.from(
          { length: 180 },
          (_, n) => '<i class="' + ((n * 47) % 180 < r * 180 ? 'loadedPart' : '') + '"></i>',
        ).join('') +
        '</div>' +
        tab(['常规', '资源', '文件', '日志'], '常规') +
        '<div class="vPage">保存到　' +
        h(s.path) +
        '<br>已用时间　' +
        secs(t) +
        '　　 剩余时间　' +
        secs(s.sec - t) +
        meter(r) +
        '</div>';
      move(u, 349, 175);
    };
  };
  acts.word = (s) => {
    const b = flat(s.file + ' - MicaSoft Write', 327, 705, 31, 25, 'office');
    b.innerHTML =
      officeBar +
      '<div class="wordDesk"><div class="wordPage"><center>' +
      h(s.title) +
      '</center><article>' +
      h(s.text) +
      '<span></span></article></div></div><div class="menubar">　1 页　 1 节　　　1/1　　　　中文(中国)　　　　　　　　　　　改写</div>';
    return (u) => {
      b.querySelector('article span').textContent = XP.entries[XP.index](u) + '│';
      move(u, 393, 278);
    };
  };
  acts.excel = (s) => {
    const b = flat('MicaSoft Calc - ' + s.file, 358, 705, 31, 25, 'office'),
      r = rows(s.items);
    b.innerHTML =
      officeBar +
      '<div class="vInput">　' +
      h(s.choice) +
      '　　　 ▾　 │　 fx </div><table class="excel"><tr><th></th>' +
      Array.from('ABCDEFG')
        .map((k) => '<th>' + k + '</th>')
        .join('') +
      '</tr>' +
      Array.from(
        { length: 14 },
        (_, j) =>
          '<tr><th>' +
          (j + 1) +
          '</th>' +
          Array.from('ABCDEFG')
            .map((c, i) => '<td data-cell="' + c + (j + 1) + '">' + h(r[j]?.[i]) + '</td>')
            .join('') +
          '</tr>',
      ).join('') +
      '</table><div class="menubar"> ◀　▶　　<b>Sheet1</b>　　 Sheet2　　 Sheet3</div>';
    const sel = [...b.querySelectorAll('td')].find((el) => el.dataset.cell === s.choice.toUpperCase());
    return (u) => {
      sel?.classList.toggle('cellActive', u > 0.35);
      move(u, (sel?.offsetLeft || 139) + 65, (sel?.offsetTop || 80) + 160);
    };
  };
  acts.paint = (s) => {
    const points = s.stroke
      .trim()
      .split(/\s+/)
      .map((pair) => pair.split(',').map((v) => clamp(v, 0, 600)))
      .filter((a) => a.length === 2);
    const color = { 红色: 'red', 黑色: 'black', 蓝色: 'blue', 绿色: 'green' }[s.ink] || 'black';
    const b = flat(s.file + ' - 画图', 307, 673, 39, 36);
    b.innerHTML =
      appMenus +
      '<div class="paintDesk"><aside>☆　▧<br>◩　▣<br>◒　⊕<br>✎　◢<br>∵　A<br>╱　∫<br>□　◇<br>○　▢</aside><main><svg width="555" height="331"><polyline stroke="' +
      color +
      '" stroke-width="2" fill="none"/></svg></main></div><div class="colors">' +
      [
        'black',
        '#888',
        '#8b0000',
        'olive',
        'green',
        'teal',
        'navy',
        'purple',
        'white',
        'silver',
        'red',
        'yellow',
        'lime',
        'cyan',
        'blue',
        'magenta',
      ]
        .map((a) => '<i style="background:' + a + '"></i>')
        .join('') +
      '</div>';
    const img = XP.image(find(XP.activeWorld, s.source));
    if (img) b.querySelector('main').style.backgroundImage = 'url("' + img + '")';
    return (u) => {
      const a = frac(u, 0.16, 0.9) * Math.max(0, points.length - 1),
        idx = Math.floor(a),
        p = points[idx] || [0, 0],
        v = points[idx + 1] || p,
        xy = p.map((n, j) => n + (v[j] - n) * (a - idx));
      b.querySelector('polyline').setAttribute('points', [...points.slice(0, idx + 1), xy].join(' '));
      cursor(u, [[0, 109 + xy[0], 96 + xy[1]]]);
    };
  };

  for (const k of ['storm', 'cameraXP', 'winamp', 'kugou', 'recorder'])
    acts[k] = (s) => {
      const video = ['storm', 'cameraXP'].includes(k),
        classic = k === 'winamp',
        rec = k === 'recorder',
        ku = k === 'kugou';
      const title = {
        storm: '飓风影音',
        cameraXP: s.title,
        winamp: 'Wavamp',
        kugou: 'Kutoo 酷兔音乐',
        recorder: '录音机',
      }[k];
      const b = flat(
        title + (s.file ? ' - ' + s.file : ''),
        video ? 846 : rec ? 214 : 'winamp',
        rec ? 367 : classic ? 386 : 558,
        classic || rec ? 148 : 86,
        rec ? 170 : classic ? 98 : 58,
        'mediaApp ' + k,
      );
      const f = find(XP.activeWorld, s.source);
      if (video)
        b.innerHTML =
          appMenus +
          '<div class="motionWell"></div><div class="movieBottom">　▶　Ⅱ　■　　　 <span></span>　　　 ◀))) ━━━━　　' +
          (k === 'cameraXP' ? '捕获图像' : '全屏') +
          '</div>';
      else if (rec)
        b.innerHTML =
          appMenus +
          '<div class="record"><div>位置：<p></p></div><main></main><div>长度：<br>' +
          XP.secs(s.sec * 0.9) +
          '</div></div><div class="playLine"><b></b></div><center>' +
          ['◀◀', '▶▶', '▶', '■', '●']
            .map((v, j) => btn(v, j === (s.recordMode === '录音' ? 4 : 2)))
            .join(' ') +
          '</center><br>';
      else
        b.innerHTML =
          (ku ? '<div class="kuHead">KUTOO 　　我的音乐　　　音乐搜索　　　歌词</div>' : '') +
          '<div class="ampFace"><div><big></big><div class="bands"></div></div><div><strong>1. ' +
          h(s.author) +
          ' - ' +
          h(s.title) +
          '</strong><p>128 kbps　　44 kHz　　STEREO</p><b>◀◀　▶　Ⅱ　■　▶▶　　　EQ　PL</b></div></div><div class="playLine"><b></b></div><div class="ampList"><b>PLAYLIST　 /　 默认列表</b>' +
          [s.title, ...s.items.split('\n')]
            .map(
              (a, j) =>
                '<p><span>0' + (j + 1) + ' .　' + h(a) + '</span>　' + (j ? '03:45' : secs(s.sec)) + '</p>',
            )
            .join('') +
          '</div>';
      return (u, t) => {
        const r = frac(u, XP.audioAt[k], 1),
          a = r * s.sec * (1 - XP.audioAt[k]);
        if (video) {
          vid(f, b.querySelector('.motionWell'), a);
          b.querySelector('span').textContent = secs(a) + ' / ' + secs(s.sec);
        } else {
          b.querySelector('.playLine b').style.left = 95 * r + '%';
          b.querySelector(rec ? 'p' : 'big').textContent = secs(a);
          b.querySelector(rec ? 'main' : '.bands').innerHTML = bars(a, rec ? 42 : 23);
        }
        move(u, classic ? 230 : 315, rec ? 317 : 415);
      };
    };
  acts.dial = (s) => {
    const b = box('连接 ' + s.title, 'network', 356, 207, 147);
    return (u) => {
      b.innerHTML =
        '<div class="dialTop">' +
        ico('network') +
        '　' +
        h(s.title) +
        '</div>' +
        (u < 0.3
          ? '用户名(U)： <div class="vInput">' +
            h(s.account) +
            '</div><p>密　码(P)： <span class="vInput">●●●●●●●●</span></p>' +
            footer(['连接(C)', '取消'])
          : '<div class="vMessage">' +
            ico(u > 0.66 && s.dialMode !== '连接成功' ? 897 : 300) +
            '　' +
            (u < 0.48
              ? '正在连接 WAN 微型端口 (PPPOE)…'
              : u < 0.66
                ? '正在验证用户名和密码…'
                : s.dialMode === '错误 691'
                  ? '错误 691：用户名或密码无效。'
                  : h(s.dialMode)) +
            '</div>' +
            footer(u > 0.66 ? ['确定'] : ['取消']));
      move(u, 395, 318);
    };
  };
  acts.cafe = (s) => {
    const b = box(s.title + ' - 客户端', 'computer', 352, 290, 164);
    return (u, t) => {
      const n = Math.max(0, s.elapsed * 60 + t),
        price = (n * s.fee) / 3600;
      b.innerHTML =
        '<div class="dialTop">' +
        h(s.station) +
        '　　 临时用户</div><div class="vList">已用时间　　 ' +
        Math.floor(n / 3600) +
        ' 小时 ' +
        secs(n % 3600) +
        '<br>上机费率　　 ' +
        s.fee.toFixed(2) +
        ' 元 / 小时<br>消费金额　　 ' +
        price.toFixed(2) +
        ' 元<hr>帐户余额　　 <b style="color:#c00">' +
        (s.balance - price).toFixed(2) +
        ' 元</b></div>' +
        footer(['呼叫网管', '锁定', '下机']);
      move(u, 476, 367);
    };
  };
})();
