(()=>{
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const params=new URLSearchParams(location.search)
let ar=params.get('lang')==='ar',slide=0
const t=(a,b)=>ar?b:a
const header=$('header')
function closeMenu(){header.classList.remove('open');$('#menu').setAttribute('aria-expanded','false')}
$('#menu').onclick=()=>$('#menu').setAttribute('aria-expanded',header.classList.toggle('open'))
document.addEventListener('click',e=>{if(!e.target.closest('#menu'))closeMenu()})
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()})
const sticky=()=>header.classList.toggle('solid',scrollY>36)
addEventListener('scroll',sticky,{passive:true});sticky()
let requestId=0
async function show(i){
 const id=++requestId
 const next=(i+3)%3
 const target=all('#scenes img')[next]
 if(next!==slide){
   target.fetchPriority='high'
   try{await target.decode()}catch{if(!target.naturalWidth)return}
   if(id!==requestId)return
 }

 slide=(i+3)%3
 all('#scenes img').forEach((img,n)=>{img.classList.toggle('on',slide===n);img.setAttribute('aria-hidden',n!==slide)})
 $('#caption').textContent=t([innerWidth<=680?'Entrance hall':'Dining room','Living room','Kitchen'][slide]+' · Concept',[innerWidth<=680?'مدخل المنزل':'غرفة الطعام','غرفة المعيشة','المطبخ'][slide]+' · تصوّر')
 $('#count').textContent='0'+(slide+1)
 $('.progress i').style.transform='translateX('+slide*100+'%)'
}
matchMedia('(max-width:680px)').addEventListener('change',()=>show(slide))
$('#next').onclick=()=>show(slide+1);$('#prev').onclick=()=>show(slide-1)
let start
$('#home').addEventListener('touchstart',e=>start=e.touches[0],{passive:true})
$('#home').addEventListener('touchend',e=>{if(!start)return;let dx=e.changedTouches[0].clientX-start.clientX;if(Math.abs(dx)>65&&Math.abs(e.changedTouches[0].clientY-start.clientY)<50)show(slide+(dx<0?1:-1))})
const dlg=$('dialog')
all('.shortcut').forEach((b,i)=>b.onclick=()=>all('.project')[i].click())
all('.project').forEach((b,n)=>b.onclick=()=>{
 dlg.dataset.photo=String(n)
 const source=b.querySelector('img')
 $('dialog img').src=source.currentSrc||source.src
 $('dialog h3').textContent=b.querySelector('h3').textContent
 $('dialog p').textContent=n?t('A circular ceiling light frames the cars on display. Track lighting and a warm wash of light bring out the black and gold lettering on the showroom wall.','تنعكس الإضاءة الدائرية على السيارات، وتبرز الإضاءة الموجّهة حروف الشعار السوداء والذهبية على حائط المعرض.'):t('Suspended lighting follows the length of the customer lounge. Small groups of armchairs leave a clear route from the glazed entrance.','تمتد وحدات الإضاءة المعلّقة بطول صالة الانتظار. يترك توزيع المقاعد في مجموعات صغيرة ممرًا واضحًا من المدخل الزجاجي.')
 dlg.showModal()
})
$('#close').onclick=$('dialog a').onclick=()=>dlg.close()
dlg.onclick=e=>{if(e.target===dlg)dlg.close()}
const slider=$('.compare input')
slider.oninput=()=>$('.compare').style.setProperty('--pos',slider.value+'%')
const frame=$('.compare')
const sources=['living','bath'].map(name=>{
 const a=new Image()
 a.fetchPriority='low'
 a.onerror=()=>{a.onerror=null;a.src='mi-'+name+'.jpg'}
 a.dataset.src='macan-'+name+'.avif'
 return a
})
let tabId=0
async function selectRoom(n){
 const id=++tabId
 const a=sources[n]
 a.fetchPriority='high'
 if(!a.src)a.src=a.dataset.src
 try{await a.decode()}catch{try{await a.decode()}catch{return}}
 if(id!==tabId)return
 frame.style.setProperty('--photo','url("'+a.src+'")')
 all('.tabs button').forEach((x,i)=>x.setAttribute('aria-pressed',i===n))
 slider.value=42;slider.oninput()
}
const watch=new IntersectionObserver(entries=>{
 if(!entries.some(e=>e.isIntersecting))return
 watch.disconnect()
 if(!tabId)selectRoom(0)
},{rootMargin:'700px'})
watch.observe(frame)
all('.tabs button').forEach((b,n)=>b.onclick=()=>selectRoom(n))
const area=$('#area'),range=$('#range'),level=$('#level'),state=$('#state'),choice=readParams(location.search)
area.value=range.value=choice.area
function options(){
 const st=state.value||choice.state,lv=level.value||choice.level
 state.replaceChildren(...STATES.map((s,i)=>new Option(t(['Half finished','Bare brick','Renovation'][i],s.name),s.id)))
 level.replaceChildren(...LEVELS.map((l,i)=>new Option(t(['Economy','Lux','Super Lux','Ultra Lux'][i],l.name),l.id)))
 state.value=st;level.value=lv
}
function calculate(){
 const a=/^[0-9٠-٩۰-۹]+$/.test(area.value.trim())?parseArea(area.value):NaN
 const v={area:a,state:state.value,level:level.value},e=estimate(v)
 $('#quote').hidden=$('#split').hidden=!e
 if(!e){$('output').textContent=t('Enter 40–600 m²','المساحة من ٤٠ إلى ٦٠٠ م²');$('#spec').textContent='';return}
 range.value=a
 const cost=money(e.low)+' – '+money(e.high)
 $('output').textContent=cost
 $('#spec').textContent=t(['Local ceramic tiles, plain paint, MDF doors and basic fittings.','Porcelain and ceramic tiles, spotlights, simple gypsum ceilings and HDF doors.','Large porcelain tiles, concealed lighting, natural wood doors and premium fittings.','Marble or imported porcelain, bespoke ceilings and integrated lighting.'][level.selectedIndex],e.level.includes.join('، '))
 $('#split div').replaceChildren(...e.rows.map(({name,amount},i)=>{
 const row=document.createElement('p'),val=document.createElement('bdi')
 row.textContent=t(['Kitchen and bathrooms','Floors and walls','Plumbing and electrical','Paint, gypsum and lighting','Plaster and insulation','Doors and windows',v.state==='old'?'Removal and preparation':'Initial works'][i],name)
 val.textContent=money(amount);row.append(val);return row
 }))
 $('#quote').href=whatsappUrl(t('Hello MACAN, I would like a site visit for a '+a+' m² apartment. '+state.selectedOptions[0].text+', '+level.selectedOptions[0].text+'. Estimated cost: EGP '+cost+'.',estimateMessage(v)))
}
range.oninput=()=>{area.value=range.value;calculate()}
area.oninput=state.onchange=level.onchange=calculate
const localized=all('[data-ar]')
localized.forEach(el=>el.dataset.en=el.innerHTML)
function language(){
 document.documentElement.lang=ar?'ar':'en';document.documentElement.dir=ar?'rtl':'ltr'
 document.title=t('MACAN — Interior Finishing & Renovation in Cairo','MACAN | تشطيب وتجديد المنازل والمساحات التجارية في القاهرة')
 $('#language').textContent=t('العربية','English')
 localized.forEach(el=>el.innerHTML=ar?el.dataset.ar:el.dataset.en)
 show(slide);options();calculate()
}
language()
$('#language').onclick=()=>{
 ar=!ar;language()
 const u=new URL(location.href);u.searchParams.set('lang',ar?'ar':'en')
 try{history.replaceState(null,'',u)}catch{}
}
$('form').onsubmit=e=>{
 e.preventDefault()
 let msg=[t('Hello MACAN, I would like to arrange a site visit.','أهلاً MACAN، أود تحديد موعد للمعاينة.'),$('#type').value,$('#place').value.trim(),$('#note').value.trim()].join('\n')
 window.open(whatsappUrl(msg),'_blank','noopener')
}
if(!matchMedia('(prefers-reduced-motion:reduce)').matches){
 const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.animate([{opacity:.15,transform:'translateY(18px)'},{opacity:1,transform:'none'}],{duration:580,easing:'ease-out'});io.unobserve(e.target)}}))
 all('.pad:not(#work)').forEach(el=>io.observe(el))
}
})()
