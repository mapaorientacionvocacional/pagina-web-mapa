{
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
// Sendero: la línea punteada se dibuja y aparecen huellas a lo largo
document.querySelectorAll('.trail').forEach(tr=>{
  const svg=tr.querySelector('svg'),path=svg.querySelector('.path'),L=path.getTotalLength();
  const n=9;let fps='';
  for(let i=1;i<=n;i++){const d=L*i/(n+1),p=path.getPointAtLength(d),q=path.getPointAtLength(Math.min(L,d+2)),ang=Math.atan2(q.y-p.y,q.x-p.x)*180/Math.PI+90,side=i%2?-9:9;
    fps+='<g class="fp" data-i="'+i+'" transform="translate('+p.x.toFixed(1)+' '+p.y.toFixed(1)+') rotate('+ang.toFixed(1)+') translate('+side+' 0)"><ellipse rx="3.2" ry="5.2"/><ellipse cy="-8" rx="2.4" ry="2.4"/></g>'}
  svg.insertAdjacentHTML('beforeend',fps);
  const f=[...svg.querySelectorAll('.fp')];
  if(reduce){f.forEach(x=>x.classList.add('on'));return}
  path.style.strokeDasharray='1 12';
  const mask=svg.querySelector('.mask');
  mask.style.strokeDasharray=L;mask.style.strokeDashoffset=L;
  const T=3200,t0=performance.now();
  (function s(t){const k=Math.min(1,(t-t0)/T);mask.style.strokeDashoffset=L*(1-k);f.forEach((x,i)=>{if(k>(i+1)/(n+1))x.classList.add('on')});if(k<1)requestAnimationFrame(s)})(t0);
});
// Sol del cierre
const io=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}},{threshold:.4});
document.querySelectorAll('.cta').forEach(c=>io.observe(c));
// Formulario de contacto
const f=document.getElementById('form');
if(f){f.addEventListener('submit',e=>{
  let good=true;
  f.querySelectorAll('[data-req]').forEach(l=>{const i=l.querySelector('input,textarea');const bad=!i.value.trim()||(i.type==='email'&&!/^\S+@\S+\.\S+$/.test(i.value));l.classList.toggle('bad',bad);if(bad)good=false});
  if(!good){e.preventDefault();f.querySelector('.bad input,.bad textarea')?.focus();return}
  // Solo se envía de verdad en Netlify (añadir aquí el dominio final cuando exista)
  const local=!/netlify\.app$/.test(location.hostname);
  if(local){e.preventDefault();document.getElementById('ok').hidden=false;f.querySelector('button').disabled=true}
});
const q=new URLSearchParams(location.search).get('soy');if(q){const s=document.getElementById('soy');if(s)s.value=q}}
}
// Sobre Alejandra: M·A·P·A se abre en su nombre completo
{const r=matchMedia('(prefers-reduced-motion: reduce)').matches;document.querySelectorAll('.mapa-name').forEach(el=>setTimeout(()=>el.classList.add('on'),r?0:1400))}
