{
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const ease=k=>1-Math.pow(1-k,3);

// Menú en pantallas medianas y chicas
document.querySelectorAll('.menu').forEach(b=>{const l=document.getElementById(b.getAttribute('aria-controls'));
  b.addEventListener('click',()=>{const o=l.classList.toggle('open');b.setAttribute('aria-expanded',o)});
  l.addEventListener('click',e=>{if(e.target.closest('a')){l.classList.remove('open');b.setAttribute('aria-expanded',false)}})});

// Sendero de las páginas internas: cada página tiene su propia historia (ver TRAILS en build.py)
document.querySelectorAll('.trail').forEach(tr=>{
  const svg=tr.querySelector('svg'),tc=svg.querySelector('.tc'),o=tr.dataset,sx=+o.sx,sy=+o.sy,SP=13;
  const cl=k=>Math.min(1,Math.max(0,k)),eio=k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;
  const ls=[...svg.querySelectorAll('.ln')].map(g=>{
    const d=g.dataset,path=g.querySelector('.path'),mask=svg.querySelector(path.getAttribute('mask').slice(4,-1)+' .mask'),hd=g.querySelector('.hd'),L=path.getTotalLength(),E=L*(+d.mx||1);
    // El último punto queda a un espacio (13) del círculo del sol (radio 64), igual que entre puntos
    let sT=E;if(d.sun)while(sT>0){const q=path.getPointAtLength(sT);if(Math.hypot(q.x-sx,q.y-sy)>=64+SP+1.5)break;sT-=.5}
    mask.style.strokeDasharray=L;path.style.strokeDasharray='1 '+(SP-1);path.style.strokeDashoffset=((SP-sT%SP)%SP).toFixed(2);
    let pf=0,pm=0;
    if(d.pause){const[px,py,ms]=d.pause.split(',').map(Number);let b=1e9;for(let s=0;s<=E;s+=1){const q=path.getPointAtLength(s),h=Math.hypot(q.x-px,q.y-py);if(h<b){b=h;pf=s/E}}pm=ms}
    const im=d.cm!=null?svg.querySelector('.tcm[data-ln="'+[...svg.querySelectorAll('.ln')].indexOf(g)+'"]'):null;
    return{g,path,mask,hd,im,L,E,sT,t0:+d.t0,t1:+d.t1,cmp:!!d.cmp,fade:d.fade?+d.fade:0,pf,pm,G:d.cmp?60:(im?34:(hd?9:0))};
  });
  const cm=ls.find(l=>l.cmp);if(!cm&&tc)tr.classList.add('tcl');
  // Varias brújulas que se juntan en una sola (testimonios)
  const[mt,md]=(o.merge||'0,0').split(',').map(Number);
  // Avance de cada línea; si la brújula duda (pause), se detiene y mira a un lado y a otro
  const prog=(l,t)=>{const T=l.t1-l.t0,u=t-l.t0;if(!l.pm)return[ease(cl(u/T)),0];
    const Tm=T-l.pm,T1=Tm*l.pf,T2=Tm-T1;
    if(u<T1)return[l.pf*eio(cl(u/T1)),0];
    if(u<T1+l.pm){const w=(u-T1)/l.pm;return[l.pf,38*Math.sin(3*Math.PI*w)*Math.sin(Math.PI*w)]}
    return[l.pf+(1-l.pf)*ease(cl((u-T1-l.pm)/T2)),0]};
  const draw=t=>{ls.forEach(l=>{const[p,w]=prog(l,t),dist=l.E*p;
      const km=md?ease(cl((t-mt)/md)):0;
      l.mask.style.strokeDashoffset=l.L-Math.min(l.sT+.8,Math.max(0,dist-l.G*(1-km)));
      if(l.im){const q=l.path.getPointAtLength(dist),x=q.x+(sx-q.x)*km,y=q.y+(sy-q.y)*km,z=64+44*km;
        l.im.setAttribute('width',z.toFixed(1));l.im.setAttribute('height',z.toFixed(1));l.im.setAttribute('x',(x-z/2).toFixed(1));l.im.setAttribute('y',(y-z/2).toFixed(1));
        l.im.style.transform='rotate('+(-540*(1-p)).toFixed(1)+'deg)';l.im.style.opacity=t<l.t0?0:1}
      if(l.hd){const q=l.path.getPointAtLength(dist);l.hd.setAttribute('cx',q.x.toFixed(1));l.hd.setAttribute('cy',q.y.toFixed(1));l.hd.classList.toggle('off',dist>=l.sT||u0(l,t))}
      if(l.cmp){const q=l.path.getPointAtLength(dist);tc.setAttribute('x',(q.x-54).toFixed(1));tc.setAttribute('y',(q.y-54).toFixed(1));tc.style.transform='rotate('+(-540*(1-p)+w).toFixed(1)+'deg)'}
      if(l.fade&&t>=l.fade)l.g.classList.add('fd')});
    if(t>=+o.done)tr.classList.add('done');if(o.tcl&&t>=+o.tcl)tr.classList.add('arr')};
  const u0=(l,t)=>t<l.t0;
  const END=Math.max(...ls.map(l=>l.t1),+o.done,+(o.tcl||0),mt+md)+50;
  if(reduce){draw(END);return}
  draw(0);const t0=performance.now()+200;
  (function s(t){const e=Math.max(0,t-t0);draw(e);if(e<END)requestAnimationFrame(s)})(t0);
});

// Aparecer al entrar en pantalla (.rise flota de abajo hacia arriba, uno por uno)
const io=new IntersectionObserver(es=>{
  const vis=es.filter(e=>e.isIntersecting).map(e=>e.target);
  vis.filter(x=>x.classList.contains('rise')).forEach((x,i)=>{x.style.transitionDelay=(i*220)+'ms';x.classList.add('in')});
  vis.filter(x=>!x.classList.contains('rise')).forEach(x=>x.classList.add('in'));
  vis.forEach(x=>io.unobserve(x));
},{threshold:.25});
document.querySelectorAll('.cta,.rise,.venn2').forEach(c=>io.observe(c));

// El viaje (inicio): sendero ondulado que se dibuja junto con la bola azul
const wave=document.getElementById('wave');
if(wave){
  const rw=document.getElementById('rw'),wp=wave.querySelector('.wp'),wm=wave.querySelector('.wmask'),ball=wave.querySelector('.ball'),halo=wave.querySelector('.halo');
  let L=0,start=null,on=false,xs=[],px=-1e9,el=0;
  const at=(p)=>{ball.setAttribute('cx',p.x);ball.setAttribute('cy',p.y);halo.setAttribute('cx',p.x);halo.setAttribute('cy',p.y)};
  function layout(){
    const r=wave.getBoundingClientRect();if(!r.width)return false;
    const dots=[...rw.querySelectorAll('.dot')].map(d=>{const b=d.getBoundingClientRect();return[b.left+b.width/2-r.left,b.top+b.height/2-r.top]});
    const y=dots[0][1],A=36;let d='M'+dots[0][0].toFixed(1)+' '+y.toFixed(1);
    for(let i=0;i<dots.length-1;i++){const a=dots[i][0],b=dots[i+1][0],w=b-a;d+=' Q'+(a+w/4).toFixed(1)+' '+(y-A).toFixed(1)+' '+(a+w/2).toFixed(1)+' '+y.toFixed(1)+' Q'+(a+3*w/4).toFixed(1)+' '+(y+A).toFixed(1)+' '+b.toFixed(1)+' '+y.toFixed(1)}
    xs=dots.map(d=>d[0]);px=-1e9;
    wp.setAttribute('d',d);wm.setAttribute('d',d);L=wp.getTotalLength();wm.style.strokeDasharray=L;return true}
  // Cada número brilla en azul cuando la bolita pasa por él
  const lis=[...rw.querySelectorAll('.route2 li')];
  document.addEventListener('visibilitychange',()=>{lis.forEach(li=>li.classList.remove('lit'));start=null});
  function lite(i){lis.forEach((li,j)=>{if(j!==i)li.classList.remove('lit')});const li=lis[i];if(!li)return;li.classList.remove('lit');void li.offsetWidth;li.classList.add('lit');clearTimeout(li._t);li._t=setTimeout(()=>li.classList.remove('lit'),550)}
  function frame(t){
    if(!on)return;if(start===null)start=t;
    // Tiempo acumulado con pasos cortos: si la pestaña se oculta, la animación sigue donde se quedó
    el+=Math.min(40,Math.max(0,t-start));start=t;
    const T=4800,H=1400,c=el%(T+H),k=Math.min(1,c/T);
    wm.style.strokeDashoffset=L*(1-k);const p=wp.getPointAtLength(L*k);at(p);
    if(p.x<px)px=-1e9; // nueva vuelta
    let hit=-1;xs.forEach((x,i)=>{if(px<x-.5&&p.x>=x-.5)hit=i});if(hit>=0)lite(hit);px=p.x;
    halo.setAttribute('r',(14+4*Math.sin(t/260)).toFixed(1));
    requestAnimationFrame(frame)}
  // En celular no hay sendero: los números se encienden y apagan del 1 al 6, en orden
  let cyc=null;
  function cycle(){if(cyc||reduce)return;let i=0;const step=()=>{lite(i);i=(i+1)%lis.length;cyc=setTimeout(step,i===0?1600:750)};step()}
  function go(){if(!layout()){on=false;cycle();return}
    clearTimeout(cyc);cyc=null;
    if(reduce){wm.style.strokeDashoffset=0;at(wp.getPointAtLength(L));return}
    if(!on){on=true;start=null;el=0;requestAnimationFrame(frame)}}
  new IntersectionObserver(es=>{if(es[0].isIntersecting)go()},{threshold:.3}).observe(rw);
  let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{on=false;go()},200)});
}

// Juego: ¿esquivas los 10 errores al elegir carrera?
const g=document.getElementById('game'),gd=document.getElementById('game-data');
if(g&&gd){
  const Q=JSON.parse(gd.textContent);let n=0,res=[];
  const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const score=()=>res.filter(Boolean).length;
  const bar=()=>'<div class="pbar">'+Q.map((_,i)=>'<i class="'+(i in res?(res[i]?'gy':'gn'):i===n?'now':'')+'"></i>').join('')+'</div>';
  function show(){
    const q=Q[n],opts=Math.random()<.5?[[q.ok,1],[q.x,0]]:[[q.x,0],[q.ok,1]];
    g.innerHTML='<div class="top"><span>Situación '+(n+1)+' de '+Q.length+'</span><span class="sc">Buen rumbo: '+score()+'</span></div>'+bar()+
      '<p class="sit">'+esc(q.s)+'</p><p class="ask">¿Qué haces?</p><div class="opts">'+opts.map(o=>'<button class="opt" type="button" data-ok="'+o[1]+'">'+esc(o[0])+'</button>').join('')+'</div><div class="fb"></div>';
    g.querySelectorAll('.opt').forEach(b=>b.addEventListener('click',()=>pick(b)));
  }
  function pick(b){
    const good=b.dataset.ok==='1',q=Q[n];res[n]=good;
    g.querySelectorAll('.opt').forEach(o=>{o.disabled=true;if(o.dataset.ok==='1')o.classList.add('right');else if(o===b)o.classList.add('wrong')});
    g.querySelector('.sc').textContent='Buen rumbo: '+score();
    g.querySelector('.pbar').outerHTML=bar();
    g.querySelector('.fb').innerHTML='<div class="rev"><b>'+(good?'¡Buen rumbo! Esquivaste el error '+(n+1)+': '+esc(q.e)+'.':'Cuidado: ahí caíste en el error '+(n+1)+': '+esc(q.e)+'.')+'</b>'+esc(q.tip)+'</div>'+
      '<button class="btn nx" type="button">'+(n<Q.length-1?'Siguiente situación':'Ver mi resultado')+'</button>';
    const nx=g.querySelector('.nx');nx.focus({preventScroll:true});nx.addEventListener('click',()=>{n++;n<Q.length?show():end()});
  }
  function end(){
    const ok=score();
    const msg=ok===Q.length?'¡Brújula perfecta! Sabes esquivar los diez errores.':ok>=7?'Vas por muy buen rumbo. Repasa los que se te escaparon.':'Buen comienzo: ahora ya los conoces, y eso te ahorra vueltas.';
    g.innerHTML='<div class="end"><div class="eb">Tu resultado</div><div class="score">'+ok+' de '+Q.length+'</div><p class="lead" style="margin-top:10px">'+msg+'</p><ol>'+Q.map(q=>'<li><b>'+esc(q.e)+'.</b> '+esc(q.tip)+'</li>').join('')+'</ol><button class="btn" type="button" id="again">Jugar otra vez</button></div>';
    g.querySelector('#again').addEventListener('click',()=>{n=0;res=[];show()});
  }
  show();
}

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

// Sobre Alejandra: M·A·P·A se abre en su nombre completo
document.querySelectorAll('.mapa-name').forEach(el=>setTimeout(()=>el.classList.add('on'),reduce?0:1400));
}
// Barra de desplazamiento con brújula (solo computadora)
if(matchMedia('(min-width:901px) and (pointer:fine)').matches){
  const bar=document.createElement('div');bar.className='scrl';bar.setAttribute('aria-hidden','true');
  bar.innerHTML='<i><img src="img/mapa-brujula-blanco.svg" alt=""></i>';document.body.appendChild(bar);
  document.documentElement.classList.add('has-scrl');document.body.classList.add('has-scrl');
  const k=bar.querySelector('i'),S=22;
  const max=()=>document.documentElement.scrollHeight-innerHeight;
  function upd(){const m=max(),p=m>0?scrollY/m:0,h=bar.clientHeight-S-8;k.style.transform='translateY('+(4+p*h).toFixed(1)+'px) rotate('+(p*720).toFixed(1)+'deg)';bar.style.display=m>0?'':'none'}
  addEventListener('scroll',upd,{passive:true});addEventListener('resize',upd);upd();
  let dy=null;
  const toY=y=>{const h=bar.clientHeight-S-8;scrollTo(0,Math.max(0,Math.min(1,(y-4-dy)/h))*max())};
  k.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();dy=e.clientY-k.getBoundingClientRect().top;bar.classList.add('drag');k.setPointerCapture(e.pointerId)});
  k.addEventListener('pointermove',e=>{if(dy!==null)toY(e.clientY)});
  k.addEventListener('pointerup',()=>{dy=null;bar.classList.remove('drag')});
  bar.addEventListener('pointerdown',e=>{if(e.target!==bar)return;dy=S/2;toY(e.clientY);dy=null});
}
// Botón permanente de WhatsApp (esquina inferior izquierda)
{const a=document.createElement('a');a.className='wa-fab';a.href='https://wa.me/523331902968?text='+encodeURIComponent('Hola Alejandra, me interesa saber más sobre MAPA.');a.rel='noopener';a.target='_blank';a.setAttribute('aria-label','Escríbele a Alejandra por WhatsApp');
a.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 19.5l1.2-3.6A8 8 0 1 1 8.4 18.6z"/><path class="f" d="M9.2 8.6c.3 2.6 2.3 4.9 5 5.4l1-1.2-1.6-.9-.8.7c-1-.4-1.8-1.2-2.2-2.2l.7-.8-.9-1.6z"/></svg><span>Escríbele a Alejandra</span>';
document.body.appendChild(a)}

// Inicio en celular: la brújula espera a estar en pantalla para empezar a girar
{const a=document.querySelector('.art2');
 if(a&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&matchMedia('(max-width:900px)').matches){const r=a.getBoundingClientRect();
  if(r.top+r.height*.4>innerHeight){a.classList.add('wait');
   const o=new IntersectionObserver(es=>{if(es[0].isIntersecting){a.classList.remove('wait');o.disconnect()}},{threshold:.45});o.observe(a)}}}

// Computadora: al pasar el mouse, la brújula del inicio gira según la velocidad del mouse y vuelve a orientarse
{const a=document.querySelector('.art2');
 if(a&&matchMedia('(min-width:901px) and (hover:hover) and (pointer:fine)').matches&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  const br=a.querySelector('.brw'),orb=a.querySelector('.orbit'),r1=a.querySelector('.ring .r1');
  let th=0,w=0,run=false,ready=false,lx=null,ly=null,lt=0,last=0;
  const set=()=>{br.style.transform='rotate('+th.toFixed(2)+'deg)'};
  function step(t){const dt=Math.min(32,t-last)/1000;last=t;
    // Resorte amortiguado: gira, se pasa un poco y vuelve a apuntar al norte
    const tgt=Math.round(th/360)*360;w+=(-16*(th-tgt)-3.4*w)*dt;th+=w*dt;set();
    if(Math.abs(th-tgt)<.15&&Math.abs(w)<2){th=0;w=0;set();run=false;return}
    requestAnimationFrame(step)}
  const kick=v=>{w+=v;w=Math.max(-1300,Math.min(1300,w));if(!run){run=true;last=performance.now();requestAnimationFrame(step)}};
  // La animación original se respeta completa; el mouse solo actúa cuando ya terminó
  const done=()=>br.getAnimations().every(x=>x.animationName!=='seek'||x.playState==='finished');
  let took=false;const take=()=>{if(took)return true;if(!done())return false;took=true;br.style.animation='none';set();return true};
  a.addEventListener('mousemove',e=>{const t=performance.now();
    if(lx!==null&&t-lt<120&&take()){const r=a.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,dx=e.clientX-lx,dy=e.clientY-ly,dtm=Math.max(8,t-lt);
      // sentido del giro según hacia dónde pasa el mouse alrededor del centro
      const rx=e.clientX-cx,ry=e.clientY-cy,cr=(rx*dy-ry*dx)/(Math.hypot(rx,ry)+40);
      const sp=cr/dtm,tg=Math.sign(sp)*Math.pow(Math.abs(sp),1.4)*480;if(Math.abs(tg)>Math.abs(w)*.5)kick((tg-w)*.5)}
    lx=e.clientX;ly=e.clientY;lt=t});
  a.addEventListener('mouseleave',()=>{lx=null});
  br.style.cursor='pointer'}}
