// SUNSET — el fons és un penya-segat sobre un mar en calma al vespre: cel gris blavós, el sol baix a la dreta, la
// silueta d'un cap a l'esquerra i herba a baix. A cada parada endavant el corró (el pal surt per baix a la dreta, on
// és el pintor) passa una franja ampla i molla de taronja o rosa pel cel, de dreta a esquerra; la llum s'escalfa i el
// sol s'enfonsa al mar. A l'última parada tot el cel és pintat. Tocar el cel hi deixa una passada curta.
// Cada prompt és sota una capa de cel gris: es pinta arrossegant (o mantenint premut «Hold to paint») i quan és mig
// pintada s'asseca i desapareix. Enter la treu sencera. En copiar, una gota de pintura vola al cel i hi deixa una
// passada. Les regles, quan es veuen, reben una passada de corró.
(() => {
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const zum = (p) => { try { if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return; navigator.vibrate && navigator.vibrate(p); } catch {} };
  const stage = document.getElementById("stage");
  const PINT = ["#F0975F", "#F6B48A", "#EC8A93", "#E7745A", "#F3A57A", "#E98AA2", "#F7C08F"];
  const N = PINT.length; // franges de cel
  let semilla = 12;
  const rnd = () => ((semilla = (semilla * 16807) % 2147483647) / 2147483647);
  const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); };

  // ---------- el cel, el mar, el cap i l'herba ----------
  const cv = document.createElement("canvas");
  cv.id = "sunsky"; cv.setAttribute("aria-hidden", "true");
  document.body.prepend(cv);
  const cx = cv.getContext("2d");
  let W = 0, H = 0, dpr = 1, hor = 0, bh = 0;
  let textura = null, terra = null, vora = null;
  const franja = Array.from({ length: N }, () => ({ p: 0, obj: 0 }));
  let sol = 0, solObj = 0;
  const tocs = []; // passades curtes: {x, y, t0, c, l}

  const capa = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
  const tam = () => {
    dpr = Math.min(devicePixelRatio || 1, 1.5);
    W = innerWidth; H = innerHeight; hor = H * .63; bh = hor * .94 / N;
    cv.width = W * dpr; cv.height = H * dpr;
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    semilla = 12;
    // textura del corró: ratlles fines en la direcció de la passada i un punteig
    textura = capa(Math.ceil(W), Math.ceil(hor));
    const t = textura.getContext("2d");
    for (let i = 0; i < W * hor / 900; i++) {
      const y = rnd() * hor, x = rnd() * W, l = 40 + rnd() * 200;
      t.strokeStyle = rnd() < .6 ? `rgba(255, 238, 220, ${.10 + rnd() * .16})` : `rgba(120, 40, 34, ${.06 + rnd() * .08})`;
      t.lineWidth = .6 + rnd() * 1.4; t.beginPath(); t.moveTo(x, y); t.lineTo(x + l, y + (rnd() - .5) * 2); t.stroke();
    }
    for (let i = 0; i < W * hor / 260; i++) {
      t.fillStyle = rnd() < .5 ? "rgba(255, 240, 225, .22)" : "rgba(130, 50, 40, .14)";
      t.beginPath(); t.arc(rnd() * W, rnd() * hor, .5 + rnd() * 1.2, 0, 7); t.fill();
    }
    // el cap a l'esquerra i l'herba de primer terme
    terra = capa(Math.ceil(W), Math.ceil(H));
    const g = terra.getContext("2d");
    const cap = new Path2D();
    cap.moveTo(0, hor - H * .075);
    let x = 0, y = hor - H * .075;
    while (x < W * .36) { x += 8 + rnd() * 14; y += 2 + rnd() * 5 + (x > W * .26 ? 9 : 0); cap.lineTo(x, Math.min(y, hor + 4)); }
    cap.lineTo(x, hor + H * .05); cap.lineTo(0, hor + H * .05); cap.closePath();
    g.fillStyle = "#222A24"; g.fill(cap);
    const herba = new Path2D(), sup = H * .85;
    herba.moveTo(0, H); herba.lineTo(0, sup);
    for (let k = 0; k <= 24; k++) herba.lineTo(W * k / 24, sup - Math.sin(k * .7) * 10 - rnd() * 6);
    herba.lineTo(W, H); herba.closePath();
    g.fillStyle = "#18211A"; g.fill(herba);
    g.lineCap = "round";
    for (let i = 0; i < W / 2.2; i++) {
      const bx = rnd() * W, by = sup + 6 + rnd() * 30, l = 10 + rnd() * 26, a = -1.2 - rnd() * .7;
      g.strokeStyle = `rgba(${40 + rnd() * 30}, ${62 + rnd() * 30}, ${40 + rnd() * 20}, .9)`; g.lineWidth = 1 + rnd() * 1.2;
      g.beginPath(); g.moveTo(bx, by + 30); g.quadraticCurveTo(bx + 2, by, bx + Math.cos(a) * l * .4, by + Math.sin(a) * l); g.stroke();
    }
    // la vora calenta que la posta encén a dalt del cap i de l'herba
    vora = capa(Math.ceil(W), Math.ceil(H));
    const v = vora.getContext("2d");
    v.strokeStyle = "rgba(255, 168, 118, .55)"; v.lineWidth = 2;
    v.stroke(cap);
    v.strokeStyle = "rgba(255, 178, 128, .35)"; v.lineWidth = 3; v.stroke(herba);
  };

  const pintaFranja = (i, p) => {
    if (p <= .001) return;
    const y0 = i * bh - bh * .3, y1 = (i + 1) * bh + bh * .3, x0 = W - p * (W + 60), c = PINT[i];
    const g = cx.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, c + "00"); g.addColorStop(.24, c + "DA"); g.addColorStop(.76, c + "DA"); g.addColorStop(1, c + "00");
    cx.fillStyle = g;
    cx.beginPath(); cx.moveTo(W, y0);
    for (let k = 0; k <= 6; k++) cx.lineTo(x0 + Math.sin(i * 3 + k * 1.7) * 12, y0 + (y1 - y0) * k / 6);
    cx.lineTo(W, y1); cx.closePath(); cx.fill();
    const xs = Math.max(0, x0 + 12), sy = Math.max(0, y0 + bh * .2), sh = Math.min(hor, y1 - bh * .2) - sy;
    if (W - xs > 1 && sh > 1) { cx.globalAlpha = .9; cx.drawImage(textura, xs, sy, W - xs, sh, xs, sy, W - xs, sh); cx.globalAlpha = 1; }
  };
  const pintaToc = (d, ara) => {
    const k = quieto ? 1 : Math.min(1, (ara - d.t0) / 380), l = d.l * (1 - Math.pow(1 - k, 3)), h = 30;
    cx.fillStyle = d.c + "D0"; rr(cx, d.x + d.l / 2 - l, d.y - h / 2, l, h, 3); cx.fill();
    const xs = Math.max(0, d.x + d.l / 2 - l), sy = Math.max(0, d.y - h / 2);
    if (l > 2 && sy < hor - 2) cx.drawImage(textura, xs, sy, l, Math.min(h, hor - sy), xs, sy, l, Math.min(h, hor - sy));
  };
  const corro = (x, yc, c) => {
    const L = bh * 1.15, px = x + 26;
    cx.lineCap = "round";
    cx.strokeStyle = "#4E3624"; cx.lineWidth = 6; // el pal, fins al pintor fora de quadre
    cx.beginPath(); cx.moveTo(px, yc + 14); cx.lineTo(W * .84, H + 40); cx.stroke();
    cx.strokeStyle = "#C8CDD4"; cx.lineWidth = 2.5; // la nansa de filferro
    cx.beginPath(); cx.moveTo(x + 9, yc); cx.lineTo(px, yc); cx.lineTo(px, yc + 14); cx.stroke();
    const g = cx.createLinearGradient(x - 9, 0, x + 9, 0);
    g.addColorStop(0, c); g.addColorStop(.5, "#FFD6B6"); g.addColorStop(1, c);
    cx.fillStyle = g; rr(cx, x - 9, yc - L / 2, 18, L, 8); cx.fill();
  };

  let ult = 0;
  const pinta = (ara) => {
    const dt = quieto ? 0 : Math.min(64, ara - (ult || ara)); ult = ara;
    // una franja nova alhora, en ordre; endarrere es despinten totes de cop
    let ocupat = false;
    for (const f of franja) {
      if (f.p < f.obj && !ocupat) { f.p = Math.min(f.obj, f.p + dt / 1250); ocupat = true; }
      else if (f.p > f.obj) f.p = Math.max(f.obj, f.p - dt / 450);
    }
    sol += (solObj - sol) * Math.min(1, dt / 700);
    const calor = franja.reduce((a, f) => a + f.p, 0) / N;
    cx.clearRect(0, 0, W, H);
    // cel de vespre, gris blavós
    let g = cx.createLinearGradient(0, 0, 0, hor);
    g.addColorStop(0, "#3C4860"); g.addColorStop(1, "#8A99AF");
    cx.fillStyle = g; cx.fillRect(0, 0, W, hor + 1);
    franja.forEach((f, i) => pintaFranja(i, f.p));
    tocs.forEach((d) => pintaToc(d, ara));
    // el sol, que s'enfonsa a mesura que el cel es pinta
    const r = Math.min(W, H) * .055, sx = W * .7, sy = hor - r * 1.5 + sol * r * 1.75;
    cx.save(); cx.beginPath(); cx.rect(0, 0, W, hor); cx.clip();
    g = cx.createRadialGradient(sx, sy, r * .5, sx, sy, r * 6);
    g.addColorStop(0, `rgba(255, 196, 140, ${.25 + calor * .35})`); g.addColorStop(1, "rgba(255, 196, 140, 0)");
    cx.fillStyle = g; cx.fillRect(sx - r * 6, sy - r * 6, r * 12, r * 12);
    cx.fillStyle = calor > .5 ? "#FFC98A" : "#F7E6CC"; cx.beginPath(); cx.arc(sx, sy, r, 0, 7); cx.fill();
    // la pintura molla s'escola fins a l'horitzó, com aquarel·la en paper moll
    g = cx.createLinearGradient(0, hor * .55, 0, hor);
    g.addColorStop(0, "rgba(246, 160, 120, 0)"); g.addColorStop(1, `rgba(246, 160, 120, ${calor * .45})`);
    cx.fillStyle = g; cx.fillRect(0, hor * .55, W, hor * .45);
    cx.restore();
    // el mar, que reflecteix el que hi ha pintat
    g = cx.createLinearGradient(0, hor, 0, H);
    g.addColorStop(0, "#4A5870"); g.addColorStop(1, "#1F2633");
    cx.fillStyle = g; cx.fillRect(0, hor, W, H - hor);
    g = cx.createLinearGradient(0, hor, 0, H * .86);
    g.addColorStop(0, `rgba(240, 150, 112, ${calor * .4})`); g.addColorStop(1, "rgba(240, 150, 112, 0)");
    cx.fillStyle = g; cx.fillRect(0, hor, W, H - hor);
    cx.fillStyle = `rgba(255, 206, 150, ${.18 + calor * .45})`; // la tira de llum sota el sol
    for (let k = 0; k < 14; k++) {
      const yy = hor + 3 + k * k * .9, ww = r * (1.6 - k * .07) * (1 + .35 * Math.sin(ara / 520 + k * 1.9));
      cx.fillRect(sx - ww / 2, yy, ww, 1.6);
    }
    cx.drawImage(terra, 0, 0, W, H);
    if (calor > .01) { cx.globalAlpha = calor; cx.drawImage(vora, 0, 0, W, H); cx.globalAlpha = 1; }
    // el corró, recolzat a l'última franja que s'ha pintat
    let i = -1; franja.forEach((f, k) => { if (f.p > .001) i = k; });
    if (i >= 0) corro(Math.max(26, W - franja[i].p * (W + 60)), (i + .5) * bh, PINT[i]);
  };
  tam();
  const bucle = (t) => { requestAnimationFrame(bucle); pinta(t); };
  if (quieto) pinta(0); else requestAnimationFrame(bucle);
  addEventListener("resize", () => { tam(); if (quieto) pinta(0); });
  addEventListener("flyview", (e) => {
    const { index, total, dir } = e.detail;
    const k = total > 1 ? index / (total - 1) : 1, n = 1 + Math.round(k * (N - 1));
    franja.forEach((f, i) => { f.obj = i < n ? 1 : 0; if (quieto) f.p = f.obj; });
    solObj = k; if (quieto) { sol = k; pinta(0); }
    if (dir > 0) zum([8, 30, 8]);
  });
  const toc = (x, y) => {
    if (y > hor - 18) return;
    tocs.push({ x, y, t0: performance.now(), c: PINT[Math.floor(Math.random() * N)], l: 110 + Math.random() * 70 });
    if (tocs.length > 40) tocs.shift();
    if (quieto) pinta(0);
  };
  // tocar el cel: una passada més
  stage.addEventListener("click", (e) => {
    if (e.target.closest(".slab, button, a, [data-nofly]")) return;
    if (e.clientY < hor) { toc(e.clientX, e.clientY); zum(10); }
  });
  // en copiar, una gota de pintura vola del botó al cel
  const vola = (x, y) => {
    if (quieto) return;
    const d = document.createElement("i");
    d.className = "gota"; d.setAttribute("aria-hidden", "true");
    d.style.left = x + "px"; d.style.top = y + "px";
    document.body.appendChild(d);
    const tx = W * (.18 + Math.random() * .64), ty = hor * (.12 + Math.random() * .62);
    requestAnimationFrame(() => requestAnimationFrame(() => { d.style.transform = `translate(${tx - x}px, ${ty - y}px) scale(.7)`; }));
    setTimeout(() => { d.remove(); toc(tx, ty); }, 720);
  };

  // ---------- cada prompt, sota una capa de cel gris ----------
  const asseca = (caixa) => {
    if (caixa.classList.contains("sec")) return;
    caixa.classList.add("sec");
    const r = caixa.querySelector(".roll");
    setTimeout(() => r?.remove(), quieto ? 0 : 800);
  };
  document.querySelectorAll(".code").forEach((code) => {
    const caixa = document.createElement("div");
    caixa.className = "coat";
    code.replaceWith(caixa); caixa.appendChild(code);
    document.querySelector(`.cp[data-copy="${code.id}"]`)?.addEventListener("click", () => asseca(caixa));
    if (quieto) { caixa.classList.add("sec"); return; }
    caixa.insertAdjacentHTML("beforeend", `<div class="roll" data-nofly role="button" tabindex="0" aria-label="Paint over the grey sky to read the prompt: drag across it, or hold the button"><canvas aria-hidden="true"></canvas><p class="cue">Paint the sky</p><p class="cue sub">Roll across it · or hold</p><i class="hold">Hold to paint</i></div>`);
    const rl = caixa.querySelector(".roll"), c = rl.querySelector("canvas"), g = c.getContext("2d"), hold = rl.querySelector(".hold");
    let w = 0, h = 0, R = 60, mapa = null, cols = 0, files = 0, fets = 0, ant = null, nant = null, rell = 0, auto = null;
    const prepara = () => {
      w = rl.offsetWidth; h = rl.offsetHeight;
      const d = Math.min(devicePixelRatio || 1, 2);
      c.width = w * d; c.height = h * d; g.setTransform(d, 0, 0, d, 0, 0);
      R = Math.max(48, Math.min(96, h / 4.5));
      cols = Math.ceil(w / 16); files = Math.ceil(h / 16); mapa = new Uint8Array(cols * files); fets = 0;
    };
    const color = () => {
      const gr = g.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, "#F0975F"); gr.addColorStop(.5, "#EC8A7E"); gr.addColorStop(1, "#E98AA2");
      return gr;
    };
    const marca = (x, y) => {
      const rc = R / 2 / 16, ci = x / 16, fi = y / 16;
      for (let f = Math.max(0, Math.floor(fi - rc)); f <= Math.min(files - 1, Math.ceil(fi + rc)); f++)
        for (let k = Math.max(0, Math.floor(ci - rc)); k <= Math.min(cols - 1, Math.ceil(ci + rc)); k++)
          if (!mapa[f * cols + k] && (k + .5 - ci) ** 2 + (f + .5 - fi) ** 2 <= rc * rc) { mapa[f * cols + k] = 1; fets++; }
    };
    // una passada de corró d'un punt a l'altre: una cinta de l'ample del manegot, amb ratlles i punteig
    const passa = (a, b) => {
      const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy);
      if (l < 1) return;
      const n = [-dy / l * R / 2, dx / l * R / 2];
      const m = nant && nant[0] * n[0] + nant[1] * n[1] > R * R / 8 ? nant : n; // a les girades fortes, cap punxa
      g.fillStyle = color();
      g.beginPath();
      g.moveTo(a[0] + m[0], a[1] + m[1]); g.lineTo(b[0] + n[0], b[1] + n[1]);
      g.lineTo(b[0] - n[0], b[1] - n[1]); g.lineTo(a[0] - m[0], a[1] - m[1]); g.closePath(); g.fill();
      for (let k = 0; k < l / 5; k++) {
        const s = Math.random(), q = Math.random() - .5;
        g.fillStyle = Math.random() < .55 ? "rgba(255, 238, 222, .3)" : "rgba(140, 50, 44, .16)";
        g.beginPath(); g.arc(a[0] + dx * s + n[0] * 2 * q, a[1] + dy * s + n[1] * 2 * q, .7 + Math.random(), 0, 7); g.fill();
      }
      g.strokeStyle = "rgba(255, 236, 214, .16)"; g.lineWidth = 1;
      const q = (Math.random() - .5) * 1.6;
      g.beginPath(); g.moveTo(a[0] + m[0] * q, a[1] + m[1] * q); g.lineTo(b[0] + n[0] * q, b[1] + n[1] * q); g.stroke();
      nant = n;
      for (let s = 0; s <= l; s += 6) marca(a[0] + dx * s / l, a[1] + dy * s / l);
      if (!caixa.classList.contains("pint")) caixa.classList.add("pint");
      if (fets / mapa.length >= .52) { atura(); setTimeout(() => { asseca(caixa); zum([8, 30, 8]); }, 380); }
    };
    const atura = () => { clearInterval(rell); rell = 0; };
    // mantenir premut: el corró va i ve sol, fila a fila, com qui pinta un sostre
    const pas = () => {
      if (caixa.classList.contains("sec")) return atura();
      if (!auto) auto = { x: -10, y: R * .45, dir: 1 };
      const nx = auto.x + auto.dir * Math.max(26, w / 12);
      passa([auto.x, auto.y], [nx, auto.y]); auto.x = nx;
      if (auto.x > w + 10 || auto.x < -10) { auto.dir *= -1; auto.y += R * .8; nant = null; if (auto.y > h + R / 2) auto.y = R * .45; }
      zum(6);
    };
    rl.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      try { rl.setPointerCapture(e.pointerId); } catch {}
      if (!mapa) prepara();
      caixa.classList.add("grab");
      if (e.target === hold) { pas(); atura(); rell = setInterval(pas, 70); return; }
      ant = [e.offsetX, e.offsetY]; nant = null;
    });
    rl.addEventListener("pointermove", (e) => {
      if (!ant || e.target === hold) return;
      const b = [e.offsetX, e.offsetY];
      if (Math.hypot(b[0] - ant[0], b[1] - ant[1]) < 4) return;
      passa(ant, b); ant = b;
    });
    const deixa = () => { ant = null; nant = null; atura(); caixa.classList.remove("grab"); };
    rl.addEventListener("pointerup", deixa); rl.addEventListener("pointercancel", deixa); rl.addEventListener("lostpointercapture", deixa);
    rl.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      e.preventDefault(); asseca(caixa); zum([8, 30, 8]);
    });
  });
  document.querySelectorAll(".cp[data-copy]").forEach((b) => b.addEventListener("click", () => {
    const r = b.getBoundingClientRect();
    vola(r.left + r.width / 2, r.top + r.height / 2);
    zum(14);
  }));

  // ---------- regles: quan es veuen, hi passa el corró ----------
  const regles = [...document.querySelectorAll(".slab.rule")];
  regles.forEach((r) => {
    r.insertAdjacentHTML("afterbegin", `<i class="pinta" aria-hidden="true"></i>`);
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
