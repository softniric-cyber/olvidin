/* Generador de QR por coordenadas: convierte un escondite en listas de casillas */
{
  const BYTES = s => [...new TextEncoder().encode(s)];
  qrcode.stringToBytes = BYTES;
  const col = i => i < 26 ? String.fromCharCode(65 + i) : 'A' + String.fromCharCode(39 + i);
  /** El QR más pequeño posible (21x21 o 25x25). Devuelve null si no cabe. */
  function matriz(texto) {
    const modo = /^[0-9A-Z $%*+\-./:]+$/.test(texto) ? 'Alphanumeric' : 'Byte';
    for (const [v, e] of [[1, 'M'], [1, 'L'], [2, 'M'], [2, 'L']]) {
      try {
        const q = qrcode(v, e); q.addData(texto, modo); q.make();
        const n = q.getModuleCount();
        return Array.from({ length: n }, (_, f) => Array.from({ length: n }, (_, c) => q.isDark(f, c)));
      } catch (err) { /* no cabe: probar el siguiente tamaño */ }
    }
    return null;
  }
  /** Reparte las filas en grupos seguidos con un número parecido de casillas */
  function reparte(m, k) {
    const n = m.map(f => f.filter(Boolean).length), total = n.reduce((a, b) => a + b, 0);
    const g = Array.from({ length: k }, () => []); let ac = 0, i = 0;
    n.forEach((x, f) => {
      if (i < k - 1 && g[i].length && (ac + x / 2 > total * (i + 1) / k || m.length - f <= k - 1 - i)) i++;
      g[i].push(f); ac += x;
    });
    return g;
  }
  function rejilla(m, llena) {
    const n = m.length, c = 20, o = 28, L = o + n * c + 6; let s = '';
    if (llena) m.forEach((f, y) => f.forEach((v, x) => { if (v) s += `<rect x="${o + x * c}" y="${o + y * c}" width="${c}" height="${c}"/>`; }));
    for (let i = 0; i <= n; i++) s += `<path d="M${o + i * c} ${o}V${o + n * c}M${o} ${o + i * c}H${o + n * c}" stroke="#173a35" stroke-width="${llena ? .4 : 1}"/>`;
    for (let i = 0; i < n; i++) s += `<text x="${o + i * c + c / 2}" y="${o - 8}">${col(i)}</text><text x="${o - 13}" y="${o + i * c + 14.5}">${i + 1}</text>`;
    return `<svg class="rej" viewBox="0 0 ${L} ${L}" role="img" aria-label="${llena ? 'Código QR resuelto' : 'Cuadrícula vacía'}"><rect width="${L}" height="${L}" fill="#fff"/><g fill="#111" font-family="Nunito Sans,sans-serif" font-size="11.5" text-anchor="middle">${s}</g></svg>`;
  }
  const tabla = (m, filas) => '<table>' + filas.map(f => `<tr><td>${f + 1}</td><td>${m[f].map((v, c) => v ? col(c) : '').filter(Boolean).join(' ')}</td></tr>`).join('') + '</table>';

  let m = null, grupos = [];
  function pinta() {
    const texto = limpia($('q-texto').value).replace(/[^0-9A-ZÑ $%*+\-./:]/g, ' ').replace(/ +/g, ' ').trim();
    const k = +$('q-jug').value; $('q-jugn').textContent = k;
    m = texto ? matriz(texto) : null;
    $('q-aviso').textContent = texto && !m ? 'El mensaje es demasiado largo. Prueba con menos palabras.' : '';
    $('q-res').hidden = !m;
    ['q-imp', 'q-cop'].forEach(i => $(i).disabled = !m);
    if (!m) return;
    grupos = reparte(m, k);
    const t = m.flat().filter(Boolean).length;
    $('q-lee').textContent = texto;
    $('q-info').textContent = `Cuadrícula de ${m.length} × ${m.length}. Hay que pintar ${t} casillas, unas ${Math.round(t / k)} por persona.` + (m.length > 21 ? ' Con un mensaje más corto saldría una cuadrícula más pequeña.' : '');
    $('q-sol').innerHTML = rejilla(m, true);
    $('q-listas').innerHTML = grupos.map((g, i) => `<div class="hoja"><h3>Lista ${i + 1}</h3>${tabla(m, g)}</div>`).join('');
  }
  $('q-texto').addEventListener('input', pinta);
  $('q-jug').addEventListener('input', pinta);
  $('q-imp').onclick = () => imprimir(
    `<div class="pag"><h1>Pintad las casillas de vuestras listas</h1><p>Las letras son las columnas y los números, las filas. Cuando esté completo, miradlo con un móvil.</p>${rejilla(m, false)}</div>` +
    grupos.map((g, i) => `<div class="pag"><h1>Lista ${i + 1} de ${grupos.length}</h1><div class="hoja">${tabla(m, g)}</div></div>`).join('') +
    `<div class="pag"><h1>Solución: solo para ayudantes</h1><p>Dice: ${esc($('q-lee').textContent)}</p>${rejilla(m, true)}</div>`);
  $('q-cop').onclick = e => copiar(grupos.map((g, i) => `LISTA ${i + 1}\n` + g.map(f => `Fila ${f + 1}: ` + m[f].map((v, c) => v ? col(c) : '').filter(Boolean).join(' ')).join('\n')).join('\n\n'), e.target);
  alEntrar.qr = pinta;
  window.QR = { matriz, reparte, rejilla };
}
