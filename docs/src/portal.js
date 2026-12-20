// Period web pages. Addresses and hyperlinks are rendered as text, never fetched.
(() => {
  const { $, q, put, h, acts, cursor, rows, lines, frac, clamp, browserBase, browserLoad, browserScroll } = XP;
  const pageN =
    '<div class="duN">1　 <u>[2]　 [3]　 [4]　 [5]　 [6]　 [7]　 [8]　 [9]　 [10]　 下一页</u></div>';
  const nav = (active) =>
    '<div class="duNav">' +
    ['新 闻', '网 页', '贴 吧', '知 道', 'MP3', '图 片', '视 频']
      .map((t) => (active === t ? '<b>' + t + '</b>' : '<u>' + t + '</u>'))
      .join('　') +
    '</div>';
  const btn = (label) => '<span class="duButton">' + label + '</span>';
  function logo(name) {
    return (
      '<span class="duLogo">Bai<svg width="56" height="62" viewBox="0 0 56 62"><g fill="#1728ce"><ellipse cx="8" cy="26" rx="6.5" ry="9" transform="rotate(-15 8 26)"/><ellipse cx="20" cy="11" rx="7" ry="10"/><ellipse cx="36" cy="12" rx="7" ry="10" transform="rotate(12 36 12)"/><ellipse cx="49" cy="27" rx="6" ry="9" transform="rotate(15 49 27)"/><path d="M10 43 Q16 36 20 29 Q28 20 36 29 Q40 36 47 43 Q57 61 39 60 Q29 58 16 60 Q1 60 10 43"/></g><text x="11" y="55" font-size="26" font-family="Arial" font-weight="bold" fill="white">du</text></svg>' +
      h(name) +
      '</span>'
    );
  }
  XP.portalLogo = logo;
  const anchor = (el, dx = 0.4, dy = 0.5) => {
    if (!el) return [352, 278];
    const r = el.getBoundingClientRect(),
      d = $('desk').getBoundingClientRect(),
      z = 800 / d.width;
    return [(r.left - d.left + r.width * dx) * z, (r.top - d.top + r.height * dy) * z];
  };
  const paintLinks = (str) =>
    String(str || '')
      .split(/[\s　]+/)
      .filter(Boolean)
      .map((n) => '<u>' + h(n) + '</u>')
      .join('　 ');
  function highlight(text, query) {
    const parts = query
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map((t) => t.replace(/[.*+?^$()|[\]{}\\]/g, '\\$&'));
    if (!parts.length) return h(text);
    const re = new RegExp('(' + parts.join('|') + ')', 'gi');
    return String(text || '')
      .split(re)
      .map((t, i) => (i % 2 ? '<em>' + h(t) + '</em>' : h(t)))
      .join('');
  }
  const screen = (title, address, html) => {
    browserBase(title, address);
    $('site').className = 'web archive';
    $('site').innerHTML = html;
  };
  const load = (u, a, b) => browserLoad(XP.project.webLoad === '直接显示' ? 1 : u, a, b);
  const footer = (name) =>
    '<div class="duFoot">©' +
    h(XP.activeWorld.day.slice(0, 4)) +
    ' ' +
    h(name) +
    '　<u>使用前必读</u>　网站导航</div>';
  function follow(s, u, start = 0.66, from = null) {
    const hits = $('site').querySelectorAll('[data-hit]'),
      hit = hits[clamp(Math.trunc(s.hitIndex || 1) - 1, 0, hits.length - 1)];
    if (!hit)
      return cursor(u, [
        [0, 366, 331],
        [0.8, 195, 224],
      ]);
    const view = q('.ieBody'),
      area = view.getBoundingClientRect(),
      pos = hit.getBoundingClientRect(),
      scale = area.height / view.offsetHeight;
    const diff = (pos.top - area.top) / scale;
    if (diff > view.clientHeight - 44) {
      const shift = Math.min(Math.max(0, $('site').offsetHeight - view.clientHeight), diff - 139);
      browserScroll(
        (frac(u, start, start + 0.137) * shift) / Math.max(1, $('site').offsetHeight - view.clientHeight),
        0,
        1,
      );
    }
    const [x, y] = anchor(hit, 0.3);
    hit.classList.toggle('duClicked', u > 0.94);
    put('loaded', u > 0.87 ? hit.dataset.hit || '完毕' : '完毕');
    cursor(u, [
      ...(from || [
        [0, 456, 298],
        [start, 397, 289],
      ]),
      [0.86, x, y, 'finger'],
      [0.96, x, y, 'finger'],
      [1, x, y, 'busy'],
    ]);
  }
  function search(s, i, start, typing) {
    const name = s.brandName,
      brand = h(name),
      button = btn(brand + '一下'),
      header = logo(name);
    const input =
      '<span class="duInput"><span id="searchText"></span><i id="bPen"></i></span>' +
      button +
      '<u class="duHelp">帮助<br>高级</u>';
    const home =
      '<div class="duHome">' +
      header +
      nav('网 页') +
      '<div class="duLine">' +
      input +
      '</div><div class="duMore"><u>空间</u>　 <u>hao321</u>　|　<u>更多&gt;&gt;</u></div><div class="duSet"><u>把' +
      brand +
      '设为主页</u></div><div><u>企业推广</u>　|　<u>搜索风云榜</u>　|　<u>关于' +
      brand +
      '</u>　|　<u>About Baiduo</u></div>' +
      footer('Baiduo') +
      '</div>';
    const list =
      '<div class="duHead">' +
      header +
      '<div>' +
      nav('网 页') +
      '<div class="duLine"><span class="duInput">' +
      h(s.query) +
      '</span>' +
      button +
      btn('搜 贴 吧') +
      '　<u>帮助</u>　|　<u>高级搜索</u></div></div></div><div class="duInfo">把' +
      brand +
      '设为主页<span>' +
      brand +
      '一下，找到相关网页约 ' +
      h(s.searchCount) +
      ' 篇，用时 0.001 秒</span></div><div class="duColumns"><div>' +
      rows(s.results)
        .map(
          ([title, summary, url], j) =>
            '<div class="duHit"><u data-hit="' +
            h(url) +
            '">' +
            highlight(title, s.query) +
            '</u><div>' +
            highlight(summary, s.query) +
            '</div><small>' +
            h(url) +
            '　' +
            (16 + j * 3) +
            'K　' +
            h(XP.activeWorld.day) +
            '　<span>-　' +
            brand +
            '快照</span></small></div>',
        )
        .join('') +
      pageN +
      '</div><aside>' +
      (s.promos ? '推广链接' : '') +
      rows(s.promos || '')
        .map(
          ([t, d, url]) =>
            '<section><u>' + h(t) + '</u><br>' + h(d) + '<br><small>' + h(url) + '</small></section>',
        )
        .join('') +
      '</aside></div><div class="duRelated"><b>相关搜索</b>　 ' +
      paintLinks(s.related) +
      '</div>' +
      footer('Baiduo');
    let previous, searchPoint;
    return (u) => {
      const results = s.searchMode === '只展示结果' || (s.searchMode === '输入后搜索' && u >= 0.55);
      if (previous !== results) {
        if (results && !searchPoint && s.searchMode === '输入后搜索') {
          screen(name, s.addressBase, home);
          searchPoint = anchor(q('.duButton'));
        }
        screen(
          results ? name + '搜索_' + s.query : name + '一下，你就知道',
          s.addressBase + (results ? 's?wd=' + encodeURIComponent(s.query) : ''),
          results ? list : home,
        );
        previous = results;
      }
      browserScroll(0, 1, 2);
      if (!results) {
        load(u, 0, 0.04);
        put('searchText', typing(u));
        put('loaded', '完毕');
        $('bPen').style.opacity = s.searchMode !== '只展示首页' && Math.floor(u * s.sec * 2) % 2 ? '1' : '0';
        const a = anchor(q('.duInput'), 0.23),
          b = anchor(q('.duButton'));
        searchPoint = b;
        cursor(u, [
          [0, 198, 344],
          [0.12, ...a, 'ibeam'],
          [0.455, ...a, 'ibeam'],
          [0.54, ...(s.searchMode === '输入后搜索' ? b : a)],
        ]);
      } else {
        const ready = s.searchMode === '只展示结果';
        load(u, ready ? 0 : 0.55, ready ? 0.05 : 0.63);
        if (!ready && u < 0.63) cursor(0, [[0, ...searchPoint, 'busy']]);
        else
          follow(
            s,
            u,
            ready ? 0.32 : 0.65,
            ready
              ? null
              : [
                  [0.55, ...searchPoint, 'busy'],
                  [0.65, ...searchPoint],
                ],
          );
      }
    };
  }
  function barHead(s, topic) {
    const brand = h(s.brandName);
    return (
      '<div class="barLogin"><u>' +
      brand +
      '首页</u>　<u>登录</u>　|　<u>注册</u></div><div class="duHead barHead">' +
      logo(s.brandName) +
      '<strong>贴吧</strong><div>' +
      (topic ? '' : nav('贴 吧')) +
      '<div class="duLine"><span class="duInput">' +
      h(s.site.replace(/吧$/, '')) +
      '</span>' +
      btn(brand + '一下') +
      btn('进入贴吧') +
      (topic ? '' : '　<u>站内搜索</u>　|　<u>帮助</u>') +
      '</div>' +
      (topic ? '' : '<div class="radios">◉ 进入贴吧　◯ 帖子搜索　◯ 按作者搜索</div>') +
      '</div></div>'
    );
  }
  function threadList(s) {
    const body =
      barHead(s, false) +
      '<div class="barPath"><u>' +
      h(s.brandName) +
      '贴吧</u> &gt; <u>社区</u> &gt; <u>' +
      h(s.site) +
      '</u>　<span>吧主　<u>申请本吧吧主</u></span></div><div class="barBlue">' +
      h(s.site) +
      '<span>贴吧公告　|　申请吧主　|　贴吧投诉</span></div><div class="threadGrid"><div><table><tr><th>点击</th><th>回复</th><th>标题</th><th>作者</th><th>最后更新</th></tr>' +
      rows(s.topics)
        .map(
          ([hits, replies, title, user, time], i) =>
            '<tr><td>' +
            h(hits) +
            '</td><td>' +
            h(replies) +
            '</td><td><u data-hit="' +
            h(s.url.split('?')[0] + '?kz=' + (61801 + i)) +
            '">' +
            h(title) +
            '</u></td><td>' +
            h(user) +
            '</td><td>' +
            h(time) +
            '</td></tr>',
        )
        .join('') +
      '</table>' +
      pageN +
      '</div><aside><section><b>相关贴吧</b><p>' +
      paintLinks(s.related) +
      '</p></section><section><b>本吧信息</b><p>' +
      h(s.stats).replaceAll('　', '<br>') +
      '</p></section></aside></div>';
    screen(s.site + '_' + s.brandName + '贴吧', s.url, body);
    return (u) => {
      load(u, 0, 0.08);
      browserScroll(0, 1, 2);
      follow(s, u, 0.44);
    };
  }
  function topic(s, i, start, typing) {
    const post = ([who, text, date], n, link) =>
      '<div class="duPost"><aside>' +
      (/^\d/.test(who) ? h(who) : '<u>' + h(who) + '</u>') +
      '</aside><div>' +
      h(text) +
      (link ? '<br><u>' + h(link) + '</u>' : '') +
      '<div class="postDate">' +
      (n + 1) +
      '楼　 ' +
      h(date) +
      '　 <u>回复</u></div></div></div>';
    const posts = rows(s.posts),
      reply = s.submitMode !== '仅浏览' && !!s.replyText;
    const page =
      barHead(s, true) +
      '<div class="duThread"><div class="barStats"><b>' +
      h(s.site) +
      '</b>　 ' +
      h(s.stats) +
      '</div><div class="duSubject">' +
      h(s.title) +
      '</div>' +
      posts.map((a, n) => post(a, n, n === posts.length - 1 ? s.link : '')).join('') +
      '<div id="newPost">' +
      post(
        [
          s.replyAuthor || XP.project.me,
          s.replyText,
          XP.activeWorld.day + ' ' + XP.clock(start + s.sec * 0.79, true),
        ],
        posts.length,
      ) +
      '</div><div class="postBox"><b>发表回复</b><p>内容</p><div class="duArea"><span id="replyLine"></span><i id="replyCaret"></i></div>' +
      btn('发表帖子') +
      '　匿名发表将显示您的 IP</div></div>';
    screen(s.title + '_' + s.site + '_' + s.brandName + '贴吧', s.url, page);
    let submitPoint;
    return (u) => {
      const sent = reply && u >= 0.79 && s.submitMode === '发表并刷新';
      if (sent) load(u, 0.79, 0.855);
      else load(u, 0, 0.055);
      if (sent && !submitPoint) {
        $('newPost').hidden = true;
        browserScroll(1, 0, 1);
        submitPoint = anchor(q('.postBox .duButton'));
      }
      $('newPost').hidden = !sent;
      put('replyLine', sent ? '' : typing(u));
      $('replyCaret').style.opacity = reply && !sent && u > 0.33 && Math.floor(u * s.sec * 2) % 2 ? '1' : '0';
      const view = q('.ieBody'),
        node = $('site');
      const aim = Math.max(0, node.offsetHeight - view.clientHeight);
      const rest = sent ? Math.max(0, aim - 74) / Math.max(aim, 1) : 1;
      browserScroll(frac(u, reply ? 0.16 : 0.49, reply ? 0.326 : 0.89) * rest, 0, 1);
      const btnEl = q('.postBox .duButton');
      btnEl.classList.toggle('duDown', reply && u > 0.772 && u < 0.79 && s.submitMode === '发表并刷新');
      const a = anchor(q('.duArea'), 0.62, 0.58),
        b = sent ? submitPoint : anchor(btnEl);
      cursor(
        u,
        reply
          ? [
              [0, 402, 294],
              [0.22, 461, 353],
              [0.37, ...a, 'ibeam'],
              [0.69, ...a, 'ibeam'],
              [0.775, ...(s.submitMode === '发表并刷新' ? b : a)],
              [0.8, ...(s.submitMode === '发表并刷新' ? b : a), sent ? 'busy' : 'arrow'],
              [0.91, 368, 348],
            ]
          : [
              [0, 454, 204],
              [0.86, 285, 322],
            ],
      );
    };
  }
  // The atlas is a single local file. Each cell has a two-pixel bleed guard.
  const photo = (index, slot = '') => {
    const url = slot && XP.image(XP.find(XP.activeWorld, slot));
    const x = index % 4,
      y = Math.floor(index / 4);
    if (url) return '<span class="pressPhoto"><img src="' + url + '"></span>';
    if (index < 0 || index > 11) return '';
    return '<span class="pressPhoto"><i style="--cx:' + x + ';--cy:' + y + '"></i></span>';
  };
  const navRow = (s, game) => {
    const channels = game
      ? '首页 新游 专区 论坛 攻略 下载 资料 评测 | 视频 图片 动漫 竞技 | 活动 发号 排行'
      : '首页 国内 国际 社会 军事 航空航天 天气 | 体育 娱乐 财经 科技 公益 | 视频 评论 图片 | 滚动 排行 专题';
    return (
      '<div class="pressHead"><div class="pressMark"><b>' +
      h(s.site.replace(/网$/, '')) +
      '</b><strong>' +
      (game ? '游戏频道' : '新闻中心') +
      '</strong></div><div class="pressNav">' +
      channels
        .split(' ')
        .map((t) => '<span>' + t + '</span>')
        .join('') +
      '<em>' +
      (game ? '新游专区' : '手机订阅') +
      ' ▾</em></div></div>'
    );
  };
  const linkLines = (a, click = false) =>
    a
      .map((t, j) => {
        const parts = t.split('|').map((v) => v.trim());
        return (
          '<div class="pressItem"><u ' +
          (click ? 'data-hit="news.example/' + (j + 1) + '.html"' : '') +
          '>' +
          h(parts[0]) +
          '</u>' +
          (parts[1] ? '　<u class="hotLink">' + h(parts[1]) + '</u>' : '') +
          (click && [4, 8].includes(j) ? ' <span class="pressMovie"></span>' : '') +
          '</div>'
        );
      })
      .join('');
  function center(s, game) {
    const date = XP.activeWorld.day.replaceAll('-', '.');
    const list = lines(s.headlines);
    return (
      '<div class="pressBar"><b>' +
      (game ? '游戏要闻' : '要 闻') +
      '</b><u>' +
      (game ? '新游速递' : '视频新闻') +
      '</u><span>北京时间　' +
      h(date) +
      '</span></div>' +
      '<div class="pressLead"><strong>' +
      h(s.headline) +
      '</strong>' +
      h(s.deck).replaceAll('\n', '<br>') +
      '</div>' +
      '<div class="pressFeed">' +
      linkLines(list, true) +
      '</div>' +
      '<div class="pressCaption">' +
      (game ? '热门专区' : '国内新闻') +
      '<span>更多 &gt;&gt;</span></div>' +
      linkLines(
        game
          ? [
              '公会攻略　战场中如何快速组队',
              '本周客户端常见问题汇总',
              '暑期网吧赛决赛直播预告',
              '客户端下载　游戏补丁更新',
            ]
          : [
              '城市图书馆开通网上预约借阅服务',
              '暑假出行指南　火车站增设临时售票窗口',
              '地方高校招生简章公布　咨询热线开通',
              '学校体育场馆将向周边居民免费开放',
            ],
      )
    );
  }
  function leftColumn(s, game, hero) {
    const photos = game ? [10, 6, 11] : [4, 5, 6],
      names = lines(s.videoLabels);
    return (
      (hero ? '<div class="pressHero">' + hero + '<b>' + h(s.photoTitle) + '</b></div>' : '') +
      '<div class="pressVideos"><div class="pressBar"><b>' +
      h(s.site.replace(/网$/, '')) +
      '视频 <span class="pressMovie"></span></b><span>更多 &gt;&gt;</span></div>' +
      '<div class="pressTabs">' +
      (game
        ? '<strong>网游</strong><span>竞技</span><span>新游</span><span>玩家</span>'
        : '<strong>DV</strong><span>娱乐圈</span><span>搞 笑</span><span>拍 客</span>') +
      '</div>' +
      '<div class="pressClips">' +
      photos
        .map(
          (n, i) =>
            '<div><div>' +
            photo(n, s[['clipFirst', 'clipSecond', 'clipThird'][i]]) +
            '<b>' +
            h(names[i]) +
            '</b></div><small>► ─●──── ◀</small></div>',
        )
        .join('') +
      '</div>' +
      linkLines(
        game
          ? ['新资料片上线　新手礼包免费派发', '本周游戏排行　精彩操作回放']
          : ['首届街舞大赛开幕 | 青春舞台', '摄影师镜头下的夏天　校园歌手访谈'],
      ) +
      '<div class="pressTabs"><strong>' +
      (game ? '玩家专访' : '嘉宾访谈') +
      '</strong><span>' +
      (game ? '视频攻略' : '新朗大片') +
      '</span><span>　</span></div>' +
      '<div class="pressMini">' +
      photo(game ? 11 : 6) +
      '<div>' +
      linkLines(
        game
          ? ['公会风云人物志', '寻找最强的对手', '新地图抢先看']
          : ['歌手畅谈音乐节幕后故事', '毕业晚会专场　现场实录', '暑期电影抢先看'],
      ) +
      '</div></div></div>' +
      '<div class="pressCaption">' +
      (game ? '玩家相册' : '图片新闻') +
      '<span>更多 &gt;&gt;</span></div><div class="pressDuo">' +
      photo(game ? 10 : 8) +
      photo(game ? 6 : 9) +
      '</div>'
    );
  }
  function rightColumn(s, game) {
    const notes = lines(s.columnNotes),
      year = h(XP.activeWorld.day.slice(0, 4));
    let banner = s.focusImage
      ? photo(0, s.focusImage)
      : [...(game ? [11, 10, 11] : [2, 1, 10])].map((n) => photo(n)).join('');
    return (
      '<div class="pressFocus"><div class="pressRibbon"><b>' +
      (game ? '热门专题' : '焦点专题') +
      '</b><span>' +
      (game ? '今日开服' : '高端动态') +
      '</span><span>我的' +
      year +
      '</span></div>' +
      '<div class="pressBanner">' +
      banner +
      '<b>' +
      h(s.adTitle) +
      '</b></div>' +
      linkLines(lines(s.sideLinks)) +
      [0, 1]
        .map(
          (i) =>
            '<div class="pressMini">' +
            photo(game ? [6, 9][i] : [2, 3][i]) +
            '<div>' +
            notes
              .slice(i * 2, i * 2 + 2)
              .map((t) => '<u>' + h(t) + '</u>')
              .join('') +
            '</div></div>',
        )
        .join('') +
      '</div><div class="pressCaption">' +
      (game ? '人气排行' : '新闻排行') +
      '<span>更多 &gt;&gt;</span></div>' +
      '<div class="pressRank">' +
      lines(s.headlines)
        .slice(0, 7)
        .map((t, j) => '<div><b>' + (j + 1) + '</b><u>' + h(t.split('|')[0]) + '</u></div>')
        .join('') +
      '</div>'
    );
  }
  function articleBody(s, hero) {
    return (
      '<div class="pressCrumbs"><u>' +
      h(s.site) +
      '</u> &gt; <u>' +
      h(s.channel) +
      '</u> &gt; 正文　 <span>打印本页　　字号　大 中 小</span></div><div class="pressPaper"><article><h1>' +
      h(s.title) +
      '</h1><center>' +
      h(s.date) +
      '　 ' +
      h(s.author) +
      '　<u>我要评论</u>　<u>收藏此文</u></center>' +
      (hero ? '<div class="pressFigure">' + hero + '</div>' : '') +
      lines(s.text)
        .map((t) => '<p>' + h(t) + '</p>')
        .join('') +
      '<div class="pressEnd">【<u>发表评论</u>】【<u>关闭窗口</u>】【<u>打印本稿</u>】</div><section><b>网友评论</b>' +
      rows(s.comment)
        .map(([v, t]) => '<p><u>' + h(v) + '</u>　' + h(t) + '</p>')
        .join('') +
      '</section></article>' +
      '<aside><div class="pressCaption">相关新闻</div>' +
      linkLines(lines(s.sideLinks)) +
      '<div class="pressCaption">图片推荐</div><div class="pressDuo">' +
      photo(4) +
      photo(9) +
      '</div>' +
      linkLines(['校园里的最后一堂课', '校运会留下青春的印记']) +
      '<div class="pressCaption">热门排行</div>' +
      linkLines(['下周气温将回升', '重点高校招生信息公布', '毕业纪念册征集令', '暑期社会实践报名启动']) +
      '</aside></div>'
    );
  }
  function portal(s) {
    const game = s.type === 'gameHub',
      article = s.type === 'newsPaper';
    const hero = photo(XP.options.leadArt.indexOf(s.leadArt), s.source);
    const ads =
      article || !s.promoText
        ? ''
        : '<div class="pressAds">' +
          s.promoText
            .split('|')
            .map((t) => '<u>' + h(t.trim()) + '</u>')
            .join('') +
          '</div>';
    const content = article
      ? articleBody(s, hero)
      : '<div class="pressGrid"><div>' +
        leftColumn(s, game, hero) +
        '</div><div>' +
        center(s, game) +
        '</div><div>' +
        rightColumn(s, game) +
        '</div></div>';
    screen(
      article ? s.title + '_' + s.site : s.site + (game ? ' - 游戏频道' : ' - 新闻中心'),
      s.url,
      '<div class="press ' +
        (game ? 'arcade' : '') +
        '">' +
        ads +
        navRow(s, game) +
        content +
        '<div class="pressBase">返回首页　|　联系我们　|　版权声明　|　网站导航　|　意见反馈</div></div>',
    );
    $('site').style.setProperty('--press-atlas', 'url("' + XP.pressAtlas + '")');
    return (u) => {
      load(u, 0, 0.075);
      const scroll = article
        ? s.scrollMode === '滚到评论'
          ? frac(u, 0.42, 0.91)
          : 0
        : s.hubMove === '向下浏览'
          ? frac(u, 0.31, 0.87)
          : s.hubMove === '浏览后返回'
            ? frac(u, 0.17, 0.45) - frac(u, 0.61, 0.79)
            : 0;
      browserScroll(scroll, 0, 1);
      if (!article && s.hubMove === '浏览后返回')
        follow(s, u, 0.8, [
          [0, 337, 321],
          [0.36, 435, 295],
          [0.8, 435, 295],
        ]);
      else if (!article && s.hubMove !== '向下浏览') follow(s, u, 0.48);
      else
        cursor(u, [
          [0, 337, 321],
          [0.36, 435, 295],
          [0.87, 481, 391],
        ]);
    };
  }

  const oldSearch = acts.baidu,
    oldTopic = acts.tieba;
  Object.assign(acts, {
    duSearch: search,
    duList: threadList,
    duTopic: topic,
    newsHub: portal,
    gameHub: portal,
    newsPaper: portal,
  });
  acts.baidu = (s, ...rest) =>
    XP.project.version === 4
      ? search(
          {
            ...XP.make('duSearch'),
            promos: '',
            related: '',
            brandName: '百渡',
            addressBase: 'http://www.baiduo.com/',
            ...s,
          },
          ...rest,
        )
      : oldSearch(s, ...rest);
  acts.tieba = (s, ...rest) =>
    XP.project.version === 4
      ? topic(
          { ...XP.make('duTopic'), stats: '', brandName: '百渡', replyText: '', submitMode: '仅浏览', ...s },
          ...rest,
        )
      : oldTopic(s, ...rest);
})();
