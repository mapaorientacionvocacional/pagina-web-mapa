// Claves públicas (publicables) de Supabase: es seguro que estén en el código.
// La seguridad la dan las reglas de la base de datos (RLS), no esta clave.
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.119.2/+esm';
export const sb = createClient(
  'https://epyxsyekvkzljdvzynyl.supabase.co',
  'sb_publishable_i2tlylAR8mJh0QoXqPqgew_Qsx9-TZ2'
);
export const MES = ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
export const DIA = ['dom','lun','mar','mié','jue','vie','sáb'];
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const parseD = s => { const [y,m,d] = s.split('-').map(Number); return new Date(y, m-1, d); };
export const isoD = x => `${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,'0')}-${String(x.getDate()).padStart(2,'0')}`;
export const fmtD = x => `${DIA[x.getDay()]} ${x.getDate()} ${MES[x.getMonth()]}`;
export const addD = (x,n) => { const y = new Date(x); y.setDate(y.getDate()+n); return y; };
// Momento real (UTC) en que se abre: fecha + hora local en la zona del grupo
export function instante(fecha, hora, zona='America/Mexico_City') {
  const [y,m,d] = fecha.split('-').map(Number); const [h,mi] = (hora||'07:00').split(':').map(Number);
  const guess = Date.UTC(y, m-1, d, h, mi);
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:zona,hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}).formatToParts(new Date(guess)).map(x=>[x.type,x.value]));
  const asLocal = Date.UTC(+p.year, +p.month-1, +p.day, +p.hour, +p.minute);
  return new Date(guess - (asLocal - guess));
}
export function estadoFecha(fecha, hora, zona) {
  const t = instante(fecha, hora, zona), now = new Date();
  if (now < t) return 'lock';
  return isoD(now) === fecha ? 'today' : 'open';
}
export function toast(t) {
  let e = document.getElementById('toast');
  if (!e) { e = document.createElement('div'); e.id = 'toast'; e.className = 'toast'; e.setAttribute('role','status'); document.body.append(e); }
  e.textContent = t; e.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(() => e.classList.remove('on'), 2800);
}
export const slug = s => s.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9.]+/g,'-').replace(/^-+|-+$/g,'');
export const normName = s => s.normalize('NFC').toLowerCase().replace(/\s+/g,' ').trim();
