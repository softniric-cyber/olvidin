/* Preparar una partida de aterrizaje y compartirla */
{
  const marcado = n => document.querySelector(`[name=${n}]:checked`).value;
  const lee = () => valida({ k: $('j-clave').value.trim(), m: $('j-texto').value.trim(), d: marcado('dif'), p: +marcado('pil'), o: $('j-olv').checked });
  const enlace = () => new URL('../', location.href).href.split('#')[0] + '#jugar-' + cifra(lee());
  function prepara() {
    const u = enlace(); $('j-enlace').value = u; $('j-prueba').href = u;
    const q = qrcode(0, 'L'); q.addData(u, 'Byte'); q.make();
    const n = q.getModuleCount(); let s = '';
    for (let f = 0; f < n; f++) for (let c = 0; c < n; c++) if (q.isDark(f, c)) s += `M${c + 4} ${f + 4}h1v1h-1z`;
    $('j-qr').innerHTML = `<svg viewBox="0 0 ${n + 8} ${n + 8}" role="img" aria-label="Código QR de la partida" style="width:100%;max-width:260px;display:block;background:#fff;border-radius:12px"><path d="${s}" fill="#111"/></svg>`;
  }
  ['j-clave', 'j-texto', 'j-olv'].forEach(i => $(i).addEventListener('input', prepara));
  document.querySelectorAll('[name=dif],[name=pil]').forEach(r => r.addEventListener('change', prepara));
  $('j-cop').onclick = e => copiar($('j-enlace').value, e.target);
  $('j-imp').onclick = () => imprimir(`<div class="pag" style="text-align:center"><h1>Centro de control</h1><p style="margin:0 auto 20px">La nave pide ayuda. Apuntad con un móvil o una tableta.</p><div style="display:flex;justify-content:center">${$('j-qr').innerHTML}</div></div>`);
  alEntrar.aterrizaje = prepara;
}
