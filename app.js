const root=document.documentElement;
const nav=document.querySelector('.site-nav');
const menu=document.querySelector('.menu-toggle');
menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));nav.classList.toggle('open',open);});
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');menu.setAttribute('aria-expanded','false');}));
document.addEventListener('keydown',e=>{if(e.key==='Escape'){nav.classList.remove('open');menu.setAttribute('aria-expanded','false')}});
const chapters=[...document.querySelectorAll('main section[id]')];
const progress=document.querySelector('.progress div');
let queued=false;
function refresh(){queued=false;const max=root.scrollHeight-window.innerHeight;progress.style.width=(max>0?window.scrollY/max*100:0)+'%';let active='';for(const s of chapters){if(s.getBoundingClientRect().top<=100)active=s.id}for(const a of nav.querySelectorAll('a')){if(a.hash==='#'+active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')}}
function schedule(){if(!queued){queued=true;requestAnimationFrame(refresh)}}
window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule);window.addEventListener('load',schedule);refresh();
const dialog=document.querySelector('.zoom-dialog');
let previous;
document.querySelectorAll('.chart-frame').forEach(a=>a.addEventListener('click',e=>{if(!dialog.showModal)return;e.preventDefault();previous=a;const img=dialog.querySelector('img');img.src=a.href;img.alt=a.closest('figure').querySelector('h3').textContent;dialog.showModal();dialog.querySelector('button').focus()}));
dialog.querySelector('button').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
dialog.addEventListener('close',()=>{dialog.querySelector('img').removeAttribute('src');previous?.focus()});

const scatterWrap=document.querySelector('.scatter-wrap');
const tooltip=scatterWrap.querySelector('.point-tooltip');
let activeDot=null;
function hidePoint(){tooltip.hidden=true;activeDot=null}
function showPoint(btn){
  activeDot=btn;
  tooltip.querySelector('strong').textContent=btn.dataset.title;
  const n=Number(btn.dataset.words);
  const ending=n%100>=11&&n%100<=14?'слов':n%10===1?'слово':n%10>=2&&n%10<=4?'слова':'слов';
  tooltip.querySelector('span').textContent='Страница '+btn.dataset.page+' · '+n+' '+ending;
  tooltip.hidden=false;
  const r=btn.getBoundingClientRect(), w=scatterWrap.getBoundingClientRect(), tw=tooltip.offsetWidth, th=tooltip.offsetHeight;
  const x=r.left-w.left+r.width/2, y=r.top-w.top+r.height/2;
  let left=x+13, top=y-th-10;
  if(left+tw>w.width-6)left=x-tw-13;
  if(top<0)top=y+13;
  tooltip.style.left=Math.max(6,Math.min(left,w.width-tw-6))+'px';
  tooltip.style.top=Math.max(0,Math.min(top,w.height-th))+'px';
}
scatterWrap.querySelectorAll('.plot-dot').forEach(btn=>{
  btn.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')showPoint(btn)});
  btn.addEventListener('pointerleave',e=>{if(e.pointerType!=='touch'&&document.activeElement!==btn)hidePoint()});
  btn.addEventListener('focus',()=>showPoint(btn));
  btn.addEventListener('blur',hidePoint);
  btn.addEventListener('click',()=>showPoint(btn));
});
window.addEventListener('resize',()=>{if(activeDot)showPoint(activeDot)});
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.plot-dot'))hidePoint()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')hidePoint()});
const poemDialog=document.querySelector('.poem-dialog');
const poemScroll=poemDialog.querySelector('.poem-scroll');
const poemTitle=poemDialog.querySelector('h2');
const poemClose=poemDialog.querySelector('.poem-close');
const poemTemplates=[...document.querySelector('#poem-pages').content.querySelectorAll('.poem-page')];
let previousCell;
document.querySelectorAll('.rhyme-cell').forEach(btn=>btn.addEventListener('click',()=>{
  const selected=poemTemplates.find(page=>page.dataset.page===btn.dataset.page);
  if(!selected)return;
  previousCell=btn;
  poemTitle.textContent=selected.dataset.title;
  const pages=poemTemplates.filter(page=>page.dataset.start===selected.dataset.start).map(page=>{
    const clone=page.cloneNode(true);
    const img=clone.querySelector('img');
    img.src=img.dataset.src;
    img.removeAttribute('data-src');
    return clone;
  });
  poemScroll.replaceChildren(...pages);
  poemDialog.showModal();
  poemScroll.scrollTop=0;
  poemClose.focus();
}));
poemClose.addEventListener('click',()=>poemDialog.close());
poemDialog.addEventListener('click',e=>{if(e.target===poemDialog)poemDialog.close()});
poemDialog.addEventListener('close',()=>{poemScroll.replaceChildren();previousCell?.focus({preventScroll:true})});
