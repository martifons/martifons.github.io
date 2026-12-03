// STITCH — el fons és un terrat al capvespre sota la pluja: a dalt, un núvol de tempesta baix com un sostre, esquinçat
// d'una punta a l'altra per un estrip que brilla blanc i daurat; la pluja només cau per sota del tros obert. A cada parada
// endavant l'agulla avança i cus un tros més (puntades daurades en diagonal), l'estrip s'escurça, la llum de sota minva i
// plou menys; a l'última l'agulla desapareix i no queda ni una gota. Tocar el núvol hi fa una puntada; tocar el terrat, una
// rodona al bassal. Cada prompt és sota un núvol de pluja amb el seu estrip: es cus arrossegant d'una banda a l'altra (o
// mantenint premut «Hold to sew»); cinc puntades el tanquen i el núvol s'aixeca. Enter el treu sencer. En copiar, una
// puntada daurada vola del botó a l'agulla del cel. Les regles es cusen soles: una vora de punt daurat. Càmera "whip".
(() => {
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const zum = (p) => { try { if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return; navigator.vibrate && navigator.vibrate(p); } catch {} };
  const stage = document.getElementById("stage");
  // ---------- el cel, el núvol i el terrat ----------
  const cv = document.createElement("canvas");
  cv.id = "sky"; cv.setAttribute("aria-hidden", "true");
  document.body.prepend(cv);
  const cx = cv.getContext("2d");
  const fons = document.createElement("canvas"), fx = fons.getContext("2d"); // cel, núvol i terrat: només en canviar la mida
  const N = 44; // trams de l'estrip
  let W, H, dpr, mobil, nuvol, terrat, x0, x1, punts = [], bassals = [];
  const gotes = [], ones = [], llampecs = [];
  let s = 0, objS = 0, bonus = 0, fetes = 0, ultim = 0; // s = fracció cosida
  let llavor = 1;
  const rnd = () => (llavor = (llavor * 16807) % 2147483647) / 2147483647;
  const yA = (x) => { // l'altura de l'estrip a una x
    const u = Math.max(0, Math.min(N - 1e-6, (x - x0) / (x1 - x0) * N)), i = Math.floor(u), f = u - i;
    return punts[i].y + (punts[i + 1].y - punts[i].y) * f;
  };
  const front = () => x0 + (x1 - x0) * s; // on és l'agulla
  const tam = () => {
    dpr = Math.min(2, devicePixelRatio || 1);
    W = cv.width = fons.width = Math.round(innerWidth * dpr); H = cv.height = fons.height = Math.round(innerHeight * dpr);
    cv.style.width = innerWidth + "px"; cv.style.height = innerHeight + "px";
    mobil = innerWidth < 700;
    nuvol = H * (mobil ? .16 : .2); terrat = H * (mobil ? .9 : .88);
    x0 = W * .06; x1 = W * .94;
    llavor = 11;
    punts = Array.from({ length: N + 1 }, (_, i) => {
      const u = i / N, panxa = Math.sin(u * Math.PI);
      return { x: x0 + (x1 - x0) * u, y: nuvol * .66 + (rnd() - .5) * nuvol * .1 + Math.sin(u * 5.3) * nuvol * .05, w: ((1.5 + rnd() * 4.5) * dpr + nuvol * .02) * (.25 + .75 * panxa) };
    });
    bassals = [[.16, .4, .1], [.5, .62, .14], [.82, .34, .08]].map(([x, y, r]) => ({ x: W * x, y: terrat + (H - terrat) * y, rx: W * r * (mobil ? 1.4 : 1), ry: (H - terrat) * .1 }));
    gotes.length = 0; ones.length = 0;
    pintaFons();
  };
  const pintaFons = () => {
    const g = fx;
    // el cel del capvespre sota el núvol: blau pissarra que s'enfosqueix cap al terrat, amb un fil de taronja a l'horitzó
    let gr = g.createLinearGradient(0, 0, 0, terrat);
    gr.addColorStop(0, "#1B2433"); gr.addColorStop(.7, "#121A27"); gr.addColorStop(1, "#0E141E");
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    gr = g.createLinearGradient(0, terrat - H * .12, 0, terrat);
    gr.addColorStop(0, "rgba(190,120,90,0)"); gr.addColorStop(1, "rgba(190,120,90,.15)");
    g.fillStyle = gr; g.fillRect(0, terrat - H * .12, W, H * .12);
    // el núvol: una franja fosca amb la vora de baix grumollosa, i la panxa més clara
    gr = g.createLinearGradient(0, 0, 0, nuvol * 1.05);
    gr.addColorStop(0, "#0F141D"); gr.addColorStop(.6, "#1D2431"); gr.addColorStop(1, "#2A3241");
    g.fillStyle = gr; g.fillRect(0, 0, W, nuvol * .62);
    llavor = 23;
    const M = mobil ? 9 : 16, pas = W / M;
    for (let i = -1; i <= M; i++) {
      const r = pas * (.55 + rnd() * .25), baix = nuvol * (.9 + rnd() * .12);
      g.beginPath(); g.arc((i + .5 + (rnd() - .5) * .4) * pas, baix - r, r, 0, 6.29); g.fill();
    }
    for (let i = 0; i < M * 2; i++) { // grumolls més petits i més clars a la panxa
      const r = pas * (.22 + rnd() * .16), baix = nuvol * (.94 + rnd() * .1), x = rnd() * W;
      const rg = g.createRadialGradient(x, baix - r * 1.2, 0, x, baix - r, r);
      rg.addColorStop(0, "rgba(58,67,84,.7)"); rg.addColorStop(1, "rgba(42,50,65,0)");
      g.fillStyle = rg; g.beginPath(); g.arc(x, baix - r, r, 0, 6.29); g.fill();
    }
    // el terrat: tela asfàltica, l'ampit i dues xemeneies a la dreta
    g.fillStyle = "#0A0E15"; g.fillRect(0, terrat, W, H - terrat);
    g.fillStyle = "rgba(150,160,180,.18)"; g.fillRect(0, terrat, W, Math.max(1, 1.5 * dpr));
    const xem = (xf, wf, hf) => {
      const x = W * xf, w = W * wf, h = H * hf;
      g.fillStyle = "#0B0F16"; g.fillRect(x, terrat - h, w, h); g.fillRect(x - w * .12, terrat - h - H * .01, w * 1.24, H * .014);
      g.fillStyle = "rgba(150,160,180,.14)"; g.fillRect(x - w * .12, terrat - h - H * .01, w * 1.24, Math.max(1, dpr));
    };
    xem(mobil ? .7 : .76, mobil ? .07 : .03, .07); xem(mobil ? .84 : .83, mobil ? .06 : .026, .095);
    for (const b of bassals) { g.fillStyle = "rgba(52,68,92,.35)"; g.beginPath(); g.ellipse(b.x, b.y, b.rx, b.ry, 0, 0, 6.29); g.fill(); }
  };
  const nova = (tot) => { // una gota nova, sota el tros obert
    const xf = front(), x = xf + Math.random() * (x1 - xf), y0 = yA(x);
    return { x, y: tot ? y0 + Math.random() * (terrat - y0) : y0 + Math.random() * 12 * dpr, v: (780 + Math.random() * 420) * dpr, l: (14 + Math.random() * 16) * dpr, fi: terrat + Math.random() * (H - terrat) * .7 };
  };
  const pinta = (t) => {
    const dt = Math.min(.05, Math.max(0, (t - ultim) / 1000)); ultim = t;
    const obj = Math.min(1, objS + bonus);
    s = quieto ? obj : s + (obj - s) * Math.min(1, dt * 2.6);
    if (Math.abs(obj - s) < .0005) s = obj;
    const g = cx, obert = 1 - s, xf = front(), yf = yA(xf), pas = (x1 - x0) / N;
    g.drawImage(fons, 0, 0);
    // la llum que cau de l'estrip, sobre la panxa del núvol i cap al terrat
    if (obert > .002) {
      const m = (xf + x1) / 2, rg = g.createRadialGradient(m, yA(m), 0, m, yA(m), (x1 - xf) * .65 + H * .18);
      rg.addColorStop(0, `rgba(255,222,160,${(.2 * obert + .03).toFixed(3)})`); rg.addColorStop(1, "rgba(255,222,160,0)");
      g.fillStyle = rg; g.fillRect(0, 0, W, terrat);
      for (const b of bassals) { // la llum de l'estrip als bassals
        const a = obert * (b.x > xf - W * .1 ? .3 : .1);
        g.fillStyle = `rgba(255,222,160,${a.toFixed(3)})`; g.beginPath(); g.ellipse(b.x, b.y, b.rx * .55, b.ry * .4, 0, 0, 6.29); g.fill();
      }
    }
    // la pluja: ratlles que cauen només del tros obert; quan es tanca no se'n fan de noves
    if (!quieto) {
      const dens = Math.round((mobil ? 110 : 230) * obert);
      while (gotes.length < dens) gotes.push(nova(gotes.length < dens * .5 && t < 2000));
      for (let k = gotes.length - 1; k >= 0; k--) {
        const d = gotes[k]; d.y += d.v * dt; d.x -= d.v * dt * .06;
        if (d.y > d.fi) {
          if (Math.random() < .2) ones.push({ x: d.x, y: d.fi, t: 0, g: .5 });
          if (gotes.length > dens) gotes.splice(k, 1); else gotes[k] = nova(false);
        }
      }
      g.strokeStyle = "rgba(196,214,238,.32)"; g.lineWidth = 1.1 * dpr; g.beginPath();
      for (const d of gotes) { g.moveTo(d.x, d.y); g.lineTo(d.x + d.l * .06, d.y - d.l); }
      g.stroke();
    } else if (obert > .002) {
      llavor = 5; g.strokeStyle = "rgba(196,214,238,.26)"; g.lineWidth = 1.1 * dpr; g.beginPath();
      for (let k = 0, n = Math.round(60 * obert); k < n; k++) { const x = xf + rnd() * (x1 - xf), y = yA(x) + rnd() * (terrat - yA(x)); g.moveTo(x, y); g.lineTo(x + 1.5 * dpr, y - 22 * dpr); }
      g.stroke();
    }
    // rodones als bassals
    for (let k = ones.length - 1; k >= 0; k--) {
      const o = ones[k]; o.t += dt; const v = o.t / (o.g > .9 ? .9 : .45);
      if (v >= 1) { ones.splice(k, 1); continue; }
      g.strokeStyle = `rgba(200,214,236,${((1 - v) * .5 * o.g).toFixed(3)})`; g.lineWidth = dpr;
      g.beginPath(); g.ellipse(o.x, o.y, (2 + v * 26 * o.g) * dpr, (1 + v * 7 * o.g) * dpr, 0, 0, 6.29); g.stroke();
    }
    // l'estrip obert: un esquinç de llum, del front de l'agulla fins a la punta dreta
    if (obert > .002) {
      const i0 = Math.min(N, Math.floor(s * N) + 1);
      g.save(); g.beginPath(); g.moveTo(xf, yf);
      for (let i = i0; i <= N; i++) g.lineTo(punts[i].x, punts[i].y - punts[i].w);
      for (let i = N; i >= i0; i--) g.lineTo(punts[i].x, punts[i].y + punts[i].w);
      g.closePath();
      const lg = g.createLinearGradient(0, yf - nuvol * .1, 0, yf + nuvol * .1);
      lg.addColorStop(0, "#FFE6A8"); lg.addColorStop(.5, "#FFFBEA"); lg.addColorStop(1, "#FFD98A");
      g.fillStyle = lg; g.shadowColor = "rgba(255,214,140,.9)"; g.shadowBlur = (24 + (quieto ? 0 : Math.sin(t / 340) * 5)) * dpr;
      g.fill(); g.fill(); g.restore();
    }
    // la costura feta: una vora fosca i les puntades daurades en diagonal
    if (s > .002) {
      g.beginPath(); g.moveTo(punts[0].x, punts[0].y);
      for (let i = 1; i <= N && punts[i].x < xf; i++) g.lineTo(punts[i].x, punts[i].y);
      g.lineTo(xf, yf); g.strokeStyle = "rgba(6,8,14,.85)"; g.lineWidth = 3 * dpr; g.lineCap = "round"; g.stroke();
      let n = 0;
      g.save(); g.shadowColor = "rgba(240,190,90,.8)"; g.shadowBlur = 6 * dpr;
      for (let i = 0; i < N; i++) {
        const x = punts[i].x + pas * .5; if (x > xf - pas * .15) break; n++;
        if (!punts[i].tp) punts[i].tp = t || 1; // quan s'ha fet aquesta puntada
        const fresca = quieto ? 0 : Math.max(0, 1 - (t - punts[i].tp) / 380), y = yA(x), h = (7 + 3 * fresca) * dpr;
        g.strokeStyle = fresca > 0 ? `rgb(${226 + 29 * fresca | 0},${180 + 66 * fresca | 0},${74 + 144 * fresca | 0})` : "#E2B04A";
        g.lineWidth = (1.8 + fresca) * dpr; g.beginPath(); g.moveTo(x - h * .5, y - h); g.lineTo(x + h * .5, y + h); g.stroke();
      }
      g.restore();
      for (let i = n; i < N; i++) punts[i].tp = 0; // si es descus (enrere), les tornarà a fer
      fetes = n;
    }
    // l'agulla de plata al front, amb el fil daurat que baixa fins a la bobina, fora de quadre a baix a l'esquerra
    if (s < .998) {
      const bob = quieto ? 0 : Math.sin(t / 260) * 3 * dpr, nx = xf, ny = yf + bob, ex = nx + 9 * dpr, ey = ny - 24 * dpr;
      g.beginPath(); g.moveTo(ex, ey); g.quadraticCurveTo(nx * .45, H * .6, -W * .02, H * 1.02);
      g.strokeStyle = "rgba(226,180,74,.7)"; g.lineWidth = 1.4 * dpr; g.lineCap = "round"; g.stroke();
      g.beginPath(); g.moveTo(ex + 2 * dpr, ey - 5 * dpr); g.lineTo(nx - 3 * dpr, ny + 9 * dpr);
      g.strokeStyle = "#D9DEE6"; g.lineWidth = 2.2 * dpr; g.stroke();
      g.beginPath(); g.ellipse(ex + dpr, ey - dpr, 1.5 * dpr, 3 * dpr, .35, 0, 6.29); g.strokeStyle = "#6E7684"; g.lineWidth = dpr; g.stroke();
    }
    // espurnes d'una puntada feta a mà
    for (let k = llampecs.length - 1; k >= 0; k--) {
      const e = llampecs[k]; e.t += dt; const v = e.t / .5;
      if (v >= 1) { llampecs.splice(k, 1); continue; }
      g.fillStyle = `rgba(255,236,190,${((1 - v) * .9).toFixed(3)})`;
      for (let j = 0; j < 6; j++) { const a = j * 1.047 + e.a; g.beginPath(); g.arc(e.x + Math.cos(a) * v * 18 * dpr, e.y + Math.sin(a) * v * 18 * dpr, 1.6 * dpr * (1 - v), 0, 6.29); g.fill(); }
    }
  };
  tam();
  const bucle = (t) => { requestAnimationFrame(bucle); pinta(t); };
  if (quieto) pinta(0); else requestAnimationFrame(bucle);
  addEventListener("resize", () => { tam(); if (quieto) pinta(0); });
  addEventListener("flyview", (e) => {
    const { index, total, dir } = e.detail;
    objS = total > 2 ? Math.min(1, index / (total - 2)) : 1;
    if (dir) zum(dir > 0 ? [10, 40, 10] : 6);
    if (quieto) pinta(0);
  });
  const empeny = (q) => { bonus = Math.min(.3, bonus + q); if (quieto) pinta(0); };
  // tocar el núvol: una puntada més; tocar el terrat: una rodona al bassal
  stage.addEventListener("click", (e) => {
    if (e.target.closest(".slab, button, a, [data-nofly]")) return;
    const x = e.clientX * dpr, y = e.clientY * dpr;
    if (y < nuvol * 1.3) {
      if (s < .998) { const fx2 = front(); empeny(.03); llampecs.push({ x: fx2, y: yA(fx2), t: 0, a: Math.random() }); zum([6, 24, 6]); }
    } else if (y > terrat && !quieto) { ones.push({ x, y, t: 0, g: 1 }); zum(8); }
  });
  // ---------- la puntada que vola del botó de copiar a l'agulla ----------
  const vola = (xa, ya) => {
    if (quieto || !Element.prototype.animate || s >= .998) { empeny(.02); return; }
    const xb = front() / dpr, yb = yA(front()) / dpr;
    const p = document.createElement("i");
    p.className = "vola"; p.setAttribute("aria-hidden", "true");
    p.style.left = xa.toFixed(0) + "px"; p.style.top = ya.toFixed(0) + "px";
    document.body.appendChild(p);
    const dx = xb - xa, dy = yb - ya;
    const a = p.animate([
      { transform: "translate(0,0) rotate(0deg) scale(.5)", opacity: 0 },
      { transform: `translate(${(dx * .2).toFixed(0)}px, ${(dy * .2 - 40).toFixed(0)}px) rotate(200deg) scale(1.2)`, opacity: 1, offset: .3 },
      { transform: `translate(${dx.toFixed(0)}px, ${dy.toFixed(0)}px) rotate(388deg) scale(.8)`, opacity: .95 },
    ], { duration: 1000 + Math.random() * 250, easing: "cubic-bezier(.4,0,.6,1)", fill: "backwards" });
    a.onfinish = () => { p.remove(); empeny(.02); llampecs.push({ x: front(), y: yA(front()), t: 0, a: Math.random() }); };
  };
  // ---------- cada prompt és sota un núvol de pluja fins que el cuses ----------
  const COPS = 5;
  const treu = (caixa) => {
    if (caixa.classList.contains("fora")) return;
    const n = caixa.querySelector(".nuvol");
    caixa.classList.add("fora"); caixa.classList.remove("grab");
    caixa.style.setProperty("--s", 1);
    setTimeout(() => n?.remove(), quieto ? 0 : 560);
  };
  document.querySelectorAll(".code").forEach((code) => {
    const caixa = document.createElement("div");
    caixa.className = "catch";
    code.replaceWith(caixa); caixa.appendChild(code);
    if (quieto) { caixa.classList.add("fora"); return; }
    caixa.insertAdjacentHTML("beforeend", `<div class="nuvol" data-nofly role="button" tabindex="0" aria-label="Sew the cloud shut to read the prompt: drag across it, or hold the button"><i class="pluja" aria-hidden="true"></i><i class="rip" aria-hidden="true"><i></i></i><i class="costura" aria-hidden="true"></i><i class="agulla" aria-hidden="true"></i><p class="cue">Sew it shut</p><p class="cue sub">Drag across · or hold</p><i class="hold">Hold to sew</i></div>`);
    const nv = caixa.querySelector(".nuvol"), hold = nv.querySelector(".hold");
    let cops = 0, lx = null, tram = 0, rellotge = 0;
    const atura = () => { clearInterval(rellotge); rellotge = 0; };
    const cus = () => {
      if (caixa.classList.contains("fora")) return atura();
      cops++;
      caixa.style.setProperty("--s", (cops / COPS).toFixed(3));
      for (let j = 0; j < 3; j++) { // tres puntades al tros que s'acaba de tancar
        const u = ((cops - 1) * 3 + j + .5) / (COPS * 3);
        nv.insertAdjacentHTML("beforeend", `<i class="punt" aria-hidden="true" style="left:${(8 + 84 * u).toFixed(1)}%;--j:${j}"></i>`);
      }
      caixa.classList.remove("tiba"); void caixa.offsetWidth; caixa.classList.add("tiba");
      zum(12);
      if (cops >= COPS) { atura(); setTimeout(() => { treu(caixa); zum([8, 30, 8]); }, 300); }
    };
    nv.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      try { nv.setPointerCapture(e.pointerId); } catch {}
      caixa.classList.add("grab");
      if (e.target === hold) { cus(); atura(); rellotge = setInterval(cus, 300); return; }
      lx = e.clientX; tram = 0;
    });
    nv.addEventListener("pointermove", (e) => {
      if (lx === null) return;
      tram += Math.abs(e.clientX - lx); lx = e.clientX;
      if (tram >= 34) { cus(); tram = 0; }
    });
    const deixa = () => { lx = null; tram = 0; atura(); caixa.classList.remove("grab"); };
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
  // ---------- regles: es cusen soles amb una vora de punt daurat ----------
  const regles = [...document.querySelectorAll(".slab.rule")];
  regles.forEach((r) => {
    r.insertAdjacentHTML("afterbegin", `<i class="sutura" aria-hidden="true"><i class="ag"></i></i>`);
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
