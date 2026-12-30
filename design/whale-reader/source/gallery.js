const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
let group='',origin='',timer,cur
function theme(k){
 document.documentElement.dataset.theme=k
 all('[data-paper]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.paper===k))
 all('.example .theme button').forEach(b=>{
  b.classList.toggle('chosen',b.dataset.go==='paper:'+k)
  b.querySelector('i').innerHTML=b.classList.contains('chosen')?$('.chips button').innerHTML:''
 })
}
function notice(t){clearTimeout(timer);$('#notice').textContent=t;$('#notice').hidden=false;timer=setTimeout(()=>$('#notice').hidden=true,2000)}
function filter(){
 const term=$('#find').value.toLowerCase().trim()
 let n=0
 all('.card').forEach(card=>{
  const x=index[card.id]
  card.hidden=!!((group&&x.group!==group)||(origin&&x.origin!==origin)||![card.id,x.name,x.group,x.use,x.origin].join(' ').toLowerCase().includes(term))
  if(!card.hidden)n++
 })
 all('section[data-od-id]').forEach(s=>s.hidden=!s.querySelector('.card:not([hidden])'))
 const asset=['图标','设计变量'].includes(group)
 $('#assets').hidden=!asset;$('.filters').hidden=asset
 if(asset){
  all('#assets button').forEach(b=>{b.hidden=b.dataset.group!==group||!b.textContent.toLowerCase().includes(term);if(!b.hidden)n++})
 }
 $('#nothing').hidden=n>0
 $('#headline').textContent=group||'组件库'
 $('#sub').textContent=asset?n+' 项 · 点选可查看和复制'+(group==='图标'?' SVG':'样式变量'):term||group||origin?n+' 个组件 · 点击组件名称查看用法和代码。':intro
 all('[data-group-select]').forEach(b=>b.classList.toggle('sel',b.dataset.groupSelect===group))
 all('[data-origin]').forEach(b=>b.classList.toggle('sel',b.dataset.origin===origin))
}
function sample(i){
 const v=cur.samples[i]
 $('#specBox').innerHTML=v[1];$('#specBox').dataset.example=cur.id;$('#snippet').textContent=v[1]
 all('[data-variant]').forEach(b=>b.classList.toggle('sel',+b.dataset.variant===i))
 theme(document.documentElement.dataset.theme)
}
function openSpec(x){
 cur=x;$('#name').textContent=x.name;$('#usage').textContent=x.use
 $('.sampleLinks').innerHTML=x.samples.length>1?x.samples.map(([n],i)=>'<button data-variant="'+i+'">'+n+'</button>').join(''):''
 $('#dependency').textContent=x.dep||'tokens.css · reader.css'+(x.origin==='微信读书参考'?' · extension.css':'')
 sample(0);$('#spec').showModal();$('#spec').scrollTop=0
}
$('#find').oninput=filter
document.addEventListener('keydown',e=>{if(e.key==='/'&&!e.target.closest('input,textarea,dialog')){e.preventDefault();$('#find').focus()}})
$('#copy').onclick=async()=>{
 const code=$('#snippet').textContent
 try{await navigator.clipboard.writeText(code);$('#copy').textContent='已复制'}catch{
  const r=document.createRange();r.selectNodeContents($('#snippet'));getSelection().removeAllRanges();getSelection().addRange(r)
  $('#copy').textContent=document.execCommand('copy')?'已复制':'代码已选中，请手动复制'
 }
 setTimeout(()=>$('#copy').textContent='复制代码',1700)
}
$('#spec').onclick=e=>{if(e.target===$('#spec')&&!e.target.closest('.example')){const b=e.target.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)e.target.close()}}
document.addEventListener('input',e=>{
 const a=e.target
 if(a.type==='range')a.nextElementSibling.textContent=a.value+(a.max==='100'?'%':'')
 if(a.tagName==='TEXTAREA')a.nextElementSibling.firstElementChild.textContent=a.value.length+' / 300'
 if(a.type==='search'&&a.closest('.tile'))a.closest('.tile').querySelectorAll('.item').forEach(b=>b.hidden=!b.textContent.toLowerCase().includes(a.value.toLowerCase()))
})
document.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(!b)return
 const d=b.dataset
 if('groupSelect' in d||'origin' in d){
  if('groupSelect' in d){group=d.groupSelect;origin='';$('#find').value=''}else{origin=d.origin;group=''}
  filter();window.scrollTo(0,0);return
 }
 if(d.paper)return theme(d.paper)
 if(d.inspect)return openSpec(index[d.inspect])
 if(d.variant)return sample(+d.variant)
 if(d.asset)return openSpec({name:d.asset,use:d.group==='图标'?'继承文字色，装饰性图标不单独朗读。':'示例使用当前主题的计算值。复制变量引用可随纸色变化。',dep:d.group==='图标'?'内联 SVG':'tokens.css',samples:[['默认',d.group==='图标'?b.querySelector('svg').outerHTML:'var('+d.asset+')']]})
 if(b.id==='dismiss')return $('#spec').close()
 const ex=b.closest('.example')
 if(!ex)return
 const action=d.go||''
 if(action.startsWith('paper:'))return theme(action.slice(6))
 if(action==='bigger'||action==='smaller'){
  const o=ex.querySelector('output');o.textContent=Math.min(28,Math.max(17,+o.textContent+(action==='bigger'?1:-1)));return
 }
 if(b.closest('.choices')){b.parentElement.querySelectorAll('button').forEach(t=>t.classList.toggle('on',t===b));return}
 if(b.matches('[aria-pressed]')){b.parentElement.querySelectorAll('button').forEach(t=>t.setAttribute('aria-pressed',t===b));return}
 if(b.matches('[role=switch]')){b.setAttribute('aria-checked',b.getAttribute('aria-checked')!=='true');return}
 if(action==='reset'){ex.innerHTML=index[ex.dataset.example].html;return theme('light')}
 if(action==='night')return theme(document.documentElement.dataset.theme==='dark'?'light':'dark')
 if(action==='close'&&$('#spec').open)return $('#spec').close()
 if($('#spec').open)return
 openSpec(index[ex.dataset.example])
})
theme('light');filter()
