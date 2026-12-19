(() => {
  const s = PROJECT;
  const el = (id) => document.getElementById(id);
  const pic = XP.pic;
  document.querySelectorAll('img[data-icon]').forEach((e) => {
    e.alt = '';
    e.src = XP.icon(e.dataset.icon);
  });
  const buddyIcon = (name) => pic('im/' + name);
  const images = (array, prefix) => array.map((n) => buddyIcon(prefix + n)).join('');
  const text = (id, str) => (el(id).textContent = str);

  text('myname', s.me + ' (在线)');
  text('imTitle', '与 ' + s.friend + ' 聊天中');
  text('motto', s.friend + '：' + s.signature);
  const links = [
    ['xp/documents', '我的文档'],
    ['xp/computer', '我的电脑'],
    ['xp/network', '网上邻居'],
    ['xp/trash', '回收站'],
    ['xp/ie', '轻舟浏览器', 1],
    ['im/chat', '微语', 1],
    ['music/note', '蓝调随听', 1],
  ];
  for (const [src, label, shortcut] of links) {
    const cell = document.createElement('div');
    cell.className = 'shortcut' + (shortcut ? ' link' : '');
    cell.innerHTML = pic(src) + '<span></span>';
    cell.lastChild.textContent = label;
    el('icons').append(cell);
  }
  el('rail').innerHTML = [
    'FriendButton',
    'SBuddyButton',
    'MobileButton',
    'RtxButton',
    'ContentsButton',
    'CustomButton',
    'EaseButton',
    'NetDiskButton',
    'IntegratePanel',
  ]
    .map((n) => '<i>' + buddyIcon('panel-bar/' + n) + '</i>')
    .join('');
  el('utilities').innerHTML = images(
    [
      'MsgManagerButton',
      'IMHome',
      'TTButton',
      'MobileMsgButton',
      'GameButton',
      'IMMusicButton',
      'IMTVButton',
    ],
    '',
  );
  const friends = [
    [45, s.friend, s.signature],
    [54, 'ヤ小杰ヤ', '在线听歌中'],
    [40, '紫色风铃', '隐身ing...'],
    [7, '一网情深', '听歌，不聊'],
    [47, '阿辉', '明天见'],
    [80, '独孤求败', '有事留言'],
    [66, '快乐小青蛙', '去海边。'],
    [16, '老班长', '放假了！'],
  ];
  friends.forEach(([av, name, sig], i) => {
    const div = document.createElement('div');
    div.className = 'buddy' + (i === 1 ? ' vip' : i > 3 ? ' off' : '');
    div.id = 'buddy' + i;
    div.innerHTML = buddyIcon('avatar/' + av) + '<div><p></p><p></p></div>';
    div.querySelector('p').textContent = name;
    div.querySelector('p+p').textContent = sig;
    el('people').append(div);
  });
  el('bigTools').innerHTML = [
    ['Mail', '短信'],
    ['Video', '视频'],
    ['Mic', '语音'],
    ['SendFile', '传文件'],
    ['Space', '空间'],
    ['Invite', '邀请'],
  ]
    .map(([n, t]) => '<span>' + buddyIcon('im/IMBigToolbar' + n) + t + '</span>')
    .join('');
  el('smallTools').innerHTML =
    images(['Font', 'Face', 'OtherContent'], 'im/IMSmallToolbar') +
    '<i></i>' +
    images(['Picture', 'Catch', 'Scene', 'Superbag', 'Ptt'], 'im/IMSmallToolbar');
})();
