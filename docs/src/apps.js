(() => {
  const el=id=>document.getElementById(id);
  const m={...XP.presets.music,artist:'旧车站',duration:25,list:['旧车站 - 雨巷','盛夏的风 - 纯音乐','夜班电台 - 未接来电']};
  // TT Experience uses four horizontal frames per button, including rollover.
  function sprite(parent,name,x,y,width,height,id='',state=''){
    const node=document.createElement('i');
    if(id)node.id=id;
    const file='tt/'+name+(name==='close2'?'.png':'.bmp');
    const url=window.TT_FILES[file];
    node.className='sprite '+state;
    node.style.cssText='left:'+x+'px;top:'+y+'px;width:'+width+'px;height:'+height+'px;background-image:url("'+url+'")';
    el(parent).append(node);
  }
  for(const [name,x,width] of [['stop',9,56],['prev',66,60],['play',127,70],['pause',127,70],['next',198,59],['browser',258,60]])
    sprite('deck',name,x,113,width,21,'tt'+name);
  for(const [name,x,width] of [['open',199,27],['minimize',230,27],['minimode',257,31],['close',288,28]])
    sprite('deck',name,x,3,width,20,'tt'+name);
  for(const [name,x,width] of [['playlist',216,31],['equalizer',248,37],['lyric',286,30]])
    sprite('deck',name,x,91,width,17);
  sprite('deck','progress2',295,44,12,28);
  sprite('deck','mute',295,76,12,11);
  for(const [win,bts] of [['equalizer',[['eq_enabled',199,27],['eq_profile',257,28],['reset',226,30],['close2',289,27]]],['songs',[['close2',289,27]]],['words',[['close3',288,28],['ontop',257,27],['desklrc',230,27]]]]){
    for(const [name,x,width] of bts)sprite(win,name,x,3,width,20);
  }
  for(const y of [36,60])sprite('equalizer','eqfactor_thumb2',40,y,11,13);
  for(const [i,level] of [0,7,5,3,0,-2,-2,1,4,6,7].entries()){
    const x=i===0?92:131+(i-1)*18;
    sprite('equalizer','eqfactor_full',x+4,59-level,5,25+level);
    sprite('equalizer','eqfactor_thumb',x,53-level,13,11);
  }
  const pad=n=>String(n).padStart(2,'0');
  el('song').textContent='01. '+m.artist+' - '+m.title;
  el('lrcTitle').textContent=m.title;
  el('lrcArtist').textContent=m.artist;
  m.list.forEach((track,i)=>{
    const r=document.createElement('div');
    for(const val of [pad(i+1)+'.',track,[pad(Math.floor(m.duration/60))+':'+pad(m.duration%60),'04:16','03:58'][i]]) {
      const tag=document.createElement('span');tag.textContent=val;r.append(tag);
    }
    el('listing').append(r);
  });
  // XP Notepad. The status bar counts the caret position from 1.
  for(const [title,shortcut] of [['新建(N)','Ctrl+N'],['打开(O)...','Ctrl+O'],['保存(S)','Ctrl+S'],['另存为(A)...',''],[],['页面设置(U)...',''],['打印(P)...','Ctrl+P'],[],['退出(X)','']]){
    const r=document.createElement(title?'div':'hr');
    if(title){const k=document.createElement('span');k.textContent=shortcut;r.append(title,k);if(shortcut==='Ctrl+S')r.id='saveItem'}
    el('fileMenu').append(r);
  }
})();
