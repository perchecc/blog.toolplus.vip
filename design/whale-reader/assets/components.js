// Trusted markup only for button contents. User-facing strings are escaped.
(()=>{
const escapeHTML=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const strokes={
 lock:'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4m-4 4v2',
 pen:'m5 15 12-12 4 4L9 19l-6 2 2-6m10-10 4 4M5 15l4 4',
 mark:'M6 3h12v18l-6-4-6 4z',
 chat:'M4 4h16v13H9l-5 4V4zm4 5h8m-8 4h5',
 copy:'M8 8h12v13H8zM4 16V3h12',
 spark:'M10 4c.6 5 2 7 7 8-5 1-6.4 3-7 8-1-5-2-7-7-8 5-1 6-3 7-8zm9-2v6m-3-3h6',
 underline:'M6 4v7a6 6 0 0 0 12 0V4M4 21h16',
 sound:'M3 9h4l5-4v14l-5-4H3zM16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14',
 star:'m12 3 3 6 6 .8-4.5 4.6 1 6.6-5.5-3-5.5 3 1-6.6L3 9.8 9 9z',
 share:'M12 15V3m-5 5 5-5 5 5M4 12v9h16v-9',
 plus:'M4 12h16M12 4v16',minus:'M4 12h16',down:'m5 9 7 7 7-7',

 library:'M4 4v16M8 4v16m4-16h3v16h-3zM18 5l3 14',
 toc:'M4 6h16M4 12h16M4 18h16',book:'M2.5 4.5c3.3-.8 6.3-.6 9.5 1 3.2-1.6 6.2-1.8 9.5-1v15c-3.3-.8-6.3-.6-9.5 1-3.2-1.6-6.2-1.8-9.5-1v-15Zm9.5 1v15M5.7 9h3.2m-3.2 4H9m6-4h3.3M15 13h3.3',
 scroll:'M13.5 20h-10V4h12v7M7 8h5M7 12h4m7-1v10m-3-3 3 3 3-3',
 night:'M20.5 14a8.8 8.8 0 0 1-10.6-10.6A8.9 8.9 0 1 0 20.5 14Z',
 day:'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5',
 focus:'M8 4H5a1 1 0 0 0-1 1v3m12-4h3a1 1 0 0 1 1 1v3M8 20H5a1 1 0 0 1-1-1v-3m12 4h3a1 1 0 0 0 1-1v-3',
 leave:'M3 8h5V3m8 0v5h5M3 16h5v5m8 0v-5h5',
 up:'m5 15 7-7 7 7',left:'m15 5-7 7 7 7',right:'m9 5 7 7-7 7',close:'m6 6 12 12M6 18 18 6',check:'m4 13 5 5L20 6',
 search:'M17 10.5A6.5 6.5 0 1 1 4 10.5a6.5 6.5 0 1 1 13 0Zm-1.8 4.7L21 21', reset:'M3 4v6h6M3 10a9 9 0 1 1 1.3 7',
};
const icon=(key,size=22)=>'<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="'+strokes[key]+'"></path></svg>';
const btn=(name,inner,label='',cls='')=>'<button data-go="'+name+'" class="'+cls+'"'+(label?' aria-label="'+escapeHTML(label)+'"':'')+'>'+inner+'</button>';
function parts(p){
 const title=p.title.split('：');
 if(title.length>1&&title[0].length<28)return [title.shift(),title.join('：')];
 return [p.tags?.[0]||'文章',p.title];
}
const whale="<svg viewBox=\"0 0 36 28\" aria-hidden=\"true\" class=\"logo\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\">\n        <path d=\"M1 13.2C1 7 5.7 3.7 12.1 4c6.4.3 9.9 3.7 13.2 9.5 2.3.4 3.3-1.2 3.3-2.7-2.1-.5-4.4-2.4-4.3-6 2.5-.1 5 1 5.6 3 .9-2.1 2.4-3.6 5-3.8.4 3.5-1 5.7-3.9 6.7.1 4.7-1.7 8-6.1 10.5-3.6 2.1-7.5 2.8-12.1 2C6.4 22.2 1 19 1 13.2Z\" fill=\"currentColor\"/>\n        <circle cx=\"8\" cy=\"11.6\" r=\"1.35\" fill=\"var(--page)\"/>\n        <path d=\"M1.8 15.4c5 2.6 9.6 1.5 12.5.1M17.3 17.1c.8 2.6 2.4 3.8 4.9 4.1\" stroke=\"var(--page)\" stroke-width=\"1.35\" stroke-linecap=\"round\"/>\n      </svg>";
const brand="<button data-go=\"home\" class=\"brand\" aria-label=\"鲸鱼的博客首页\">\n      "+whale+"\n      <span>鲸鱼的博客</span>\n    </button>";
const library=icon("library",17)+"全部文章", exit=icon("leave",17)+"退出专注";
const header="<header id=\"bar\">\n    "+brand+"\n    <i class=\"vr\"></i><span id=\"context\"></span>\n    <button id=\"library\" data-go=\"articles\" aria-label=\"全部文章\">"+library+"</button><button id=\"phone\" data-go=\"phone\" aria-label=\"阅读工具\" aria-expanded=\"false\">•••</button>\n  </header>";
function tools({dual=true,spread=false,theme="light"}={}) {return btn('toc',icon('toc',22),'目录')+(dual?btn('mode',icon(spread?'scroll':'book',21),spread?'上下滚动阅读':'双栏翻页阅读'):'')+
 btn('type','<span class="letter">A</span>','阅读设置')+btn('night',icon(theme==='dark'?'day':'night',22),theme==='dark'?'日间模式':'夜间模式')+btn('focus',icon('focus',22),'专注模式 (F)');
}
function byline(d,minutes,author="鲸鱼在游泳"){return '<div class="metadata"><span>'+escapeHTML(author)+'</span><i></i><time>'+d[0]+' 年 '+Number(d[1])+' 月 '+Number(d[2])+' 日</time><i></i><span>约 '+minutes+' 分钟</span></div>'}
function lead(head,d,minutes,author){return '<div class="lead"><h1>'+escapeHTML(head)+'</h1>'+byline(d,minutes,author)+'</div>'}
function neighbors(i,count){return '<div class="prevnext">'+(i>0?btn('post:'+(i-1),icon('left',15)+'上一篇'):'<span></span>')+btn('toc','目录')+(i<count-1?btn('post:'+(i+1),'下一篇'+icon('right',15)):btn('articles','全部文章'))+'</div>';
}
function panelHead(name,type=false){return '<div class="panelhead"><h2>'+name+'</h2>'+(type?btn('reset','恢复默认','','reset'):'')+btn('close',icon('close',20),'关闭','close')+'</div>'}
function search(toc){return '<label class="filter">'+icon('search',18)+'<input type="search" id="filter" placeholder="'+(toc?'搜索小节':'搜索文章或标签')+'" autocomplete="off"></label>'}
function item(x,toc=true){return btn((toc?'locate:':'post:')+x.id,(x.extra?'<time>'+x.extra+'</time>':'')+'<span>'+escapeHTML(x.t)+'</span>','','item'+(x.on?' on':'')+(x.sub?' sub':''))}
const options=(k,list,v)=>'<div class="choices">'+list.map(([val,label])=>btn(k+':'+val,label,'',val===v?'on':'')).join('')+'</div>';
function settings({theme="light",fontSize=20,spread=false,face="sans",leading=1.94,width="normal",wide=true}={}){return '<div class="setting"><label>阅读背景</label><div class="theme">'+[['light','纯白'],['rice','暖纸'],['green','浅绿'],['dark','夜间']].map(([k,n])=>btn('paper:'+k,'<i class="swatch '+k+'">'+(theme===k?icon('check',17):'')+'</i><span>'+n+'</span>','',theme===k?'chosen':'')).join('')+'</div></div>'+
 '<div class="setting fields"><label>字号</label><div class="stepper">'+btn('smaller','A<sup>−</sup>','减小字号')+'<output>'+ (fontSize-(spread?2:0)) +'</output>'+btn('bigger','A<sup>+</sup>','增大字号')+'</div></div>'+
 '<div class="setting"><label>字体</label>'+options('face',[['sans','系统默认'],['serif','宋体'],['kai','楷体']],face)+'</div>'+
 '<div class="setting"><label>行距</label>'+options('line',[[1.65,'紧凑'],[1.94,'标准'],[2.23,'宽松']],leading)+'</div>'+
 (!wide?'':'<div class="setting"><label>阅读宽度</label>'+options('width',[['small','窄'],['normal','标准'],['large','宽']],width)+'</div>');
}
const pager="<footer id=\"pages\">\n      <button data-go=\"prevPage\"></button>\n      <span id=\"pageNo\" aria-live=\"polite\"></span>\n      <button data-go=\"nextPage\"></button>\n    </footer>";
const ui={escapeHTML,strokes,icon,btn,parts,whale,brand,library,exit,header,tools,byline,lead,neighbors,panelHead,search,item,options,settings,pager};
// The production bundle wraps this module in CommonJS even in a browser.
if(typeof window!=="undefined")window.WhaleReader=ui;
if(typeof module!=="undefined")module.exports=ui;
})();
