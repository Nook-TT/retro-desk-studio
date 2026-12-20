(()=>{
const {acts,$,q,put,style,toggle,show,tasks,cursor,h,pic,rows,frac,lines}=XP;
const legacyLogo=()=>'<span class="archive legacyBrand">'+XP.portalLogo('百渡')+'</span>';
const button='<span class="bdBtn">百渡一下</span>';
const nav='<div class="bdNav">新 闻　 <b>网 页</b>　贴 吧　知 道　MP3　图 片　网 站　更 多 »</div>';
const tpl=$('site').innerHTML;
function base(title,url){
 show('ie',true);tasks('xp/896',title+' - MicaSoft Internet Voyager');put('webCaption',title+' - MicaSoft Internet Voyager');put('href',url);
 $('site').className='web';style($('site'),'transform','none');
}
function loading(u,a,b){
 if(XP.project.webLoad==='直接显示')u=1;
 const p=frac(u,a,b),v=u>=a&&u<b;
 for(const id of ['waiting','loading','meter'])show(id,v);show('loaded',!v);
 style(q('#meter i'),'transform','scaleX('+p+')');
}
function scroll(u,a,b){
 const el=$('site'),view=q('.ieBody').clientHeight;
 const height=Math.max(view,el.offsetHeight),th=Math.round((view-32)*view/height),f=frac(u,a,b),pos=Math.round((height-view)*f);
 style(el,'transform','translateY(-'+pos+'px)');style($('webThumb'),'height',th+'px');style($('webThumb'),'top',Math.round(16+f*(view-32-th))+'px');
}
Object.assign(XP,{browserBase:base,browserLoad:loading,browserScroll:scroll});
acts.baidu=(s,i,start,typing)=>{
 const logo=legacyLogo();const results=rows(s.results);
 const search='<div class="bhome">'+logo+nav+'<div class="searchline"><div class="box"><span id="searchText"></span><i id="bPen"></i><div id="queryIme"></div></div>'+button+'</div><div class="bLinks">设百渡为首页　　　 高级搜索　　　 搜索帮助</div><div class="bLinks">百渡推广　 |　 About Baiduo　 |　 关于百渡</div><div class="bFoot">© 2006 Baiduo　使用百渡前必读　 网站导航</div></div>';
 const header='<div class="resTop">'+logo+'<div>'+nav+'<div class="searchline"><div class="box">'+h(s.query)+'</div>'+button+'　<u>高级搜索</u></div></div></div>';
 const list='<div class="resultPage">'+header+'<div class="bCount"><small>百渡一下，找到相关网页约 763 篇，用时 0.001 秒</small><b>网页</b></div>'+results.map(([t,desc,url],i)=>'<div class="bdHit"><u id="hit'+i+'">'+h(t)+'</u><div>'+h(desc)+'</div><span>'+h(url)+'　 16K　2006-7-13　</span><u>百渡快照</u></div>').join('')+'<div class="pageN">1　<u>2　 3　 4　 5　 6　 7　 8　 9　 下一页</u></div></div>';
 $('site').innerHTML=search+list;let prev=-1;
 return u=>{
  const isResult=u>.56;
  if(prev!==isResult){
    prev=isResult;base(isResult?'百渡搜索_'+s.query:'百渡一下，你就知道',isResult?'http://www.baiduo.com/s?wd='+s.query:'http://www.baiduo.com/');
    q('.bhome').hidden=isResult;q('.resultPage').hidden=!isResult;
  }
  if(!isResult){put('searchText',typing(u,'queryIme'));style($('bPen'),'opacity',Math.floor(u*s.sec*2)%2?'0':'1')}
  loading(u,.56,.643);scroll(0,1,2);if($('hit0'))toggle('hit0','tap',u>.915);
  cursor(u,[[0,377,362],[.06,314,331,'ibeam'],[.45,314,331],[.54,545,323],[.569,545,323,'busy'],[.685,545,323],[.86,183,266,'finger'],[1,183,266,'finger']])
 }
};
function web(type,title,url,html,a,b,points){
 base(title,url);$('site').innerHTML='<div class="'+type+'">'+html+'</div>';
 return u=>{loading(u,0,.062);scroll(u,a,b);cursor(u,points)}
}
acts.tieba=s=>{
 const logo=legacyLogo();
 const rr=rows(s.posts);
 return web('tb','百渡贴吧_'+s.site+'_'+s.title,s.url,
 '<div class="resTop">'+logo+'<div><div class="bdNav">新 闻　 网 页　<b>贴 吧</b>　 知 道　 MP3　 图 片　 网 站</div><div class="searchline"><div class="box">'+h(s.site.replace(/吧$/,''))+'</div><span class="bdBtn">进入贴吧</span>　<u>贴吧帮助</u></div></div></div>'+
 '<div class="tbBar"><span>登录　 注册　 返回贴吧首页</span>百渡贴吧 &gt; '+h(s.site)+' &gt; 浏览帖子</div><div class="topicTitle"><small>共 '+rr.length+' 篇帖子　只看楼主　回复本帖</small>'+h(s.title)+'</div>'+
 rr.map(([nick,v,date],j)=>'<div class="tbPost"><div><b>'+(j+1)+' 楼</b>　 '+h(v)+(j===rr.length-1&&s.link?'<br>　　 <u>'+h(s.link)+'</u>':'')+'</div><footer><span>回复此发言　 举报</span>作者： <u>'+h(nick)+'</u>　　 '+h(date)+'</footer></div>').join('')+
 '<div class="tbBack">共 1 页　　 <u>返回'+h(s.site)+'</u>　　 <u>发表回复</u></div>',.41,.61,[[0,183,266],[.26,387,384],[.37,731,436],[.62,730,469],[.87,213,430,'finger']])
};
acts.zone=s=>{
 const stars=Array.from({length:88},(_,i)=>'<i style="left:'+i*1777%672+'px;top:'+i*i*31%91+'px;font-size:'+(i%8+4)+'px">'+(i%8===1?'✦':'·')+'</i>').join('');
 return web('zone',s.site+' - Ozone',s.url,
 '<div class="zBar"><span>登录　 |　 注册　 |　 黄钻贵族　 |　 帮助</span><b>★</b> Ozone　 OO空间　　 空间首页　装扮空间</div>'+
 '<div class="zSky" data-layout-allow-overlap>'+stars+'<div class="moon"></div><strong>'+h(s.site)+'</strong><small>'+h(s.motto)+'</small><em>♪　 旧日长歌　　◀　Ⅱ　▶　▥</em></div>'+
 '<div class="zNav">主 页　　 日 志　　 相 册　　 音 乐　　 留 言 板　　 个人档　　 好 友</div>'+
 '<div class="modules"><aside><section><header>★　个人档</header><center>'+pic('qq/avatar/47')+'<b>'+h(s.author)+'</b>加为好友　 |　 发消息</center></section><section><header>★　最近访客</header><p>'+h(s.visitors)+'</p></section></aside>'+
 '<main><section><header>★　日志　　<span>更多 &gt;&gt;</span></header><h3><u>'+h(s.title)+'</u></h3><small>'+h(s.date)+'　　天气：阴　　心情：保密</small><p>'+h(s.excerpt)+'</p><footer>阅读全文 »　　 评论 (2)　　 转载 (0)　　 收藏</footer></section>'+
 '<section><header>★　留言板</header><p>主人还没有收到留言。</p></section></main></div>',1,2,[[0,213,430],[.26,494,346],[.52,557,416],[.70,514,412],[.92,335,344,'finger']])
};
acts.blog=s=>{
 const posts=rows(s.comment);
 return web('blog',s.title+' - '+s.site+(XP.project.version===4?' - 个人博客':' - 雨河博客'),s.url,
 '<div class="blogNav"><span>登录　 |　 注册　 |　 写博客</span><b>'+(XP.project.version===4?'我的':'雨河')+' BLOG</b>　　 博客首页　　排行榜　　博客圈</div><div class="blogSky"><div></div><b>'+h(s.site)+'</b><small>'+h(s.url.replace(/\/[^/]*$/,'/'))+'</small></div>'+
 '<div class="blogTabs">首页　　 我的日志　　 我的相册　　 好友　　 留言簿　　 个人资料</div><div class="blogWrap"><aside><header>个人资料</header><center>'+pic('qq/avatar/47')+'<b>'+h(s.author)+'</b>访问量　712 次</center><header>日志分类</header><p>◇　工作笔记 (17)<br>◇　生活点滴 (6)<br>◇　默认分类 (1)</p><header>最近更新</header><p>'+h(s.title)+'<br>' +(XP.project.version===4?'上一篇日志':'七月里的第一场雨')+'</p></aside>'+
 '<main><h2>'+h(s.title)+'</h2><small>'+h(s.date)+'　 |　 分类：工作笔记</small><article>'+lines(s.text).map(v=>'<p>'+h(v)+'</p>').join('')+'</article>'+
 '<footer>阅读 (73)　 |　 评论 ('+posts.length+')　 |　 引用 (0)　 |　 收藏</footer><header>网友评论</header>'+posts.map(([n,c],j)=>'<section><b>'+(j+1)+' 楼　'+h(n)+'</b><p>'+h(c)+'</p></section>').join('')+'<footer>发表评论　　 昵称　 __________　　 验证码　 ____</footer></main></div>',.48,.64,[[0,335,344],[.23,459,386],[.41,731,365],[.64,731,489],[.87,493,454],[.99,733,40]])
};
acts.forum=s=>{
 base(s.title+' - '+s.site,s.url);$('site').className='';$('site').innerHTML=tpl;
 if(XP.project.version===4){q('#site .forumName small').textContent='BBS　·　'+s.site;q('#site .nav').textContent='论坛首页　　生活茶馆　　校园风采　　音乐地带　　同城交友　　社区相册　　版主之家';q('#site .foot').textContent='Powered by BBS 4.1　　'+s.site}
 put('forumName',s.site);q('.crumb').childNodes[1].textContent=' '+s.site+(XP.project.version===4?' » 生活茶馆 » 自由讨论':' » 雨河茶馆 » 午夜杂谈');put('topic',s.title);
 $('thread').innerHTML=[s.text,s.comment].map((t,j)=>'<div class="post"><div class="author"><strong>'+h(j?XP.project.friend:XP.project.me)+'</strong>'+pic('qq/avatar/'+(j?45:85))+'注册会员<em>★★★</em></div><div class="postBody"><header><b>'+(j?'2 楼':'楼主')+'</b>发表于 '+XP.clock(XP.starts[XP.index]+j*2)+'　 |　 只看该作者</header>'+lines(t).map(v=>'<p>'+h(v)+'</p>').join('')+'<footer>个人资料　 发短消息　 加为好友　　　　　　　　　引用　 回复　 返回顶部</footer></div></div>').join('');
 return u=>{loading(u,0,.08);scroll(u,.45,.62);cursor(u,[[0,291,254],[.41,731,360],[.62,731,474],[1,457,431]])}
};
})();
