/* El último enigma: seis letras y un diploma */
{
  const cajas = [...document.querySelectorAll('.letras input')];
  const huella = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
  function comprueba() {
    const s = limpia(cajas.map(c => c.value).join(''));
    if (s.length < 6) { $('e-aviso').textContent = ''; return; }
    const ok = huella(s) === 0xbcd2f6a7;
    $('e-aviso').textContent = ok ? '' : 'No se abre. ¿Seguro que las letras están en orden?';
    if (ok) { $('e-abre').hidden = false; $('e-cerrado').hidden = true; $('e-nom').focus(); }
  }
  cajas.forEach((c, i) => {
    c.addEventListener('input', () => {
      const v = [...limpia(c.value)].filter(x => ABC.includes(x));
      v.slice(0, 6 - i).forEach((x, j) => cajas[i + j].value = x); if (!v.length) c.value = '';
      if (v.length) cajas[Math.min(5, i + v.length)].focus();
      comprueba();
    });
    c.addEventListener('keydown', e => { if (e.key === 'Backspace' && !c.value && i) cajas[i - 1].focus(); });
  });
  const pinta = () => { $('d-nom').textContent = $('e-nom').value.trim() || 'Tu nombre'; };
  $('e-nom').addEventListener('input', pinta);
  $('d-fecha').textContent = new Date().toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
  $('e-imp').onclick = () => {
    const n = $('e-nom').value.split(',').map(x => x.trim()).filter(Boolean);
    imprimir((n.length ? n : ['']).map(x => { const d = $('diploma').cloneNode(true); d.removeAttribute('id'); d.querySelector('.nom').textContent = x || '\u00a0'; return `<div class="pag">${d.outerHTML}</div>`; }).join(''));
  };
}
