/* Cifrador: saltos, palabra clave, símbolos y espejo. El abecedario incluye la Ñ. */
{
  const mod = n => ((n % 27) + 27) % 27;
  const salta = (s, k) => [...s].map(c => ABC.includes(c) ? ABC[mod(ABC.indexOf(c) + k)] : c).join('');
  function conClave(s, clave, sentido) {
    let i = 0; return [...s].map(c => ABC.includes(c) ? ABC[mod(ABC.indexOf(c) + sentido * ABC.indexOf(clave[i++ % clave.length]))] : c).join('');
  }
  // Nueve figuras por tres rellenos: 27 símbolos. Las letras de «MIRAD EN LA CAFETERA» coinciden con las del libro.
  const FIG = {
    t: 'M20 5L36 34H4Z', o: 'M20 4A16 16 0 1 1 20 36A16 16 0 1 1 20 4Z', c: 'M6 6H34V34H6Z', e: 'M20 3L24.500 14.500L37 15.500L27.500 23.500L30.500 36L20 29L9.500 36L12.500 23.500L3 15.500L15.500 14.500Z',
    r: 'M20 3L36 20L20 37L4 20Z', h: 'M20 36C2 22 4 7 13 7Q18 7 20 13Q22 7 27 7C36 7 38 22 20 36Z', b: 'M20 4A7.500 7.500 0 0 1 26 16A7.500 7.500 0 1 1 23 27L26 36H14L17 27A7.500 7.500 0 1 1 14 16A7.500 7.500 0 0 1 20 4Z',
    l: 'M27 5A16 16 0 1 0 27 35A19 19 0 0 1 27 5Z', x: 'M14 4H26V14H36V26H26V36H14V26H4V14H14Z'
  };
  const MAPA = { M: 't1', L: 't2', B: 't3', I: 'o1', E: 'o2', G: 'o3', R: 'c1', N: 'c2', H: 'c3', A: 'e1', J: 'e2', K: 'e3', D: 'r1', Ñ: 'r2', O: 'r3', C: 'h1', P: 'h2', Q: 'h3', F: 'b1', S: 'b2', U: 'b3', V: 'l1', T: 'l2', W: 'l3', X: 'x1', Y: 'x2', Z: 'x3' };
  const CEN = { t: [20, 25], l: [11.5, 20], h: [20, 19], b: [20, 20] };
  function simbolo(l) {
    const [f, r] = MAPA[l], [x, y] = CEN[f] || [20, 20];
    return `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="${FIG[f]}" fill="${r === '1' ? '#173a35' : 'none'}" stroke="#173a35" stroke-width="3" stroke-linejoin="round"/>${r === '3' ? `<circle cx="${x}" cy="${y}" r="3.6" fill="#173a35"/>` : ''}</svg>`;
  }
  const enSimbolos = s => '<div class="simb">' + s.split(' ').map(p => '<i>' + [...p].map(c => MAPA[c] ? simbolo(c) : esc(c)).join('') + '</i>').join('') + '</div>';
  const tablaSimb = s => '<div class="clave">' + [...ABC].filter(l => s.includes(l)).map(l => `<div>${simbolo(l)}${l}</div>`).join('') + '</div>';

  let hojas = [], plano = '';
  function pinta() {
    const s = limpia($('c-texto').value).replace(/\s+/g, ' ').trim(), modo = document.querySelector('[name=modo]:checked').value;
    document.querySelectorAll('[data-m]').forEach(e => e.hidden = e.dataset.m !== modo);
    const k = +$('c-salto').value; $('c-salton').textContent = k;
    const clave = [...limpia($('c-clave').value)].filter(c => ABC.includes(c)).join('');
    let ok = !!s, res = '', pista = '', extra = ''; plano = '';
    if (modo === 'clave' && ok && !clave) { ok = false; $('c-aviso').textContent = 'Escribe una palabra clave.'; } else $('c-aviso').textContent = '';
    if (ok) {
      if (modo === 'saltos') { plano = salta(s, k); res = `<p class="cif">${esc(plano)}</p>`; pista = `Para entenderlo, retroceded ${k} ${k === 1 ? 'letra' : 'letras'} en el abecedario.`; extra = `<p class="cif" style="font-size:22px;letter-spacing:.2em">${ABC}</p>`; }
      if (modo === 'clave') { plano = conClave(s, clave, 1); res = `<p class="cif">${esc(plano)}</p>`; pista = `Escribid la palabra clave debajo del mensaje, repetida y sin contar los espacios. Restad a cada letra la de abajo. Si el resultado es negativo, sumad 27.`; extra = `<p style="font-size:18px;max-width:none">${[...ABC].map((l, i) => l + i).join(' ')}</p>`; }
      if (modo === 'simbolos') { res = enSimbolos(s); pista = 'Buscad la tabla para leerlo.'; extra = tablaSimb(s); }
      if (modo === 'espejo') { res = `<p class="cif" style="display:inline-block;transform:scaleX(-1)">${esc(s)}</p>`; pista = 'Se lee poniéndolo delante de un espejo.'; }
    }
    $('c-res').hidden = !ok; ['c-imp'].forEach(i => $(i).disabled = !ok); $('c-cop').hidden = !plano || !ok;
    if (!ok) return;
    $('c-sale').innerHTML = res; $('c-pista').textContent = pista; $('c-extra').innerHTML = extra;
    $('c-sol').textContent = s + (modo === 'clave' ? `. Palabra clave: ${clave}` : '');
    hojas = [`<div class="pag"><h1>Mensaje interceptado</h1>${res}<p style="margin-top:26px">${modo === 'simbolos' ? '' : esc(pista)}</p>${modo === 'simbolos' ? '' : extra}</div>`];
    if (modo === 'simbolos') hojas.push(`<div class="pag"><h1>Tabla de símbolos</h1>${extra}</div>`);
    hojas.push(`<div class="pag"><h1>Solución: solo para ayudantes</h1><p>${esc($('c-sol').textContent)}</p></div>`);
  }
  ['c-texto', 'c-salto', 'c-clave'].forEach(i => $(i).addEventListener('input', pinta));
  document.querySelectorAll('[name=modo]').forEach(r => r.addEventListener('change', pinta));
  $('c-imp').onclick = () => imprimir(hojas.join(''));
  $('c-cop').onclick = e => copiar(plano, e.target);
  alEntrar.cifrar = pinta;
  window.CIFRA = { salta, conClave, MAPA };
}
