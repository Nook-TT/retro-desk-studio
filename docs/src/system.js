(() => {
  const {
    $,
    q,
    h,
    ico,
    pic,
    acts,
    tasks,
    stage,
    win,
    box,
    btn,
    tab,
    meter,
    footer,
    table,
    typed,
    move,
    cursor,
    frac,
    rows,
    show,
    clamp,
    face,
  } = XP;
  acts.startXP = (s) => {
    tasks(null);
    const left = [
      ['ie', 'Internet Voyager'],
      [327, '电子邮件'],
      [846, 'Windesk Media Player'],
      [307, '画图'],
      [327, '记事本'],
      [300, '计算器'],
      [318, '所有程序　　　 ▸'],
    ];
    const right = [
      ['documents', '我的文档'],
      [327, '我最近的文档　▸'],
      [307, '图片收藏'],
      [846, '我的音乐'],
      ['computer', '我的电脑'],
      [358, '控制面板'],
      [367, '打印机和传真'],
      [300, '帮助和支持'],
      [299, '搜索'],
      [74, '运行…'],
    ];
    const menu =
      '<div class="startPane"><header><img src="' +
      face(XP.project.cast[0]) +
      '"> ' +
      h(XP.project.me) +
      '</header><main>' +
      [left, right]
        .map(
          (list, i) =>
            '<section>' +
            list
              .map(
                ([id, n], j) =>
                  '<div class="' +
                  ((s.startMode === '运行' && n === '运行…') || n.startsWith(s.startMode) ? 'chosen' : '') +
                  '">' +
                  ico(id) +
                  n +
                  '</div>',
              )
              .join('') +
            '</section>',
        )
        .join('') +
      '</main><footer>注销(L)　　' +
      ico('windows-off') +
      ' 关闭计算机(U)</footer></div>';
    return (u) => {
      stage(
        u < 0.12
          ? ''
          : u < 0.47
            ? menu
            : s.startMode === '运行'
              ? win(
                  '运行',
                  74,
                  '<div class="vMessage">' +
                    ico(74) +
                    '<span>请输入程序、文件夹、文档或 Internet 资源的名称，Windesk 将为您打开它。</span></div>打开(O)：　<span class="vInput">' +
                    h(typed(s.command, frac(u, 0.55, 0.85))) +
                    '│</span>' +
                    footer(['确定', '取消', '浏览(B)…']),
                  398,
                  9,
                  371,
                )
              : menu +
                '<div class="contextBox" style="left:' +
                (s.startMode === '所有程序' ? 188 : 369) +
                'px;top:' +
                (s.startMode === '所有程序' ? 318 : 242) +
                'px">' +
                (s.startMode === '所有程序'
                  ? ['附件　　▸', '启动　　▸', '游戏　　▸', 'Windesk Update', 'Internet Voyager']
                  : s.items.split('\n')
                )
                  .map((a) => '<div>' + ico(318) + ' ' + h(a) + '</div>')
                  .join('') +
                '</div>',
      );
      cursor(u, [
        [0, 330, 411],
        [0.12, 45, 583],
        [0.22, 45, 583],
        [0.43, s.startMode === '所有程序' ? 143 : 298, s.startMode === '我最近的文档' ? 247 : 507],
        [0.83, 205, 481],
      ]);
    };
  };
  acts.control = (s) => {
    const b = box(s.panelMode === '分类视图' ? '控制面板' : '添加或删除程序', 358, 642, 50, 54, 'wideApp');
    b.innerHTML =
      '<div class="controlPane"><aside>控制面板<p>切换到经典视图</p><hr>请参阅<p>Windesk Update</p><p>帮助和支持</p></aside><main>' +
      (s.panelMode === '分类视图'
        ? '<h2>请选择一个类别</h2><div class="catPanel">' +
          [
            '外观和主题',
            '网络和 Internet 连接',
            '添加或删除程序',
            '声音、语音和音频设备',
            '性能和维护',
            '打印机和其他硬件',
            '用户帐户',
            '日期、时间、语言和区域设置',
          ]
            .map((n, i) => '<div>' + ico([307, 'network', 367, 214, 300, 358, 74, 159][i]) + ' ' + n + '</div>')
            .join('') +
          '</div>'
        : '<b>当前安装的程序：　　　　　　　　　 排列方式：名称 ▾</b><div class="vList">' +
          rows(s.items)
            .map(
              ([n, z], j) =>
                '<div class="installed ' +
                (j ? '' : 'chosen') +
                '">' +
                ico([327, 367, 846, 318][j % 4]) +
                ' ' +
                h(n) +
                '<span>大小　' +
                h(z) +
                '</span>' +
                (j ? '' : '<p>上次使用时间　' + h(XP.activeWorld.day) + '　　' + btn('更改/删除') + '</p>') +
                '</div>',
            )
            .join('') +
          '</div>') +
      '</main></div>';
    return (u) => move(u, 525, 223);
  };
  acts.manager = (s) => {
    const b = box('Windesk 任务管理器', 300, 449, 152, 51),
      list = rows(s.items);
    b.innerHTML =
      '<div class="menubar">文件(F)　选项(O)　查看(V)　关机(U)　帮助(H)</div>' +
      tab(['应用程序', '进程', '性能', '联网', '用户'], '进程') +
      '<div class="vPage"><div class="vList tall">' +
      table(
        ['映像名称', '用户名', 'CPU', '内存使用'],
        list.map(([n, c, m]) => [n, n === 'svchost.exe' ? 'SYSTEM' : XP.project.me, c, m]),
        list.findIndex((r) => r[0] === s.choice),
      ) +
      '</div>☐ 显示所有用户的进程　　' +
      btn('结束进程(E)') +
      '</div><span></span>';
    return (u, t) => {
      b.lastChild.textContent =
        '进程数：' +
        list.length +
        '　　 CPU 使用：' +
        Math.floor(clamp(s.usage + Math.sin(t * 3) * 2, 0, 100)) +
        '%　　 提交更改：317M / 1250M';
      move(u, 446, 440);
    };
  };
  acts.cmd = (s) => {
    const b = box('C:\\WINDESK\\system32\\cmd.exe', 229, 637, 76, 73, 'wideApp');
    return (u, t) => {
      b.innerHTML =
        '<div class="consoleXP">MicaSoft Windesk XP [版本 5.1.2600]\n(C) 版权所有 1985-2001 MicaSoft Studio\n\n' +
        h(s.path) +
        '&gt;' +
        h(typed(s.command, frac(u, 0.09, 0.43))) +
        (u > 0.51 ? '\n' + h(typed(s.text, frac(u, 0.51, 0.75))) : '') +
        (u >= 0.76 ? '\n\n' + h(s.path) + '&gt;' : '') +
        (Math.floor(t * 2) % 2 ? '_' : '') +
        '</div>';
      move(u, 541, 362);
    };
  };
  function datePanel(day, time) {
    const match = /^(\d{4})-(\d\d)-(\d\d)$/.exec(day) || ['', '2007', '06', '18'];
    const [, yy, mm, dd] = match,
      first = new Date(+yy, +mm - 1, 1).getDay(),
      total = new Date(+yy, +mm, 0).getDate();
    const [a, b, c] = time.split(':').map(Number);
    const clock =
      '<div class="analog">' +
      Array.from({ length: 60 }, (_, i) => '<i style="transform:rotate(' + i * 6 + 'deg)"></i>').join('') +
      [30 * a + b * 0.5, b * 6, c * 6]
        .map(
          (v, j) =>
            '<span style="height:' + [30, 45, 49][j] + 'px;transform:rotate(' + (v || 0) + 'deg)"></span>',
        )
        .join('') +
      '</div>';
    return (
      '<div class="vCal"><fieldset><legend>日期(D)</legend><span class="vInput">' +
      mm +
      '月　 ▾　　 ' +
      yy +
      '　▴</span><div class="days">' +
      Array.from('日一二三四五六')
        .map((v) => '<b>' + v + '</b>')
        .join('') +
      Array.from(
        { length: 42 },
        (_, i) =>
          '<div class="' +
          (i - first + 1 === +dd ? 'chosen' : '') +
          '">' +
          (i >= first && i < first + total ? i - first + 1 : '') +
          '</div>',
      ).join('') +
      '</div></fieldset><fieldset><legend>时间(T)</legend>' +
      clock +
      '<center class="vInput">' +
      h(time) +
      '　↕</center></fieldset></div><p>当前时区：　中国标准时间</p>'
    );
  }
  for (const k of ['calendar', 'sync'])
    acts[k] = (s, i, start) => {
      const b = box('日期和时间 属性', 159, 438, 172, 79, 'vProps');
      const t = tab(['日期和时间', '时区', 'Internet 时间'], k === 'sync' ? 'Internet 时间' : '日期和时间');
      return (u, time) => {
        const now = XP.clock(start + time);
        b.innerHTML =
          t +
          '<div class="vPage">' +
          (k === 'sync'
            ? '<p>☑ 自动与 Internet 时间服务器同步(S)</p><p>服务器(E)：</p><span class="vInput">' +
              h(s.server) +
              '　　 ▾</span>　' +
              btn('立即更新(U)', u > 0.38 && u < 0.72) +
              '<hr><p>' +
              h(
                u < 0.38
                  ? '下次同步时间：' + XP.activeWorld.day
                  : u < 0.74
                    ? '正在与 ' + s.server + ' 进行同步…'
                    : s.syncResult === '成功'
                      ? '时钟在 ' + now + ' 与 ' + s.server + ' 同步成功。'
                      : 'Windesk 在与 ' + s.server + ' 同步时出错。',
              ) +
              '</p><p>只有当您的计算机连接到 Internet 时，才能进行同步。</p>'
            : datePanel(u > 0.45 ? s.day : XP.activeWorld.day, now)) +
          '</div>' +
          footer();
        move(u, k === 'sync' ? 501 : 467, k === 'sync' ? 219 : 315);
      };
    };
  acts.users = (s) => {
    box('用户帐户', 358, 590, 89, 58, 'wideApp').innerHTML =
      '<div class="usersPane"><h2>挑选一项任务...</h2>➜　更改帐户<p>➜　创建一个新帐户</p>➜　更改用户登录或注销的方式<hr><h2>或挑选一个帐户做更改</h2>' +
      [s.account, ...s.items.split('\n')]
        .map(
          (n, i) =>
            '<span>' +
            pic('qq/avatar/' + XP.avatars[i % XP.avatars.length]) +
            '<b>' +
            h(n) +
            '</b><br>' +
            (i ? '受限帐户' : '计算机管理员') +
            '</span>',
        )
        .join('') +
      '</div>';
    return (u) => move(u, 245, 330);
  };
  for (const k of ['install', 'uninstall'])
    acts[k] = (s) => {
      const del = k === 'uninstall',
        verb = del ? '卸载' : '安装';
      const b = box(s.title + ' ' + verb + '向导', 300, 500, 121, 104, 'wideApp');
      return (u) => {
        const r = frac(u, 0.26, 0.8);
        b.innerHTML =
          '<div class="wizard">' +
          ico(300) +
          '<main><h2>' +
          h(
            u < 0.26
              ? '欢迎使用 ' + s.title + ' ' + verb + '向导'
              : r < 1
                ? '正在' + verb + ' ' + s.title
                : del
                  ? s.finish
                  : '安装完成',
          ) +
          '</h2><p>' +
          h(
            u < 0.26
              ? '向导会指导您完成 ' + s.title + ' 的' + verb + '。'
              : r === 1
                ? del && s.finish === '卸载失败'
                  ? s.text
                  : '单击“完成”退出向导。'
                : del
                  ? '正在删除程序组件…'
                  : s.path + '\\' + s.file,
          ) +
          '</p>' +
          (r > 0 && r < 1 ? meter(r) : '') +
          '</main></div>' +
          footer(r === 1 ? ['完成'] : ['< 上一步', '下一步 >', '取消']);
        move(u, 483, 418);
      };
    };
  acts.balloon = (s) => {
    tasks(null);
    return (u) => {
      stage(u > 0.09 ? XP.pin(502, 455, '<b>' + h(s.title) + '</b><br>' + h(s.text)) : '');
      move(u, 668, 576);
    };
  };
  const cover = (html, cursor = false) => {
    stage(html);
    for (const id of ['icons', 'taskbar', 'roster']) show(id, false);
    show('cursor', cursor);
  };
  acts.logon = (s) => {
    tasks(null);
    return (u) => {
      if (u > 0.91) {
        stage('');
        show('icons', true);
        show('taskbar', true);
        show('cursor', true);
        return;
      }
      cover(
        '<div id="bootWelcome">' +
          (u > 0.65
            ? '<span>欢迎使用</span>'
            : '<div class="userLogin"><main>' +
              ico('windows-off') +
              ' Windesk <em>xp</em><p>要开始，请单击您的用户名</p></main><article><img src="' +
              face(XP.project.cast[0]) +
              '"> ' +
              h(s.account) +
              '<div class="vInput">' +
              '●'.repeat(clamp(frac(u, 0.15, 0.51) * s.digits, 0, 24)) +
              ' │</div></article></div>') +
          '</div>',
        true,
      );
      move(u, 586, 327);
    };
  };
  acts.shutdown = (s) => {
    tasks(null);
    return (u) => {
      for (const id of ['icons', 'taskbar', 'cursor']) show(id, u < 0.45);
      show('roster', u < 0.45 && XP.activeWorld.roster);
      $('desk').classList.toggle('dimmed', u < 0.43);
      stage(
        u < 0.45
          ? '<div class="exitXP"><header>关闭计算机 ' +
              ico('windows-off') +
              '</header><main>' +
              ['待机', '关闭', '重新启动']
                .map(
                  (a, j) =>
                    '<div class="' +
                    (s.shutdownMode === a ? 'on' : '') +
                    '"><b>' +
                    ['☾', '⏻', '↻'][j] +
                    '</b>' +
                    a +
                    '</div>',
                )
                .join('') +
              '</main><footer>' +
              btn('取消') +
              '</footer></div>'
          : u < 0.82
            ? '<div id="bootWelcome"><span style="font-size:30px">' +
              (s.shutdownMode === '待机' ? '正在准备待机…' : 'Windesk 正在关机…') +
              '</span></div>'
            : '<div class="blackout">' +
              (s.shutdownMode === '重新启动' && u > 0.89 ? pic('xp/boot') : '') +
              '</div>',
      );
      move(u, s.shutdownMode === '待机' ? 302 : s.shutdownMode === '重新启动' ? 501 : 399, 277);
    };
  };
  acts.power = (s) => {
    tasks(null);
    return (u) => {
      const off = u > 0.19;
      show('taskbar', !off);
      show('cursor', !off);
      stage(
        off
          ? '<div class="blackout">' + (u > 0.63 && s.powerMode === '恢复供电' ? pic('xp/boot') : '') + '</div>'
          : '',
      );
      move(u);
    };
  };
  acts.saver = (s) => {
    tasks(null);
    return (u, t) => {
      const x = 285 + 256 * Math.sin(t * 0.89),
        y = 260 + 212 * Math.cos(t * 1.08);
      cover(
        '<div class="blackout">' +
          (s.saverMode === '星空'
            ? Array.from({ length: 110 }, (_, i) => {
                const r = (t * 0.47 + i * 0.17) % 1;
                return (
                  '<i style="left:' +
                  (400 + Math.cos(7 * i) * r * r * 542) +
                  'px;top:' +
                  (300 + Math.sin(7 * i) * r * r * 408) +
                  'px;opacity:' +
                  r +
                  '"></i>'
                );
              }).join('')
            : '<div class="saverName" style="left:' +
              x +
              'px;top:' +
              y +
              'px;transform:perspective(260px) rotateY(' +
              (s.saverMode === '三维文字' ? t * 62 : 0) +
              'deg)">' +
              (s.saverMode === '三维文字' ? h(s.text) : ico('windows-off') + ' Windesk <em>xp</em>') +
              '</div>') +
          '</div>',
      );
    };
  };
})();
