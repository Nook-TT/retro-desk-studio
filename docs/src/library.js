// 这里定义每类镜头的默认内容。每集由独立的 JSON 文件保存。
(() => {
  // 保留版本 3 的镜头标识，便于加载旧剧本。
  const presets = {
    transfer: {
      sec: 5,
      caption: '文件传输',
      text: '信箱里有封寄给你的信。\n上面的邮戳，是明天的。',
      file: '九月来信',
      size: '2.8 MB',
      path: 'D:\\',
      direction: '接收',
      form: '文件夹',
    },
    computer: {
      sec: 4.5,
      caption: '我的电脑',
      disk: '资料 (D:)',
      space: '12.6 GB',
      total: '32.1 GB',
      folders: '九月来信\n相册\n音乐\n新建文件夹',
    },
    folder: {
      sec: 4,
      caption: '文件夹浏览',
      path: 'D:\\九月来信',
      files:
        '收件须知.txt | 1 KB | 2006-09-09 00:01\n门口.jpg | 121 KB | 2006-09-09 00:00\n邮局录像.avi | 2.7 MB | 2006-09-09 00:00',
      select: '收件须知.txt',
    },
    photo: {
      sec: 4,
      caption: '图片查看器',
      file: '门口.jpg',
      media: '',
      zoom: 1.5,
      focus: '上方',
      floor: '3',
      stamp: '2006-09-09  00:00:00',
    },
    baidu: {
      sec: 6,
      caption: '网页搜索',
      query: '零点邮局',
      py: 'lingdian 零点|youju 邮局',
      results:
        '零点邮局藏在哪儿？ - 星浦社区 | 这家邮局只在午夜营业，请带好信封。 | bbs.star.example/89\n星浦市邮政网点一览 | 营业时间及公交路线。 | map.star.example/post\n夜里还亮着灯的地方 | 老城区的邮政旧址，现已改为展览馆。 | gallery.star.example/night',
    },
    tieba: {
      sec: 6,
      caption: '社区帖子',
      site: '星浦社区',
      url: 'https://bbs.star.example/89',
      title: '零点邮局藏在哪儿？',
      posts:
        '青石 | 这家邮局只在午夜营业，有人去过吗？ | 2006-9-7 14:12\n白榆 | 以前在旧车站旁边。 | 2006-9-7 17:05\n夏末 | 我写了一篇日志，大家可以看一下。 | 2006-9-8 10:11',
      link: 'https://space.star.example/end-of-summer',
    },
    zone: {
      sec: 5,
      caption: '个人空间',
      site: '夏末的空间',
      url: 'https://space.star.example/end-of-summer',
      author: '夏末',
      motto: '寄一封信给明天。',
      title: '关于那家邮局',
      excerpt: '晚班车经过车站的时候，邮筒亮了。\n我翻出一张旧明信片。',
      date: '2006-09-08',
      visitors: '青石　　白榆　　小满',
    },
    blog: {
      sec: 7,
      caption: '个人博客',
      site: '郊外散记',
      url: 'https://blog.star.example/09/08',
      author: '夏末',
      title: '关于那家邮局',
      date: '2006-09-08 10:00:00',
      text: '晚班车经过车站的时候，邮筒亮了。窗户里的人招手叫我过去。\n我把一张空白的明信片投了进去。\n第二天，明信片上多了一行字。',
      comment: '白榆 | 写了什么？\n夏末 | 收件人是十年后的我。',
    },
    video: {
      sec: 7,
      caption: '视频播放',
      file: '邮局录像.avi',
      media: '',
      floor: '3',
      stamp: '2006-09-09  00:00:00',
      plate: '309',
      offset: 0,
      volume: 75,
    },
    error: {
      sec: 4,
      caption: '系统报错',
      title: '微光影音 - 无法读取文件',
      text: '无法读取指定的文件。\n文件可能已被移动或重命名。\n\n请检查文件位置后再试一次。',
      button: '确定',
      base: '播放器',
      sound: '错误',
    },
    freeze: {
      sec: 3.5,
      caption: '死机残影',
      title: '微光影音',
      text: '程序没有响应，请稍候…',
      copies: 9,
    },
    blue: {
      sec: 4,
      caption: '蓝屏',
      code: 'UNEXPECTED_CLOCK_VALUE',
      stop: '0x00000009 (0x00000309, 0x00000000, 0x00000000, 0x00000001)',
      driver: 'clock.sys',
      end: '黑场',
    },
    note: {
      sec: 6,
      caption: '记事本',
      file: '收件须知.txt',
      text: '零点邮局　收件须知\n\n请在零点前填好收件人。\n投递后不可撤回。\n\n',
      typing: '寄给明天的我。',
      py: 'ji 寄|gei 给|mingtian 明天|de 的|wo 我|。',
      highlight: '明天',
    },
    chat: {
      sec: 5,
      caption: '即时聊天',
      text: '好友 | 你收到明信片了吗？\n我 | 收到了。\n好友 | 谁写的？',
      typing: '是我自己。',
      py: 'shi 是|wo 我|ziji 自己|。',
    },
    music: {
      sec: 7,
      caption: '音乐播放',
      title: '街角',
      author: '青灯社',
      media: '',
      volume: 80,
    },
    forum: {
      sec: 6,
      caption: '旧版论坛',
      site: '星浦论坛',
      title: '[相册] 旧车站的照片',
      url: 'https://bbs.star.example/12',
      text: '整理相册，找到几张老照片。\n大家还记得这栋楼吗？',
      comment: '我小时候经常去那里寄信。',
    },
    desktop: {
      sec: 3,
      caption: '桌面时钟',
      date: '2006年9月9日 星期六',
    },
  };
  const fields = {
    caption: '镜头名称',
    sec: '时长（秒）',
    author: '作者 / 昵称',
    text: '正文',
    file: '名称（画面内显示）',
    size: '大小',
    path: '路径',
    direction: '方向',
    form: '传输类型',
    disk: '磁盘名',
    space: '可用空间',
    total: '磁盘容量',
    folders: '磁盘内的文件夹（每行一个）',
    files: '每行填写 文件名 | 大小 | 修改日期',
    select: '双击的文件名',
    zoom: '放大倍数（1 至 3）',
    focus: '放大位置',
    floor: '内置监控 · 楼层',
    stamp: '内置监控 · 时间',
    query: '搜索词',
    py: '拼音（可留空，改正文后自动清空）',
    results: '每行填写 标题 | 摘要 | 地址',
    site: '站点 / 空间名称',
    url: '地址栏内容',
    title: '标题',
    posts: '每行填写 昵称 | 正文 | 日期',
    link: '末楼链接',
    motto: '签名',
    excerpt: '日志摘要',
    date: '日期',
    visitors: '最近访客',
    comment: '回复',
    plate: '内置监控 · 门牌',
    offset: '视频起播秒数',
    volume: '音量（0 至 100）',
    button: '按钮文字',
    base: '背景',
    sound: '提示音',
    copies: '残影数量（1 至 18）',
    code: '错误名称',
    stop: '停止代码',
    driver: '文件名',
    end: '结尾画面',
    typing: '现场输入',
    highlight: '选中的文字',
    media: '替换素材',
  };
  const options = {
    direction: ['接收', '发送'],
    form: ['文件夹', '文件'],
    base: ['播放器', '桌面'],
    focus: ['上方', '中间', '下方'],
    sound: ['错误', '消息', '无'],
    end: ['黑场', '保持'],
  };
  const make = (type) => ({ type, ...presets[type] });
  const demo = {
    version: 3,
    title: '零点邮局',
    me: '小满',
    friend: '青石',
    signature: '给夏天写封信。',
    time: '23:59:32',
    scenes: 'transfer computer folder note baidu tieba chat'.split(' ').map(make),
  };
  const clean = (raw) => {
    if (!Array.isArray(raw?.scenes) || !raw.scenes.length) throw Error('剧本需要至少一个镜头。');
    const project = { version: 3 };
    for (const k of ['title', 'me', 'friend', 'signature', 'time'])
      project[k] = String(raw[k] ?? demo[k]);
    if (!/^([01]\d|2[0-3]):[0-5]\d:[0-5]\d$/.test(project.time))
      throw Error('桌面时间请按 23:59:00 的格式填写。');
    project.scenes = raw.scenes.map((r, i) => {
      if (!Object.hasOwn(presets, r?.type)) throw Error('无法识别第 ' + (i + 1) + ' 个镜头');
      const s = make(r.type);
      for (const [k, v] of Object.entries(s)) {
        if (k === 'type' || r[k] == null) continue;
        s[k] = typeof v === 'number' ? Number(r[k]) : String(r[k]);
        if (typeof v === 'number' && !Number.isFinite(s[k])) throw Error('请检查数字 ' + fields[k]);
      }
      if (s.sec < 1 || s.sec > 300) throw Error('单个镜头时长为 1 至 300 秒。');
      if (s.media) {
        const fmt = {
          photo: /^data:image\/(png|jpeg|webp);base64,/,
          video: /^data:video\/(mp4|webm);base64,/,
          music: /^data:audio\/(mpeg|wav|x-wav|ogg|mp4);base64,/,
        }[r.type];
        if (!fmt?.test(s.media) || /[^A-Za-z0-9+/=]/.test(s.media.slice(s.media.indexOf(',') + 1)))
          throw Error('请在创作台里重新选择素材。');
        s.assetName = String(r.assetName || '本地素材');
      }
      return s;
    });
    return project;
  };
  globalThis.XP = { presets, fields, options, make, demo, clean };
  globalThis.PROJECT = demo;
})();
