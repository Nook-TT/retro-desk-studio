// XP 4.1.6 — definitions shared by the editor, the offline player and Node.
(() => {
  const { presets, fields, options } = XP;
  const groups = {},
    glyph = {},
    section = {},
    labels = {},
    add =
      (group, icon) =>
      (type, caption, props = {}, sec = 6, ic = icon) => {
        (groups[group] ??= []).push(type);
        section[type] = group;
        glyph[type] = ic;
        presets[type] = { caption, sec, ...props };
      };
  const file = add('桌面与文件', 'xp/318');
  file('desk', '自由桌面', { hint: '', tip: '隐藏' });
  file('openFile', '双击打开', { source: '', viewer: '自动' }, 5, 'xp/documents');
  file('directory', '资源管理器', { source: '', view: '详细信息', select: '', hiddenMode: '不显示' }, 5);
  file(
    'properties',
    '文件 / 文件夹属性',
    { source: '', page: '常规', readOnly: '否', hideFile: '否' },
    5,
    'xp/367',
  );
  file('context', '桌面右键菜单', { operation: '刷新', source: '', newName: '新建文件夹', destination: '' }, 4);
  file('rename', '新建与重命名', { create: '重命名', source: '', newName: '新建文本文档.txt' }, 5, 'xp/327');
  file('drag', '框选与拖动', { source: '', toX: 340, toY: 216, boxW: 82, boxH: 76 }, 4);
  file(
    'copyFiles',
    '复制 / 移动文件',
    { source: '', destination: '', fileAction: '复制', overwrite: '否', speed: '1.35 MB/秒' },
    6,
  );
  file('recycle', '回收站', { source: '', trashAction: '删除' }, 5, 'xp/trash');
  file('hidden', '文件夹选项', { showHidden: '显示', extensions: '显示' }, 5, 'xp/358');
  file(
    'rar',
    'WinRarX 压缩文件',
    {
      source: '',
      title: '照片备份.rar',
      items: '毕业照.jpg | 726 KB\n同学录.txt | 1 KB',
      rarMode: '输入密码',
      destination: 'D:\\照片备份',
      digits: 6,
    },
    6,
    'xp/file-rar',
  );
  file('searchXP', '搜索助理', { queryText: '*.jpg', location: '我的电脑', items: '' }, 6, 'ie/299');
  file('usb', 'U 盘自动播放', { title: '可移动磁盘 (F:)', choice: '打开文件夹以查看文件' }, 5, 'xp/551');
  file(
    'drive',
    '磁盘与光驱',
    { disk: '本地磁盘 (D:)', device: '本地磁盘', system: 'NTFS', total: 40, space: 12.8 },
    5,
    'xp/334',
  );
  file('openWith', '打开方式', { source: '', choice: '记事本', remember: '是' }, 4, 'xp/327');
  file('window', '切换已有窗口', { target: 1, windowOp: '切换到前台' }, 4, 'xp/74');
  const talk = add('OO 与通讯', 'qq/qq');
  const messages = '好友 | 照片洗好了吗？\n我 | 我找一下。\n好友 | 好的，发群里吧。';
  const conversation = { text: messages, draft: '找到了！', mistake: '等一会儿', sendMode: '发送' };
  talk('loginQQ', 'QQ 2006 登录', { status: '在线', digits: 8 }, 5);
  talk('dialogue', 'OO 连续对话', conversation, 9);
  talk('group', 'OO 群聊', { title: '三班同学会', ...conversation, notice: '周六下午两点，老地方见。' }, 9);
  talk('notify', '托盘与任务栏闪烁', { text: '有空吗？', notifyMode: '闪烁后打开' }, 5);
  talk('shake', '窗口抖动', { text: '在吗？' }, 4);
  talk('face', 'OO 动态表情', { text: '明天见！', face: '微笑' }, 4);
  talk(
    'sendImage',
    '发送图片',
    { source: '', text: '看看这张。', direction: '发送' },
    5,
    'qq/im/IMSmallToolbarPicture',
  );
  talk(
    'capture',
    'OO 截图发送',
    { source: '', cropX: 110, cropY: 85, cropW: 360, cropH: 245 },
    6,
    'qq/im/IMSmallToolbarCatch',
  );
  talk('history', '消息记录查询', { historyDate: '2007-06-17', queryText: '照片', text: messages }, 6);
  talk('invite', '视频邀请', { source: '', answer: '接受' }, 6, 'qq/im/IMBigToolbarVideo');
  talk('voice', '语音消息', { source: '', volume: 80, text: '语音聊天' }, 6, 'qq/im/IMBigToolbarQQSQQ');
  talk('request', '添加好友', { text: '我是你的同学。', answer: '接受' }, 5);
  talk('switchQQ', '切换聊天对象', { second: '', text: '到学校了吗？', reply: '我在操场。' }, 6);
  talk('kicked', '异地登录', { text: '您的号码已在另一地点登录。请注意保护您的帐号安全。' }, 5);
  talk('block', '删除 / 黑名单', { relation: '移至黑名单' }, 5);
  talk('offline', '离线消息', { text: '我先下了。', draft: '明天联系。', delivery: '未送达' }, 6);
  talk(
    'draftQQ',
    '正在输入与撤回草稿',
    { text: '你还记得吗？', draft: '我想告诉你一件事。', sendMode: '逐字删除' },
    6,
  );
  const app = add('软件与上网', 'xp/300');
  const scan = {
    path: 'C:\\Program Files',
    amount: 3624,
    threats: 0,
    items:
      'Common Files\\System\\ado.dll\nInternet Voyager\\ivoyager.exe\nMessenger\\msmsgs.exe\nWindesk Media Player\\wdplayer.exe',
  };
  app('scan', '杀毒扫描', { title: '630 杀毒软件', ...scan }, 7, 'xp/367');
  app(
    'customApp',
    '自定义软件 / AI 对话',
    {
      title: '桌面助手',
      skin: '深色',
      queryText: '这张照片是什么时候拍的？',
      reply: '从照片背面的日期来看，应该是去年夏天。',
      button: '发送',
    },
    7,
  );
  app(
    'thunder',
    '迅霆 5 下载',
    { file: '同学聚会.wmv', size: '34.2 MB', path: 'D:\\TDDownload', speed: '386 KB/s' },
    7,
    'xp/network',
  );
  const track = { source: '', title: '夏天的风', author: '校园广播站', volume: 80 };
  app('storm', '飓风影音', { source: '', file: '旅行纪念.rmvb', volume: 75 }, 8, 'xp/846');
  app('kugou', '酷兔音乐', { ...track, items: '青春纪念册\n晴天\n我们的歌' }, 8, 'tt/TTPlayer');
  app('winamp', 'Wavamp', { ...track, items: 'Campus Radio\nSummer Day\nMy Playlist' }, 8, 'xp/winamp');
  app('rising', '瑞光与桌面助手', { ...scan }, 7, 'xp/367');
  app('safe', '365 安全管家', { ...scan }, 6, 'xp/367');
  const mail = {
    title: '周末聚会',
    author: '老同学',
    address: 'classmate@example.com',
    text: '周六下午两点，校门口集合。\n相机别忘带了！',
    file: '合影.jpg',
  };
  app('foxmail', 'FozMail 6', mail, 6, 'ie/mail');
  app(
    'word',
    'Write 2003',
    {
      file: '活动通知.doc',
      title: '活动通知',
      text: '请各班班长将报名表交到学生会办公室。\n\n校学生会',
      draft: '\n二〇〇七年六月',
    },
    7,
    'xp/327',
  );
  app(
    'excel',
    'Calc 2003',
    {
      file: '通讯录.xls',
      items:
        '学号 | 姓名 | 班级 | 备注\n01 | 小林 | 三班 | 班长\n02 | 阿杰 | 三班 | 体育委员\n03 | 琪琪 | 三班 | 文艺委员',
      choice: 'B3',
    },
    6,
    'xp/358',
  );
  app(
    'paint',
    '画图',
    { source: '', file: '未命名.bmp', stroke: '45,180 160,60 280,180 280,285 46,285 45,180', ink: '红色' },
    6,
    'xp/307',
  );
  app('recorder', '录音机', { source: '', file: '声音.wav', volume: 85, recordMode: '录音' }, 6, 'xp/214');
  app('cameraXP', '摄像头', { source: '', title: 'USB 视频设备', volume: 0 }, 6, 'xp/846');
  app('dial', '宽带连接', { title: '宽带连接', account: 'adsl_2007', dialMode: '连接成功' }, 6, 'xp/network');
  app(
    'cafe',
    '网吧计费',
    { title: '星空网吧', station: 'A-016', fee: 2, balance: 5, elapsed: 65 },
    6,
    'xp/computer',
  );
  const site = add('怀旧网页 · IV 6', 'xp/ie');
  const web = (k, n, url, props) => site(k, n, { site: n, url: 'http://' + url, ...props }, 7);
  const posts = {
    title: '寻找老同学',
    author: '小林',
    text: '有人还留着毕业那天的照片吗？',
    comment: '还有底片，回头扫描给你。',
  };
  web('hao', 'hao321 网址之家', 'www.hao321.com/', {
    queryText: '校园论坛',
    items:
      '新朗 | 搜虎 | 网意 | 滕讯 | 百渡 | 雅狐\n中心电视台 | 星华网 | 民声网 | 凤鸣网 | TOMI | 全视国际\n淘贝网 | 优越网 | 叮当网 | 赶场网 | 乐趣 | 口口网\n天崖社区 | 喵扑 | 百渡贴吧 | OO空间 | 校里网 | 西巷胡同',
  });
  web('zhidao', '百渡知道', 'zhidao.baiduo.com/question/1267.html', {
    ...posts,
    title: '怎么把底片扫描进电脑？',
    text: '请问大家需要准备哪些工具？',
    comment: '可以去照相馆用底片扫描仪。',
  });
  web('images', '百渡图片', 'image.baiduo.com/i', { queryText: '校园风景', source: '' });
  web('mpsearch', '百渡 MP3', 'mp3.baiduo.com/', {
    queryText: '青春',
    items: '夏日纪念册 | 橘子汽水 | 3.6 MB\n同桌的信 | 林远 | 3.9 MB\n旧日花园 | 七月树 | 4.2 MB',
    source: '',
    volume: 70,
  });
  web('tianya', '天崖社区', 'www.tianyaa.example/publicforum/', posts);
  web('mop', '喵扑大杂烩', 'dzh.mow.example/', posts);
  web('xiaonei', '校里网', 'www.xiaoli.example/home.do', { ...posts, school: '市第一中学' });
  web('album', 'OO 空间相册', 'user.ozone.oo.example/photo', { title: '毕业纪念', author: '小林', source: '' });
  web('wall', 'OO 空间留言板', 'user.ozone.oo.example/message', {
    author: '小林',
    visitors: '小雨　落叶　阿杰',
    items: '小雨 | 来踩踩！\n阿杰 | 有空回访哦。\n过客 | 空间背景音乐真好听。',
    source: '',
    volume: 55,
  });
  web('qqmail', 'OO 邮箱', 'mail.oo.example/', mail);
  web('netease', '网意 166 邮箱', 'mail.166.example/', mail);
  web('youku', '悠酷 / 土逗', 'www.yookoo.example/watch/', {
    brand: '悠酷',
    title: '毕业典礼现场',
    author: '三班',
    source: '',
    volume: 80,
  });
  web('favorites', '收藏夹与历史记录', 'www.hao321.com/', {
    listMode: '历史记录',
    items: '班级主页 | http://class.example/\n同学相册 | http://photo.example/\n学校论坛 | http://bbs.example/',
  });
  web('notfound', '无法显示网页', 'www.example.com/', {
    errorCode: 'HTTP 404',
    text: '您正在搜索的页面可能已经删除、更名或暂时不可用。',
  });
  web('download', 'IV 文件下载', 'download.example.com/', {
    file: '资料.zip',
    path: 'D:\\下载',
    speed: '165 KB/秒',
    size: '3.62 MB',
  });
  web('customWeb', '自定义网页截图', 'www.example.com/', {
    source: '',
    scrollPx: 540,
    clickX: 365,
    clickY: 280,
    text: '从文件库选择网页长截图，设置滚动距离与点击位置。',
  });
  const sys = add('Windesk XP 系统', 'xp/358');
  sys(
    'startXP',
    '开始菜单与运行',
    { startMode: '运行', command: 'notepad', items: '我的图片\n通讯录.xls\n活动通知.doc' },
    5,
    'xp/windows-off',
  );
  sys('control', '控制面板', {
    panelMode: '添加或删除程序',
    items: 'MicaSoft Works 2003 | 328 MB\n滕讯OO 2007 | 68 MB\n万万静听 | 12 MB\nWinRarX 压缩文件管理器 | 4 MB',
  });
  sys(
    'manager',
    '任务管理器',
    {
      items:
        'explorer.exe | 00 | 18,580 K\nOO.exe | 02 | 32,104 K\nivoyager.exe | 01 | 21,980 K\nnotepad.exe | 00 | 2,404 K\nsvchost.exe | 00 | 6,892 K',
      choice: 'OO.exe',
      usage: 17,
    },
    5,
    'xp/300',
  );
  sys(
    'cmd',
    '命令提示符',
    {
      path: 'C:\\Documents and Settings\\User',
      command: 'dir /b',
      text: 'Desktop\nFavorites\nMy Documents\nStart Menu',
    },
    6,
    'xp/229',
  );
  sys('calendar', '日期和时间', { day: '2007-06-18', newTime: '16:30:00' }, 6, 'xp/159');
  sys(
    'sync',
    'Internet 时间同步',
    { server: 'time.windesk.example', newTime: '16:30:00', syncResult: '成功' },
    5,
    'xp/159',
  );
  sys('display', '显示属性与壁纸', { source: '', title: 'Bliss' }, 5, 'xp/computer');
  sys('users', '用户帐户', { account: 'Administrator', items: 'Guest\n学生\n家长' }, 5);
  sys(
    'install',
    '安装向导',
    { title: '图片浏览器', path: 'C:\\Program Files\\PhotoViewer', file: 'PhotoViewer.exe' },
    7,
  );
  sys(
    'uninstall',
    '卸载程序',
    { title: '图片浏览器', finish: '卸载失败', text: '程序正在使用中，请关闭程序后再试。' },
    6,
  );
  sys('logon', 'XP 登录', { account: 'Administrator', digits: 6 }, 6, 'xp/windows-off');
  sys('shutdown', '关机 / 重新启动', { shutdownMode: '关闭', volume: 75 }, 7, 'xp/windows-off');
  sys('power', '断电 / 恢复供电', { powerMode: '恢复供电' }, 5, 'xp/windows-off');
  sys('saver', '屏幕保护程序', { saverMode: 'Windesk XP', text: 'Windesk XP' }, 6, 'xp/computer');
  sys(
    'balloon',
    '系统托盘气泡',
    { title: '本地连接 2', text: '本地连接现在已连接。\n速度：100.0 Mbps' },
    4,
    'xp/network',
  );

  Object.assign(fields, {
    source: '关联文件',
    viewer: '打开方式',
    destination: '目标文件夹',
    operation: '选择菜单项',
    newName: '新名称',
    create: '新建类型',
    view: '查看方式',
    page: '属性页',
    readOnly: '只读',
    hideFile: '隐藏属性',
    hiddenMode: '隐藏项',
    showHidden: '隐藏文件',
    extensions: '已知扩展名',
    toX: '移动到 X',
    toY: '移动到 Y',
    boxW: '选框宽',
    boxH: '选框高',
    fileAction: '操作',
    overwrite: '覆盖提示',
    speed: '速度',
    trashAction: '操作',
    rarMode: '解压结果',
    digits: '密码圆点个数',
    location: '查找范围',
    choice: '选中项',
    device: '设备类型',
    system: '文件系统',
    remember: '始终用此程序打开',
    target: '目标镜头序号',
    windowOp: '窗口操作',
    hint: '气泡文字',
    tip: '浮动输入法',
    draft: '现场输入',
    mistake: '先输入再退格',
    sendMode: '输入后操作',
    status: '登录状态',
    notice: '群公告',
    notifyMode: '通知形式',
    face: '表情',
    answer: '响应',
    second: '第二位联系人',
    reply: '回复',
    relation: '好友操作',
    delivery: '发送结果',
    historyDate: '记录日期',
    cropX: '截图左边',
    cropY: '截图上边',
    cropW: '截图宽度',
    cropH: '截图高度',
    queryText: '输入内容 / 关键词',
    amount: '扫描总数',
    threats: '发现威胁',
    skin: '窗口配色',
    items: '条目（每行一条，用 | 分栏）',
    address: '邮件地址',
    stroke: '画笔轨迹（用空格分隔坐标）',
    ink: '画笔颜色',
    recordMode: '录音机模式',
    account: '用户名',
    dialMode: '连接结果',
    station: '机器号',
    fee: '每小时费用（元）',
    balance: '预付金额（元）',
    elapsed: '已上机分钟',
    school: '学校',
    brand: '视频网站',
    listMode: '侧栏',
    errorCode: '错误类型',
    scrollPx: '向下滚动像素',
    clickX: '点击 X（桌面坐标）',
    clickY: '点击 Y（桌面坐标）',
    startMode: '打开项目',
    command: '命令（仅画面演示）',
    panelMode: '打开项目',
    usage: 'CPU 使用率 %',
    day: '日期 YYYY-MM-DD',
    newTime: '调整到 HH:MM:SS',
    server: '时间服务器',
    syncResult: '同步结果',
    finish: '卸载结果',
    shutdownMode: '电源操作',
    powerMode: '断电后',
    saverMode: '样式',
    actor: '聊天对象',
    keep: '上一镜窗口',
    winEnd: '本镜结束时',
    editMode: '输入方式',
    wrong: '先打错的内容',
    markText: '拖选关键词',
  });
  fields.builtin = '未绑定素材时的画面';
  options.builtin = ['毕业纪念卡', 'XP 壁纸', '电梯监控'];
  Object.assign(options, {
    viewer: ['自动', '记事本', '图片查看器', '资源管理器', '播放器', '压缩包'],
    view: ['详细信息', '缩略图', '图标'],
    page: ['常规', '共享', '自定义'],
    readOnly: ['否', '是'],
    hideFile: ['否', '是'],
    hiddenMode: ['不显示', '显示'],
    operation: ['刷新', '新建文件夹', '新建文本文档', '重命名', '复制', '粘贴', '删除', '属性'],
    create: ['重命名', '新建文件夹', '新建文本文档'],
    fileAction: ['复制', '移动'],
    overwrite: ['否', '是'],
    trashAction: ['删除', '还原', '清空回收站'],
    showHidden: ['显示', '不显示'],
    extensions: ['显示', '隐藏'],
    rarMode: ['输入密码', '解压成功', '文件损坏', '仅查看'],
    device: ['本地磁盘', 'DVD 驱动器', '可移动磁盘'],
    remember: ['是', '否'],
    windowOp: ['切换到前台', '最小化', '最大化', '关闭', '还原'],
    tip: ['隐藏', '显示'],
    status: ['在线', '隐身', '忙碌'],
    sendMode: ['发送', '逐字删除', '保留草稿', '直接粘贴'],
    notifyMode: ['闪烁后打开', '仅闪烁'],
    face: ['微笑', '眨眼', '惊讶', '难过'],
    answer: ['接受', '拒绝'],
    relation: ['移至黑名单', '删除好友', '重新添加'],
    delivery: ['未送达', '转为离线消息'],
    skin: ['深色', '浅色'],
    ink: ['红色', '黑色', '蓝色', '绿色'],
    recordMode: ['录音', '播放'],
    dialMode: ['连接成功', '错误 691', '连接断开'],
    brand: ['悠酷', '土逗'],
    listMode: ['历史记录', '收藏夹'],
    startMode: ['运行', '我最近的文档', '所有程序'],
    panelMode: ['添加或删除程序', '分类视图'],
    syncResult: ['成功', '失败'],
    finish: ['卸载失败', '卸载完成'],
    shutdownMode: ['关闭', '重新启动', '待机'],
    powerMode: ['恢复供电', '保持黑场'],
    saverMode: ['Windesk XP', '三维文字', '星空'],
    keep: ['清空', '保留', '最小化'],
    winEnd: ['保持', '最小化', '最大化', '关闭'],
    editMode: ['键入', '粘贴', '键入并删除'],
  });
  const formats = {
    image: /^data:image\/(?:jpeg|webp|png);base64,[\w+/]+=*$/,
    audio: /^data:audio\/(?:mpeg|x-wav|wav|ogg|mp4);base64,[\w+/]+=*$/,
    video: /^data:video\/(?:mp4|webm);base64,[\w+/]+=*$/,
  };
  const icons = ['我的文档', '我的电脑', '网上邻居', '回收站', 'Internet Voyager', '滕讯OO', '万万静听'];
  const avatars = [85, 45, 54, 40, 7, 47, 80, 66, 16, 50, 67, 99];
  const coords = (n) => ({ x: 4 + Math.floor(n / 7) * 77, y: 7 + (n % 7) * 76 });
  const person = (id, name, av, group = '我的好友', signature = '', number = '') => ({
    id,
    name,
    av: String(av),
    group,
    signature,
    number,
    level: '16',
    status: '在线',
    portrait: '',
  });
  function blank(sample = false) {
    const files = icons.map((name, i) => ({ id: 'sys' + i, name, kind: 'shortcut', ...coords(i) }));
    const cast = [
      person('me', '我', 85, '本人', '', '10001'),
      person('friend', '好友', 45, '我的好友', '随时联系', '10002'),
    ];
    if (sample) {
      files.push(
        { id: 'album', kind: 'folder', name: '毕业纪念', ...coords(7) },
        {
          id: 'memo',
          kind: 'text',
          name: '集合通知.txt',
          text: '周六下午两点，校门口集合。\n\n请带上相机。',
          ...coords(8),
        },
        { id: 'photo', parent: 'album', kind: 'image', art: 'summer', name: '毕业纪念卡.jpg', size: '726 KB' },
        { id: 'roster', parent: 'album', kind: 'text', name: '通讯录.txt', text: '小林　摄影组\n阿杰　宣传组' },
        { id: 'song', kind: 'audio', name: '校园广播.mp3', size: '3 MB', ...coords(9) },
      );
      Object.assign(cast[0], { name: '小满', number: '8723150' });
      Object.assign(cast[1], { name: '小林', signature: '等一个晴天。', number: '6720518' });
      cast.push(
        person('jay', '阿杰', 54, '同班同学', '足球第一！', '6732062'),
        person('yu', '小雨', 40, '同班同学', '放假啦', '6910723'),
        { ...person('jie', '蓝色天空', 7, '同班同学', '骑车去海边', '7195062'), status: '离线' },
        { ...person('xia', '夏至', 47, '同班同学', '六月的风', '2869501'), status: '离线' },
      );
    }
    const p = {
      version: 4,
      ...displayDefaults,
      title: sample ? '毕业纪念册' : '未命名作品',
      me: cast[0].name,
      friend: cast[1].name,
      signature: cast[1].signature,
      time: '16:29:40',
      day: sample ? '2008-06-18' : '2007-06-18',
      skinQQ: sample ? 'OO 2008' : 'OO 2006',
      rosterMode: sample ? '显示' : '隐藏',
      files,
      cast,
      wallpaper: '',
      scenes: [XP.make('desk')],
    };
    if (sample)
      p.scenes = [
        ['desk', { sec: 2, tip: '显示' }],
        ['openFile', { source: 'album', sec: 3 }],
        ['properties', { source: 'album', keep: '保留', sec: 3.5 }],
        ['photo', { source: 'photo', sec: 3, zoom: 1.06, focus: '中间' }],
        ['notify', { actor: 'friend', keep: '保留', sec: 3, text: '还记得校运会那张合影吗？' }],
        [
          'dialogue',
          {
            actor: 'friend',
            text: '小林 | 还记得校运会那张合影吗？\n我 | 在教学楼门口拍的那张？\n小林 | 对，毕业纪念册还差这张。',
            draft: '周末我带给大家吧。',
            mistake: '',
            autoReply: '好呀！记得在贴吧回个帖。',
            sec: 9,
          },
        ],
        [
          'note',
          {
            source: 'memo',
            frame: { x: 136, y: 80, w: 449, h: 321 },
            typing: '\n还有，带上毕业纪念册。',
            py: '',
            highlight: '毕业纪念册',
            sec: 5,
            keep: '保留',
            wrong: '还有手机',
          },
        ],
        [
          'group',
          {
            actor: 'friend',
            sec: 6,
            draft: '这就发。',
            mistake: '',
            keep: '保留',
            text: '小雨 | 纪念卡做好了吗？\n我 | 昨晚刚做好。\n阿杰 | 发群里吧，周六带给大家。',
          },
        ],
        ['album', { source: 'photo', author: '小满', sec: 3 }],
        ['sendImage', { source: 'photo', sec: 3 }],
        [
          'music',
          {
            source: 'song',
            author: '三班',
            keep: '最小化',
            ttTone: '深蓝水晶',
            sec: 5,
            volume: 48,
            playlist: '小满 - 夏日留言 | 03:42\n三班 - 放学以后 | 04:18',
            lyrics: '风吹过教学楼的走廊\n广播里响起熟悉的歌\n又到了说再见的时候\n周末，老地方见',
            musicTail: '继续播放',
          },
        ],
        ['duSearch', { keep: '沿用浏览器' }],
        ['duList', { keep: '沿用浏览器' }],
        ['duTopic', { keep: '沿用浏览器', wordList: 'zhoumo | 周末 周沫 周某 周默' }],
        ['newsHub', { keep: '沿用浏览器', sec: 5 }],
        ['newsPaper', { keep: '沿用浏览器', sec: 6 }],
        ['calendar', { sec: 3.5, day: p.day, keep: '清空', newTime: '16:31:20' }],
        ['shutdown', { sec: 5 }],
      ].map(([type, s]) => ({ ...XP.make(type), ...s }));
    return p;
  }
  for (const k of ['hao', 'images', 'zhidao', 'mpsearch']) presets[k].brandName = '百渡';
  const browse = add('百渡与门户网站', 'xp/ie');
  const du = { brandName: '百渡', addressBase: 'http://www.baiduo.com/' };
  const lead = '毕业纪念册';
  const resultRows = [
    '毕业纪念册_三班吧_百渡贴吧 | 有谁还留着校运会那张合影？征集毕业纪念册照片和同学留言。 | tieba.baiduo.com/f?kw=三班',
    '毕业纪念册怎么做_百渡知道 | 我们打算每人写一页留言，再放一张生活照。有哪些好用的排版工具？ | zhidao.baiduo.com/question/32783.html',
    '青春不散场　毕业纪念册在线相册 | 十七岁的单车、校门口的报刊亭和夏日午后的操场。 | album.example/2008/class3/',
    '初中同学录　校园社区 | 找人、建班级、上传毕业照，和同桌再说声你好。 | class.example/school/303',
    '毕业纪念册素材下载 | 边框、留言卡、封面和手写字体。 | photo.example/download/cover.htm',
  ].join('\n');
  browse(
    'duSearch',
    '百渡搜索 · 首页与结果',
    {
      ...du,
      query: lead,
      py: '',
      searchMode: '输入后搜索',
      results: resultRows,
      searchCount: '1,280,000',
      promos:
        '毕业相册 定制印刷 | 班级合影、通讯录，一本珍藏 | www.album.example\n校园冲印 | 底片扫描　照片冲印 | photo.example',
      related: '毕业留言　同学录　毕业相册　纪念册封面　毕业歌曲',
      hitIndex: 1,
    },
    9,
    'ie/299',
  );
  const bar = {
    ...du,
    site: '三班吧',
    url: 'http://tieba.baiduo.com/f?kw=三班',
    stats: '主题数  326　 帖子数  4067　 会员  128',
  };
  browse(
    'duList',
    '百渡贴吧 · 主题列表',
    {
      ...bar,
      topics: [
        '6201 | 138 | 【置顶】新人报到 请先阅读吧规 | 吧务组 | 06-12',
        '2856 | 60 | 【置顶】通讯录更新，大家来留个言 | 老班长 | 06-14',
        '1560 | 32 | 【求助】毕业纪念册还差一张照片 | 小林 | 09:41',
        '912 | 28 | 运动会的照片已经传到空间了 | 小雨 | 09:36',
        '527 | 18 | 周末回学校吗 | 蓝色天空 | 09:21',
        '406 | 11 | 校园广播站最后一期点歌 | 晴天 | 09:17',
        '355 | 10 | 还记得初一的同桌吗？ | 阿杰 | 08:43',
        '309 | 6 | 谁会用电脑做电子相册 | 过客 | 08:21',
        '244 | 5 | 学校门口新开的照相馆 | 夏至 | 08:00',
        '135 | 3 | 毕业留言大集合 | 老班长 | 06-17',
        '118 | 3 | 旧校服不要扔 | 小鱼 | 06-17',
        '88 | 2 | 你们都想去哪所学校？ | 天蓝 | 06-16',
      ].join('\n'),
      related: '同学录　校友　毕业　校园　摄影',
      hitIndex: 3,
    },
    5,
  );
  browse(
    'duTopic',
    '百渡贴吧 · 帖子与回帖',
    {
      ...bar,
      url: 'http://tieba.baiduo.com/f?kz=61803',
      title: '【求助】毕业纪念册还差一张照片',
      posts:
        '小林 | 校运会结束后，我们在笃学楼前拍了一张合影。有人留着吗？ | 09:15\n123.33.18.* | 沙发 | 09:16\n阿杰 | 我记得是用班长的相机拍的。 | 09:21\n小雨 | 我再去翻翻以前的光盘。 | 09:41',
      replyText: '我找到了，周末带给大家！',
      py: '',
      replyAuthor: '',
      submitMode: '发表并刷新',
    },
    10,
  );
  const headlines = [
    '沿江多地加强巡查　部分渡口今起暂停通航',
    '多所学校开通网上校友录　往届照片可查询',
    '市区首条地铁线路试运营　首日客流破纪录',
    '国际油价连续五日下跌　国内市场反应平稳',
    '多地举行公交调价听证会　市民代表发言',
    '图书馆暑期免费开放　增设自习室',
    '高考志愿填报咨询会本周举行',
    '各地迎接暑期铁路客流高峰',
    '夏日摄影展明日开幕　展出作品近百幅',
    '全市中学生足球联赛圆满结束',
    '校园广播站征集毕业歌曲',
    '文化广场露天电影本周放映',
  ].join('\n');
  const portal = {
    source: '',
    leadArt: '航天发射',
    focusImage: '',
    clipFirst: '',
    clipSecond: '',
    clipThird: '',
    headline: '南方多地迎来强降雨　气温回落',
    deck: '[沿海各地启动防汛预案　气象台发布暴雨预警]\n[图集：雨中的早高峰　铁路部门增开临时列车]',
    headlines,
    sideLinks:
      '各地启动应急预案　保障正常出行\n油价变动引关注　专家解读\n暑期铁路将增开多趟临客\n城市变迁三十年　老照片征集',
    photoTitle: '新一代气象卫星点火升空',
    adTitle: '直击全球金融市场',
    videoLabels: '夏日校园写真\n短片《同桌》\n音乐节现场',
    promoText:
      '新城花园 开盘在即 | 暑假去哪儿玩 | 数码新品发布 | 夏日清凉特惠 | 旧照片有奖征集 | 大学城业主论坛',
    columnNotes: '市场热点一周回顾\n财经访谈 今晚播出\n本周车展新车亮相\n家用轿车试驾报告',
    hubMove: '停留并点击',
    hitIndex: 2,
  };
  browse('newsHub', '新闻门户 · 三栏首页', { site: '新朗网', url: 'http://www.xinlang.com.cn/', ...portal }, 7);
  browse(
    'gameHub',
    '游戏门户 · 资讯首页',
    {
      site: '17137',
      url: 'http://www.17137.com/',
      ...portal,
      headline: '暑期新服开放　公会招募正式启动',
      deck: '[新手指南]　[活动专题]　[大区查询]　[游戏论坛]',
      headlines:
        '竞速大赛周五报名　全区玩家齐聚新赛道\n新资料片上线　公会系统全面更新\n在线冲级活动奖励名单　幸运玩家速查\n本周新游测试时间表　新服开服预告\n新手必看　五分钟学会组队与交易\n社区截图大赛第一季获奖名单\n人气网络游戏每日排行榜\n暑假组队活动　连续登录领取礼包\n最新客户端补丁下载地址公布\n网吧联赛总决赛周六举行',
      sideLinks: '开服时间表\n热门游戏专区\n攻略与心得\n新手卡领取\n论坛精华帖',
      leadArt: '仙侠世界',
      videoLabels: '高手面对面\n战队训练日\n公会风云录',
      promoText: '新游发号 | 热门游戏榜 | 周末双倍经验 | 网吧联赛报名 | 截图有奖 | 资料站',
      columnNotes: '银幕背后的配音演员\n游戏音乐节本周开场\n城市赛赛程公布\n竞速组决赛回顾',
      photoTitle: '云海问道全新资料片今日开启',
      adTitle: '新区开放　免费试玩',
    },
    7,
  );
  browse(
    'newsPaper',
    '门户文章 · 正文与评论',
    {
      site: '新朗网',
      url: 'http://news.xinlang.com.cn/edu/0618.html',
      channel: '教育频道',
      title: '多所学校开通网上校友录　往届照片可查询',
      author: '校园晚报',
      date: '2008年06月18日 09:12',
      text: '本报讯　毕业季来临之际，我市多所学校在校园网上开通校友录，欢迎各届毕业生登录查询。\n首批上线的资料包括历届毕业照、校运会照片及校园广播站存档。部分老照片背后还保留着同学们的手写留言。\n学校负责人表示，校友可以提供班级和毕业年份，向档案室申请查阅原件。\n本周六上午，学校还将在教学楼前举办老照片展。',
      sideLinks: '摄影大赛获奖名单\n征集毕业季老照片\n母校开放日参观指南\n图书馆暑期开放时间\n校友会本周六举行',
      leadArt: '校园操场',
      comment: '小雨 | 找到我们班的照片了！\n老同学 | 周六一起回学校看看吧。',
      source: '',
      scrollMode: '滚到评论',
    },
    8,
  );
  const displayDefaults = {
    inputSkin: '智拼 ABC',
    fileExtensions: '隐藏',
    imeBadge: '精简',
    clickTone: '原声',
    clickVolume: 36,
    pointerSpeed: '自然',
    exportRate: '60 fps',
    qqPanel: '双栏',
    imeBar: '输入时显示',
    imePlace: '跟随光标',
    imeCount: '9',
    imeGroup: '词组',
    qqType: '紧凑',
    qqStamp: '时分秒',
    qqWeather: '晴',
    browserView: '最大化',
    webLoad: '显示加载过程',
  };
  Object.assign(fields, {
    inputSkin: '中文输入法',
    fileExtensions: '已知文件扩展名',
    imeBadge: '任务栏输入法',
    clickTone: '鼠标点击声',
    clickVolume: '鼠标音量（0 至 100）',
    pointerSpeed: '鼠标移动速度',
    exportRate: '视频导出帧率',
    qqPanel: '私聊形象栏',
    qqPanelShot: '本镜形象栏',
    imeBar: '浮动状态条',
    imePlace: '候选框位置',
    imeCount: '每页候选数',
    imeGroup: '自动分词',
    qqType: 'OO 聊天字号',
    qqStamp: 'OO 时间戳',
    qqWeather: 'OO 2008 天气',
    browserView: '浏览器窗口',
    webLoad: '网页载入',
    shotView: '网页窗口',
    inputOverride: '本镜输入法',
    wordList: '自定义候选（每行 拼音 | 词1 词2 …）',
    brandName: '搜索站名',
    addressBase: '搜索首页网址',
    searchMode: '搜索过程',
    searchCount: '结果数量',
    promos: '推广链接（标题 | 摘要 | 地址）',
    related: '相关链接',
    hitIndex: '鼠标点击第几条',
    stats: '贴吧统计',
    topics: '点击 | 回复 | 标题 | 作者 | 最后更新',
    replyText: '现场回复',
    replyAuthor: '回帖昵称（留空使用自己）',
    submitMode: '回帖动作',
    headline: '头条标题',
    deck: '副标题',
    headlines: '新闻链接（每行一条）',
    sideLinks: '侧栏链接（每行一条）',
    leadArt: '内置头图（绑定图片优先）',
    focusImage: '右栏专题图',
    clipFirst: '第一张视频缩略图',
    clipSecond: '第二张视频缩略图',
    clipThird: '第三张视频缩略图',
    videoLabels: '视频缩略图标题（每行一个）',
    promoText: '顶栏链接（用 | 分隔）',
    columnNotes: '右栏图文（每行一个标题）',
    hubMove: '门户浏览',
    photoTitle: '头图说明',
    adTitle: '右栏专题标题',
    channel: '栏目',
    scrollMode: '阅读动作',
    playlist: '播放列表（每行 歌手 - 歌名 | 时长）',
    lyrics: '歌词（每行一句）',
    ttTone: '万万静听皮肤',
    ttSkin: '万万静听布局',
    musicTail: '切换镜头后',
    lens: '镜头景别',
    autoReply: '对方自动回复（留空关闭）',
  });
  Object.assign(options, {
    fileExtensions: ['隐藏', '显示'],
    imeBadge: ['精简', '完整', '隐藏'],
    clickTone: ['原声', '清脆', '轻声', '静音'],
    pointerSpeed: ['自然', '快速', '舒缓'],
    exportRate: ['60 fps', '30 fps'],
    qqPanel: ['双栏', '收起', '隐藏'],
    qqPanelShot: ['跟随全片', '双栏', '收起', '隐藏'],
    inputSkin: ['智拼 ABC', '微雨拼音', '搜鹿拼音', '隐藏输入法'],
    imeBar: ['输入时显示', '常驻', '隐藏'],
    imePlace: ['跟随光标', '桌面左下', '桌面右下'],
    imeCount: ['9', '6', '5'],
    imeGroup: ['词组', '单字'],
    qqType: ['紧凑', '标准', '大字'],
    qqStamp: ['时分秒', '日期和时间', '隐藏'],
    qqWeather: ['晴', '多云', '隐藏'],
    browserView: ['最大化', '普通窗口'],
    webLoad: ['显示加载过程', '直接显示'],
    shotView: ['跟随全片', '最大化', '普通窗口'],
    inputOverride: ['跟随全片', '智拼 ABC', '微雨拼音', '搜鹿拼音', '隐藏输入法'],
    searchMode: ['输入后搜索', '只展示首页', '只输入', '只展示结果'],
    submitMode: ['发表并刷新', '保留草稿', '仅浏览'],
    leadArt: [
      '航天发射',
      '交易大厅',
      '财经采访',
      '汽车展',
      '树下人像',
      '同窗',
      '音乐现场',
      '校园操场',
      '雨中街道',
      '田径比赛',
      '网吧',
      '仙侠世界',
      '无图',
    ],
    hubMove: ['停留并点击', '向下浏览', '浏览后返回'],
    scrollMode: ['滚到评论', '停在正文'],
    ttTone: ['深蓝水晶', '浅蓝经典'],
    ttSkin: ['经典三窗', '显示均衡器'],
    musicTail: ['停止', '继续播放'],
    lens: ['全景', '输入特写', '聊天记录特写', '好友面板特写', '网页正文特写'],
  });
  const webTypes = [
    'baidu',
    'tieba',
    'zone',
    'blog',
    'forum',
    ...groups['怀旧网页 · IV 6'],
    ...groups['百渡与门户网站'],
  ];
  const typingTypes = [
    'note',
    'chat',
    'baidu',
    'dialogue',
    'draftQQ',
    'group',
    'offline',
    'duSearch',
    'duTopic',
    'customApp',
    'word',
    'hao',
    'searchXP',
  ];
  const displayKeys = Object.keys(displayDefaults);
  Object.assign(XP, { displayKeys, displayDefaults, webTypes, typingTypes });

  function surf() {
    const p = blank(true);
    p.title = 'OO与百渡';
    p.time = '13:42:08';
    const durations = {
      dialogue: 7,
      music: 5,
      duSearch: 7,
      duList: 3,
      duTopic: 8,
      newsHub: 4,
      newsPaper: 4,
      gameHub: 4,
    };
    p.scenes = Object.entries(durations).map(([type, sec]) => ({
      ...(p.scenes.find((s) => s.type === type) || XP.make(type)),
      sec,
    }));
    Object.assign(p.scenes[0], {
      text: '好友 | 你还有校运会那张合影吗？\n我 | 我这儿有一张。\n好友 | 太好了！毕业纪念册就差它了。',
      draft: '周末带给你。',
      autoReply: '记得在贴吧回个帖啊！',
      wordList: 'zhoumo | 周末 周沫 周默',
    });
    Object.assign(p.scenes.at(-1), { keep: '沿用浏览器' });
    return p;
  }
  XP.surf = surf;
  // Search accepts legacy names. Only known selectors and unmodified built-in labels are migrated on import.
  const searchMap = {
    'Windows XP': 'Windesk XP',
    '腾讯 QQ': '滕讯OO',
    腾讯: '滕讯',
    千千静听: '万万静听',
    千千静音: '万万静听',
    'Internet Explorer': 'Internet Voyager',
    'Internet\\nExplorer': 'Internet\\nVoyager',
    'Microsoft Office': 'MicaSoft Works',
    'Microsoft Word': 'MicaSoft Write',
    'Microsoft Excel': 'MicaSoft Calc',
    'Word 2003': 'Write 2003',
    'Excel 2003': 'Calc 2003',
    'Microsoft Corp.': 'MicaSoft Studio',
    Windows: 'Windesk',
    WINDOWS: 'WINDESK',
    'wmplayer.exe': 'wdplayer.exe',
    'iexplore.exe': 'ivoyager.exe',
    'time.windows.com': 'time.windesk.example',
    微软拼音: '微雨拼音',
    搜狗拼音: '搜鹿拼音',
    '智能 ABC': '智拼 ABC',
    WinRAR: 'WinRarX',
    Winamp: 'Wavamp',
    WINAMP: 'WAVAMP',
    Foxmail: 'FozMail',
    暴风影音: '飓风影音',
    酷狗音乐: '酷兔音乐',
    Kugoo: 'Kutoo',
    KUGOO: 'KUTOO',
    迅雷: '迅霆',
    瑞星: '瑞光',
    '360 安全卫士': '365 安全管家',
    Qzone: 'Ozone',
    'qzone.qq.com': 'ozone.oo.example',
    'mail.qq.com': 'mail.oo.example',
    Baidu: 'Baiduo',
    百度: '百渡',
    'baidu.com': 'baiduo.com',
    hao123: 'hao321',
    'hao<span>123': 'hao<span>321',
    优酷: '悠酷',
    土豆: '土逗',
    '<i>YOU</i>KU': '<i>YOO</i>KU',
    'youku.com': 'yookoo.example',
    猫扑: '喵扑',
    'mop!': 'mow!',
    'mop.com': 'mow.example',
    天涯: '天崖',
    'tianya.cn': 'tianyaa.example',
    校内网: '校里网',
    'xiaonei.com': 'xiaoli.example',
    '网易 163': '网意 166',
    'mail.163.com': 'mail.166.example',
    搜狐: '搜虎',
    新浪: '新朗',
    网易: '网意',
    雅虎: '雅狐',
    中央电视台: '中心电视台',
    新华网: '星华网',
    人民网: '民声网',
    凤凰网: '凤鸣网',
    'TOM |': 'TOMI |',
    央视国际: '全视国际',
    淘宝网: '淘贝网',
    卓越网: '优越网',
    当当网: '叮当网',
    赶集网: '赶场网',
    易趣: '乐趣',
    口碑网: '口口网',
    西祠胡同: '西巷胡同',
    '怀旧网页 · IE 6': '怀旧网页 · IV 6',
    'IE 窗口': '浏览器窗口',
    'IE 论坛': 'IV 论坛',
    'IE 文件下载': 'IV 文件下载',
    千千阙歌: '旧日长歌',
    仙剑问道: '云海问道',
    QQ: 'OO',
    千千: '万万',
    IE: 'IV',
  };
  XP.aliasQuery = (text) => {
    text = String(text).replace(/qq/gi, 'QQ');
    for (const [k, v] of Object.entries(searchMap)) text = text.replaceAll(k, v);
    return text;
  };
  const baseClean = XP.clean;
  const num = (v, d = 0, min = 0, max = 99999) => (Number.isFinite(+v) ? Math.min(max, Math.max(min, +v)) : d);
  const str = (v, d = '') => String(v ?? d);
  const actions = [
    '移动',
    '单击',
    '双击',
    '右键',
    '按住',
    '松开',
    '拖动窗口',
    '最小化',
    '最大化',
    '还原',
    '关闭',
    '属性',
  ];
  const archiveName = (file) => /\.(rar|zip|7z)$/i.test(file);
  function fileDemo() {
    const p = blank();
    p.title = '桌面上的三个文件';
    p.files.push(
      { id: 'sunset', kind: 'image', name: 'DSC01273.jpg', art: 'summer', size: '726 KB', ...coords(7) },
      {
        id: 'readme',
        kind: 'text',
        name: '新建文本文档 (2).txt',
        text: '照片放在桌面上了。\n记得把压缩包也带上。',
        size: '1 KB',
        ...coords(8),
      },
      {
        id: 'bundle',
        kind: 'archive',
        name: '魔界插件.rar',
        size: '2.46 MB',
        text: '安装说明.txt | 1 KB\n界面预览.jpg | 178 KB\n资源包.zip | 2.28 MB',
        ...coords(12),
      },
    );
    p.scenes = [
      { ...XP.make('desk'), sec: 3 },
      ...['sunset', 'readme', 'bundle'].map((source, i) => ({
        ...XP.make('openFile'),
        source,
        sec: i === 2 ? 4 : 3,
      })),
      { ...XP.make('desk'), sec: 2 },
    ];
    return p;
  }
  function clean(raw) {
    const p = baseClean(raw);
    for (const s of p.scenes) {
      const label = XP.aliasQuery(s.caption);
      if (s.type === 'loginQQ' && label === 'OO 登录') s.caption = presets.loginQQ.caption;
      else if (label === presets[s.type].caption) s.caption = label;
      for (const k of ['inputOverride', 'brand', 'saverMode'])
        if (s[k] && Object.hasOwn(searchMap, s[k])) s[k] = searchMap[s[k]];
    }
    if (
      !raw.files &&
      !raw.cast &&
      !(raw.version >= 4) &&
      !p.scenes.some((s) => section[s.type]) &&
      !raw.scenes.some(
        (s) => s.actions?.length || s.source || s.frame || s.keep || s.editMode || s.wrong || s.actor,
      )
    )
      return p;
    const defaults = blank();
    const list = (a, d = []) => (Array.isArray(a) ? a : d);
    const unique = (arr, def) => {
      const ids = new Set();
      return arr.map((r, i) => {
        const id = str(r?.id, def + i);
        if (!/^[\w-]{1,80}$/.test(id) || ids.has(id)) throw Error('剧本内有重复或无效的编号。');
        ids.add(id);
        return { ...r, id };
      });
    };
    p.version = 4;
    for (const k of displayKeys)
      p[k] =
        k === 'clickVolume'
          ? num(raw[k] ?? displayDefaults[k], displayDefaults[k], 0, 100)
          : options[k].includes(raw[k])
            ? raw[k]
            : displayDefaults[k];
    if (searchMap[raw.inputSkin] && options.inputSkin.includes(searchMap[raw.inputSkin]))
      p.inputSkin = searchMap[raw.inputSkin];
    p.day = str(raw.day, defaults.day);
    p.wallpaper = str(raw.wallpaper);
    p.skinQQ = ['OO 2008', 'QQ 2008'].includes(raw.skinQQ) ? 'OO 2008' : 'OO 2006';
    p.rosterMode = raw.rosterMode === '隐藏' ? '隐藏' : '显示';
    p.files = unique(list(raw.files, defaults.files), 'f').map((r, i) => {
      const { id } = r,
        kind =
          ['file', undefined].includes(r.kind) && archiveName(r.name)
            ? 'archive'
            : ['shortcut', 'folder', 'text', 'image', 'audio', 'video', 'archive', 'file'].includes(r.kind)
              ? r.kind
              : 'file';
      const data = str(r.data);
      if (data && !formats[kind]?.test(data)) throw Error('素材格式无效，请重新导入 ' + r.name);
      return {
        id,
        kind,
        data,
        art: r.art === 'summer' ? 'summer' : '',
        name:
          kind === 'shortcut' && icons.includes(XP.aliasQuery(str(r.name)))
            ? XP.aliasQuery(str(r.name))
            : str(r.name, '新建文件'),
        parent: str(r.parent),
        size: str(r.size, kind === 'folder' ? '' : '1 KB'),
        date: str(r.date, p.day + ' 16:00'),
        text: str(r.text),
        hidden: r.hidden === true,
        trash: r.trash === true,
        icon: str(r.icon),
        x: num(r.x, coords(i).x, 0, 723),
        y: num(r.y, coords(i).y, 0, 504),
      };
    });
    for (const f of p.files) {
      let parent = f.parent,
        seen = new Set([f.id]);
      while (parent) {
        const dir = p.files.find((x) => x.id === parent);
        if (!dir || dir.kind !== 'folder' || seen.has(parent)) throw Error('文件夹层级无效，请检查 ' + f.name);
        seen.add(parent);
        parent = dir.parent;
      }
    }
    p.cast = unique(list(raw.cast, defaults.cast), 'c').map((c, i) => {
      const a = person(
        c.id,
        str(c.name, '联系人'),
        avatars.includes(+c.av) ? +c.av : 45,
        str(c.group, '我的好友'),
        str(c.signature),
        str(c.number),
      );
      return { ...a, level: str(c.level, '16'), status: str(c.status, '在线'), portrait: str(c.portrait) };
    });
    while (p.cast.length < 2) p.cast.push({ ...defaults.cast[p.cast.length], id: 'auto' + p.cast.length });
    Object.assign(p.cast[0], { name: p.me });
    Object.assign(p.cast[1], { name: p.friend, signature: p.signature });
    p.scenes.forEach((s, i) => {
      const r = raw.scenes[i];
      for (const k of [
        'source',
        'actor',
        'keep',
        'winEnd',
        'editMode',
        'wrong',
        'markText',
        'builtin',
        'windowId',
        'py',
        'shotView',
        'inputOverride',
        'qqPanelShot',
        'wordList',
        'lens',
        'autoReply',
        'ttSkin',
        'ttTone',
        'musicTail',
        'lyrics',
        'playlist',
      ])
        if (r[k] != null) s[k] = str(r[k]);
      if (searchMap[s.inputOverride] && options.inputOverride.includes(searchMap[s.inputOverride]))
        s.inputOverride = searchMap[s.inputOverride];
      if (s.source && allowedSource[s.type]) {
        const file = p.files.find((f) => f.id === s.source);
        if (file && !allowedSource[s.type].includes(file.kind))
          throw Error('第 ' + (i + 1) + ' 镜的文件类型与用途不符。');
      }
      if (r.frame)
        s.frame = {
          x: num(r.frame.x, 0, -700, 790),
          y: num(r.frame.y, 0, 0, 560),
          w: num(r.frame.w, 400, 90, 800),
          h: num(r.frame.h, 300, 60, 570),
        };
      if (Array.isArray(r.actions))
        s.actions = r.actions
          .map((a) => ({
            at: num(a?.at, 0, 0, s.sec),
            x: num(a?.x, 0, 0, 799),
            y: num(a?.y, 0, 0, 599),
            op: actions.includes(a?.op) ? a.op : '移动',
          }))
          .sort((a, b) => a.at - b.at);
    });
    return p;
  }
  const allowedSource = {
    photo: ['image'],
    note: ['text'],
    video: ['video'],
    music: ['audio'],
    directory: ['folder'],
    rar: ['archive'],
    sendImage: ['image'],
    capture: ['image'],
    invite: ['image', 'video'],
    voice: ['audio'],
    storm: ['video'],
    kugou: ['audio'],
    winamp: ['audio'],
    paint: ['image'],
    recorder: ['audio'],
    cameraXP: ['image', 'video'],
    images: ['image', 'folder'],
    mpsearch: ['audio'],
    album: ['folder', 'image'],
    wall: ['audio'],
    youku: ['video'],
    newsHub: ['image'],
    gameHub: ['image'],
    newsPaper: ['image'],
    customWeb: ['image'],
    display: ['image'],
  };
  const audioAt = {
    voice: 0.29,
    storm: 0.11,
    winamp: 0.11,
    kugou: 0.11,
    recorder: 0.1,
    cameraXP: 0.1,
    wall: 0.11,
    mpsearch: 0.45,
    youku: 0.18,
  };
  Object.assign(XP, {
    groups,
    glyph,
    section,
    labels,
    blank,
    fileDemo,
    archiveName,
    clean,
    person,
    avatars,
    coords,
    actions,
    allowedSource,
    audioAt,
    icons,
    formats,
  });
})();
