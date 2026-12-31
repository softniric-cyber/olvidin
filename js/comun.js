/* Utilidades compartidas y navegación entre secciones */
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const ABC = 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ';
/** Mayúsculas sin tildes, conservando la Ñ */
const limpia = s => s.toUpperCase().replace(/Ñ/g, '\u0001').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\u0001/g, 'Ñ');
/** Dentro de un marco (vista previa) no se puede imprimir ni descargar */
const enMarco = window.self !== window.top;

function imprimir(html) {
  $('papel').innerHTML = html;
  if (enMarco) return false;
  document.fonts.ready.then(() => window.print());
  return true;
}
function descargar(blob, nombre) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = nombre; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
async function copiar(texto, boton) {
  const antes = boton.textContent;
  try { await navigator.clipboard.writeText(texto); boton.textContent = 'Copiado'; }
  catch (e) { boton.textContent = 'No se ha podido copiar'; }
  setTimeout(() => boton.textContent = antes, 1800);
}

/* Cada portada tiene sus secciones; un enlace a una sección de la otra lleva hasta ella */
const ZONA = document.body.dataset.zona;
const VISTAS = [...document.querySelectorAll('section[data-v]')].map(s => s.dataset.v);
const DE_AYUDANTES = ['qr', 'audio', 'cifrar', 'aterrizaje'];
const alEntrar = {}, alSalir = {};
let vista = null;
function navega() {
  const h = location.hash.slice(1);
  const juega = h === 'jugar' || h.startsWith('jugar-');
  if (ZONA === 'jugadores' && DE_AYUDANTES.includes(h)) return location.replace('ayudantes/#' + h);
  if (ZONA === 'ayudantes' && (juega || h === 'enigma' || h === 'escuchar')) return location.replace('../#' + h);
  const v = juega ? 'jugar' : VISTAS.includes(h) ? h : 'inicio';
  if (vista && alSalir[vista]) alSalir[vista]();
  vista = v;
  document.querySelectorAll('section[data-v]').forEach(s => s.classList.toggle('on', s.dataset.v === v));
  document.querySelectorAll('.top nav a').forEach(a => a.hash === '#' + v ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  window.scrollTo(0, 0);
  if (alEntrar[v]) alEntrar[v](h.slice(6));
}
addEventListener('hashchange', navega);
addEventListener('DOMContentLoaded', () => {
  if (enMarco) document.querySelectorAll('.marco').forEach(e => e.hidden = false);
  navega();
});
