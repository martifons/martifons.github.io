// CLOUD — el fons és un camp sec a les quatre de la tarda: cel blau, sol fort a dalt a la dreta, argila clivellada i
// rostoll, una tanca i un molí a l'horitzó. Un núvol blanc està lligat amb una corda de cànem a una estaca clavada al camp.
// A cada parada endavant la corda l'estira avall: el núvol baixa, s'infla i es torna gris pissarra, i comença a ploure
// només sobre el tros de camp de sota, que s'enfosqueix; a l'última plou seguit i la resta del camp segueix sec al sol.
// Tocar el cel estira el núvol; tocar el camp aixeca pols (o fa una rodona on és moll). Cada prompt és darrere un núvol
// blanc amb la seva corda: s'estira avall arrossegant (o mantenint premut «Hold to pull»); cinc estirades i el núvol plou
// fins a desfer-se. Enter el treu sencer. En copiar, una gota vola del botó al núvol del cel. Les regles es mullen soles.
(() => {
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const zum = (p) => { try { if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return; navigator.vibrate && navigator.vibrate(p); } catch {} };
  const stage = document.getElementById("stage");
  // ---------- el cel, el núvol, la corda i el camp ----------
  const cv = document.createElement("canvas");
  cv.id = "sky"; cv.setAttribute("aria-hidden", "true");
  document.body.prepend(cv);
  const cx = cv.getContext("2d");
  const fons = document.createElement("canvas"), fx = fons.getContext("2d"); // cel i camp: només en canviar la mida
  let W, H, dpr, mobil, horitzo, est, bolles = [];
  const gotes = [], ones = [], pols = [];
  let s = 0, objS = 0, bonus = 0, ultim = 0, sacseja = 0; // s = fins on s'ha estirat el núvol
  let llavor = 1;
  const rnd = () => (llavor = (llavor * 16807) % 2147483647) / 2147483647;
  const mix = (a, b, u) => a.map((v, i) => Math.round(v + (b[i] - v) * u));
  const rgb = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
  // on és el núvol amb l'estirada u: baixa i s'apropa a la vertical de l'estaca
  const nuvol = (u) => ({ x: W * (mobil ? .58 : .62) + (est.x - W * (mobil ? .58 : .62)) * .45 * u, y: H * ((mobil ? .2 : .19) + .11 * u), r: W * (mobil ? .2 : .11) * (1 + .3 * u) });
  const tam = () => {
    dpr = Math.min(2, devicePixelRatio || 1);
    W = cv.width = fons.width = Math.round(innerWidth * dpr); H = cv.height = fons.height = Math.round(innerHeight * dpr);
    cv.style.width = innerWidth + "px"; cv.style.height = innerHeight + "px";
    mobil = innerWidth < 700;
    horitzo = H * (mobil ? .8 : .76);
    est = { x: W * (mobil ? .3 : .34), y: horitzo + (H - horitzo) * .55 };
    llavor = 7;
    bolles = Array.from({ length: 11 }, (_, i) => { // les bombolles del cúmul, en unitats del radi
      const u = i / 10;
      return { dx: (u - .5) * 2.3 + (rnd() - .5) * .2, dy: -Math.sin(u * Math.PI) * .55 - rnd() * .2, r: .42 + Math.sin(u * Math.PI) * .38 + rnd() * .12 };
    });
    gotes.length = 0; ones.length = 0; pols.length = 0;
    pintaFons();
  };
  const pintaFons = () => {
    const g = fx;
    // cel de tarda: blau fort a dalt que s'aclareix i s'escalfa cap a l'horitzó
    let gr = g.createLinearGradient(0, 0, 0, horitzo);
    gr.addColorStop(0, "#3F74B0"); gr.addColorStop(.65, "#86AFD8"); gr.addColorStop(1, "#D9DCCB");
    g.fillStyle = gr; g.fillRect(0, 0, W, horitzo);
    // el sol, fora de quadre a dalt a la dreta
    const sg = g.createRadialGradient(W * .96, -H * .04, 0, W * .96, -H * .04, H * .55);
    sg.addColorStop(0, "rgba(255,248,220,.75)"); sg.addColorStop(.25, "rgba(255,240,200,.25)"); sg.addColorStop(1, "rgba(255,240,200,0)");
    g.fillStyle = sg; g.fillRect(0, 0, W, horitzo);
    // el camp: argila pàl·lida que s'enfosqueix cap a baix
    gr = g.createLinearGradient(0, horitzo, 0, H);
    gr.addColorStop(0, "#C8B08A"); gr.addColorStop(.3, "#B8955E"); gr.addColorStop(1, "#8E6C3F");
    g.fillStyle = gr; g.fillRect(0, horitzo, W, H - horitzo);
    // la tanca i el molí a l'horitzó
    g.fillStyle = "rgba(70,62,52,.55)";
    g.fillRect(0, horitzo - 5 * dpr, W * .55, 1.2 * dpr);
    for (let x = W * .02; x < W * .55; x += 26 * dpr) g.fillRect(x, horitzo - 9 * dpr, 1.6 * dpr, 9 * dpr);
    const mx = W * (mobil ? .82 : .8), mh = 46 * dpr;
    g.strokeStyle = "rgba(70,62,52,.6)"; g.lineWidth = 1.4 * dpr; g.beginPath();
    g.moveTo(mx - 7 * dpr, horitzo); g.lineTo(mx, horitzo - mh); g.lineTo(mx + 7 * dpr, horitzo);
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; g.moveTo(mx, horitzo - mh); g.lineTo(mx + Math.cos(a) * 11 * dpr, horitzo - mh + Math.sin(a) * 11 * dpr); }
    g.stroke();
    // les clivelles: línies trencades que s'eixamplen cap a baix, i el rostoll
    llavor = 31;
    for (let k = 0; k < (mobil ? 40 : 90); k++) {
      const y0 = horitzo + rnd() * (H - horitzo), p = (y0 - horitzo) / (H - horitzo);
      let x = rnd() * W, y = y0;
      g.strokeStyle = `rgba(92,66,36,${(.25 + p * .35).toFixed(2)})`; g.lineWidth = (.6 + p * 1.6) * dpr; g.beginPath(); g.moveTo(x, y);
      for (let j = 0; j < 4; j++) { x += (rnd() - .5) * 60 * dpr * (.3 + p); y += (rnd() - .4) * 14 * dpr * (.3 + p); g.lineTo(x, y); }
      g.stroke();
    }
    g.strokeStyle = "rgba(220,196,130,.45)"; g.lineWidth = dpr; g.beginPath();
    for (let k = 0; k < (mobil ? 120 : 260); k++) {
      const x = rnd() * W, y = horitzo + rnd() * (H - horitzo), h = (3 + rnd() * 6) * dpr * (.4 + (y - horitzo) / (H - horitzo));
      g.moveTo(x, y); g.lineTo(x + (rnd() - .5) * 3 * dpr, y - h);
    }
    g.stroke();
  };
  const nova = (n, tot) => { // una gota nova, sota la panxa del núvol
    const x = n.x + (Math.random() - .5) * n.r * 2.2, y0 = n.y + n.r * .25, fi = horitzo + (H - horitzo) * (.15 + Math.random() * .75);
    return { x, y: tot ? y0 + Math.random() * (fi - y0) : y0, v: (900 + Math.random() * 400) * dpr, l: (16 + Math.random() * 14) * dpr, fi };
  };
  const pinta = (t) => {
    const dt = Math.min(.05, Math.max(0, (t - ultim) / 1000)); ultim = t;
    const obj = Math.min(1, objS + bonus);
    s = quieto ? obj : s + (obj - s) * Math.min(1, dt * 2.2);
    if (Math.abs(obj - s) < .0005) s = obj;
    sacseja = Math.max(0, sacseja - dt * 2.5);
    const g = cx, n = nuvol(s), moll = Math.max(0, (s - .25) / .75), bob = quieto ? 0 : Math.sin(t / 900) * 4 * dpr;
    n.y += bob + Math.sin(t / 60) * sacseja * 6 * dpr;
    g.drawImage(fons, 0, 0);
    // l'ombra del núvol al camp i el tros moll sota la pluja
    const ox = n.x, oy = horitzo + (H - horitzo) * .5;
    g.fillStyle = `rgba(60,45,30,${(.1 + .12 * s).toFixed(3)})`; g.beginPath(); g.ellipse(ox, oy, n.r * 1.5, (H - horitzo) * .3, 0, 0, 6.29); g.fill();
    if (moll > 0) {
      const rg = g.createRadialGradient(ox, oy, 0, ox, oy, n.r * 1.4);
      rg.addColorStop(0, `rgba(58,40,22,${(.55 * moll).toFixed(3)})`); rg.addColorStop(.7, `rgba(58,40,22,${(.4 * moll).toFixed(3)})`); rg.addColorStop(1, "rgba(58,40,22,0)");
      g.fillStyle = rg; g.beginPath(); g.ellipse(ox, oy, n.r * 1.4, (H - horitzo) * .36, 0, 0, 6.29); g.fill();
      g.fillStyle = `rgba(200,220,240,${(.12 * moll).toFixed(3)})`; g.beginPath(); g.ellipse(ox - n.r * .2, oy - (H - horitzo) * .05, n.r * .7, (H - horitzo) * .08, 0, 0, 6.29); g.fill();
    }
    // l'estaca
    g.fillStyle = "#5A3D22"; g.fillRect(est.x - 4 * dpr, est.y - 22 * dpr, 8 * dpr, 24 * dpr);
    g.fillStyle = "rgba(255,230,180,.35)"; g.fillRect(est.x + 1 * dpr, est.y - 22 * dpr, 2 * dpr, 24 * dpr);
    // la corda: de l'estaca a la panxa del núvol, menys penjant com més tibada
    const tx = n.x, ty = n.y + n.r * .35, sag = (1 - s) * H * .06;
    g.beginPath(); g.moveTo(est.x, est.y - 16 * dpr);
    g.quadraticCurveTo((est.x + tx) / 2 + sag * .6, (est.y + ty) / 2 + sag, tx, ty);
    g.strokeStyle = "#7E5E34"; g.lineWidth = 3.6 * dpr; g.lineCap = "round"; g.stroke();
    g.setLineDash([3 * dpr, 3 * dpr]); g.strokeStyle = "#D2B07A"; g.lineWidth = 2 * dpr; g.stroke(); g.setLineDash([]);
    // la pluja: ratlles que cauen de la panxa fins al tros moll
    if (!quieto) {
      const dens = Math.round((mobil ? 90 : 170) * moll);
      while (gotes.length < dens) gotes.push(nova(n, gotes.length < dens * .5 && t < 2000));
      for (let k = gotes.length - 1; k >= 0; k--) {
        const d = gotes[k]; d.y += d.v * dt; d.x -= d.v * dt * .04;
        if (d.y > d.fi) {
          if (Math.random() < .25) ones.push({ x: d.x, y: d.fi, t: 0, g: .5 });
          if (gotes.length > dens) gotes.splice(k, 1); else gotes[k] = nova(n, false);
        }
      }
      g.strokeStyle = "rgba(232,240,250,.5)"; g.lineWidth = 1.2 * dpr; g.beginPath();
      for (const d of gotes) { g.moveTo(d.x, d.y); g.lineTo(d.x + d.l * .04, d.y - d.l); }
      g.stroke();
    } else if (moll > 0) {
      llavor = 5; g.strokeStyle = "rgba(232,240,250,.4)"; g.lineWidth = 1.2 * dpr; g.beginPath();
      for (let k = 0, m = Math.round(50 * moll); k < m; k++) { const x = n.x + (rnd() - .5) * n.r * 2.2, y = n.y + n.r * .3 + rnd() * (oy - n.y); g.moveTo(x, y); g.lineTo(x + dpr, y - 22 * dpr); }
      g.stroke();
    }
    // rodones on cau l'aigua
    for (let k = ones.length - 1; k >= 0; k--) {
      const o = ones[k]; o.t += dt; const v = o.t / (o.g > .9 ? .8 : .4);
      if (v >= 1) { ones.splice(k, 1); continue; }
      g.strokeStyle = `rgba(225,236,248,${((1 - v) * .55 * o.g).toFixed(3)})`; g.lineWidth = dpr;
      g.beginPath(); g.ellipse(o.x, o.y, (2 + v * 22 * o.g) * dpr, (1 + v * 6 * o.g) * dpr, 0, 0, 6.29); g.stroke();
    }
    // pols aixecada a cops
    for (let k = pols.length - 1; k >= 0; k--) {
      const p = pols[k]; p.t += dt; const v = p.t / .9;
      if (v >= 1) { pols.splice(k, 1); continue; }
      g.fillStyle = `rgba(214,190,146,${((1 - v) * .5).toFixed(3)})`;
      for (let j = 0; j < 7; j++) { const a = Math.PI + j * Math.PI / 6 + p.a; g.beginPath(); g.arc(p.x + Math.cos(a) * v * 26 * dpr, p.y + Math.sin(a) * v * 16 * dpr, (3 + v * 7) * dpr, 0, 6.29); g.fill(); }
    }
    // el núvol: bombolles de blanc a gris pissarra, més fosques a la panxa, amb la llum del sol per dalt a la dreta
    const clar = mix([255, 255, 255], [128, 138, 150], s), fosc = mix([212, 222, 234], [76, 86, 100], s);
    g.save(); g.shadowColor = `rgba(40,60,90,${(.12 + .2 * s).toFixed(3)})`; g.shadowBlur = 18 * dpr; g.shadowOffsetY = 8 * dpr;
    for (const b of bolles) {
      const x = n.x + b.dx * n.r, y = n.y + b.dy * n.r, r = b.r * n.r;
      const rg = g.createRadialGradient(x + r * .3, y - r * .4, r * .1, x, y, r);
      rg.addColorStop(0, rgb(clar)); rg.addColorStop(.75, rgb(mix(clar, fosc, .5))); rg.addColorStop(1, rgb(fosc));
      g.fillStyle = rg; g.beginPath(); g.arc(x, y, r, 0, 6.29); g.fill();
    }
    g.restore();
    // la base plana del núvol, i el llaç de corda que el cenyeix
    g.fillStyle = rgb(fosc); g.beginPath(); g.ellipse(n.x, n.y + n.r * .18, n.r * 1.25, n.r * .26, 0, 0, 6.29); g.fill();
    g.strokeStyle = "#B8935C"; g.lineWidth = 3 * dpr; g.beginPath(); g.ellipse(n.x, n.y + n.r * .02, n.r * 1.05, n.r * .16, 0, .15, Math.PI - .15); g.stroke();
  };
  tam();
  const bucle = (t) => { requestAnimationFrame(bucle); pinta(t); };
  if (quieto) pinta(0); else requestAnimationFrame(bucle);
  addEventListener("resize", () => { tam(); if (quieto) pinta(0); });
  addEventListener("flyview", (e) => {
    const { index, total, dir } = e.detail;
    objS = total > 2 ? Math.min(1, index / (total - 2)) : 1;
    if (dir) { sacseja = .6; zum(dir > 0 ? [10, 40, 10] : 6); }
    if (quieto) pinta(0);
  });
  const empeny = (q) => { bonus = Math.min(.3, bonus + q); sacseja = .5; if (quieto) pinta(0); };
  // tocar el cel: una estirada més; tocar el camp: pols on és sec, una rodona on és moll
  stage.addEventListener("click", (e) => {
    if (e.target.closest(".slab, button, a, [data-nofly]")) return;
    const x = e.clientX * dpr, y = e.clientY * dpr;
    if (y < horitzo) { if (s < .998) { empeny(.03); zum([6, 24, 6]); } }
    else if (!quieto) {
      const n = nuvol(s), dins = Math.abs(x - n.x) < n.r * 1.3 && s > .3;
      if (dins) ones.push({ x, y, t: 0, g: 1 }); else pols.push({ x, y, t: 0, a: Math.random() * .3 });
      zum(8);
    }
  });
  // ---------- la gota que vola del botó de copiar al núvol ----------
  const vola = (xa, ya) => {
    if (quieto || !Element.prototype.animate) { empeny(.02); return; }
    const n = nuvol(s), xb = n.x / dpr, yb = n.y / dpr;
    const p = document.createElement("i");
    p.className = "vola"; p.setAttribute("aria-hidden", "true");
    p.style.left = xa.toFixed(0) + "px"; p.style.top = ya.toFixed(0) + "px";
    document.body.appendChild(p);
    const dx = xb - xa, dy = yb - ya;
    const a = p.animate([
      { transform: "translate(0,0) scale(.4)", opacity: 0 },
      { transform: `translate(${(dx * .25).toFixed(0)}px, ${(dy * .25 - 50).toFixed(0)}px) scale(1.2)`, opacity: 1, offset: .3 },
      { transform: `translate(${dx.toFixed(0)}px, ${dy.toFixed(0)}px) scale(.6)`, opacity: .9 },
    ], { duration: 1000 + Math.random() * 250, easing: "cubic-bezier(.4,0,.6,1)", fill: "backwards" });
    a.onfinish = () => { p.remove(); empeny(.02); };
  };
  // ---------- cada prompt és darrere un núvol blanc fins que el fas ploure ----------
  const COPS = 5;
  const treu = (caixa) => {
    if (caixa.classList.contains("fora")) return;
    const n = caixa.querySelector(".nuvol");
    caixa.classList.add("fora"); caixa.classList.remove("grab");
    caixa.style.setProperty("--s", 1);
    setTimeout(() => n?.remove(), quieto ? 0 : 600);
  };
  document.querySelectorAll(".code").forEach((code) => {
    const caixa = document.createElement("div");
    caixa.className = "catch";
    code.replaceWith(caixa); caixa.appendChild(code);
    if (quieto) { caixa.classList.add("fora"); return; }
    caixa.insertAdjacentHTML("beforeend", `<div class="nuvol" data-nofly role="button" tabindex="0" aria-label="Pull the cloud down until it rains to read the prompt: drag down on it, or hold the button"><i class="cum" aria-hidden="true"></i><i class="pluja" aria-hidden="true"></i><i class="terra" aria-hidden="true"></i><i class="corda" aria-hidden="true"></i><i class="estaca" aria-hidden="true"></i><p class="cue">Make it rain</p><p class="cue sub">Pull it down · or hold</p><i class="hold">Hold to pull</i></div>`);
    const nv = caixa.querySelector(".nuvol"), hold = nv.querySelector(".hold");
    let cops = 0, ly = null, tram = 0, rellotge = 0;
    const atura = () => { clearInterval(rellotge); rellotge = 0; };
    const estira = () => {
      if (caixa.classList.contains("fora")) return atura();
      cops++;
      caixa.style.setProperty("--s", (cops / COPS).toFixed(3));
      caixa.classList.remove("tiba"); void caixa.offsetWidth; caixa.classList.add("tiba");
      zum(12);
      if (cops >= COPS) { atura(); setTimeout(() => { treu(caixa); zum([8, 30, 8]); }, 450); }
    };
    nv.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      try { nv.setPointerCapture(e.pointerId); } catch {}
      caixa.classList.add("grab");
      if (e.target === hold) { estira(); atura(); rellotge = setInterval(estira, 320); return; }
      ly = e.clientY; tram = 0;
    });
    nv.addEventListener("pointermove", (e) => {
      if (ly === null) return;
      const d = e.clientY - ly; ly = e.clientY;
      if (d > 0) tram += d; // només compta estirar avall, mà sobre mà
      if (tram >= 30) { estira(); tram = 0; }
    });
    const deixa = () => { ly = null; tram = 0; atura(); caixa.classList.remove("grab"); };
    nv.addEventListener("pointerup", deixa); nv.addEventListener("pointercancel", deixa); nv.addEventListener("lostpointercapture", deixa);
    nv.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      e.preventDefault(); treu(caixa); zum([8, 30, 8]);
    });
    // el botó de copiar sempre copia, i de pas treu el núvol
    document.querySelector(`.cp[data-copy="${code.id}"]`)?.addEventListener("click", () => treu(caixa));
  });
  document.querySelectorAll(".cp[data-copy]").forEach((b) => b.addEventListener("click", () => {
    const r = b.getBoundingClientRect();
    vola(r.left + r.width / 2, r.top + r.height / 2);
    zum(14);
  }));
  // ---------- regles: quan es veuen, hi passa una ruixada i es mullen ----------
  const regles = [...document.querySelectorAll(".slab.rule")];
  regles.forEach((r) => {
    r.insertAdjacentHTML("afterbegin", `<i class="mulla" aria-hidden="true"></i>`);
    if (quieto) r.classList.add("lit");
    r.setAttribute("role", "button"); r.tabIndex = 0;
    r._torna = () => { if (quieto) return; r.classList.remove("lit"); void r.offsetWidth; setTimeout(() => r.classList.add("lit"), 120); zum([6, 40, 6]); };
    r.addEventListener("click", r._torna);
    r.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); r._torna(); } });
  });
  addEventListener("flyview", (e) => {
    regles.filter((r) => e.detail.els.includes(r) && !r._vista)
      .forEach((r, n) => { r._vista = true; setTimeout(() => { r.classList.add("lit"); zum([6, 40, 6]); }, (quieto ? 0 : 500) + n * 420); });
  });
})();
