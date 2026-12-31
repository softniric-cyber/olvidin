/* Graba o abre un audio y le da la vuelta. Todo ocurre en el navegador. */
{
  let ac, rec = null, flujo = null, trozos = [], n = 0, raf = 0, tope = 0;
  const ctx = () => ac || (ac = new (window.AudioContext || window.webkitAudioContext)());
  const aviso = t => $('a-aviso').textContent = t;

  function invierte(b) {
    const r = new AudioBuffer({ numberOfChannels: 1, length: b.length, sampleRate: b.sampleRate }), d = r.getChannelData(0);
    for (let c = 0; c < b.numberOfChannels; c++) { const o = b.getChannelData(c); for (let i = 0, j = b.length - 1; j >= 0; i++, j--) d[i] += o[j] / b.numberOfChannels; }
    let mx = 0; for (const x of d) mx = Math.max(mx, Math.abs(x));
    if (mx > .001) for (let i = 0; i < d.length; i++) d[i] *= .92 / mx;      // volumen parejo
    return r;
  }
  function wav(b) {
    const d = b.getChannelData(0), v = new DataView(new ArrayBuffer(44 + d.length * 2));
    const t = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
    t(0, 'RIFF'); v.setUint32(4, 36 + d.length * 2, true); t(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, b.sampleRate, true); v.setUint32(28, b.sampleRate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); t(36, 'data'); v.setUint32(40, d.length * 2, true);
    for (let i = 0; i < d.length; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, d[i])) * 32767, true);
    return new Blob([v.buffer], { type: 'audio/wav' });
  }
  async function procesa(datos) {
    aviso('Dándole la vuelta…');
    try {
      const b = await ctx().decodeAudioData(datos);
      if (b.duration > 120) { aviso('Es demasiado largo. Usa un audio de menos de dos minutos.'); return; }
      const f = wav(invierte(b)), num = ++n, d = document.createElement('div');
      d.className = 'clip';
      d.innerHTML = `<h3>Audio ${num}, ${ZONA === 'jugadores' ? 'dado la vuelta' : 'al revés'}</h3><audio controls src="${URL.createObjectURL(f)}"></audio><div class="fila" style="margin:0"><button class="bt" type="button">Descargar</button><button class="bt s" type="button">Darle la vuelta otra vez</button><button class="bt s" type="button">Quitar</button></div>`;
      const [ba, bo, bq] = d.querySelectorAll('button');
      ba.hidden = enMarco || ZONA === 'jugadores'; ba.onclick = () => descargar(f, `pista-${num}-al-reves.wav`);
      bo.onclick = async () => procesa(await f.arrayBuffer());
      bq.onclick = () => { URL.revokeObjectURL(d.querySelector('audio').src); d.remove(); $('a-vacio').hidden = !!$('a-lista').children.length; };
      $('a-lista').prepend(d); $('a-vacio').hidden = true; aviso('');
    } catch (e) { aviso('No he podido leer ese audio. Prueba con otro archivo, por ejemplo un MP3 o un WAV.'); }
  }
  function dibuja(an) {
    const c = $('onda'), x = c.getContext('2d'), d = new Uint8Array(an.fftSize);
    c.width = c.clientWidth; c.height = c.clientHeight;
    const cada = () => { an.getByteTimeDomainData(d); x.clearRect(0, 0, c.width, c.height); x.strokeStyle = '#ffc531'; x.lineWidth = 4; x.beginPath(); for (let i = 0; i < d.length; i += 4) x.lineTo(i / d.length * c.width, d[i] / 255 * c.height); x.stroke(); raf = requestAnimationFrame(cada); };
    cada();
  }
  function para() {
    clearTimeout(tope); cancelAnimationFrame(raf);
    if (rec && rec.state !== 'inactive') rec.stop();
    if (flujo) flujo.getTracks().forEach(t => t.stop());
    flujo = null; $('a-rec').textContent = 'Grabar'; $('a-rec').classList.remove('r');
  }
  $('a-rec').onclick = async () => {
    if (rec && rec.state === 'recording') return para();
    aviso('');
    try {
      flujo = await navigator.mediaDevices.getUserMedia({ audio: true });
      const s = ctx(); await s.resume();
      const an = s.createAnalyser(); an.fftSize = 1024; s.createMediaStreamSource(flujo).connect(an); dibuja(an);
      trozos = []; rec = new MediaRecorder(flujo);
      rec.ondataavailable = e => e.data.size && trozos.push(e.data);
      rec.onstop = async () => procesa(await new Blob(trozos, { type: rec.mimeType }).arrayBuffer());
      rec.start(); $('a-rec').textContent = 'Parar'; $('a-rec').classList.add('r'); tope = setTimeout(para, 60000);
    } catch (e) { aviso(enMarco ? 'En esta vista previa no se puede usar el micrófono. Puedes abrir un audio.' : 'No tengo permiso para usar el micrófono. Actívalo en el navegador o abre un audio.'); }
  };
  $('a-arch').onchange = async e => { const f = e.target.files[0]; if (f) await procesa(await f.arrayBuffer()); e.target.value = ''; };
  alSalir.audio = alSalir.escuchar = para;
}
