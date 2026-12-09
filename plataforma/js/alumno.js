import { sb, esc, parseD, isoD, addD, fmtD, estadoFecha, toast } from './config.js';
import { montarLogin } from './login.js';

const IC = { pptx:['#E07B39','PPT'], pdf:['#2E2E80','PDF'], video:['#009FE3','▶'], img:['#8E9297','IMG'], xlsx:['#2E8B57','XLS'], docx:['#2B579A','DOC'], link:['#0079B3','URL'] };
const REP = { orientat:'Reporte OrientaT', estilos:'Reporte de Estilos de Aprendizaje', mapa_final:'Tu MAPA de Orientación Vocacional' };
const LOCK = '<svg width="12" height="13" viewBox="0 0 12 13" aria-hidden="true"><rect x="1" y="6" width="10" height="7" rx="2" fill="currentColor"/><path d="M3.5 6V4a2.5 2.5 0 0 1 5 0v2" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';
let D = null; // datos del alumno

function show(name) {
  document.querySelectorAll('.view').forEach(v => v.classList.toggle('on', v.id === 'v-' + name));
  document.querySelectorAll('#nav a[href^="#"]').forEach(a => a.toggleAttribute('aria-current', a.getAttribute('href') === '#' + (name === 'modulo' ? 'camino' : name)));
}

async function cargar(uid) {
  const [{ data: al }, { data: adm }, { data: mods }] = await Promise.all([
    sb.from('alumnos').select('id,nombre,email,estado,grupo_id,grupos(nombre,tipo,hora_sesion,hora_liberacion,zona)').eq('user_id', uid).maybeSingle(),
    sb.rpc('es_admin'),
    sb.from('modulos').select('*').order('numero')
  ]);
  document.getElementById('toAdmin').hidden = !adm;
  if (!al && adm) return vistaPrevia(mods || []);
  if (!al) return { sin: true, admin: !!adm };
  const [{ data: fechas }, { data: mats }, { data: reps }] = await Promise.all([
    sb.from('fechas_grupo').select('modulo,fecha').eq('grupo_id', al.grupo_id),
    sb.from('materiales').select('*').order('orden'),
    sb.from('reportes').select('*')
  ]);
  const g = al.grupos || {};
  const M = (mods || []).map(m => {
    const f = (fechas || []).find(x => x.modulo === m.numero);
    return { ...m, fecha: f?.fecha || null, st: f ? estadoFecha(f.fecha, g.hora_liberacion, g.zona) : 'lock' };
  });
  return { al, g, M, mats: mats || [], reps: reps || [], admin: !!adm };
}

// Vista previa para la administradora: un grupo de ejemplo (fechas relativas a hoy) o uno real.
async function vistaPrevia(mods) {
  const [{ data: grupos }, { data: mats }] = await Promise.all([
    sb.from('grupos').select('id,nombre,tipo,hora_sesion,hora_liberacion,zona,archivado').order('creado', { ascending: false }),
    sb.from('materiales').select('*').order('orden')
  ]);
  const gs = (grupos || []).filter(g => !g.archivado);
  const elegido = sessionStorage.getItem('mapa-preview') || 'ejemplo';
  let g, fechas;
  const real = gs.find(x => x.id === elegido);
  if (real) {
    g = real;
    fechas = (await sb.from('fechas_grupo').select('modulo,fecha').eq('grupo_id', g.id)).data || [];
  } else {
    g = { nombre: 'Grupo de ejemplo', hora_liberacion: '07:00', zona: 'America/Mexico_City' };
    const hoy = parseD(new Intl.DateTimeFormat('en-CA', { timeZone: g.zona }).format(new Date()));
    fechas = [1,2,3,4,5,6].map(n => ({ modulo: n, fecha: isoD(addD(hoy, (n - 3) * 7)) }));
  }
  const M = mods.map(m => { const f = fechas.find(x => x.modulo === m.numero);
    return { ...m, fecha: f?.fecha || null, st: f ? estadoFecha(f.fecha, g.hora_liberacion, g.zona) : 'lock' }; });
  return { al: { nombre: 'Alumno de prueba' }, g, M, mats: (mats || []).filter(x => x.activo !== false), reps: [], admin: true, preview: { gs, elegido: real ? real.id : 'ejemplo' } };
}

function barraPreview() {
  const b = document.getElementById('pbar');
  if (!D.preview) { b.hidden = true; return; }
  b.hidden = false;
  b.innerHTML = `<b>Vista previa como alumno.</b> Así lo verá un alumno del grupo:
    <select id="psel"><option value="ejemplo">Grupo de ejemplo (módulos 1–2 abiertos, 3 hoy)</option>${D.preview.gs.map(g => `<option value="${g.id}">${esc(g.nombre)}</option>`).join('')}</select>
    <a href="admin.html">Volver al panel</a>`;
  const sel = document.getElementById('psel'); sel.value = D.preview.elegido;
  sel.onchange = async () => { sessionStorage.setItem('mapa-preview', sel.value); show('cargando'); D = await vistaPrevia(D.M.map(({ fecha, st, ...m }) => m)); route(); };
}

const label = m => !m.fecha ? 'Fecha por definir' : m.st === 'today' ? 'Se abrió hoy' : m.st === 'open' ? 'Disponible' : 'Se abre el ' + fmtD(parseD(m.fecha));

function curva(pts) { let p = `M${pts[0][0]},${pts[0][1]}`; for (let i = 1; i < pts.length; i++) { const [a,b] = pts[i-1], [c,e] = pts[i], mx = (a+c)/2; p += ` C${mx},${b} ${mx},${e} ${c},${e}`; } return p; }
function drawTrail() {
  const svg = document.getElementById('trail'); if (!D || !svg.clientWidth) return;
  const W = svg.clientWidth, H = svg.clientHeight, narrow = W < 560, pad = narrow ? 36 : 70, r = narrow ? 20 : 28;
  const pts = D.M.map((m,i) => [pad + (W - 2*pad) * i / 5, H * (i % 2 ? 0.66 : 0.34)]);
  let h = `<path d="${curva(pts)}" fill="none" stroke="var(--lock)" stroke-opacity=".45" stroke-width="5" stroke-linecap="round" stroke-dasharray="2 12"/>`;
  let last = -1; D.M.forEach((m,i) => { if (m.st !== 'lock') last = i; });
  if (last > 0) h += `<path d="${curva(pts.slice(0, last+1))}" fill="none" stroke="var(--cyan)" stroke-width="5" stroke-linecap="round" stroke-dasharray="2 12"/>`;
  D.M.forEach((m,i) => {
    const [x,y] = pts[i], s = m.st;
    const fill = s === 'lock' ? 'var(--card)' : s === 'today' ? '#FFB81C' : '#009FE3', st = s === 'lock' ? 'var(--lock)' : fill, tc = s === 'lock' ? 'var(--lock)' : s === 'today' ? '#22224A' : '#fff';
    const ly = y + (i % 2 ? r + 26 : -r - 36);
    h += `<g class="stop" tabindex="0" role="link" data-n="${m.numero}" aria-label="Módulo ${m.numero}, ${esc(m.titulo)}: ${esc(label(m))}">` +
      (s === 'today' ? `<circle class="halo" cx="${x}" cy="${y}" r="${r+12}" fill="#FFB81C"/>` : '') +
      `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${st}" stroke-width="2.5" ${s === 'lock' ? 'stroke-dasharray="4 4"' : ''}/>` +
      `<text x="${x}" y="${y + (narrow ? 6 : 8)}" text-anchor="middle" font-size="${narrow ? 16 : 22}" fill="${tc}">${m.numero}</text>` +
      (narrow ? '' : `<text x="${x}" y="${ly}" text-anchor="middle" font-size="13" fill="var(--ink)">${esc(m.titulo)}</text>` +
        `<text x="${x}" y="${ly+17}" text-anchor="middle" font-size="12" font-weight="500" fill="var(--soft)" style="font-family:'DM Sans'">${m.fecha ? esc(fmtD(parseD(m.fecha))) : ''}</text>`) + `</g>`;
  });
  svg.innerHTML = h;
  svg.querySelectorAll('.stop').forEach(g => { const go = () => location.hash = 'modulo-' + g.dataset.n; g.onclick = go; g.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } }; });
}

function renderCamino() {
  const nombre = (D.al.nombre || '').split(' ')[0];
  document.getElementById('gchip').textContent = D.g.nombre || '';
  document.getElementById('hola').textContent = nombre ? `Hola, ${nombre}.` : 'Hola.';
  const hoy = D.M.find(m => m.st === 'today'), next = D.M.find(m => m.st === 'lock' && m.fecha);
  document.getElementById('sig').textContent = hoy ? `Hoy se abrió el Módulo ${hoy.numero}: ${hoy.titulo}. Ya tienes tus materiales listos.`
    : next ? `Tu siguiente parada es el Módulo ${next.numero}, que se abre el ${fmtD(parseD(next.fecha))} a las ${String(D.g.hora_liberacion || '07:00').slice(0,5)}.`
    : D.M.every(m => m.st !== 'lock') ? 'Terminaste tu camino. Tus materiales se quedan aquí para que vuelvas cuando quieras.' : 'Pronto verás aquí las fechas de tus módulos.';
  document.getElementById('list').innerHTML = D.M.map(m => `<a class="mod ${m.st === 'lock' ? 'locked' : ''}" href="#modulo-${m.numero}">
    <small>Módulo ${m.numero}</small><h3>${esc(m.titulo)}</h3><span class="st ${m.st}">${m.st === 'lock' ? LOCK : ''}${esc(label(m))}</span></a>`).join('');
  drawTrail();
}

function ytId(u) { const m = String(u || '').match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/); return m ? m[1] : null; }

function renderModulo(n) {
  const m = D.M.find(x => x.numero === n), v = document.getElementById('v-modulo');
  if (!m) { location.hash = 'camino'; return; }
  let h = `<a class="back" href="#camino">← Volver a mi camino</a>
  <div class="mhead"><span class="num">Módulo ${m.numero}${m.fecha ? ' · ' + esc(fmtD(parseD(m.fecha))) : ''}</span><h1>${esc(m.titulo)}</h1><p>${esc(m.descripcion)}</p>
  <svg viewBox="-76 -76 152 152" aria-hidden="true"><circle r="70" fill="none" stroke="#fff" stroke-width="4"/><path d="M0-60L12 0 0 60-12 0Z" fill="#fff"/></svg></div>`;
  const mats = D.mats.filter(x => x.modulo === n);
  if (m.st === 'lock') {
    h += `<div class="empty"><h2>Este módulo todavía no se abre</h2><p>${m.fecha ? `Se abre el <b>${esc(fmtD(parseD(m.fecha)))} a las ${esc(String(D.g.hora_liberacion || '07:00').slice(0,5))}</b>.` : 'Alejandra todavía no define la fecha.'}</p></div>`;
  } else {
    if (n === 5) h += `<div class="empty" style="margin-bottom:26px"><h2>Tu sesión individual</h2><p>En este módulo también tienes una sesión solo para ti. Alejandra te confirma día y hora. Después, revisa <a href="#reportes">Mis reportes</a>.</p></div>`;
    const vids = mats.filter(x => x.tipo === 'video');
    if (vids.length) h += `<div class="grp"><h3>Videos</h3><div class="vgrid">${vids.map(x => { const id = ytId(x.url);
      return `<figure>${id ? `<iframe class="video" src="https://www.youtube-nocookie.com/embed/${id}" title="${esc(x.titulo)}" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen loading="lazy"></iframe>` : '<div class="soon">Video próximamente</div>'}<figcaption>${esc(x.titulo)}</figcaption></figure>`; }).join('')}</div></div>`;
    const resto = mats.filter(x => x.tipo !== 'video');
    const cats = [...new Set(resto.map(x => x.categoria))];
    h += cats.map(c => `<div class="grp"><h3>${esc(c)}</h3>${resto.filter(x => x.categoria === c).map(x => {
      const ok = x.tipo === 'link' ? !!x.url : !!x.storage_path && !!x.subido;
      return `<div class="file"><span class="ic" style="background:${IC[x.tipo][0]}">${IC[x.tipo][1]}</span><div><b>${esc(x.titulo)}</b><small>${ok ? '' : 'Próximamente'}</small></div>
      ${ok ? `<button class="btn ghost sm" type="button" data-id="${x.id}">${x.tipo === 'link' ? 'Abrir' : 'Abrir'}</button>` : ''}</div>`; }).join('')}</div>`).join('');
    if (!mats.length) h += `<div class="empty"><p>Este módulo se trabaja en la sesión. No tiene archivos.</p></div>`;
  }
  v.innerHTML = h;
  v.querySelectorAll('[data-id]').forEach(b => b.onclick = () => abrir(D.mats.find(x => x.id === b.dataset.id), b));
}

async function abrir(x, b) {
  if (x.tipo === 'link') { window.open(x.url, '_blank', 'noopener'); return; }
  const w = window.open('', '_blank'); b.disabled = true;
  const { data, error } = await sb.storage.from('materiales').createSignedUrl(x.storage_path, 600);
  b.disabled = false;
  if (error || !data) { w && w.close(); toast('No se pudo abrir el archivo. Intenta de nuevo.'); return; }
  if (w) w.location = data.signedUrl; else location.href = data.signedUrl;
}

function renderReportes() {
  document.getElementById('reps').innerHTML = Object.entries(REP).map(([k,t]) => { const r = D.reps.find(x => x.tipo === k);
    return `<div class="file" style="${r ? '' : 'opacity:.65;border-style:dashed'}"><span class="ic" style="background:${r ? '#2E2E80' : 'var(--lock)'}">${r ? 'PDF' : '…'}</span><div><b>${esc(t)}</b><small>${r ? 'Listo para descargar' : 'Alejandra lo sube cuando esté listo'}</small></div>${r ? `<button class="btn ghost sm" type="button" data-r="${r.id}">Abrir</button>` : ''}</div>`; }).join('');
  document.querySelectorAll('[data-r]').forEach(b => b.onclick = async () => { const r = D.reps.find(x => x.id === b.dataset.r);
    const w = window.open('', '_blank'); const { data } = await sb.storage.from('reportes').createSignedUrl(r.storage_path, 600);
    if (!data) { w && w.close(); toast('No se pudo abrir.'); return; } if (w) w.location = data.signedUrl; else location.href = data.signedUrl; });
}

function route() {
  if (!D) return;
  barraPreview();
  const h = location.hash.slice(1) || 'camino';
  if (h.startsWith('modulo-')) { show('modulo'); renderModulo(+h.split('-')[1]); }
  else if (h === 'reportes') { show('reportes'); renderReportes(); }
  else { show('camino'); renderCamino(); }
}

async function iniciar(session) {
  const nav = document.getElementById('nav');
  if (!session) { nav.hidden = true; D = null; show('entrar');
    montarLogin(document.getElementById('v-entrar'), { titulo: 'Tu viaje sigue aquí.', texto: 'Entra con el correo que registraste en MAPA. Te mandamos un enlace para entrar, sin contraseñas que recordar.' }); return; }
  nav.hidden = false; show('cargando');
  const r = await cargar(session.user.id);
  if (r.sin) { D = null; show('sin'); document.getElementById('v-sin').innerHTML = `<div class="empty"><h2>${r.admin ? 'Entraste como administradora' : 'Tu correo aún no tiene grupo'}</h2><p>${r.admin ? '<a href="admin.html">Ir al panel</a>.' : 'Pídele a Alejandra que te asigne a tu grupo.'}</p></div>`; return; }
  D = r; route();
}

new ResizeObserver(drawTrail).observe(document.getElementById('trail'));
window.addEventListener('hashchange', route);
document.getElementById('salir').onclick = async () => { await sb.auth.signOut(); };
let ultimo;
sb.auth.onAuthStateChange((ev, session) => { const id = session?.user?.id || null; if (id === ultimo && ev !== 'SIGNED_OUT') return; ultimo = id; setTimeout(() => iniciar(session), 0); });
