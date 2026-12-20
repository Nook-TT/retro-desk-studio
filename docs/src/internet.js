(() => {
  const {
    $,
    q,
    h,
    ico,
    pic,
    rows,
    acts,
    frac,
    cursor,
    tab,
    btn,
    win,
    footer,
    meter,
    table,
    find,
    selectText,
    clamp,
  } = XP;
  const nav = '<div class="oldNav">首页　 新闻　 网页　 贴吧　 知道　 MP3　 图片　 视频　 更多 »</div>';
  const mast = (logo, names, cls = '') =>
    '<div class="portHead ' + cls + '"><strong>' + logo + '</strong><span>' + names + '</span></div>';
  const post = (s, cls) =>
    '<div class="board ' +
    cls +
    '"><div class="boardLink">社区首页　›　同学录　›　' +
    h(s.title) +
    '　　[ 只看楼主 ]　[ 回复 ]</div><h2>' +
    h(s.title) +
    '</h2>' +
    [s.text, s.comment]
      .map(
        (v, i) =>
          '<section><aside>' +
          pic('qq/avatar/' + (i ? 54 : 45)) +
          '<p>' +
          h(i ? XP.project.friend : s.author) +
          '</p>' +
          (i ? '普通会员' : '楼主') +
          '</aside><article><small>' +
          (i + 1) +
          ' 楼　　 发表于 ' +
          h(XP.activeWorld.day) +
          '　' +
          XP.clock(XP.starts[XP.index] + i) +
          '</small><p>' +
          h(v) +
          '</p><footer>引用　回复　收藏　举报</footer></article></section>',
      )
      .join('') +
    '</div>';
  const search = (s, mode) =>
    '<div class="oldSearch">' +
    XP.portalLogo(s.brandName || '百渡') +
    '<main>' +
    nav +
    '<div class="vInput">' +
    h(s.queryText) +
    '</div> ' +
    btn((s.brandName || '百渡') + '一下') +
    '　<u>高级搜索</u></main></div><div class="oldNav">' +
    mode +
    '　　　搜索结果　　共有约 1,280 个结果</div>';
  function gallery(s) {
    const w = XP.activeWorld,
      f = find(w, s.source),
      files = w.files.filter(
        (a) => a.kind === 'image' && !a.trash && (!f || f.id === a.id || f.id === a.parent),
      );
    if (!files.length) files.push({ name: s.title || s.queryText || '我的相片', kind: 'image' });
    return (
      '<div class="webGallery">' +
      files
        .map(
          (a, i) =>
            '<center><img src="' +
            XP.image(a) +
            '"><br><u>' +
            h(a.name) +
            '</u><br><small>' +
            h(a.date || w.day) +
            '</small></center>',
        )
        .join('') +
      '</div>'
    );
  }
  function layout(s) {
    const k = s.type,
      t = h(s.title),
      a = h(s.author),
      site = h(s.site);
    const space = mast(a + ' 的空间', '主页　　日志　　相册　　音乐　　留言板　　个人档', 'qwall');
    switch (k) {
      case 'hao':
        return (
          '<div class="hao"><div><strong>hao<span>321</span></strong>　网址之家　　设为首页　　添加收藏　　 ' +
          h(XP.activeWorld.day) +
          '</div>' +
          search(s, '网页') +
          '<center>常用查询　 天气预报　 列车时刻　 邮政编码　 实用工具　 在线翻译</center><section><aside>名站导航<br>音乐　游戏<br>电影　小说<br>新闻　军事<br>图片　动漫<br>邮箱　聊天<br>论坛　交友</aside><main>' +
          rows(s.items)
            .map((r) => '<p>' + r.map((n) => '<u>' + h(n) + '</u>').join('') + '</p>')
            .join('') +
          '</main></section></div>'
        );
      case 'zhidao':
        return (
          search({ ...s, queryText: s.title }, h(s.brandName || '百渡') + '知道　&gt;　电脑 / 网络') +
          '<div class="answerBox"><b>已解决问题</b><h3>' +
          t +
          '</h3>悬赏分：10　　提问者：<u>' +
          a +
          '</u><p>' +
          h(s.text) +
          '</p><hr><b>最佳答案</b><article>' +
          h(s.comment) +
          '</article>回答者：<u>' +
          h(XP.project.friend) +
          '</u>　　采纳率 72%</div>'
        );
      case 'images':
        return search(s, '图片') + gallery(s);
      case 'mpsearch':
        return (
          search(s, 'MP3') +
          '<div class="mpHits">' +
          table(
            ['歌曲名', '歌手', '大小', '试听', '歌词'],
            rows(s.items).map((r) => [...r, '▶ 试听', 'LRC']),
            0,
          ) +
          '<div id="listen"></div></div>'
        );
      case 'tianya':
        return mast('天崖社区', '天崖杂谈　　情感天地　　娱乐八卦　　城市社区', 'ty') + post(s, 'ty');
      case 'mop':
        return mast('mow! 喵扑', '大杂烩　　贴贴　　喵扑社区　　 热帖推荐　　登录', 'mp') + post(s, 'mp');
      case 'xiaonei':
        return (
          mast('校里网', '首页　　个人主页　　好友　　网络　　站内信', 'school') +
          '<div class="campus"><aside>' +
          pic('qq/avatar/45') +
          '<b>' +
          a +
          '</b><p>' +
          h(s.school) +
          '</p>我的主页<br>我的好友<br>我的相册<br>我的日志</aside><main><h3>新鲜事</h3><u>' +
          a +
          '</u> 发表了一篇日志<h2>' +
          t +
          '</h2><p>' +
          h(s.text) +
          '</p><div>' +
          pic('qq/avatar/54') +
          '　' +
          h(XP.project.friend) +
          '　' +
          h(s.comment) +
          '</div></main></div>'
        );
      case 'wall':
        return (
          space +
          '<div class="qbody"><aside>最近访客<p>' +
          h(s.visitors) +
          '</p><hr>♫ 背景音乐<br>◀　Ⅱ　▶</aside><main><h3>留言板　　给我留言</h3>' +
          rows(s.items)
            .map(
              ([n, v], i) =>
                '<article>' +
                pic('qq/avatar/' + [45, 54, 7, 40][i % 4]) +
                ' <b>' +
                h(n) +
                '</b>　 ' +
                h(v) +
                '<br><small>' +
                h(XP.activeWorld.day) +
                '　　 [回复]</small></article>',
            )
            .join('') +
          '</main></div>'
        );
      case 'album':
        return space + '<div class="albumTitle">我的相册　»　' + t + '　　　[ 幻灯片播放 ]</div>' + gallery(s);
      case 'qqmail':
      case 'netease':
        return (
          mast(
            k === 'qqmail' ? 'OO 邮箱' : '网意 166 邮箱',
            '邮箱首页　　 通讯录　　 设置　　 帮助　　 退出',
            k,
          ) + XP.mail(s)
        );
      case 'youku':
        return (
          mast(
            s.brand === '悠酷' ? '<i>YOO</i>KU 悠酷' : '土逗网',
            '首页　　 视频　　 专辑　　 频道　　　　上传视频',
            'tube',
          ) +
          '<div class="tubeVideo"><main><b>' +
          t +
          '</b><div class="webVideo"></div><footer>▶　 ━━━━━━━━━━━━━━　　 <span></span>　◀)))　□</footer></main><aside>上传者　<u>' +
          a +
          '</u><hr>播放　1,362 次<p>收藏到专辑　分享</p><hr>相关视频<p>' +
          t +
          '（上）</p><p>' +
          t +
          '（下）</p></aside></div>'
        );
      case 'favorites':
        return (
          '<div class="vFavorites"><aside><b>' +
          site +
          '　×</b><h4>' +
          h(s.listMode) +
          '　 ▾</h4>' +
          rows(s.items)
            .map(([n, v]) => '<p>' + ico('ie') + ' ' + h(n) + '</p>')
            .join('') +
          '</aside><article><h3>' +
          h(s.listMode) +
          '</h3>' +
          rows(s.items)
            .map(([n, v]) => '<p><u>' + h(n) + '</u>　' + h(v) + '</p>')
            .join('') +
          '</article></div>'
        );
      case 'notfound':
        return (
          '<div class="badWeb"><h2>' +
          ico(896) +
          '　无法显示网页</h2><p>' +
          h(s.text) +
          '</p><hr>请尝试以下操作：<ul><li>单击 <u>刷新</u> 按钮，或稍后重试。</li><li>如果您已经在地址栏中键入该网页的地址，请确认其拼写正确。</li><li>单击 <u>后退</u> 按钮，尝试其他链接。</li></ul><b>' +
          h(s.errorCode) +
          '</b><br>Internet Voyager</div>'
        );
      case 'download':
        return (
          '<div class="badWeb"><h2>' +
          site +
          '</h2><p>如果下载没有自动开始，请单击此处 <u>' +
          h(s.file) +
          '</u>。</p></div>'
        );
      case 'customWeb': {
        const img = XP.image(find(XP.activeWorld, s.source));
        return img
          ? '<img class="webCapture" src="' + img + '">'
          : '<div class="badWeb"><h2>' + site + '</h2><p>' + h(s.text) + '</p></div>';
      }
    }
  }
  for (const k of XP.groups['怀旧网页 · IV 6'])
    acts[k] = (s) => {
      XP.browserBase(s.site, s.url);
      const el = $('site');
      el.className = 'web periodPage';
      el.innerHTML = layout(s);
      const f = find(XP.activeWorld, s.source);
      const originals = s.markText
        ? [...el.querySelectorAll('article p, .answerBox article, .badWeb p, .board h2, td, .campus p, u')]
            .map((n) => [n, n.textContent])
            .filter(([n, v]) => !n.children.length && v.includes(s.markText))
        : [];
      return (u, t) => {
        XP.browserLoad(XP.project.webLoad === '直接显示' ? 1 : u, 0, 0.083);
        if (k === 'hao') q('#site .vInput').textContent = XP.entries[XP.index](u) + (u < 0.49 ? '│' : '');
        if (k === 'customWeb') {
          const view = q('.ieBody').clientHeight,
            max = Math.max(0, el.offsetHeight - view);
          const pos = clamp(s.scrollPx, 0, max) * frac(u, 0.22, 0.78);
          el.style.transform = 'translateY(-' + pos + 'px)';
          const size = Math.max(19, ((view - 32) * view) / (max + view));
          $('webThumb').style.cssText =
            'height:' + size + 'px;top:' + (16 + ((view - 32 - size) * pos) / (max || 1)) + 'px';
        } else XP.browserScroll(u, 0.55, 0.88);
        if (k === 'mpsearch')
          $('listen').innerHTML =
            u < 0.45
              ? ''
              : win(
                  '在线试听',
                  846,
                  '♫ ' +
                    h(s.queryText) +
                    '　　' +
                    XP.secs(t - s.sec * 0.45) +
                    meter(frac(u, 0.45, 1)) +
                    '◀◀　Ⅱ　■　▶▶',
                  284,
                  176,
                  201,
                );
        if (k === 'youku') {
          const pos = Math.max(0, t - s.sec * 0.18);
          XP.useMedia(q('.webVideo'), f, pos);
          q('.tubeVideo footer span').textContent = XP.secs(pos);
        }
        if (k === 'download') stageDownload(s, u);
        if (k === 'favorites' && u > 0.66) XP.put('href', rows(s.items)[0]?.[1] || s.url);
        else XP.put('href', s.url);
        for (const [n, v] of originals) n.innerHTML = selectText(v, s.markText, frac(u, 0.66, 0.84));
        cursor(u, [
          [0, 211, 187],
          [0.24, 413, 255],
          [0.4, 728, 327],
          [0.72, 728, 428],
          [0.86, s.clickX ?? 331, s.clickY ?? 284, 'finger'],
        ]);
      };
    };
  function stageDownload(s, u) {
    XP.stage(
      u < 0.24
        ? win(
            '文件下载',
            896,
            '<p>您想打开或保存此文件吗？</p>' +
              ico(318) +
              '　' +
              h(s.file) +
              '　(' +
              h(s.size) +
              ')<p>源：' +
              h(s.url) +
              '</p>' +
              footer(['打开', '保存', '取消']),
            376,
            209,
            178,
          )
        : win(
            u >= 0.91 ? '下载完毕' : '正在下载 ' + s.file,
            896,
            h(s.file) +
              '　' +
              h(s.size) +
              meter(frac(u, 0.24, 0.91)) +
              '下载到： ' +
              h(s.path) +
              '<br>传输速度： ' +
              h(s.speed) +
              footer(u >= 0.91 ? ['打开', '打开文件夹', '关闭'] : ['取消']),
            392,
            193,
            188,
          ),
    );
  }
})();
