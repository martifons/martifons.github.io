// LAMP — el fons és l'hora blava sobre les teulades d'un poble de pedra, amb una lluna enorme i apagada (gris de cendra) i, a
// la carena, un fanaler amb la perxa alçada i la flama a la vora de baix a l'esquerra de la lluna. En avançar, la lluna s'encén
// com la camisa d'un fanal de gas: la llum neix on toca la flama i s'escampa fins a la lluna plena (a les regles ja és plena);
// a l'última vista el fanaler bufa la flama i en puja un fil de fum. Tocar el poble encén o apaga la finestra més propera.
// Cada prompt està apagat: s'hi ha de mantenir la flama mig segon perquè prengui, i llavors s'encén sol des d'aquell punt.
// En copiar, del botó en puja un fil de fum. Les regles són fanals de carrer que s'encenen un darrere l'altre. Càmera "kindle".
(() => {
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const zum = (p) => { try { if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return; navigator.vibrate && navigator.vibrate(p); } catch {} };
  const stage = document.getElementById("stage");

  // ---------- la lluna: dues textures amb els mateixos cràters, apagada i encesa ----------
  const CRATERS = [[140, 140, 58, .3], [222, 116, 40, .24], [252, 198, 50, .26], [160, 238, 36, .22], [236, 290, 30, .2], [108, 214, 24, .22], [294, 252, 20, .2], [188, 176, 20, .2], [202, 330, 16, .2], [300, 150, 22, .18]];
  const disc = (encesa) => {
    const c0 = document.createElement("canvas"); c0.width = c0.height = 400;
    const c = c0.getContext("2d");
    let g = c.createRadialGradient(168, 160, 20, 200, 200, 198);
    if (encesa) { g.addColorStop(0, "#FFFFFF"); g.addColorStop(.72, "#EEF1F6"); g.addColorStop(1, "#C3CBDA"); }
    else { g.addColorStop(0, "#54575D"); g.addColorStop(.72, "#43464C"); g.addColorStop(1, "#2C2F35"); }
    c.fillStyle = g; c.beginPath(); c.arc(200, 200, 198, 0, 6.283); c.fill();
    c.globalCompositeOperation = "source-atop";
    for (const [x, y, r, a] of CRATERS) {
      const col = encesa ? "88,98,120" : "24,26,30", al = encesa ? a * .55 : a * 1.3;
      g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},${al})`); g.addColorStop(.75, `rgba(${col},${al})`); g.addColorStop(1, `rgba(${col},0)`);
      c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 6.283); c.fill();
    }
    return c0;
  };
  const morta = disc(false), viva = disc(true);
  const capa = document.createElement("canvas"), kc = capa.getContext("2d");

  // ---------- l'escena ----------
  const cv = document.createElement("canvas");
  cv.id = "dusk"; cv.setAttribute("aria-hidden", "true");
  document.body.prepend(cv);
  const cx = cv.getContext("2d");
  let W, H, dpr, mobil, fons, L, cases = [], finestres = [], home = null;
  const tam = () => {
    dpr = Math.min(2, devicePixelRatio || 1);
    W = cv.width = Math.round(innerWidth * dpr); H = cv.height = Math.round(innerHeight * dpr);
    cv.style.width = innerWidth + "px"; cv.style.height = innerHeight + "px";
    mobil = innerWidth < 700;
    // la lluna i el punt on la toca la flama (vora de baix a l'esquerra)
    const mr = mobil ? Math.min(W * .22, H * .12) : Math.min(W * .19, H * .3);
    L = { x: W * (mobil ? .76 : .73), y: H * (mobil ? .13 : .36), r: mr };
    L.tx = L.x - mr * .74; L.ty = L.y + mr * .67;
    // teulades: cases en filera, cada una amb carena plana, i algunes amb xemeneia
    const base = H * (mobil ? .9 : .8), u = dpr * (mobil ? .75 : 1);
    const fx = mobil ? -1e9 : L.tx - mr * .42;
    cases = []; finestres = [];
    let x = -20 * u;
    while (x < W + 20 * u) {
      const dins = fx > x && fx < x + 260 * u;
      const w = dins ? 300 * u : rnd(110, 210) * u;
      const ra = base - rnd(40, 120) * u, ca = ra - (dins ? 64 : rnd(34, 70)) * u, ins = rnd(.16, .26) * w;
      const xe = Math.random() < .55 ? { x: x + rnd(.2, .7) * w, w: rnd(14, 22) * u, h: rnd(26, 44) * u } : null;
      cases.push({ x, w, ra, ca, ins, xe });
      const nf = Math.max(1, Math.floor(w / (52 * u)));
      for (let k = 0; k < nf; k++) {
        const fw = 11 * u, fh = 16 * u, px = x + (k + .5) * w / nf - fw / 2;
        for (const py of [ra + 22 * u, ra + 62 * u]) if (py + fh < H) finestres.push({ x: px, y: py, w: fw, h: fh, on: Math.random() < .22, a: 0 });
      }
      if (dins) home = { x: fx, y: ca, h: mr * .5 };
      x += w;
    }
    finestres.forEach((f) => { f.a = f.on ? 1 : 0; });
    if (mobil) home = null;
    // el cel, pintat un cop
    fons = document.createElement("canvas"); fons.width = W; fons.height = H;
    const c = fons.getContext("2d");
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#0A1430"); g.addColorStop(.55, "#1E3C74"); g.addColorStop(1, "#33558F");
    c.fillStyle = g; c.fillRect(0, 0, W, H);
  };
  tam();
  addEventListener("resize", tam);

  // perfil de les teulades (es pinta cada fotograma perquè la claror de la lluna les toca)
  const teulades = (p) => {
    cx.fillStyle = "#0B1426";
    cx.beginPath(); cx.moveTo(0, H);
    for (const k of cases) {
      cx.lineTo(k.x, k.ra); cx.lineTo(k.x + k.ins, k.ca); cx.lineTo(k.x + k.w - k.ins, k.ca); cx.lineTo(k.x + k.w, k.ra);
    }
    cx.lineTo(W, H); cx.closePath(); cx.fill();
    for (const k of cases) if (k.xe) {
      const e = k.xe, top = k.ca + (e.x < k.x + k.ins || e.x > k.x + k.w - k.ins ? 18 * dpr : 0);
      cx.fillRect(e.x, top - e.h, e.w, e.h + 4 * dpr);
      cx.fillRect(e.x - 2 * dpr, top - e.h - 3 * dpr, e.w + 4 * dpr, 4 * dpr);
      cx.fillRect(e.x + e.w * .2, top - e.h - 9 * dpr, e.w * .22, 7 * dpr); cx.fillRect(e.x + e.w * .58, top - e.h - 8 * dpr, e.w * .22, 6 * dpr);
    }
    // la carena agafa la llum de la lluna
    if (p > .02) {
      cx.strokeStyle = `rgba(205,220,245,${(.38 * p).toFixed(3)})`; cx.lineWidth = 1.4 * dpr;
      cx.beginPath();
      for (const k of cases) { cx.moveTo(k.x + k.ins, k.ca); cx.lineTo(k.x + k.w - k.ins, k.ca); cx.lineTo(k.x + k.w, k.ra); }
      cx.stroke();
    }
    // finestres
    for (const f of finestres) {
      if (f.a < .01) { cx.fillStyle = "rgba(20,30,52,.9)"; cx.fillRect(f.x, f.y, f.w, f.h); continue; }
      const gl = cx.createRadialGradient(f.x + f.w / 2, f.y + f.h / 2, 0, f.x + f.w / 2, f.y + f.h / 2, f.w * 2.4);
      gl.addColorStop(0, `rgba(255,190,100,${(.32 * f.a).toFixed(3)})`); gl.addColorStop(1, "rgba(255,190,100,0)");
      cx.fillStyle = gl; cx.fillRect(f.x - f.w * 2, f.y - f.w * 2, f.w * 5, f.h + f.w * 4);
      cx.fillStyle = `rgba(20,30,52,${(1 - f.a).toFixed(3)})`; cx.fillRect(f.x, f.y, f.w, f.h);
      cx.fillStyle = `rgba(255,200,118,${f.a.toFixed(3)})`; cx.fillRect(f.x, f.y, f.w, f.h);
      cx.fillStyle = "rgba(11,20,38,.85)"; cx.fillRect(f.x + f.w / 2 - .6 * dpr, f.y, 1.2 * dpr, f.h); cx.fillRect(f.x, f.y + f.h * .45, f.w, 1.2 * dpr);
    }
  };

  // el fanaler, a contrallum, amb la perxa fins a la vora de la lluna
  const fanaler = (t, bufat) => {
    if (!home) return;
    const { x, y, h } = home, s = "#05080F";
    cx.fillStyle = s; cx.strokeStyle = s; cx.lineCap = "round";
    // cames i abric
    cx.lineWidth = h * .075;
    cx.beginPath(); cx.moveTo(x - h * .06, y); cx.lineTo(x - h * .045, y - h * .36); cx.moveTo(x + h * .07, y); cx.lineTo(x + h * .05, y - h * .36); cx.stroke();
    cx.beginPath(); cx.moveTo(x - h * .13, y - h * .3); cx.lineTo(x - h * .1, y - h * .74); cx.lineTo(x + h * .11, y - h * .74); cx.lineTo(x + h * .14, y - h * .3); cx.closePath(); cx.fill();
    // cap i gorra
    cx.beginPath(); cx.arc(x + h * .01, y - h * .82, h * .075, 0, 6.283); cx.fill();
    cx.beginPath(); cx.ellipse(x + h * .02, y - h * .875, h * .1, h * .035, -.08, 0, 6.283); cx.fill();
    // braços i perxa
    const mx = x + h * .16, my = y - h * .86, dx = L.tx - mx, dy = L.ty - my, d = Math.hypot(dx, dy);
    cx.lineWidth = h * .05;
    cx.beginPath(); cx.moveTo(x - h * .07, y - h * .7); cx.lineTo(mx - dx / d * h * .05, my - dy / d * h * .05); cx.moveTo(x + h * .08, y - h * .7); cx.lineTo(mx + dx / d * h * .12, my + dy / d * h * .12); cx.stroke();
    const gp = cx.createLinearGradient(mx, my, L.tx, L.ty);
    gp.addColorStop(0, "#1A1408"); gp.addColorStop(1, "#6B5428");
    cx.strokeStyle = gp; cx.lineWidth = Math.max(1.4 * dpr, h * .022);
    cx.beginPath(); cx.moveTo(mx - dx / d * h * .3, my - dy / d * h * .3); cx.lineTo(L.tx - dx / d * h * .03, L.ty - dy / d * h * .03); cx.stroke();
  };

  const flama = (t, mida) => {
    const f = 1 + .12 * Math.sin(t / 70) + .08 * Math.sin(t / 37 + 1), x = L.tx, y = L.ty, s = mida * f;
    let g = cx.createRadialGradient(x, y, 0, x, y, s * 4);
    g.addColorStop(0, "rgba(255,170,70,.45)"); g.addColorStop(1, "rgba(255,170,70,0)");
    cx.fillStyle = g; cx.beginPath(); cx.arc(x, y, s * 4, 0, 6.283); cx.fill();
    g = cx.createRadialGradient(x, y - s * .3, 0, x, y - s * .3, s * 1.2);
    g.addColorStop(0, "#FFF6D6"); g.addColorStop(.45, "#FFC060"); g.addColorStop(1, "rgba(255,120,40,0)");
    cx.fillStyle = g;
    cx.beginPath(); cx.moveTo(x, y - s * 1.9 * f); cx.quadraticCurveTo(x + s * .75, y - s * .3, x, y + s * .5); cx.quadraticCurveTo(x - s * .75, y - s * .3, x, y - s * 1.9 * f); cx.fill();
  };

  // ---------- el bucle ----------
  let p = 0, objP = 0, ultim = 0, bufat = false, fum = -1e9;
  const pinta = (t) => {
    const dt = Math.min(50, t - (ultim || t)); ultim = t;
    p += (objP - p) * (quieto ? 1 : Math.min(1, dt / 1300));
    for (const f of finestres) f.a += ((f.on ? 1 : 0) - f.a) * (quieto ? 1 : Math.min(1, dt / 260));
    cx.drawImage(fons, 0, 0);
    if (p > .01) { cx.fillStyle = `rgba(150,180,235,${(.1 * p).toFixed(3)})`; cx.fillRect(0, 0, W, H); }
    const { x, y, r } = L;
    // halo
    if (p > .01) {
      const g = cx.createRadialGradient(x, y, r * .9, x, y, r * 2.6);
      g.addColorStop(0, `rgba(222,232,255,${(.36 * p).toFixed(3)})`); g.addColorStop(1, "rgba(222,232,255,0)");
      cx.fillStyle = g; cx.fillRect(x - r * 2.6, y - r * 2.6, r * 5.2, r * 5.2);
    }
    cx.drawImage(morta, x - r, y - r, r * 2, r * 2);
    // la camisa que s'encén des del punt de contacte
    if (p > .003) {
      const s = Math.ceil(r * 2);
      if (capa.width !== s) { capa.width = capa.height = s; }
      kc.globalCompositeOperation = "source-over"; kc.clearRect(0, 0, s, s);
      kc.drawImage(viva, 0, 0, s, s);
      kc.globalCompositeOperation = "destination-in";
      const ox = L.tx - (x - r), oy = L.ty - (y - r), rr = p * r * 2.25, suau = r * .45;
      const g = kc.createRadialGradient(ox, oy, 0, ox, oy, rr + suau);
      g.addColorStop(0, "#000"); g.addColorStop(rr / (rr + suau), "#000"); g.addColorStop(1, "rgba(0,0,0,0)");
      kc.fillStyle = g; kc.fillRect(0, 0, s, s);
      cx.drawImage(capa, x - r, y - r);
      // el front, una mica calent mentre s'escampa
      const v = Math.sin(Math.PI * Math.min(1, p));
      if (v > .02) {
        cx.save(); cx.beginPath(); cx.arc(x, y, r, 0, 6.283); cx.clip();
        const gf = cx.createRadialGradient(L.tx, L.ty, Math.max(0, rr - suau * .6), L.tx, L.ty, rr + suau * .6);
        gf.addColorStop(0, "rgba(255,200,120,0)"); gf.addColorStop(.5, `rgba(255,205,130,${(.35 * v).toFixed(3)})`); gf.addColorStop(1, "rgba(255,200,120,0)");
        cx.fillStyle = gf; cx.fillRect(x - r, y - r, r * 2, r * 2); cx.restore();
      }
    }
    teulades(p);
    fanaler(t, bufat);
    if (mobil) { // al mòbil no hi ha figura: només la perxa, que entra de baix a l'esquerra
      const gp = cx.createLinearGradient(L.tx - r * 1.3, L.ty + r * 1.5, L.tx, L.ty);
      gp.addColorStop(0, "rgba(107,84,40,0)"); gp.addColorStop(1, "#6B5428");
      cx.strokeStyle = gp; cx.lineWidth = 2 * dpr; cx.lineCap = "round";
      cx.beginPath(); cx.moveTo(L.tx - r * 1.3, L.ty + r * 1.5); cx.lineTo(L.tx, L.ty); cx.stroke();
    }
    const mida = mobil ? 5 * dpr : Math.max(5 * dpr, r * .045);
    if (!bufat) flama(t, mida);
    // fil de fum quan la bufa
    const e = (t - fum) / 3200;
    if (e > 0 && e < 1) {
      cx.strokeStyle = `rgba(215,222,235,${(.55 * (1 - e)).toFixed(3)})`; cx.lineWidth = 1.6 * dpr; cx.lineCap = "round";
      cx.beginPath();
      const alt = r * 1.1 * Math.min(1, e * 2.2);
      for (let k = 0; k <= 24; k++) {
        const q = k / 24, yy = L.ty - alt * q, xx = L.tx + Math.sin(q * 7 + t / 500) * r * .05 * q * (1 + e * 2);
        k ? cx.lineTo(xx, yy) : cx.moveTo(xx, yy);
      }
      cx.stroke();
    }
  };
  const bucle = (t) => { requestAnimationFrame(bucle); pinta(t); };
  if (quieto) pinta(0); else requestAnimationFrame(bucle);
  addEventListener("resize", () => { if (quieto) pinta(0); });

  addEventListener("flyview", (e) => {
    const { index, total, dir } = e.detail;
    objP = total > 2 ? Math.min(1, index / (total - 2)) : 1;
    const ara = total > 1 && index === total - 1;
    if (ara && !bufat) { fum = performance.now(); zum([10, 60, 6]); }
    bufat = ara;
    if (dir) zum(dir > 0 ? [6, 24, 12] : 6);
    if (quieto) pinta(0);
  });

  // tocar el poble: s'encén (o s'apaga) la finestra més propera
  stage.addEventListener("click", (e) => {
    if (e.target.closest(".slab, button, a")) return;
    const x = e.clientX * dpr, y = e.clientY * dpr;
    const f = finestres.slice().sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0];
    if (!f || Math.hypot(f.x - x, f.y - y) > 220 * dpr) return;
    f.on = !f.on; zum(f.on ? [8, 30, 8] : 10);
    if (quieto) pinta(performance.now());
  });

  // ---------- cada prompt, apagat fins que hi prengui la flama ----------
  const encen = (caixa) => { if (caixa.classList.contains("lit")) return; caixa.classList.add("lit"); caixa.querySelector(".wick")?.remove(); };
  document.querySelectorAll(".code").forEach((code) => {
    const caixa = document.createElement("div");
    caixa.className = "mantle";
    code.replaceWith(caixa); caixa.appendChild(code);
    if (quieto) { caixa.classList.add("lit"); return; }
    caixa.insertAdjacentHTML("beforeend", `<div class="wick" data-nofly role="button" tabindex="0" aria-label="Light the prompt: hold the flame on it until it catches"><i class="tip" aria-hidden="true"></i><p class="cue">Hold the flame here</p><p class="cue sub">it catches in half a second</p></div>`);
    const wick = caixa.querySelector(".wick"), tip = wick.querySelector(".tip");
    let aguanta = false, carrega = 0, pres = false, r = 0, ox = 0, oy = 0, t0 = 0, viu = false;
    const posa = () => { caixa.style.setProperty("--x", ox + "px"); caixa.style.setProperty("--y", oy + "px"); caixa.style.setProperty("--r", r.toFixed(1) + "px"); };
    const pas = (t) => {
      const dt = Math.min(50, t - (t0 || t)); t0 = t;
      const b = caixa.getBoundingClientRect(), diag = Math.hypot(Math.max(ox, b.width - ox), Math.max(oy, b.height - oy));
      if (!pres) {
        carrega = aguanta ? carrega + dt : Math.max(0, carrega - dt * 1.6);
        r = 10 + carrega / 500 * 34;
        if (carrega >= 500) { pres = true; caixa.classList.add("caught"); zum(14); }
      } else {
        r += dt * Math.max(.5, diag / 1000);
        if (r >= diag + 80) { encen(caixa); zum([8, 30, 8]); viu = false; return; }
      }
      if (!pres && !aguanta && carrega <= 0) { r = -70; caixa.classList.remove("warm"); posa(); viu = false; return; }
      posa();
      requestAnimationFrame(pas);
    };
    const arrenca = () => { if (!viu) { viu = true; t0 = 0; requestAnimationFrame(pas); } };
    const lloc = (e) => { const b = caixa.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
    wick.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      try { wick.setPointerCapture(e.pointerId); } catch {}
      aguanta = true; if (!pres) [ox, oy] = lloc(e);
      tip.style.left = ox + "px"; tip.style.top = oy + "px";
      caixa.classList.add("warm", "hold"); arrenca();
    });
    wick.addEventListener("pointermove", (e) => {
      if (!aguanta || pres) return;
      [ox, oy] = lloc(e); tip.style.left = ox + "px"; tip.style.top = oy + "px";
    });
    const deixa = () => { aguanta = false; caixa.classList.remove("hold"); };
    wick.addEventListener("pointerup", deixa); wick.addEventListener("pointercancel", deixa); wick.addEventListener("lostpointercapture", deixa);
    wick.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      e.preventDefault();
      const b = caixa.getBoundingClientRect(); ox = b.width / 2; oy = b.height / 2;
      pres = true; caixa.classList.add("warm", "caught"); arrenca();
    });
    // el botó de copiar sempre copia, i de pas encén el prompt
    caixa.parentElement.querySelector(".cp")?.addEventListener("click", () => encen(caixa));
  });

  // en copiar: del botó en puja un fil de fum, com quan bufa la flama
  document.querySelectorAll(".cp[data-copy]").forEach((b) => b.addEventListener("click", () => {
    if (quieto) return;
    const r = b.getBoundingClientRect(), s = document.createElement("i");
    s.className = "wisp"; s.setAttribute("aria-hidden", "true");
    s.innerHTML = `<svg viewBox="0 0 40 120"><path d="M20 118 C 9 100, 31 86, 20 66 S 8 32, 23 2"/></svg>`;
    s.style.left = (r.left + r.width / 2) + "px"; s.style.top = r.top + "px";
    document.body.appendChild(s); setTimeout(() => s.remove(), 1800);
    zum([6, 50, 4]);
  }));

  // ---------- regles: fanals de carrer que s'encenen un darrere l'altre ----------
  const regles = [...document.querySelectorAll(".slab.rule")];
  regles.forEach((s) => {
    s.insertAdjacentHTML("beforeend", `<i class="pool" aria-hidden="true"></i><i class="gaslamp" aria-hidden="true"><b></b></i>`);
    if (quieto) s.classList.add("lit");
    s.setAttribute("role", "button"); s.tabIndex = 0;
    s._parpella = () => { if (quieto) return; s.classList.remove("lit"); void s.offsetWidth; setTimeout(() => s.classList.add("lit"), 260); zum([6, 40, 6]); };
    s.addEventListener("click", s._parpella);
    s.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); s._parpella(); } });
  });
  addEventListener("flyview", (e) => {
    regles.filter((s) => e.detail.els.includes(s) && !s._vista)
      .forEach((s, n) => { s._vista = true; setTimeout(() => { s.classList.add("lit"); zum([6, 40, 6]); }, (quieto ? 0 : 500) + n * 420); });
  });
})();
