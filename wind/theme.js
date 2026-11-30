// WIND — el fons són unes golfes de rellotger abans de l'alba: paret blava, una finestra rodona amb creu de ferro i, a
// l'horitzó, només la vora d'un sol enorme. A la dreta, una clau de llautó gegant que surt de la paret. En avançar, la clau
// fa un quart de volta per parada (amb un «clac») i el sol puja un graó; la franja daurada puja pel terra i la paret. A les
// regles ja és dalt. Tocar la clau li dona un quart de volta més i el sol fa un saltet.
// Cada prompt està sense corda: s'hi ha de fer voltes amb el dit (o mantenir premuda la clau petita) i el text es destapa
// com l'agulla d'un rellotge. Enter el destapa sencer. En copiar, un tic: una anella surt del botó. Les regles són esferes
// petites que avancen fins a les dotze. Càmera "wind".
(() => {
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const zum = (p) => { try { if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return; navigator.vibrate && navigator.vibrate(p); } catch {} };
  const stage = document.getElementById("stage");

  // ---------- l'escena ----------
  const cv = document.createElement("canvas");
  cv.id = "attic"; cv.setAttribute("aria-hidden", "true");
  document.body.prepend(cv);
  const cx = cv.getContext("2d");
  let W, H, dpr, mobil, F, K;
  const tam = () => {
    dpr = Math.min(2, devicePixelRatio || 1);
    W = cv.width = Math.round(innerWidth * dpr); H = cv.height = Math.round(innerHeight * dpr);
    cv.style.width = innerWidth + "px"; cv.style.height = innerHeight + "px";
    mobil = innerWidth < 700;
    const r = mobil ? Math.min(W * .3, H * .15) : Math.min(W * .17, H * .3);
    F = { x: W * (mobil ? .5 : .3), y: H * (mobil ? .2 : .4), r };          // la finestra rodona
    K = { x: W * (mobil ? .88 : .95), y: H * (mobil ? .92 : .5), s: mobil ? r * .45 : Math.min(r * .5, W * .035) }; // la clau
  };
  tam();
  addEventListener("resize", tam);

  // la clau: tija cap a la paret i un ull de dos lòbuls, vista de cara i girant
  const clau = (ang) => {
    const { x, y, s } = K;
    cx.save(); cx.translate(x, y);
    // l'encaix de ferro a la paret
    let g = cx.createRadialGradient(0, 0, 0, 0, 0, s * .32);
    g.addColorStop(0, "#0A0E16"); g.addColorStop(1, "#262C38");
    cx.fillStyle = g; cx.beginPath(); cx.arc(0, 0, s * .3, 0, 6.283); cx.fill();
    cx.rotate(ang);
    g = cx.createLinearGradient(-s, -s, s, s);
    g.addColorStop(0, "#F2D184"); g.addColorStop(.5, "#B8873A"); g.addColorStop(1, "#6E4E1E");
    cx.fillStyle = g; cx.strokeStyle = "rgba(40,26,8,.6)"; cx.lineWidth = 1.2 * dpr;
    for (const sg of [-1, 1]) { // dos lòbuls
      cx.beginPath(); cx.ellipse(0, sg * s * .55, s * .34, s * .4, 0, 0, 6.283); cx.fill(); cx.stroke();
      cx.fillStyle = "#1A1E28"; cx.beginPath(); cx.ellipse(0, sg * s * .6, s * .12, s * .16, 0, 0, 6.283); cx.fill();
      cx.fillStyle = g;
    }
    cx.beginPath(); cx.rect(-s * .14, -s * .3, s * .28, s * .6); cx.fill();
    cx.beginPath(); cx.arc(0, 0, s * .2, 0, 6.283); cx.fill(); cx.stroke();
    cx.restore();
  };

  // ---------- el bucle ----------
  let p = 0, objP = 0, ang = 0, objAng = 0, salt = 0, ultim = 0;
  const pinta = (t) => {
    const dt = Math.min(50, t - (ultim || t)); ultim = t;
    const k = quieto ? 1 : Math.min(1, dt / 1100);
    p += (objP - p) * k; ang += (objAng - ang) * (quieto ? 1 : Math.min(1, dt / 220)); salt *= quieto ? 0 : Math.pow(.993, dt);
    const q = Math.min(1, p + salt);
    // la paret, del blau de l'alba al càlid
    let g = cx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#0C1424"); g.addColorStop(1, "#1C2A44");
    cx.fillStyle = g; cx.fillRect(0, 0, W, H);
    if (q > .01) { cx.fillStyle = `rgba(255,170,80,${(.09 * q).toFixed(3)})`; cx.fillRect(0, 0, W, H); }
    // bigues
    cx.fillStyle = "#070B14";
    for (const yy of [.06, .14]) cx.fillRect(0, H * yy, W, H * .022);
    const { x, y, r } = F;
    // el que es veu per la finestra
    cx.save(); cx.beginPath(); cx.arc(x, y, r, 0, 6.283); cx.clip();
    g = cx.createLinearGradient(0, y - r, 0, y + r);
    g.addColorStop(0, `rgb(${40 + 150 * q | 0},${70 + 90 * q | 0},${120 - 20 * q | 0})`); g.addColorStop(1, `rgb(${200 + 50 * q | 0},${110 + 70 * q | 0},${70 + 30 * q | 0})`);
    cx.fillStyle = g; cx.fillRect(x - r, y - r, r * 2, r * 2);
    // el sol: de la vora a l'horitzó a mitja finestra
    const sr = r * .62, hz = y + r * .42, sy = hz + sr * .55 - q * (sr * 1.25 + r * .1);
    const hal = cx.createRadialGradient(x, sy, sr * .8, x, sy, sr * 2.2);
    hal.addColorStop(0, `rgba(255,190,90,${(.35 + .3 * q).toFixed(3)})`); hal.addColorStop(1, "rgba(255,190,90,0)");
    cx.fillStyle = hal; cx.fillRect(x - r, y - r, r * 2, r * 2);
    const gs = cx.createRadialGradient(x, sy - sr * .3, 0, x, sy, sr);
    gs.addColorStop(0, "#FFE7A8"); gs.addColorStop(.7, "#FFA640"); gs.addColorStop(1, "#E86A1E");
    cx.fillStyle = gs; cx.beginPath(); cx.arc(x, sy, sr, 0, 6.283); cx.fill();
    // turons i teulades
    cx.fillStyle = "#1A1626";
    cx.beginPath(); cx.moveTo(x - r, y + r);
    for (let i = 0; i <= 20; i++) { const u = i / 20; cx.lineTo(x - r + u * r * 2, hz - Math.sin(u * 3.1 + .4) * r * .08 - Math.sin(u * 9) * r * .02); }
    cx.lineTo(x + r, y + r); cx.closePath(); cx.fill();
    cx.restore();
    // marc i creu de ferro
    cx.strokeStyle = "#05070C"; cx.lineWidth = r * .07;
    cx.beginPath(); cx.arc(x, y, r, 0, 6.283); cx.stroke();
    cx.lineWidth = r * .04;
    cx.beginPath(); cx.moveTo(x - r, y); cx.lineTo(x + r, y); cx.moveTo(x, y - r); cx.lineTo(x, y + r); cx.stroke();
    // la franja daurada: entra per la finestra i puja pel terra i la paret
    const top = H * (1.02 - .7 * q);
    g = cx.createLinearGradient(0, top, 0, H);
    g.addColorStop(0, "rgba(255,180,90,0)"); g.addColorStop(.25, `rgba(255,190,100,${(.16 + .1 * q).toFixed(3)})`); g.addColorStop(1, "rgba(255,180,90,0)");
    cx.fillStyle = g;
    cx.beginPath(); cx.moveTo(x - r * .4, top); cx.lineTo(x + r * .5, top); cx.lineTo(x + r * 2.2, H); cx.lineTo(x - r * .9, H); cx.closePath(); cx.fill();
    clau(ang);
  };
  const bucle = (t) => { requestAnimationFrame(bucle); pinta(t); };
  if (quieto) pinta(0); else requestAnimationFrame(bucle);
  addEventListener("resize", () => { if (quieto) pinta(0); });

  addEventListener("flyview", (e) => {
    const { index, total, dir } = e.detail;
    objP = total > 2 ? Math.min(1, index / (total - 2)) : 1;
    objAng = index * Math.PI / 2;
    if (dir) zum(dir > 0 ? [8, 30, 8] : 6);
    if (quieto) pinta(0);
  });

  // tocar la clau: un quart de volta més i el sol fa un saltet
  stage.addEventListener("click", (e) => {
    if (e.target.closest(".slab, button, a")) return;
    const x = e.clientX * dpr, y = e.clientY * dpr;
    if (Math.hypot(x - K.x, y - K.y) > K.s * 1.4) return;
    objAng += Math.PI / 2; salt = Math.min(.25, salt + .12); zum([10, 30, 10]);
    if (quieto) pinta(performance.now());
  });

  // ---------- cada prompt, sense corda fins que s'hi fan voltes ----------
  const destapa = (caixa) => { if (caixa.classList.contains("wound")) return; caixa.classList.add("wound"); caixa.style.setProperty("--a", "360deg"); caixa.querySelector(".crank")?.remove(); };
  document.querySelectorAll(".code").forEach((code) => {
    const caixa = document.createElement("div");
    caixa.className = "spring";
    code.replaceWith(caixa); caixa.appendChild(code);
    if (quieto) { caixa.classList.add("wound"); return; }
    caixa.insertAdjacentHTML("beforeend", `<div class="crank" data-nofly role="button" tabindex="0" aria-label="Wind the prompt: circle your finger on it, or hold the key"><i class="key" aria-hidden="true"></i><p class="cue">Wind it up</p><p class="cue sub">circle your finger, or hold the key</p></div>`);
    const crank = caixa.querySelector(".crank"), key = crank.querySelector(".key");
    let a = 0, prev = null, premut = false, clics = 0, t0 = 0, viu = false;
    const posa = () => {
      caixa.style.setProperty("--a", a.toFixed(1) + "deg");
      key.style.transform = `rotate(${(a * 2).toFixed(1)}deg)`;
      const c = Math.floor(a / 90);
      if (c > clics) { clics = c; zum(12); caixa.classList.remove("clac"); void caixa.offsetWidth; caixa.classList.add("clac"); }
      if (a >= 360) { destapa(caixa); zum([8, 30, 8]); }
    };
    const pas = (t) => {
      const dt = Math.min(50, t - (t0 || t)); t0 = t;
      if (!premut || caixa.classList.contains("wound")) { viu = false; return; }
      a = Math.min(360, a + dt * .3); posa();
      requestAnimationFrame(pas);
    };
    const centre = () => { const b = caixa.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; };
    crank.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      try { crank.setPointerCapture(e.pointerId); } catch {}
      caixa.classList.add("hold");
      const [cx0, cy0] = centre(); prev = Math.atan2(e.clientY - cy0, e.clientX - cx0);
      if (e.target === key) { premut = true; if (!viu) { viu = true; t0 = 0; requestAnimationFrame(pas); } }
    });
    crank.addEventListener("pointermove", (e) => {
      if (prev === null || premut) return;
      const [cx0, cy0] = centre(), ara = Math.atan2(e.clientY - cy0, e.clientX - cx0);
      let d = ara - prev; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI;
      prev = ara; a = Math.min(360, a + Math.abs(d) * 180 / Math.PI * .5); posa();
    });
    const deixa = () => { prev = null; premut = false; caixa.classList.remove("hold"); };
    crank.addEventListener("pointerup", deixa); crank.addEventListener("pointercancel", deixa); crank.addEventListener("lostpointercapture", deixa);
    crank.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      e.preventDefault(); destapa(caixa); zum([8, 30, 8]);
    });
    // el botó de copiar sempre copia, i de pas li dona tota la corda
    caixa.parentElement.querySelector(".cp")?.addEventListener("click", () => destapa(caixa));
  });

  // en copiar: un tic, una anella que surt del botó
  document.querySelectorAll(".cp[data-copy]").forEach((b) => b.addEventListener("click", () => {
    if (quieto) return;
    const r = b.getBoundingClientRect(), s = document.createElement("i");
    s.className = "tick"; s.setAttribute("aria-hidden", "true");
    s.style.left = (r.left + r.width / 2) + "px"; s.style.top = (r.top + r.height / 2) + "px";
    document.body.appendChild(s); setTimeout(() => s.remove(), 900);
    zum(14);
  }));

  // ---------- regles: esferes petites que avancen fins a les dotze ----------
  const regles = [...document.querySelectorAll(".slab.rule")];
  regles.forEach((s) => {
    s.insertAdjacentHTML("beforeend", `<i class="dial" aria-hidden="true"><b></b></i>`);
    if (quieto) s.classList.add("lit");
    s.setAttribute("role", "button"); s.tabIndex = 0;
    s._torna = () => { if (quieto) return; s.classList.remove("lit"); void s.offsetWidth; setTimeout(() => s.classList.add("lit"), 220); zum([6, 40, 6]); };
    s.addEventListener("click", s._torna);
    s.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); s._torna(); } });
  });
  addEventListener("flyview", (e) => {
    regles.filter((s) => e.detail.els.includes(s) && !s._vista)
      .forEach((s, n) => { s._vista = true; setTimeout(() => { s.classList.add("lit"); zum([6, 40, 6]); }, (quieto ? 0 : 500) + n * 420); });
  });
})();
