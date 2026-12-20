(()=>{
const $=id=>document.getElementById(id), q=s=>document.querySelector(s);
const h=v=>String(v??'').replace(/[&<>"']/g,a=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[a]));
const lines=s=>s.trim().split(/\r?\n/).filter(Boolean),rows=s=>lines(s).map(v=>v.split('|').map(t=>t.trim()));
const pic=path=>'<img src="'+window.ART[path]+'">',ico=n=>pic('xp/'+n);
const put=(id,v)=>{const e=$(id);if(e.textContent!==String(v))e.textContent=v};
const show=(id,b)=>{if($(id).hidden===!!b)$(id).hidden=!b};
const style=(e,k,v)=>{if(e.style[k]!==v)e.style[k]=v};
const toggle=(id,name,b)=>{const e=$(id);if(e.classList.contains(name)!==!!b)e.classList.toggle(name,!!b)};
const frac=(u,a=0,b=1)=>Math.max(0,Math.min(1,(u-a)/(b-a)));
const top=(title,icon,small=false)=>'<div class="xpTop">'+(icon?ico(icon):'')+'<span>'+h(title)+'</span><div class="xpControls">'+(small?'':'<i></i><i></i>')+'<i></i></div></div>';
const scroll='<div class="vscroll"><b></b><span></span><b></b></div>';
const stage=html=>$('stage').innerHTML=html;
const fileIcon=f=>({archive:'file-rar',image:'file-jpg',text:'file-txt',audio:846,video:846}[XP.fileKind(f)] || (/\.[A-Za-z0-9]+$/.test(f)?81:318));
const secs=t=>[Math.floor(t/60),Math.floor(t%60)].map(n=>String(n).padStart(2,'0')).join(':');
const acts={};
const task=(icon,title,active=true,contact)=>'<div class="task'+(active?' active':'')+'">'+(icon==='qq/im/icon'?'<img src="'+XP.face(contact||XP.project.cast?.[1])+'">':pic(icon))+'<span>'+h(title)+'</span></div>';
const tasks=(icon,title)=>{const old=[...$('tasks').querySelectorAll('.oldTask')];$('tasks').innerHTML=XP.project.version===4?(icon===null?'':task(icon,title)):(icon===null?'':task(icon,title))+(icon==='qq/im/icon'?'':task('qq/im/icon','与 '+XP.project.friend+' 聊天中',false));$('tasks').append(...old)};
const cursor=(u,points,manual=false)=>{XP.pointer.pose=XP.pointer.sample(u,points,manual)};
Object.assign(XP,{$,q,h,pic,ico,put,show,style,frac,toggle,rows,lines,task,tasks,acts,stage,top,cursor,secs});
function msg(name,at,text,mine=false){if(XP.project.qqStamp==='日期和时间')at=XP.activeWorld.day+' '+at;return '<div class="msg '+(mine?'mine':'')+'"><div>'+h(name)+'<span>'+h(at)+'</span></div><p>'+h(text)+'</p></div>'}
function qq(){
 show('im',true);show('roster',true);const p=XP.project;q('.imTop img').src=XP.face(p.cast?.[1]);
 tasks('qq/im/icon','与 '+p.friend+' 聊天中');put('imTitle','与 '+p.friend+' 聊天中');put('motto',p.friend+' (3761958)：'+p.signature);
 put('typed','');style($('caret'),'opacity','1');$('ime').replaceChildren();toggle('send','pressed',false);
}
acts.transfer=(s,i,start)=>{
 qq();const incoming=s.direction==='接收',dir=incoming?'接收':'发送',f=s.form==='文件夹'?318:fileIcon(s.file);
 $('messages').innerHTML=msg(incoming?(XP.project.version===4?XP.member(XP.project,s).name:XP.project.friend):XP.project.me,XP.clock(start),s.text,!incoming)+
 '<div id="transfer"><div class="transName">'+ico(f)+'<div><b>'+h(s.file)+'</b>　('+h(s.size)+')<br><span id="fileState"></span></div></div><div id="transProgress"><div id="transBar"></div></div><div id="transLink"></div></div>';
 return u=>{
  const a=frac(u,.34,.81),p=Math.round((a*.78+.22*a*a)*100);
  put('fileState',a===0?(incoming?'对方给您发送了一个':'准备向对方发送')+s.form:a<1?'正在'+dir+'…　'+p+'%　 '+Math.floor(673+Math.sin(p*.19)*43)+' KB/秒':dir+'完成。'+(incoming?'保存在 '+s.path+s.file:'对方已成功接收。'));
  put('transLink',a===0?dir+'　　'+(incoming?'另存为…　　拒绝':'取消'):a<1?'取消':'打开　　打开所在文件夹');
  $('logClip').scrollTop=9999;
  show('transProgress',a>0&&a<1);style($('transBar'),'width',p+'%');
  cursor(u,[[0,415,404],[.13,397,379],[.29,148,290,'finger'],[.35,148,291],[.49,306,324],[.73,306,324],[1,210,357]]);
  style($('caret'),'opacity',Math.floor(u*s.sec*2)%2?'0':'1');
 };
};
function explorer(title,path,body,side,info,count,home=false){
 tasks(home?'xp/computer':'xp/318',title);
 stage('<section class="win explorer">'+top(title,home?'computer':318)+
 '<div class="ieMenu"><b></b>文件(F)　 编辑(E)　 查看(V)　 收藏(A)　 工具(T)　 帮助(H)'+pic('ie/windows')+'</div><div class="ieTools"><b></b>'+pic('ie/back')+'后退 ▾'+pic('ie/forward')+'▾'+ico('up')+'<i></i>'+pic('ie/299')+'搜索　'+ico(318)+'文件夹<i></i>'+ico(358)+'▾</div>'+
 '<div class="address"><b></b>地址(D)<div class="url">'+ico(home?'computer':318)+h(path)+pic('ie/dropdown')+'</div>'+pic('ie/290')+'转到</div><div class="exContent"><aside>'+
 [[home?'系统任务':'文件和文件夹任务',side],['其它位置',[[home?358:'computer',home?'控制面板':'我的电脑'],['documents','我的文档'],[307,'共享文档'],['network','网上邻居']]]].map(([t,links])=>'<div><header><b>︽</b>'+t+'</header>'+links.map(([icn,l])=>'<p>'+ico(icn)+l+'</p>').join('')+'</div>').join('')+
 '<div><header><b>︽</b>详细信息</header><article>'+info+'</article></div></aside><div class="exMain">'+body+'</div></div><div class="exFoot"><span>'+count+' 个对象</span>'+ico('computer')+' 我的电脑</div></section>');
}
const tile=(name,id,icon,desc='')=>'<div class="tile" id="'+id+'">'+ico(icon)+'<span>'+h(name)+(desc?'<small>'+h(desc)+'</small>':'')+'</span></div>';
acts.computer=s=>{
 const folders=lines(s.folders),drive=s.disk.match(/[a-z]:/i)?.[0]||'D:';
 const home=()=>explorer('我的电脑','我的电脑','<h3>存储在这台计算机上的文件</h3><div class="tiles">'+tile('共享文档','share',307)+tile('我的文档','docs','documents')+'</div><h3>硬盘驱动器</h3><div class="tiles">'+tile('本地磁盘 (C:)','local',334,'本地磁盘')+tile(s.disk,'drive',334,'本地磁盘')+'</div><h3>有可移动存储的设备</h3><div class="tiles">'+tile('3½ 软盘 (A:)','usb',551)+tile('DVD 驱动器 (E:)','dvd',111)+'</div>',[[300,'查看系统信息'],[358,'添加/删除程序'],[367,'更改一个设置']],'<b>'+h(s.disk)+'</b><br>本地磁盘<br>可用空间　'+h(s.space)+'<br>总大小　　'+h(s.total),6,true);
 const disk=()=>explorer(s.disk,drive+'\\','<div class="tiles driveTiles">'+folders.map((n,i)=>tile(n,'folder'+i,318)).join('')+'</div>',[[318,'创建一个新文件夹'],[307,'将这个文件夹发布到 Web'],[367,'共享这个文件夹']],'<b>'+h(s.disk)+'</b><br>本地磁盘<br>文件系统　NTFS<br>可用空间　'+h(s.space),folders.length);
 const shortcut=q('[data-file="sys1"]')||q('#icons .shortcut:nth-child(2)');let prev=-1;
 return u=>{
  const n=u<.24?0:u<.64?1:2;
  if(prev!==n){prev=n;if(!n){stage('');tasks(null)}else if(n===1)home();else disk()}
  shortcut?.classList.toggle('sel',u>=.172&&u<.24);
  if(n===1)toggle('drive','sel',u>.574);if(n===2&&folders.length)toggle('folder0','sel',u>.916);
  cursor(u,[[0,210,357],[.15,39,106],[.245,39,106,'busy'],[.29,40,106],[.53,541,309],[.65,541,309,'busy'],[.68,541,309],[.87,310,170],[1,310,170]]);
 }
};
acts.folder=s=>{
 const rr=rows(s.files),idx=Math.max(0,rr.findIndex(r=>r[0]===s.select)),item=rr[idx]||['',''],name=s.path.split('\\').filter(Boolean).at(-1)||'文件夹';
 const format=f=>fileIcon(f)===318?'文件夹':XP.fileType({kind:'file',name:f});
 explorer(name,s.path,'<div class="exList"><header><span>名称　　　 ︿</span><span>大小</span><span>类型</span><span>修改日期</span></header><div class="items">'+rr.map(([n,z,d],j)=>'<div id="item'+j+'"><span>'+ico(fileIcon(n))+'<em>'+h(XP.displayName({kind:'file',name:n},XP.activeWorld))+'</em></span><span>'+h(z)+'</span><span>'+format(n)+'</span><span>'+h(d)+'</span></div>').join('')+'</div></div>',[[318,'创建一个新文件夹'],[307,'将这个文件夹发布到 Web'],[367,'共享这个文件夹']],'<b>'+h(item[0])+'</b><br>'+format(item[0])+'<br>大小　'+h(item[1])+'<br>修改　'+h(item[2]),rr.length);
 const fromBlog=XP.project.scenes[XP.index-1]?.type==='blog';const scrollBy=Math.max(0,idx-12);q('.items').style.top=-scrollBy*22+'px';
 return u=>{if(rr.length)toggle('item'+idx,'sel',u>.62);
 cursor(u,[[0,fromBlog?733:310,fromBlog?40:170],[.28,448,228],[.56,310,175+(idx-scrollBy)*22],[.92,310,175+(idx-scrollBy)*22,'busy']])}
};
function picture(s,id,video){
 const host=$(id);
 if(!s.media){const c=document.createElement('canvas');host.append(c);XP.camera(c,s);return c}
 const el=document.createElement(video?'video':'img');el.src=s.media;el.muted=true;el.preload='auto';host.append(el);
 el.onerror=()=>XP.mediaError='无法解码素材 '+s.assetName;
 return el;
}
acts.photo=s=>{
 const title=s.file+' - Windesk 图片和传真查看器';tasks('xp/307',s.file);
 stage('<div class="win photo">'+top(title,307)+'<div id="imageWell"></div><div class="photoTools">'+
 ['←','→','|','▣','↔','▧','|','⊕','⊖','|','↶','↷','|','✖','▤','▥','✎','|','?'].map((a,i)=>a==='|'?'<b></b>':'<i id="ph'+i+'">'+a+'</i>').join('')+'</div></div>');
 const el=picture(s,'imageWell',false);
 el.style.transformOrigin='50% '+({'上方':'12%','中间':'50%','下方':'88%'}[s.focus]||'50%');
 return u=>{const z=u<.39?1:u<.55?Math.sqrt(s.zoom):s.zoom;
 style(el,'transform','scale('+Math.max(1,Math.min(3,z||1))+')');
 toggle('ph7','sel',u>.32&&u<.61);cursor(u,[[0,310,175],[.30,348,516],[.6,348,516],[.76,543,355],[1,543,355]])}
};
function wm(s){
 tasks('xp/846','Windesk Media Player');
 stage('<div class="win wm">'+top('Windesk Media Player',846)+'<div class="wmMenu">文件(F)　 查看(V)　 播放(P)　 工具(T)　 帮助(H)</div><div class="wmHead">'+ico(846)+'<strong>正在播放 ⌄</strong>　 媒体库　　 翻录　　 刻录　　 同步　　 指南</div><div class="wmBody"><div id="wmWell"></div><aside><b>正在播放列表　 ▾</b><div>▸ '+h(s.file)+'</div></aside></div><div class="wmStatus"><span id="wmClock"></span><i></i>'+h(s.file)+'</div><div id="wTrack"><div id="wFill"></div></div><div id="wBottom"><strong id="playPause">▶</strong>　◼　│　◀◀　 ▶▶　　 ◀)))　<span></span><b>▣</b></div></div>');
 return picture(s,'wmWell',!s.still);
}
function syncVid(el,t){
 if(!el.duration||el.readyState<1)return;
 const to=Math.min(t,Math.max(0,el.duration-.042));
 if(Math.abs(to-el.currentTime)>.012)el.currentTime=to;
}
function movie(s,frozen=false){
 const el=wm(s);let last=-1;
 if(el.tagName==='VIDEO')el.addEventListener('loadedmetadata',()=>{if(el.isConnected)syncVid(el,XP.videoPoint)},{once:true});
 return (u,t)=>{
 const f=frac(u,.11,.985),time=Math.max(0,s.offset||0)+f*s.sec*.875,now=Math.floor(time*12);
 if(el.tagName==='CANVAS'){if(now!==last){const v=now/12;XP.camera(el,s,frac((v-(s.offset||0))/(s.sec*.875)),v);last=now}}
 else {XP.videoPoint=time;syncVid(el,time)}
 const done=u>=.985||(Number.isFinite(el.duration)&&time>=el.duration);
 put('wmClock',(u<.11?'已停止':done?'播放完毕':'正在播放')+'　 '+secs(Math.min(time,el.duration||Infinity))+' / '+secs(el.duration||s.sec*.875+(s.offset||0)));
 style($('wFill'),'width',Math.min(100,Math.round(100*(el.duration?time/el.duration:f)))+'%');
 put('playPause',u<.11||done?'▶':'Ⅱ');
 if(!frozen)cursor(u,[[0,310,197],[.08,140,526],[.13,140,526],[.23,626,436],[.87,626,436],[1,515,389]]);
 }
}
acts.video=s=>movie(s);
function behind(i){
 const s=XP.project.scenes.slice(0,i).reverse().find(v=>v.type==='video')||XP.presets.video;
 movie(s,true)(.985,0);
}
acts.error=(s,i)=>{
 if(s.base==='播放器')behind(i);else tasks(null);
 $('stage').insertAdjacentHTML('beforeend','<section id="alertBox" class="win">'+top(s.title,null,true)+'<article>'+ico(897)+'<div>'+h(s.text)+'</div></article><footer><b id="ok">'+h(s.button)+'</b></footer></section>');
 return u=>{show('alertBox',u>.055);toggle('ok','pressed',u>.886&&u<.94);cursor(u,[[0,515,389],[.32,528,296],[.62,470,307],[.82,400,350],[.95,400,350,'busy']])}
};
acts.freeze=(s,i)=>{
 behind(i);q('.wm .xpTop span').textContent=s.title+' (没有响应)';
 const count=Math.min(18,Math.max(1,Math.round(s.copies)));
 $('stage').insertAdjacentHTML('beforeend','<div id="trails">'+Array.from({length:count},(_,j)=>'<section class="win ghost" style="left:'+Math.round(123+244*j/count)+'px;top:'+Math.round(129+189*j/count)+'px">'+top('结束程序 - '+s.title,null,true)+'<article>'+h(s.text)+'<div><i></i></div><b>立即结束(E)</b>　<b>取消</b></article></section>').join('')+'</div>');
 return u=>{toggle('stage','hung',u>.1);[...$('trails').children].forEach((g,j)=>{if(g.hidden===(u>=.16+.56*j/count))g.hidden=!g.hidden});
 cursor(u,[[0,400,350,'busy'],[.13,200,148,'busy'],[.17,200,148,'busy'],[.72,436,332,'busy'],[.80,434,332,'busy']])}
};
acts.blue=s=>{
 stage('<div id="blue"><pre>A problem has been detected and Windesk has been shut down to prevent damage\nto your computer.\n\n'+h(s.code)+'\n\nIf this is the first time you\'ve seen this Stop error screen,\nrestart your computer. If this screen appears again, follow\nthese steps:\n\nCheck to make sure any new hardware or software is properly installed.\nIf this is a new installation, ask your hardware or software manufacturer\nfor any Windesk updates you might need.\n\nIf problems continue, disable or remove any newly installed hardware\nor software. Disable BIOS memory options such as caching or shadowing.\nIf you need to use Safe Mode to remove or disable components, restart\nyour computer, press F8 to select Advanced Startup Options, and then\nselect Safe Mode.\n\nTechnical information:\n\n*** STOP: '+h(s.stop)+'\n\n*** '+h(s.driver)+' - Address BF8057F9 base at BF800000, DateStamp 41107f7a\n\nBeginning dump of physical memory\n<span id="dump"></span></pre></div>');
 show('taskbar',false);show('cursor',false);
 return u=>{put('dump',u<.83?'Dumping physical memory to disk: '+Math.round(frac(u,.24,.83)*100):'Physical memory dump complete.');style($('black'),'opacity',s.end==='黑场'&&u>.9?'1':'0')}
};
// Rebuild every boot state from the playhead. Seeking and frame-by-frame export
// must not depend on timers, CSS keyframes or a GIF decoder's internal clock.
acts.boot=s=>{
 const clock=XP.bootTiming(s.sec);
 tasks(null);
 stage('<div id="bootStage"><div id="bootLogo">'+pic('xp/boot')+
   '<div class="xpBootTrack"><div id="bootBlocks"><i></i><i></i><i></i></div></div></div>'+
   '<div id="bootWelcome"><span></span></div></div>');
 const greeting=q('#bootWelcome span');
 greeting.textContent=s.welcome;
 greeting.style.fontSize=Math.max(15,Math.min(47,Math.floor(410/Math.max(1,Array.from(s.welcome).length))))+'px';
 return (u,t)=>{
   const loading=t<clock.logoEnd, welcome=t>=clock.welcome&&t<clock.desktop;
   show('bootStage',t<clock.desktop);
   show('bootLogo',loading);show('bootWelcome',welcome);
   // Three blocks travel in discrete 80 ms steps across a 15-slot mask.
   const tick=(Math.floor((t+.000001)/.08)+5)%18;
   style($('bootBlocks'),'transform','translateX('+((tick-2)*10)+'px)');
   show('icons',t>=clock.icons);show('taskbar',t>=clock.bar);
   show('roster',t>=clock.roster);show('trayQQ',t>=clock.roster);
   show('cursor',welcome||t>=clock.desktop);
   cursor(u,[[0,400,300]]);
   toggle('cursor','bootWait',t<clock.ready);
 };
};
Object.assign(XP,{explorer,picture,syncVid,qq,msg});
acts.desktop=s=>{
 tasks(null);put('date',s.date);return u=>{show('date',u>.59);cursor(u,[[0,367,255],[.46,773,584]])}
};
acts.chat=(s,i,start,typing)=>{
 qq();const list=rows(s.text);$('messages').innerHTML=list.map(([who,words],j)=>msg(who==='我'?XP.project.me:who==='好友'?(XP.project.version===4?XP.member(XP.project,s).name:XP.project.friend):who,XP.clock(start+j*.5),words,who==='我')).join('')+msg(XP.project.me,XP.clock(start+s.sec*.88),s.typing,true);
 return u=>{const c=u<.88?typing(u,'ime'):'';put('typed',c);style($('messages').lastChild,'display',u>=.88&&s.typing&&s.editMode!=='键入并删除'?'block':'none');
 if(u>=.88)$('ime').replaceChildren();$('logClip').scrollTop=9999;toggle('send','pressed',u>.864&&u<.9);
 cursor(u,[[0,302,311],[.23,291,440,'ibeam'],[.71,294,440],[.84,$('im').classList.contains('imPortraits')?416:522,491]])}
};
acts.note=(s,i,start,typing)=>{
 show('notepad',true);tasks('xp/327',s.file+' - 记事本');q('#notepad .xpTop').childNodes[1].textContent=s.file+' - 记事本';
 $('pageB').replaceChildren();let prev;
 return u=>{
 const text=s.text+typing(u,'noteIme'),a=text.lastIndexOf(s.highlight),progress=XP.project.version===4?frac(u,.885,.968):1,sel=s.highlight&&a>=0&&u>.845,amount=Math.max(1,Math.ceil(progress*s.highlight.length)),html=sel?h(text.slice(0,a))+'<mark>'+h(s.highlight.slice(0,amount))+'</mark>'+h(text.slice(a+amount)):h(text)+'<i id="pen"></i>';
 if(prev!==html){$('pageA').innerHTML=html;prev=html;$('noteClip').scrollTop=9999}
 if($('pen')){style($('pen'),'opacity',Math.floor(s.sec*u*2)%2?'0':'1');style($('noteIme'),'left',Math.min(257,$('pen').offsetLeft+6)+'px');style($('noteIme'),'top',Math.min(240,$('pen').offsetTop+74-$('noteClip').scrollTop)+'px')}
 const l=text.split('\n');put('coords','第 '+l.length+' 行，第 '+(l.at(-1).length+1)+' 列');
 show('fileMenu',u>.68&&u<.825);toggle('fileBtn','sel',u>.68&&u<.825);toggle('saveItem','sel',u>.77&&u<.825);
 const route=[[0,313,329,'ibeam'],[.53,313,329],[.658,121,151],[.712,121,151],[.786,146,214],[.83,146,214]];
 const mark=sel&&XP.project.version===4&&q('#notepad mark');
 if(mark){
   const note=$('notepad'),rect=note.getBoundingClientRect(),range=document.createRange();
   const node=mark.firstChild, count=node.length;
   range.setStart(node,count-1);
   range.setEnd(node,count);
   const box=range.getBoundingClientRect(), partial=progress*s.highlight.length-(amount-1);
   const x=note.offsetLeft+(box.left+box.width*partial-rect.left)*note.offsetWidth/rect.width;
   const y=note.offsetTop+(box.bottom-rect.top)*note.offsetHeight/rect.height-8;
   mark.style.backgroundColor=progress?'':'transparent';
   mark.style.color=progress?'':'inherit';
   route.push([.845,146,214],[.885,x,y,'ibeam']);
 }else route.push([1,251,314,'ibeam']);
 cursor(u,route)}
};
acts.music=s=>{
 tasks('tt/TTPlayer',s.title);show('music',true);put('song','01. '+s.author+' - '+s.title);put('lrcTitle',s.title);put('lrcArtist',s.author);q('#listing div span:nth-child(2)').textContent=s.author+' - '+s.title;
 return (u,t)=>{const pos=Math.max(0,t-.11*s.sec);
 const band=XP.spectra?.get(s.media)||window.SPECTRUM,bars=band[Math.floor(pos*15)%band.length];
 const d=bars.map((b,i)=>'M'+i*4+' 31v-'+(pos?b:1)+'h3v'+(pos?b:1)+'z').join('');
 if($('bands').getAttribute('d')!==d)$('bands').setAttribute('d',d);
 put('counter',secs(pos));show('ttplay',!pos);show('ttpause',!!pos);
 const total=XP.musicLen?.get(s.media)||25.17;q('#listing div span:last-child').textContent=secs(total);style($('posKnob'),'left',16+Math.round(143*(pos%total)/total)+'px');
 cursor(u,[[0,301,223],[.09,332,155],[.15,332,155],[.38,479,266]])}
};
})();
