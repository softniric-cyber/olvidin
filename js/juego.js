/* Aterrizaje de emergencia: el juego */
{
  const x = $('c').getContext('2d'), cv = $('c'), W = 480, H = 600;
  const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
  /* ---- partida ---- */
  const NIV = [
    { pad: [175, 540, 130], casas: [], viento: 0 },
    { pad: [270, 440, 105], casas: [[30, 430, 90], [140, 490, 100], [395, 400, 70]], viento: 5 },
    { pad: [70, 510, 95], casas: [[200, 455, 85], [320, 490, 120]], viento: -4 }];
  const DIF = { f: { g: 20, y: 56, x: 30, pad: 34, met: 1, c: .7 }, n: { g: 26, y: 42, x: 22, pad: 0, met: 3, c: 1 }, d: { g: 31, y: 35, x: 17, pad: -14, met: 4, c: 1.35 } };
  const GOLPE = ['Aterrizaje creativo', 'El camello se ha mareado', 'Eso no era la pista', 'Casi, casi'];
  const REPARTO = { 3: 'Hacen falta tres pilotos: uno para el motor y uno para cada propulsor lateral. Nadie puede tocar el mando de otro.', 2: 'Hacen falta dos pilotos: uno lleva el motor y el otro, los dos propulsores laterales.', 1: 'Llevas los tres mandos. Mucho ánimo.' };
  let cfg = BASE, dif = DIF.n, n = 0, golpes = 0, vuela = false, activo = false, s = {}, met = [], t = 0, tras = null, dicho = 0;
  const on = { izq: 0, motor: 0, der: 0 };
  const facil = () => Math.min(3, Math.floor(golpes / 3));
  const pista = () => { const [a, b, c] = NIV[n].pad, e = facil() * 8 + dif.pad / 2; return [a - e, b, c + 2 * e]; };
  const lim = () => ({ y: dif.y + facil() * 8, x: dif.x + facil() * 5 });
  function nueva() {
    s = { x: n === 2 ? 380 : n === 1 ? 90 : 330, y: 70, vx: 0, vy: 8, f: 100 }; dicho = t + 2; calla();
    met = Array.from({ length: n === 2 ? dif.met : 0 }, (_, i) => ({ x: Math.random() * W, y: 180 + i * 66, v: (i % 2 ? -1 : 1) * (38 + i * 6) }));
    $('nivel').textContent = `Pista ${n + 1} de 3`;
  }
  function ver(id) { document.querySelectorAll('#juego .capa').forEach(c => c.classList.toggle('on', c.id === id)); vuela = !id; for (const i in on) pon(i, 0); if (!id) document.activeElement?.blur(); else calla(); }
  /* copiloto: siempre aconseja lo contrario de lo que conviene */
  const calla = () => $('copi').classList.remove('on');
  function aconseja() {
    if (!cfg.o || t < dicho) return;
    if ($('copi').classList.contains('on')) { calla(); dicho = t + 2.5; return; }
    const [a, , c] = pista(), dx = a + c / 2 - s.x, l = lim(); let op;
    if (s.vy > l.y) op = ['¡Más deprisa, que se enfría el café!', '¿Frenar? Eso es de aburridos.'];
    else if (dx > c / 3) op = ['¡A la izquierda! ¡La otra izquierda!', 'La pista está detrás. Creo.'];
    else if (dx < -c / 3) op = ['¡A la derecha! Lo tengo en el mapa. Del revés.', 'Por aquí no era. ¿O sí?'];
    else op = ['¡Apagad el motor, que gasta!', 'Yo aterrizaría en aquel camello.', '¿Alguien ha visto mi calcetín?'];
    if (s.f < 30) op = ['Nos queda café de sobra. Me he bebido uno.'];
    $('copi').lastElementChild.textContent = op[Math.floor(Math.random() * op.length)]; $('copi').classList.add('on'); dicho = t + 3.2;
  }
  /* sonido */
  let ac, ruido;
  function audio() {
    try {
      if (!ac) {
        ac = new (window.AudioContext || window.webkitAudioContext)(); const b = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        const o = ac.createBufferSource(); o.buffer = b; o.loop = true; const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 420; ruido = ac.createGain(); ruido.gain.value = 0; o.connect(f).connect(ruido).connect(ac.destination); o.start();
      } ac.resume();
    } catch (e) { /* sin sonido se juega igual */ }
  }
  function notas(l) { if (ac) l.forEach((h, i) => { const o = ac.createOscillator(), g = ac.createGain(), a = ac.currentTime + i * .13; o.type = 'triangle'; o.frequency.value = h; g.gain.setValueAtTime(.16, a); g.gain.exponentialRampToValueAtTime(.001, a + .3); o.connect(g).connect(ac.destination); o.start(a); o.stop(a + .32); }); }
  /* reglas */
  function parte(a, b, c, f) { $('et').textContent = a; $('ep').textContent = b; $('seguir').textContent = c; tras = f; ver('entre'); }
  function choque() { golpes++; notas([220, 165, 110]); parte(GOLPE[(golpes - 1) % 4], s.f <= 0 ? 'Se acabó el café. Usad toques cortos de motor.' : golpes % 3 ? 'Hay que tocar la pista iluminada despacio y sin ir de lado. Hablad entre vosotros.' : 'La torre de control ha ampliado la pista. Probad a dar toques cortos de motor.', 'Intentarlo otra vez', () => { nueva(); ver(''); }); }
  function logro() {
    notas([523, 659, 784, 1047]); golpes = 0; const cambia = cfg.p > 1 ? ' Cambiad de mando.' : '';
    if (n < 2) { n++; parte('¡Buen aterrizaje!', (n === 1 ? 'Ahora toca un tejado del pueblo, y sopla viento hacia la derecha.' : 'Última pista: la del portal. Viento hacia la izquierda y meteoritos.') + cambia, 'Despegar', () => { nueva(); ver(''); }); }
    else { $('mensaje').textContent = cfg.m; ver('fin'); }
  }
  function paso(d) {
    const hay = s.f > 0, m = on.motor && hay, i = on.izq && hay, r = on.der && hay;
    s.f = Math.max(0, s.f - d * dif.c * ((m ? 6 : 0) + (i ? 1.5 : 0) + (r ? 1.5 : 0)));
    s.vy += d * (dif.g - (m ? 38 + dif.g : 0)); s.vx += d * (NIV[n].viento + (r ? 40 : 0) - (i ? 40 : 0)); s.vx *= 1 - .12 * d;
    s.x += s.vx * d; s.y += s.vy * d;
    if (s.x < 20) { s.x = 20; s.vx = 0; } if (s.x > W - 20) { s.x = W - 20; s.vx = 0; } if (s.y < 40) { s.y = 40; s.vy = Math.max(0, s.vy); }
    for (const q of met) { q.x += q.v * d; if (q.x > W + 30) q.x = -30; if (q.x < -30) q.x = W + 30; if (Math.hypot(q.x - s.x, q.y - s.y) < 27) return choque(); }
    const [a, b, c] = pista(), pie = s.y + 24;
    if (pie >= b && s.x > a - 4 && s.x < a + c + 4) { const l = lim(); if (pie < b + 14 && s.x - 13 > a && s.x + 13 < a + c && s.vy < l.y && Math.abs(s.vx) < l.x) { s.y = b - 24; return logro(); } return choque(); }
    for (const [p, q, w] of NIV[n].casas) if (pie > q && s.x + 15 > p && s.x - 15 < p + w) return choque();
    if (pie > 555) return choque();
    aconseja();
  }
  /* dibujo */
  let k = 1, ox = 0, oy = 0, cw = 0, ch = 0;
  const ro = new ResizeObserver(() => { const r = Math.min(2, devicePixelRatio || 1); cw = cv.clientWidth; ch = cv.clientHeight; cv.width = cw * r; cv.height = ch * r; k = Math.min(cw / W, ch / H) || 1; ox = (cw - W * k) / 2; oy = ch - H * k; x.setTransform(r, 0, 0, r, 0, 0); }); ro.observe(cv);
  const est=Array.from({length:90},(_,i)=>[Math.random(),Math.random()**1.4*.6,.7+(i%3)*.5]);
  function duna(y,a,l,f,c){const e=(cw+20)/k;x.fillStyle=c;x.beginPath();x.moveTo(-e,H+5);for(let i=-e;i<=e+W;i+=12)x.lineTo(i,y+Math.sin(i/l+f)*a+Math.sin(i/l*2.3+f)*a*.3);x.lineTo(e+W,H+5);x.fill()}
  function caja(a,b,w,c,o){x.fillStyle=c;x.fillRect(a,b,w,H-b);x.fillStyle=o;x.fillRect(a+w*.68,b,w*.32,H-b)}
  function casa([a,b,w],i){const c=i%2?'#e9b98d':'#f3d0a4';
   caja(a,b,w,c,'#c98a66');x.fillStyle='#fff1d6';x.fillRect(a-3,b,w+6,6);
   x.fillStyle='#ffd166';for(let y=b+24;y<530;y+=40)for(let j=a+14;j<a+w-20;j+=30){x.beginPath();x.arc(j+6,y,6,Math.PI,0);x.rect(j,y,12,13);x.fill()}}
  function palmera(a,b,h){x.strokeStyle='#5b2f2c';x.lineWidth=6;x.lineCap='round';x.beginPath();x.moveTo(a,b);x.quadraticCurveTo(a+8,b-h/2,a+3,b-h);x.stroke();x.strokeStyle='#17665c';x.lineWidth=5;for(const [p,q] of [[-30,8],[-24,-13],[0,-22],[26,-12],[32,9]]){x.beginPath();x.moveTo(a+3,b-h);x.quadraticCurveTo(a+3+p*.6,b-h-16,a+3+p,b-h+q);x.stroke()}}
  function camello(a,b){x.fillStyle='#8c4a3a';x.strokeStyle='#8c4a3a';x.lineCap='round';x.lineWidth=4;for(const p of [-13,-7,9,14]){x.beginPath();x.moveTo(a+p,b-18);x.lineTo(a+p,b);x.stroke()}
   x.beginPath();x.ellipse(a,b-22,19,9,0,0,7);x.fill();x.beginPath();x.ellipse(a-2,b-30,9,9,0,0,7);x.fill();x.lineWidth=6;x.beginPath();x.moveTo(a+16,b-23);x.quadraticCurveTo(a+27,b-22,a+26,b-41);x.stroke();x.beginPath();x.ellipse(a+30,b-43,8,4.5,.15,0,7);x.fill();
   x.fillStyle='#f47c5d';x.fillRect(a-10,b-31,16,7)}
  function nave(){x.save();x.translate(s.x,s.y);if(!quieto)x.rotate(s.vx*.004);
   const l=8+Math.random()*7;if(vuela&&s.f>0){x.fillStyle='#ffd166';if(on.motor){x.beginPath();x.moveTo(-9,19);x.lineTo(0,27+l*1.7);x.lineTo(9,19);x.fill();x.fillStyle='#f47c5d';x.beginPath();x.moveTo(-5,19);x.lineTo(0,20+l);x.lineTo(5,19);x.fill()}
    x.fillStyle='#ffd166';if(on.der){x.beginPath();x.moveTo(-19,0);x.lineTo(-22-l,5);x.lineTo(-19,9);x.fill()}if(on.izq){x.beginPath();x.moveTo(19,0);x.lineTo(22+l,5);x.lineTo(19,9);x.fill()}}
   x.strokeStyle='#d9c7a5';x.lineWidth=3;x.lineCap='round';x.beginPath();x.moveTo(-11,14);x.lineTo(-15,23);x.moveTo(11,14);x.lineTo(15,23);x.stroke();
   x.fillStyle='#ffd166';x.beginPath();x.moveTo(-17,-6);x.lineTo(-19,-25);x.lineTo(-9,-14);x.lineTo(0,-30);x.lineTo(9,-14);x.lineTo(19,-25);x.lineTo(17,-6);x.fill();
   for(const [p,q] of [[-19,-26],[0,-31],[19,-26]]){x.beginPath();x.arc(p,q,3,0,7);x.fill()}
   x.fillStyle='#fff1d6';x.beginPath();x.roundRect(-19,-9,38,27,[5,5,13,13]);x.fill();x.save();x.clip();x.fillStyle='#d9b98f';x.fillRect(9,-9,12,30);x.restore();
   ['#c8443c','#1b8a72','#2f6fb3'].forEach((c,i)=>{x.fillStyle=c;x.beginPath();x.arc(-11+i*11,3,4.4,0,7);x.fill();x.fillStyle='#fffc';x.beginPath();x.arc(-12.3+i*11,1.7,1.3,0,7);x.fill()});x.restore()}
  function pinta(){let g=x.createLinearGradient(0,0,0,ch);g.addColorStop(0,'#0c3a45');g.addColorStop(.55,'#2d7274');g.addColorStop(.95,'#f0a37a');x.fillStyle=g;x.fillRect(0,0,cw,ch);
   x.fillStyle='#fff1d6';for(const [a,b,r] of est){x.globalAlpha=quieto?.8:.5+.4*Math.sin(t*1.5+a*40);x.beginPath();x.arc(a*cw,b*ch,r,0,7);x.fill()}x.globalAlpha=1;
   x.save();x.translate(ox,oy);x.scale(k,k);
   x.fillStyle='#fff1d6';x.save();x.translate(400,120);for(const [p,q] of [[34,4],[4,24],[16,3]]){x.beginPath();x.moveTo(0,-q);x.lineTo(p,0);x.lineTo(0,q*(q==24?2.4:1));x.lineTo(-p,0);x.fill()}x.restore();
   duna(455,20,95,1,'#d98268');duna(495,16,70,2.6,'#bb5b4a');
   palmera(-60,545,85);palmera(545,550,95);if(n==0){palmera(75,550,100);palmera(410,548,72)}
   NIV[n].casas.forEach(casa);duna(553,4,60,0,'#7e3b38');camello(n==0?120:n==1?230:455,562);
   const [a,b,c]=pista();
   if(n==1)casa([a,b,c],3);else{x.fillStyle='#5b2f2c';x.fillRect(a+8,b,7,H-b-30);x.fillRect(a+c-15,b,7,H-b-30)}
   x.fillStyle='#fff1d6';x.beginPath();x.roundRect(a,b,c,10,4);x.fill();x.fillStyle='#1b8a72';x.fillRect(a+c/2-14,b+3,28,4);
   for(const p of [a+5,a+c-5]){x.fillStyle=quieto||Math.sin(t*5)>0?'#ffd166':'#f47c5d';x.beginPath();x.arc(p,b-4,5,0,7);x.fill()}
   for(const q of met){x.fillStyle='#f47c5d';x.beginPath();x.moveTo(q.x,q.y-11);x.lineTo(q.x-Math.sign(q.v)*42,q.y);x.lineTo(q.x,q.y+11);x.fill();x.fillStyle='#5b2f2c';x.beginPath();x.arc(q.x,q.y,13,0,7);x.fill();x.fillStyle='#8c4a3a';x.beginPath();x.arc(q.x-3,q.y-4,5,0,7);x.fill()}
   nave();x.restore();
   $('tanque').firstElementChild.style.width=s.f+'%';const l=lim(),bien=s.vy<l.y&&Math.abs(s.vx)<l.x;$('vel').textContent=vuela?(bien?'Velocidad: buena':'¡Demasiado rápido!'):'';$('vel').style.color=bien?'':'#ffd166';
   if(ruido)ruido.gain.value=vuela&&s.f>0?(on.motor?.22:on.izq||on.der?.08:0):0}
  let ant = 0, ac2 = 0;
  function ciclo(a) { if (!activo) return; const d = Math.min(.1, (a - ant) / 1000 || 0); ant = a; t += d; ac2 += d; while (ac2 >= 1 / 60) { ac2 -= 1 / 60; if (vuela) paso(1 / 60); } if (cw) pinta(); requestAnimationFrame(ciclo); }
  /* mandos: cada botón admite su propio dedo */
  const pon = (i, v) => { on[i] = v; $(i).classList.toggle('on', !!v); };
  for (const i in on) { const b = $(i); b.addEventListener('pointerdown', e => { e.preventDefault(); audio(); try { b.setPointerCapture(e.pointerId); } catch (_) { /* nada */ } pon(i, 1); }); for (const v of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(v, () => pon(i, 0)); b.addEventListener('contextmenu', e => e.preventDefault()); }
  const TEC = { KeyA: 'izq', ArrowLeft: 'izq', Space: 'motor', ArrowUp: 'motor', KeyL: 'der', ArrowRight: 'der' };
  addEventListener('keydown', e => { if (activo && vuela && TEC[e.code]) { e.preventDefault(); audio(); pon(TEC[e.code], 1); } });
  addEventListener('keyup', e => { if (activo && TEC[e.code]) pon(TEC[e.code], 0); });
  addEventListener('blur', () => { for (const i in on) pon(i, 0); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && activo && vuela) parte('Pausa', 'La nave os espera.', 'Seguir', () => ver('')); });

  const norma = v => limpia(v).replace(/\s+/g, '').replace(/Ñ/g, 'N');
  function portada() { n = 0; golpes = 0; nueva(); $('intento').value = ''; $('j-aviso').textContent = ''; $('j-pide').hidden = !cfg.k; $('j-reparto').textContent = REPARTO[cfg.p]; ver('inicio-j'); }
  $('entrar').onsubmit = e => { e.preventDefault(); if (cfg.k && norma($('intento').value) !== norma(cfg.k)) { $('j-aviso').textContent = 'Clave incorrecta. La nave no reconoce a esta tripulación.'; return; } audio(); ver(''); };
  $('seguir').onclick = () => { audio(); if (tras) tras(); };
  $('otra').onclick = portada;
  alEntrar.jugar = p => {
    try { cfg = p ? valida(descifra(p)) : valida({}); $('j-roto').hidden = true; } catch (e) { cfg = valida({}); $('j-roto').hidden = false; }
    dif = DIF[cfg.d]; $('juego').classList.add('on'); activo = true; ant = performance.now(); portada(); requestAnimationFrame(ciclo);
  };
  alSalir.jugar = () => { activo = false; vuela = false; if (ruido) ruido.gain.value = 0; $('juego').classList.remove('on'); };
  window.JUEGO = { ver: () => ({ n, vuela, ...s, pista: pista(), met, cfg }), cifra, descifra };
}
