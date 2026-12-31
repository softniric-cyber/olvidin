/* La partida de aterrizaje, metida dentro de un enlace. La usan las dos portadas. */
/* ---- partida dentro del enlace (va tras la almohadilla: nunca llega a un servidor) ---- */
const cifra = o => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const descifra = s => JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))));
const BASE = { k: '', m: '¡ESTÁIS LISTOS PARA LA MISIÓN!', d: 'n', p: 3, o: 1 };
function valida(o) {
  o = o && typeof o === 'object' ? o : {};
  return { k: String(o.k ?? '').slice(0, 30), m: String(o.m || BASE.m).slice(0, 120), d: 'fnd'.includes(o.d) && o.d ? o.d : 'n', p: [1, 2, 3].includes(o.p) ? o.p : 3, o: o.o ? 1 : 0 };
}
