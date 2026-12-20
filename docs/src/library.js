// 这里定义每类镜头的默认内容。每集由独立的 JSON 文件保存。
(() => {
const presets={
 boot:{sec:7,caption:'Windesk XP 开机',welcome:'欢迎使用',volume:85},
 transfer:{sec:7,caption:'OO 文件传输',text:'我爸值夜班的时候，从监控上拷的。\n你家那栋楼，到底有几层？',file:'值班记录',size:'4.63 MB',path:'D:\\',direction:'接收',form:'文件夹'},
 computer:{sec:4.5,caption:'我的电脑',disk:'资料 (D:)',space:'18.6 GB',total:'37.2 GB',folders:'值班记录\n相片备份\n我的音乐\n新建文件夹'},
 folder:{sec:4.5,caption:'文件夹浏览',path:'D:\\值班记录',files:'电梯口.jpg | 128 KB | 2006-07-13 23:57\n07-14.avi | 4.50 MB | 2006-07-14 00:00\n交班.txt | 1 KB | 2006-07-14 00:01',select:'电梯口.jpg'},
 photo:{sec:5,caption:'图片查看器',file:'电梯口.jpg',media:'',zoom:1.55,focus:'上方',floor:'6',stamp:'2006-07-13  23:57:46'},
 baidu:{sec:7,caption:'百渡搜索',query:'雨河新村 七楼',py:'yuhe 雨河|xincun 新村| |qilou 七楼',results:'雨河新村有七楼吗？_雨河吧_百渡贴吧 | 我在这里住了十几年，从没见过七楼。有人有老楼的照片吗？ | post.baiduo.com/f?kz=71406\n雨河新村二期 房屋出租 - 雨河热线 | 两室一厅，南北朝向，六楼顶层，交通便利。 | www.yuhe.example/house/302.htm\n雨河新村公交线路查询 | 途经雨河新村的线路有 7 路、26 路、103 路。 | bus.yuhe.example/station.htm'},
 tieba:{sec:7,caption:'百渡贴吧',site:'雨河吧',url:'http://post.baiduo.com/f?kz=71406',title:'雨河新村有七楼吗？',posts:'209.***.18.* | 我在这里住了十几年，从没见过七楼。有人有老楼的照片吗？ | 2006-7-12 21:06\n南风过境 | 我就住顶楼。电梯只有六个按钮。 | 2006-7-12 21:29\n守夜人 | 我爸说以前有。去我空间，点第一篇日志，别看最后一段。 | 2006-7-13 02:17',link:'http://3761958.ozone.oo.example/'},
 zone:{sec:5,caption:'OO 空间',site:'守夜人的空间',url:'http://3761958.ozone.oo.example/',author:'守夜人',motto:'等最后一盏灯灭了，就回家。',title:'最后一趟电梯　[转自我的博客]',excerpt:'昨天半夜，物业交给我一串钥匙。\n每一把上面，都刻着 701。',date:'2006-07-13',visitors:'南风过境　　落叶无声　　风过无痕'},
 blog:{sec:8,caption:'个人博客',site:'夜班手记',url:'http://blog.yuhe.example/night/0713.html',author:'守夜人',title:'最后一趟电梯',date:'2006-07-13 02:14:07',text:'昨天半夜，物业交给我一串钥匙。都刻着 701。\n这栋楼是六层的。电梯里没有七楼的按钮。\n老师傅说，只要不看那段录像，就不会有人按门铃。',comment:'落叶无声 | 录像我已经发出去了。\n守夜人 | 快撤回来！看完的人，门牌都会变成 701。'},
 video:{sec:9,caption:'视频播放',file:'07-14.avi',media:'',floor:'7',stamp:'2006-07-14  00:00:00',plate:'701',offset:0,volume:75},
 error:{sec:4,caption:'系统报错',title:'wdplayer.exe - 应用程序错误',text:'“0x00701000”指令引用的“0x00000701”内存。该内存不能为“read”。\n\n要终止程序，请单击“确定”。',button:'确定',base:'播放器',sound:'错误'},
 freeze:{sec:3.5,caption:'死机残影',title:'Windesk Media Player',text:'正在结束程序，请稍候...',copies:10},
 blue:{sec:5,caption:'蓝屏',code:'PAGE_FAULT_IN_NONPAGED_AREA',stop:'0x00000050 (0x00000701, 0x00000000, 0x8054B0BA, 0x00000000)',driver:'win32k.sys',end:'黑场'},
 note:{sec:6,caption:'记事本',file:'交班.txt',text:'7 月 14 日　夜班值班记录\n\n一、零点后，请走楼梯。\n二、听到门铃，不要出声。\n\n',typing:'我家没有门铃。',py:'wo 我|jia 家|meiyou 没有|menling 门铃|。',highlight:'门铃'},
 chat:{sec:6,caption:'OO 聊天',text:'好友 | 你看完了？\n我 | 嗯。\n好友 | 你去看看你家门牌。',typing:'怎么了？',py:'zenme 怎么|le 了|？'},
 music:{sec:8,caption:'万万静听',title:'雨巷',author:'旧车站',media:'',volume:80},
 forum:{sec:7,caption:'IV 论坛',site:'雨河论坛',title:'[求助] 楼道里的灯又亮了',url:'http://bbs.yuhe.example/viewthread.php?tid=714',text:'明明整栋楼都停电了。\n谁知道六楼的灯为什么还亮着？',comment:'那盏灯是七楼的。'},
 desktop:{sec:3,caption:'桌面时钟',date:'2006年7月14日 星期五'}
};
const fields={caption:'镜头名称',sec:'时长（秒）',author:'作者 / 昵称',text:'正文',file:'名称（画面内显示）',size:'大小',path:'路径',direction:'方向',form:'传输类型',disk:'磁盘名',space:'可用空间',total:'磁盘容量',folders:'磁盘内的文件夹（每行一个）',files:'每行填写 文件名 | 大小 | 修改日期',select:'双击的文件名',zoom:'放大倍数（1 至 3）',focus:'放大位置',floor:'内置监控 · 楼层',stamp:'内置监控 · 时间',query:'搜索词',py:'拼音（可留空，改正文后自动清空）',results:'每行填写 标题 | 摘要 | 地址',site:'站点 / 空间名称',url:'地址栏内容',title:'标题',posts:'每行填写 昵称 | 正文 | 日期',link:'末楼链接',motto:'签名',excerpt:'日志摘要',date:'日期',visitors:'最近访客',comment:'回复',plate:'内置监控 · 门牌',offset:'视频起播秒数',volume:'音量（0 至 100）',button:'按钮文字',base:'背景',sound:'提示音',copies:'残影数量（1 至 18）',code:'错误名称',stop:'停止代码',driver:'文件名',end:'结尾画面',typing:'现场输入',highlight:'选中的文字',media:'替换素材'};
const options={direction:['接收','发送'],form:['文件夹','文件'],base:['播放器','桌面'],focus:['上方','中间','下方'],sound:['错误','消息','无'],end:['黑场','保持']};
const make=type=>({type,...presets[type]});
fields.welcome='欢迎文字';
// Keep the original recording at its native speed even when the boot is extended.
function bootTiming(sec){
 const chime=Math.max(sec*2/7,sec-5),tail=sec-chime,cut=Math.min(.46,chime*.25);
 return {chime,logoEnd:chime-cut,welcome:chime-cut*.42,desktop:chime+tail*.45,
   bar:chime+tail*.53,icons:chime+tail*.61,ready:chime+tail*.78,roster:chime+tail*.89};
}
const demo={version:3,title:'第七层',me:'风过无痕',friend:'落叶无声',signature:'天亮了就回家。',time:'23:58:54',scenes:'boot transfer computer folder photo baidu tieba zone blog video error freeze blue'.split(' ').map(make)};
demo.scenes.splice(9,0,{...make("folder"),caption:"打开录像",select:"07-14.avi",sec:3.5});
const clean=raw=>{
 if(!Array.isArray(raw?.scenes)||!raw.scenes.length)throw Error('剧本需要至少一个镜头。');
 const project={version:3};
 for(const k of ['title','me','friend','signature','time'])project[k]=String(raw[k]??demo[k]);
 if(!/^([01]\d|2[0-3]):[0-5]\d:[0-5]\d$/.test(project.time))throw Error('桌面时间请按 23:59:00 的格式填写。');
 project.scenes=raw.scenes.map((r,i)=>{
   if(!Object.hasOwn(presets,r?.type))throw Error('无法识别第 '+(i+1)+' 个镜头');
   const s=make(r.type);
   for(const [k,v] of Object.entries(s)){
     if(k==='type'||r[k]==null)continue;
     s[k]=typeof v==='number'?Number(r[k]):String(r[k]);
     if(typeof v==='number'&&!Number.isFinite(s[k]))throw Error('请检查数字 '+fields[k]);
   }
   if(s.sec<1||s.sec>300)throw Error('单个镜头时长为 1 至 300 秒。');
   if(s.media){
     const fmt={photo:/^data:image\/(png|jpeg|webp);base64,/,video:/^data:video\/(mp4|webm);base64,/,music:/^data:audio\/(mpeg|wav|x-wav|ogg|mp4);base64,/}[r.type];
     if(!fmt?.test(s.media))throw Error('请在创作台里重新选择素材。');
     s.assetName=String(r.assetName||'本地素材');
   }
   return s;
 });
 return project;
};
globalThis.XP={presets,fields,options,make,demo,clean,bootTiming};
})();
