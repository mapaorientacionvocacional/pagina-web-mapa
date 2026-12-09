import { sb, esc, parseD, isoD, fmtD, addD, estadoFecha, toast, slug, normName } from './config.js';
import { montarLogin } from './login.js';

const TIPO = { grupo:'Grupo', individual:'Individual', autodidacta:'Autodidáctico' };
const REP = { orientat:'OrientaT', estilos:'Estilos de aprendizaje', mapa_final:'MAPA final' };
const TIPOS_MAT = { pdf:'PDF', pptx:'PowerPoint', xlsx:'Excel', docx:'Word', img:'Imagen', video:'Video de YouTube', link:'Enlace' };
const S = { grupos:[], fechas:[], alumnos:[], reportes:[], mods:[], mats:[], egr:[], auto:[], sel:null };

const $ = id => document.getElementById(id);
function show(name) {
  document.querySelectorAll('.view').forEach(v => v.classList.toggle('on', v.id === 'v-' + name));
  document.querySelectorAll('#menu a[href^="#"]').forEach(a => a.toggleAttribute('aria-current', a.getAttribute('href') === '#' + name));
}
function confirmar(t, p, ok = 'Sí') { return new Promise(res => { const d = $('dlg'); $('dlgT').textContent = t; $('dlgP').textContent = p; $('dlgOk').textContent = ok; d.onclose = () => res(d.returnValue === 'ok'); d.returnValue = ''; d.showModal(); }); }
function pedirLink(v) { return new Promise(res => { const d = $('dlgL'); $('dlgLu').value = v || ''; d.onclose = () => res(d.returnValue === 'ok' ? $('dlgLu').value.trim() : null); d.returnValue = ''; d.showModal(); }); }
const fallo = (e, t = 'No se pudo guardar') => { if (e) { console.error(e); toast(`${t}: ${e.message || e}`); return true; } return false; };

async function cargarTodo() {
  const q = await Promise.all([
    sb.from('grupos').select('*').order('creado', { ascending: false }),
    sb.from('fechas_grupo').select('*'),
    sb.from('alumnos').select('*').order('nombre'),
    sb.from('reportes').select('*'),
    sb.from('modulos').select('*').order('numero'),
    sb.from('materiales').select('*').order('modulo').order('orden'),
    sb.from('egresados').select('*').order('fecha_egreso', { ascending: false }),
    sb.from('automatizaciones').select('*')
  ]);
  [S.grupos, S.fechas, S.alumnos, S.reportes, S.mods, S.mats, S.egr, S.auto] = q.map(r => r.data || []);
  if (!S.sel || !S.grupos.some(g => g.id === S.sel)) S.sel = S.grupos.find(g => !g.archivado)?.id || null;
}

const titulo = n => S.mods.find(m => m.numero === n)?.titulo || `Módulo ${n}`;
const fechasDe = g => [1,2,3,4,5,6].map(n => S.fechas.find(f => f.grupo_id === g.id && f.modulo === n)?.fecha || null);
function gState(g) {
  const st = fechasDe(g).map(f => f ? estadoFecha(f, g.hora_liberacion, g.zona) : 'lock');
  if (g.archivado) return ['done', 'Archivado'];
  return st.every(s => s !== 'lock') ? ['done', 'Terminado'] : st[0] === 'lock' ? ['', 'Por iniciar'] : ['run', 'En curso'];
}

/* ---------- Grupos ---------- */
function renderGroups() {
  const arch = $('verArch').checked;
  const gs = S.grupos.filter(g => arch || !g.archivado);
  $('groups').innerHTML = gs.length ? gs.map(g => { const [c,l] = gState(g); const fs = fechasDe(g); const n = S.alumnos.filter(a => a.grupo_id === g.id).length;
    const nx = fs.findIndex(f => !f || estadoFecha(f, g.hora_liberacion, g.zona) === 'lock');
    return `<button type="button" class="gcard ${g.id === S.sel ? 'sel' : ''}" data-id="${g.id}"><span class="pill ${c}">${l}</span><h3>${esc(g.nombre)}</h3>
      <small>${TIPO[g.tipo]} · ${n} alumno${n === 1 ? '' : 's'}</small><small>${nx < 0 ? 'Ya terminó' : fs[nx] ? `Siguiente: Módulo ${nx+1}, ${fmtD(parseD(fs[nx]))}` : 'Faltan fechas'}</small></button>`; }).join('')
    : `<div class="empty"><h2>Aún no tienes grupos</h2><p>Crea el primero con <a href="#nuevo">Nuevo grupo</a>.</p></div>`;
  document.querySelectorAll('.gcard').forEach(b => b.onclick = () => { S.sel = b.dataset.id; renderGroups(); });
  renderDetail();
}

function renderDetail() {
  const g = S.grupos.find(x => x.id === S.sel), el = $('detail');
  if (!g) { el.innerHTML = ''; return; }
  const fs = fechasDe(g), als = S.alumnos.filter(a => a.grupo_id === g.id);
  el.innerHTML = `<div class="card"><div class="dhead"><div><h2>${esc(g.nombre)}</h2>
    <p class="lead" style="margin-top:4px">${TIPO[g.tipo]} · sesiones a las <input type="time" id="gHora" value="${esc(String(g.hora_sesion).slice(0,5))}" aria-label="Hora de sesión" style="min-height:34px;padding:2px 6px"> · los módulos se abren a las <input type="time" id="gRel" value="${esc(String(g.hora_liberacion).slice(0,5))}" aria-label="Hora de apertura" style="min-height:34px;padding:2px 6px"></p></div>
    <div class="row"><button class="btn ghost sm" type="button" id="shift">Recorrer pendientes una semana</button>
    <button class="btn ghost sm" type="button" id="arch">${g.archivado ? 'Desarchivar' : 'Archivar'}</button>
    <button class="btn danger sm" type="button" id="del">Borrar grupo</button></div></div>
    <div class="tl">${fs.map((f,i) => { const s = f ? estadoFecha(f, g.hora_liberacion, g.zona) : 'lock';
      return `<div class="stp ${s}"><span class="dot">${i+1}</span><b>${esc(titulo(i+1))}</b><input type="date" value="${f || ''}" data-i="${i+1}" aria-label="Fecha del Módulo ${i+1}">
      <small>${!f ? 'Sin fecha' : s === 'open' ? 'Abierto' : s === 'today' ? 'Se abrió hoy' : 'Se abre ese día'}</small></div>`; }).join('')}</div></div>
  <div class="card"><div class="dhead"><h2>Alumnos</h2><form class="row" id="addForm">
    <input id="addName" placeholder="Nombre" aria-label="Nombre del alumno" style="width:170px"><input id="addMail" type="email" required placeholder="correo@alumno.com" aria-label="Correo del alumno" style="width:220px">
    <button class="btn sm" type="submit">Agregar</button></form></div>
    ${als.length ? `<table class="stack" style="margin-top:12px"><thead><tr><th>Alumno</th><th>Correo</th><th>Acceso</th><th>Reportes personales</th><th></th></tr></thead><tbody>
    ${als.map(a => `<tr><td data-l="Alumno"><b>${esc(a.nombre || '—')}</b></td><td data-l="Correo">${esc(a.email)}</td>
      <td data-l="Acceso">${a.estado === 'egresado' ? '<span class="st-ok">Egresado</span>' : a.user_id ? '<span class="st-ok">Ya entró</span>' : '<span class="st-wait">Aún no entra</span>'}</td>
      <td data-l="Reportes"><span class="up">${Object.entries(REP).map(([k,t]) => { const has = S.reportes.some(r => r.alumno_id === a.id && r.tipo === k);
        return `<label class="chipf ${has ? 'has' : ''}" title="${has ? 'Reemplazar' : 'Subir'} ${esc(t)}">${has ? '✓' : '+'} ${esc(t)}<input type="file" data-a="${a.id}" data-k="${k}" accept=".pdf,.png,.jpg,.jpeg,.pptx,.docx,.xlsx"></label>`; }).join('')}</span></td>
      <td><button class="btn danger sm" type="button" data-rm="${a.id}">Quitar</button></td></tr>`).join('')}</tbody></table>`
    : '<p class="lead">Este grupo todavía no tiene alumnos.</p>'}
    <p class="lead" style="font-size:14px">El alumno entra en la página de alumnos con este mismo correo y recibe su enlace para entrar.</p></div>`;

  el.querySelectorAll('.stp input').forEach(inp => inp.onchange = async () => { if (!inp.value) return;
    const { error } = await sb.from('fechas_grupo').upsert({ grupo_id: g.id, modulo: +inp.dataset.i, fecha: inp.value });
    if (fallo(error)) return; toast(`Módulo ${inp.dataset.i} movido al ${fmtD(parseD(inp.value))}.`); await recargar(); });
  const upd = async (campo, v) => { const { error } = await sb.from('grupos').update({ [campo]: v }).eq('id', g.id); if (!fallo(error)) { toast('Guardado'); await recargar(); } };
  $('gHora').onchange = e => upd('hora_sesion', e.target.value);
  $('gRel').onchange = e => upd('hora_liberacion', e.target.value);
  $('arch').onclick = () => upd('archivado', !g.archivado);
  $('shift').onclick = async () => { const rows = fs.map((f,i) => f && estadoFecha(f, g.hora_liberacion, g.zona) === 'lock' ? { grupo_id: g.id, modulo: i+1, fecha: isoD(addD(parseD(f), 7)) } : null).filter(Boolean);
    if (!rows.length) { toast('No hay fechas pendientes'); return; }
    const { error } = await sb.from('fechas_grupo').upsert(rows); if (fallo(error)) return; toast(`${rows.length} fechas recorridas una semana`); await recargar(); };
  $('del').onclick = async () => { if (!await confirmar('¿Borrar este grupo?', `Se borra "${g.nombre}" y sus fechas. Sus alumnos se quedan sin grupo, pero los egresados no se pierden.`, 'Borrar')) return;
    const { error } = await sb.from('grupos').delete().eq('id', g.id); if (fallo(error, 'No se pudo borrar')) return; S.sel = null; toast('Grupo borrado'); await recargar(); };
  $('addForm').onsubmit = async e => { e.preventDefault(); const email = $('addMail').value.trim().toLowerCase(), nombre = $('addName').value.trim();
    const ex = S.alumnos.find(a => a.email.toLowerCase() === email);
    const { error } = ex ? await sb.from('alumnos').update({ grupo_id: g.id, nombre: nombre || ex.nombre }).eq('id', ex.id) : await sb.from('alumnos').insert({ email, nombre, grupo_id: g.id });
    if (fallo(error)) return; toast(ex ? `${email} se movió a este grupo` : `${email} agregado`); await recargar(); };
  el.querySelectorAll('[data-rm]').forEach(b => b.onclick = async () => { const a = S.alumnos.find(x => x.id === b.dataset.rm);
    if (!await confirmar('¿Quitar alumno?', `${a.email} ya no podrá entrar a la plataforma. Sus reportes se borran.`, 'Quitar')) return;
    const { error } = await sb.from('alumnos').delete().eq('id', a.id); if (fallo(error, 'No se pudo quitar')) return; toast('Alumno quitado'); await recargar(); });
  el.querySelectorAll('.chipf input').forEach(inp => inp.onchange = async () => { const f = inp.files[0]; if (!f) return;
    const ext = (f.name.split('.').pop() || 'pdf').toLowerCase(), path = `${inp.dataset.a}/${inp.dataset.k}.${ext}`;
    toast('Subiendo…');
    const up = await sb.storage.from('reportes').upload(path, f, { upsert: true, contentType: f.type || undefined }); if (fallo(up.error, 'No se pudo subir')) return;
    const { error } = await sb.from('reportes').upsert({ alumno_id: inp.dataset.a, tipo: inp.dataset.k, storage_path: path, subido: new Date().toISOString() }, { onConflict: 'alumno_id,tipo' });
    if (fallo(error)) return; toast('Reporte subido a su carpeta'); await recargar(); });
}

/* ---------- Nuevo grupo ---------- */
const semanas = (start, step) => Array.from({ length: 6 }, (_, i) => isoD(addD(parseD(start), i * step)));
function renderPrev() { const v = $('nStart').value; if (!v) { $('nPrev').innerHTML = ''; return; }
  $('nPrev').innerHTML = semanas(v, +$('nFreq').value).map((d,i) => `<div><b>Módulo ${i+1}</b>${esc(titulo(i+1))}<span>${fmtD(parseD(d))}</span></div>`).join(''); }
function parseAlumnos(t) { return t.split(/\n+/).map(l => { const m = l.match(/[^\s,;<>]+@[^\s,;<>]+/); if (!m) return null;
  return { email: m[0].toLowerCase(), nombre: l.replace(m[0], '').replace(/[<>,;]/g, ' ').replace(/\s+/g, ' ').trim() }; }).filter(Boolean); }
async function guardarNuevo(e) {
  e.preventDefault(); const b = e.target.querySelector('[type=submit]'); b.disabled = true;
  const { data: g, error } = await sb.from('grupos').insert({ nombre: $('nName').value.trim(), tipo: $('nType').value, hora_sesion: $('nTime').value, hora_liberacion: $('nRel').value }).select().single();
  if (fallo(error)) { b.disabled = false; return; }
  const f = await sb.from('fechas_grupo').insert(semanas($('nStart').value, +$('nFreq').value).map((d,i) => ({ grupo_id: g.id, modulo: i+1, fecha: d })));
  fallo(f.error, 'Fechas');
  const als = parseAlumnos($('nMails').value); let n = 0;
  for (const a of als) { const ex = S.alumnos.find(x => x.email.toLowerCase() === a.email);
    const r = ex ? await sb.from('alumnos').update({ grupo_id: g.id, nombre: a.nombre || ex.nombre }).eq('id', ex.id) : await sb.from('alumnos').insert({ ...a, grupo_id: g.id });
    if (!fallo(r.error, a.email)) n++; }
  b.disabled = false; e.target.reset(); $('nTime').value = '18:00'; $('nRel').value = '07:00'; renderPrev();
  S.sel = g.id; toast(`Grupo guardado${n ? ` con ${n} alumno${n === 1 ? '' : 's'}` : ''}`); await recargar(); location.hash = 'grupos';
}

/* ---------- Materiales ---------- */
function renderMats() {
  const abiertos = [...document.querySelectorAll('#mods details[open]')].map(d => d.dataset.m);
  $('mods').innerHTML = S.mods.map(m => { const fs = S.mats.filter(x => x.modulo === m.numero);
    const listos = fs.filter(x => x.tipo === 'video' || x.tipo === 'link' ? x.url : x.subido).length;
    return `<details data-m="${m.numero}" ${abiertos.includes(String(m.numero)) ? 'open' : ''}><summary>Módulo ${m.numero} · ${esc(m.titulo)}<small>${listos} de ${fs.length} listos</small></summary>
    ${fs.map(x => { const link = x.tipo === 'video' || x.tipo === 'link'; const ok = link ? !!x.url : !!x.subido;
      return `<div class="frow"><div>${esc(x.titulo)}<small>${esc(x.categoria)} · ${TIPOS_MAT[x.tipo]} · ${ok ? '<span class="st-ok">Listo</span>' : '<span class="st-wait">Falta ' + (link ? 'enlace' : 'archivo') + '</span>'}${x.activo ? '' : ' · oculto'}</small></div>
      <div class="acts">${link ? `<button class="btn ghost sm" type="button" data-link="${x.id}">${x.url ? 'Cambiar enlace' : 'Poner enlace'}</button>`
        : `<label class="btn ghost sm">${ok ? 'Reemplazar' : 'Subir'}<input type="file" hidden data-up="${x.id}"></label>`}
        <button class="btn ghost sm" type="button" data-hide="${x.id}">${x.activo ? 'Ocultar' : 'Mostrar'}</button>
        <button class="btn danger sm" type="button" data-delm="${x.id}" aria-label="Borrar ${esc(x.titulo)}">Borrar</button></div></div>`; }).join('')}
    <div class="frow"><div><small>Sube varios archivos a la vez: los acomodo solos si el nombre coincide con tu carpeta "MÓDULO ${m.numero}".</small></div>
      <div class="acts"><label class="btn sm">Subir varios<input type="file" hidden multiple data-bulk="${m.numero}"></label><button class="btn ghost sm" type="button" data-addv="${m.numero}">+ Video</button></div></div></details>`; }).join('');

  document.querySelectorAll('#mods [data-up]').forEach(inp => inp.onchange = async () => { const x = S.mats.find(y => y.id === inp.dataset.up); if (inp.files[0]) { await subirMaterial(x, inp.files[0]); await recargar(); } });
  document.querySelectorAll('#mods [data-link]').forEach(b => b.onclick = async () => { const x = S.mats.find(y => y.id === b.dataset.link); const u = await pedirLink(x.url); if (u === null) return;
    const { error } = await sb.from('materiales').update({ url: u || null, actualizado: new Date().toISOString() }).eq('id', x.id); if (!fallo(error)) { toast('Enlace guardado'); await recargar(); } });
  document.querySelectorAll('#mods [data-hide]').forEach(b => b.onclick = async () => { const x = S.mats.find(y => y.id === b.dataset.hide);
    const { error } = await sb.from('materiales').update({ activo: !x.activo }).eq('id', x.id); if (!fallo(error)) await recargar(); });
  document.querySelectorAll('#mods [data-delm]').forEach(b => b.onclick = async () => { const x = S.mats.find(y => y.id === b.dataset.delm);
    if (!await confirmar('¿Borrar material?', `"${x.titulo}" desaparece para todos los grupos.`, 'Borrar')) return;
    if (x.storage_path) await sb.storage.from('materiales').remove([x.storage_path]);
    const { error } = await sb.from('materiales').delete().eq('id', x.id); if (!fallo(error, 'No se pudo borrar')) { toast('Material borrado'); await recargar(); } });
  document.querySelectorAll('#mods [data-addv]').forEach(b => b.onclick = async () => { const u = await pedirLink(''); if (!u) return; const n = +b.dataset.addv;
    const { error } = await sb.from('materiales').insert({ modulo: n, categoria: 'Videos', titulo: 'Video nuevo', tipo: 'video', url: u, orden: 50 }); if (!fallo(error)) { toast('Video agregado'); await recargar(); } });
  document.querySelectorAll('#mods [data-bulk]').forEach(inp => inp.onchange = async () => { const n = +inp.dataset.bulk; let ok = 0, nuevos = 0;
    for (const f of inp.files) { let x = S.mats.find(y => y.modulo === n && y.archivo_original && normName(y.archivo_original) === normName(f.name));
      if (!x) { const ext = (f.name.split('.').pop() || '').toLowerCase(); const tipo = ext === 'pdf' ? 'pdf' : /pptx?$/.test(ext) ? 'pptx' : /xlsx?$/.test(ext) ? 'xlsx' : /docx?$/.test(ext) ? 'docx' : /png|jpe?g|webp|gif/.test(ext) ? 'img' : null;
        if (!tipo) { toast(`"${f.name}" no es un tipo de archivo que se pueda subir (los videos van a YouTube)`); continue; }
        const r = await sb.from('materiales').insert({ modulo: n, categoria: 'Otros materiales', titulo: f.name.replace(/\.[^.]+$/, ''), tipo, archivo_original: f.name, orden: 60 }).select().single();
        if (fallo(r.error)) continue; x = r.data; nuevos++; }
      if (await subirMaterial(x, f, true)) ok++; }
    toast(`${ok} archivo${ok === 1 ? '' : 's'} subido${ok === 1 ? '' : 's'}${nuevos ? `, ${nuevos} nuevo${nuevos === 1 ? '' : 's'}` : ''}`); await recargar(); });
}
async function subirMaterial(x, f, silencioso) {
  const ext = (f.name.split('.').pop() || 'bin').toLowerCase();
  const path = x.storage_path || `modulo-${x.modulo}/${slug(x.titulo)}.${ext}`;
  if (!silencioso) toast('Subiendo…');
  if (f.size > 50 * 1024 * 1024) { toast(`"${f.name}" pesa más de 50 MB. Si es video, súbelo a YouTube.`); return false; }
  const up = await sb.storage.from('materiales').upload(path, f, { upsert: true, contentType: f.type || undefined });
  if (fallo(up.error, `No se pudo subir ${f.name}`)) return false;
  const { error } = await sb.from('materiales').update({ storage_path: path, subido: new Date().toISOString(), actualizado: new Date().toISOString() }).eq('id', x.id);
  if (fallo(error)) return false; if (!silencioso) toast(`"${x.titulo}" actualizado para todos los grupos`); return true;
}

/* ---------- Egresados ---------- */
function renderEgr() {
  const fy = $('fy'); const ys = [...new Set(S.egr.map(e => e.fecha_egreso.slice(0,4)))].sort().reverse(); const cur = fy.value;
  fy.innerHTML = '<option value="">Todos los años</option>' + ys.map(y => `<option ${y === cur ? 'selected' : ''}>${y}</option>`).join('');
  const q = $('q').value.toLowerCase(), y = fy.value;
  const rows = S.egr.filter(e => (!y || e.fecha_egreso.startsWith(y)) && (!q || [e.nombre, e.edad_ciudad, e.carrera_elegida, e.grupo_nombre].join(' ').toLowerCase().includes(q)));
  $('egr').innerHTML = rows.length ? rows.map(e => `<tr><td data-l="Nombre" style="min-width:150px"><b>${esc(e.nombre || '—')}</b><br><input data-e="${e.id}" data-c="edad_ciudad" value="${esc(e.edad_ciudad)}" placeholder="Edad · ciudad" aria-label="Edad y ciudad"></td>
    <td data-l="Correo">${esc(e.email)}</td><td data-l="Grupo">${esc(e.grupo_nombre)}</td><td data-l="Egreso" style="white-space:nowrap">${esc(fmtD(parseD(e.fecha_egreso)))} ${e.fecha_egreso.slice(0,4)}</td>
    <td data-l="Carrera"><input data-e="${e.id}" data-c="carrera_elegida" value="${esc(e.carrera_elegida)}" placeholder="Pendiente"></td>
    <td data-l="¿Le sirvió?"><input data-e="${e.id}" data-c="le_sirvio" value="${esc(e.le_sirvio)}" placeholder="—"></td>
    <td data-l="Testimonio"><input data-e="${e.id}" data-c="testimonio" value="${esc(e.testimonio)}" placeholder="—"></td></tr>`).join('')
    : `<tr><td colspan="7" class="st-wait" style="padding:20px">${S.egr.length ? 'Nadie coincide con la búsqueda.' : 'Aún no hay egresados. Aparecen solos al día siguiente de que un grupo termina su Módulo 6.'}</td></tr>`;
  $('egrCount').textContent = `${rows.length} de ${S.egr.length} egresados`;
  document.querySelectorAll('#egr input').forEach(i => i.onchange = async () => { const { error } = await sb.from('egresados').update({ [i.dataset.c]: i.value }).eq('id', i.dataset.e);
    if (!fallo(error)) { const e = S.egr.find(x => x.id === i.dataset.e); e[i.dataset.c] = i.value; toast('Guardado'); } });
}

/* ---------- Automatizaciones ---------- */
const ORDEN = ['aviso_modulo','vispera','aviso_reportes','egresados','carrera_6m','sirvio_4a','testimonio'];
function renderAuto() {
  $('auto').innerHTML = [...S.auto].sort((a,b) => ORDEN.indexOf(a.clave) - ORDEN.indexOf(b.clave)).map(a => `<div class="card"><div><h3>${esc(a.nombre)}</h3><p>${esc(a.descripcion)}</p></div>
    <input class="sw" type="checkbox" role="switch" data-k="${esc(a.clave)}" ${a.activa ? 'checked' : ''} aria-label="${esc(a.nombre)}"></div>`).join('');
  document.querySelectorAll('#auto .sw').forEach(c => c.onchange = async () => { const { error } = await sb.from('automatizaciones').update({ activa: c.checked }).eq('clave', c.dataset.k);
    if (fallo(error)) { c.checked = !c.checked; return; } S.auto.find(a => a.clave === c.dataset.k).activa = c.checked; toast(c.checked ? 'Activado' : 'Desactivado'); });
}

/* ---------- Navegación ---------- */
let listo = false;
function route() {
  if (!listo) return;
  const h = location.hash.slice(1), name = ['grupos','nuevo','materiales','egresados','automatizaciones'].includes(h) ? h : 'grupos';
  show(name);
  if (name === 'grupos') renderGroups(); if (name === 'nuevo') renderPrev(); if (name === 'materiales') renderMats();
  if (name === 'egresados') renderEgr(); if (name === 'automatizaciones') renderAuto();
}
async function recargar() { await cargarTodo(); route(); }

async function iniciar(session) {
  listo = false; $('menu').hidden = true;
  if (!session) { show('entrar'); montarLogin($('v-entrar'), { titulo: 'Panel de Alejandra', texto: 'Entra con el correo de administradora de MAPA. Te mandamos un enlace para entrar.' }); return; }
  show('cargando');
  const { data: adm } = await sb.rpc('es_admin');
  if (!adm) { show('noadmin'); return; }
  $('menu').hidden = false; await cargarTodo(); listo = true; route();
}

$('nStart').value = isoD(addD(new Date(), 7));
['nStart','nFreq'].forEach(id => $(id).addEventListener('change', renderPrev));
$('newForm').addEventListener('submit', guardarNuevo);
$('verArch').addEventListener('change', renderGroups);
$('q').addEventListener('input', renderEgr); $('fy').addEventListener('change', renderEgr);
$('csv').onclick = async () => { const t = ['Nombre\tCorreo\tEdad y ciudad\tGrupo\tEgreso\tCarrera\t¿Le sirvió?\tTestimonio', ...S.egr.map(e => [e.nombre, e.email, e.edad_ciudad, e.grupo_nombre, e.fecha_egreso, e.carrera_elegida, e.le_sirvio, e.testimonio].map(v => String(v ?? '').replace(/\s+/g, ' ')).join('\t'))].join('\n');
  try { await navigator.clipboard.writeText(t); toast('Copiado. Pégalo en Excel o Google Sheets.'); } catch { toast('No se pudo copiar'); } };
$('salir').onclick = () => sb.auth.signOut(); $('salir2').onclick = () => sb.auth.signOut();
window.addEventListener('hashchange', route);
let ultimo;
sb.auth.onAuthStateChange((ev, session) => { const id = session?.user?.id || null; if (id === ultimo && ev !== 'SIGNED_OUT') return; ultimo = id; setTimeout(() => iniciar(session), 0); });
