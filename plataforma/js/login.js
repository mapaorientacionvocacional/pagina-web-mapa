import { sb, esc } from './config.js';
// Formulario de acceso con enlace mágico al correo
export function montarLogin(cont, { titulo, texto }) {
  cont.innerHTML = `<div class="login"><div>
    <h1>${esc(titulo)}</h1><p class="lead">${esc(texto)}</p>
    <form id="lf"><label for="lmail">Tu correo</label>
      <input id="lmail" type="email" required autocomplete="email" placeholder="tucorreo@ejemplo.com">
      <p class="err" id="lerr" hidden></p>
      <button class="btn" type="submit">Mándame mi enlace</button></form>
    <div class="sent" id="lsent" hidden><h3>Revisa tu correo</h3><p style="margin:0" id="ltxt"></p>
      <button class="btn ghost" type="button" id="lagain">Usar otro correo</button></div>
  </div><div class="sun"><img src="img/mapa-icono.svg" alt=""></div></div>`;
  const f = cont.querySelector('#lf'), err = cont.querySelector('#lerr');
  f.onsubmit = async e => {
    e.preventDefault(); err.hidden = true;
    const email = cont.querySelector('#lmail').value.trim().toLowerCase();
    const b = f.querySelector('button'); b.disabled = true; b.textContent = 'Enviando…';
    const { error } = await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: location.origin + location.pathname } });
    b.disabled = false; b.textContent = 'Mándame mi enlace';
    if (error) {
      const m = String(error.message || '');
      err.textContent = /invitad|Database error/i.test(m) ? 'Este correo no está registrado en MAPA. Usa el correo con el que te inscribiste o escríbele a Alejandra.'
        : /rate|seconds/i.test(m) ? 'Espera un minuto antes de pedir otro enlace.' : 'No pudimos mandar el enlace. Intenta de nuevo en un momento.';
      err.hidden = false; return;
    }
    cont.querySelector('#ltxt').textContent = `Te mandamos un enlace a ${email}. Ábrelo desde este mismo dispositivo para entrar.`;
    f.hidden = true; cont.querySelector('#lsent').hidden = false;
  };
  cont.querySelector('#lagain').onclick = () => { f.hidden = false; cont.querySelector('#lsent').hidden = true; };
}
