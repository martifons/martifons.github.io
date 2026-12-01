// SNOW — el fons és el poble de nit vist des del terrat: cel blau fosc, un campanar, dues files de cases de pedra amb
// teulades, xemeneies, finestres i fanals càlids, i l'ampit emblanquinat a baix. A cada parada endavant cau de dalt una
// bufada de plomes que, a mig camí, es tornen flocs; i les teulades, el carrer i l'ampit pugen un graó de blanc. Al final
// el poble és blanc. Tocar el cel hi deixa caure una bufada més.
// Cada prompt és dins del coixí: una funda de ratlles blaves i blanques amb un trau al mig. Se sacseja (arrossegar de banda
// a banda, o mantenir premut «Hold to shake») i a cada sacsejada surten plomes pel trau, que s'obre fins que el text queda
// a la vista. Enter el buida sencer. En copiar, una bufada de plomes que es tornen flocs. Les regles són teulades: quan
// s'encenen, s'hi posa la neu a sobre, a tres graons. Càmera "feather".
(() => {
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const zum = (p) => { try { if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return; navigator.vibrate && navigator.vibrate(p); } catch {} };
  const stage = document.getElementById("stage");

  // ---------- el poble ----------
  const cv = document.createElement("canvas");
  cv.id = "town"; cv.setAttribute("aria-hidden", "true");
  document.body.prepend(cv);
  const cx = cv.getContext("2d");
  const fons = document.createElement("canvas"), fx = fons.getContext("2d"); // el poble, repintat només quan canvia la neu
  let W, H, dpr, mobil, u, base, ampit, cases = [], fanals = [], torre, flocs = [], pintatN = -1;
  let llavor = 1;
  const rnd = () => (llavor = (llavor * 16807) % 2147483647) / 2147483647;
  const mix = (a, b, t) => {
    const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
    const c = (s) => Math.round(((pa >> s) & 255) + (((pb >> s) & 255) - ((pa >> s) & 255)) * t);
    return `rgb(${c(16)},${c(8)},${c(0)})`;
  };

  const fesPoble = () => {
    llavor = 11; cases = []; fanals = [];
    u = Math.max(W, H) / 100;
    base = H * (mobil ? .8 : .76); ampit = H * (mobil ? .9 : .88);
    torre = { x: W * (mobil ? .2 : .14), w: u * (mobil ? 4.6 : 3), top: H * (mobil ? .5 : .38) };
    for (const fila of [0, 1]) { // 0 = la de darrere, 1 = la de davant
      const esc = fila ? 1 : .7, b = fila ? base : base - H * .05;
      let x = -u * 2 - rnd() * u * 3;
      while (x < W + u * 2) {
        const w = (mobil ? 8.5 : 6) * u * esc * (.75 + rnd() * .6);
        const h = (mobil ? 6 : 4.4) * u * esc * (.7 + rnd() * .7);
        const fin = [], nf = 1 + (rnd() * 3 | 0);
        for (let i = 0; i < nf; i++) fin.push({ fx: .14 + (i + .5) / nf * .72, fy: .22 + rnd() * .38, on: rnd() < .34 });
        cases.push({ fila, esc, x, w, b, h, rh: w * (.26 + rnd() * .16), tipus: rnd() < .6 ? 0 : 1, fin, xem: rnd() < .5 ? .22 + rnd() * .56 : -1 });
        if (fila && rnd() < .5) fanals.push({ x: x + w * (.2 + rnd() * .6), y: base - h * (.18 + rnd() * .1) });
        x += w * (.9 + rnd() * .12);
      }
    }
  };

  const tam = () => {
    dpr = Math.min(2, devicePixelRatio || 1);
    W = cv.width = fons.width = Math.round(innerWidth * dpr); H = cv.height = fons.height = Math.round(innerHeight * dpr);
    cv.style.width = innerWidth + "px"; cv.style.height = innerHeight + "px";
    mobil = innerWidth < 700;
    fesPoble();
    flocs = Array.from({ length: mobil ? 70 : 140 }, () => ({
      x: Math.random() * W, y: Math.random() * H, r: .7 + Math.random() * 1.5, v: 16 + Math.random() * 26,
      a: 5 + Math.random() * 12, w: .5 + Math.random() * .8, f: Math.random() * 6.28, o: .3 + Math.random() * .6,
    }));
    pintatN = -1;
  };
  tam();

  // l'altura de la teulada en una x (per a la xemeneia)
  const cim = (c, xf) => c.tipus === 0 ? c.b - c.h - c.rh * (1 - Math.abs(xf - .5) * 2) : c.b - c.h - c.rh * .7;

  const casa = (g, c, n) => {
    const { x, w, b, h, rh, esc } = c, y = b - h;
    g.fillStyle = mix(c.fila ? "#141A2A" : "#0F1424", c.fila ? "#28324A" : "#1F283C", n);
    g.fillRect(x, y, w, h + 1);
    const ww = u * .85 * esc, wh = u * 1.25 * esc;
    for (const f of c.fin) {
      const wx = x + w * f.fx - ww / 2, wy = y + h * f.fy;
      if (f.on) { g.fillStyle = "rgba(255,170,80,.16)"; g.fillRect(wx - ww * .7, wy - wh * .45, ww * 2.4, wh * 1.9); }
      g.fillStyle = f.on ? "#FFB456" : "#0A0E1A"; g.fillRect(wx, wy, ww, wh);
      if (n > .08) { g.fillStyle = `rgba(240,245,252,${n.toFixed(3)})`; g.fillRect(wx - dpr, wy + wh, ww + 2 * dpr, n * 2.2 * dpr * esc); }
    }
    // la teulada: s'aclareix i la neu en marca les vores de dalt
    const forma = () => {
      g.beginPath();
      if (c.tipus === 0) { g.moveTo(x - w * .03, y); g.lineTo(x + w / 2, y - rh); g.lineTo(x + w * 1.03, y); }
      else { g.moveTo(x - w * .04, y); g.lineTo(x + w * .14, y - rh * .7); g.lineTo(x + w * .86, y - rh * .7); g.lineTo(x + w * 1.04, y); }
    };
    if (c.xem >= 0) { // la xemeneia, darrere la teulada
      const xc = x + w * c.xem, yc = cim(c, c.xem), cw = w * .09, ch = rh * .55;
      g.fillStyle = mix("#121726", "#26304A", n); g.fillRect(xc - cw / 2, yc - ch, cw, ch + rh * .2);
      if (n > .02) { g.fillStyle = `rgba(244,248,253,${Math.min(1, n * 1.3).toFixed(3)})`; g.fillRect(xc - cw / 2 - dpr, yc - ch - n * 3 * dpr * esc, cw + 2 * dpr, n * 3 * dpr * esc); }
    }
    g.fillStyle = mix(c.fila ? "#3A2622" : "#2A1D22", "#D9E2EE", n * (c.fila ? .9 : .8));
    forma(); g.closePath(); g.fill();
    if (n > .02) {
      g.strokeStyle = `rgba(244,248,253,${Math.min(1, n * 1.4).toFixed(3)})`;
      g.lineWidth = (1 + n * 3.2) * dpr * esc; g.lineJoin = "round"; g.lineCap = "round";
      forma(); g.stroke();
    }
  };

  const pintaFons = (n) => {
    const g = fx;
    // el cel: de nit, i a baix el reflex càlid dels fanals, que creix amb la neu
    let gr = g.createLinearGradient(0, 0, 0, base);
    gr.addColorStop(0, "#04070F"); gr.addColorStop(1, mix("#142038", "#2A3550", n * .6));
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    gr = g.createLinearGradient(0, base - H * .28, 0, base);
    gr.addColorStop(0, "rgba(255,170,100,0)"); gr.addColorStop(1, `rgba(255,170,100,${(.05 + .08 * n).toFixed(3)})`);
    g.fillStyle = gr; g.fillRect(0, base - H * .28, W, H * .28);
    // núvols baixos
    g.fillStyle = "rgba(70,86,120,.16)";
    for (const [a, b2, rx, ry] of [[.18, .12, .34, .05], [.62, .08, .4, .04], [.85, .2, .3, .045], [.4, .24, .36, .035]]) {
      g.beginPath(); g.ellipse(W * a, H * b2, W * rx, H * ry, 0, 0, 6.283); g.fill();
    }
    // el campanar, darrere de tot
    const { x: tx, w: tw, top } = torre, tb = base - H * .05;
    g.fillStyle = mix("#121828", "#2A344C", n); g.fillRect(tx - tw / 2, top, tw, tb - top);
    g.fillStyle = "#070A14";
    g.beginPath(); g.moveTo(tx - tw * .26, top + tw * 1.1); g.lineTo(tx - tw * .26, top + tw * .5); g.arc(tx, top + tw * .5, tw * .26, Math.PI, 0); g.lineTo(tx + tw * .26, top + tw * 1.1); g.closePath(); g.fill();
    g.fillStyle = mix("#2A1D22", "#D9E2EE", n * .85);
    g.beginPath(); g.moveTo(tx - tw * .62, top); g.lineTo(tx, top - tw * .9); g.lineTo(tx + tw * .62, top); g.closePath(); g.fill();
    if (n > .02) {
      g.strokeStyle = `rgba(244,248,253,${Math.min(1, n * 1.4).toFixed(3)})`; g.lineWidth = (1 + n * 2.6) * dpr; g.lineJoin = "round";
      g.beginPath(); g.moveTo(tx - tw * .62, top); g.lineTo(tx, top - tw * .9); g.lineTo(tx + tw * .62, top); g.stroke();
      g.fillStyle = `rgba(244,248,253,${n.toFixed(3)})`; g.fillRect(tx - tw * .5, top + tw * 1.1, tw, n * 2.5 * dpr);
    }
    for (const c of cases) if (!c.fila) casa(g, c, n);
    // el carrer, entre les cases i l'ampit
    g.fillStyle = mix("#0B101D", "#9FAABD", n * .8); g.fillRect(0, base, W, ampit - base);
    for (const c of cases) if (c.fila) casa(g, c, n);
    // els fanals: com més neu, més llum rebota
    for (const f of fanals) {
      const r = u * (2.6 + 1.8 * n);
      gr = g.createRadialGradient(f.x, f.y, 0, f.x, f.y, r);
      gr.addColorStop(0, `rgba(255,190,110,${(.55 + .2 * n).toFixed(3)})`); gr.addColorStop(1, "rgba(255,170,90,0)");
      g.fillStyle = gr; g.fillRect(f.x - r, f.y - r, r * 2, r * 2);
      g.fillStyle = "#FFD9A0"; g.beginPath(); g.arc(f.x, f.y, u * .32, 0, 6.283); g.fill();
    }
    // l'ampit emblanquinat del terrat, i la neu que s'hi posa a sobre
    gr = g.createLinearGradient(0, ampit, 0, H);
    gr.addColorStop(0, mix("#5B6577", "#BCC5D3", n * .6)); gr.addColorStop(1, mix("#2E3544", "#7E889A", n * .6));
    g.fillStyle = gr; g.fillRect(0, ampit, W, H - ampit);
    g.fillStyle = mix("#7A8496", "#D6DDE8", n * .6); g.fillRect(0, ampit, W, u * .5);
    if (n > .02) {
      const gruix = n * u * 1.1;
      g.fillStyle = "#F2F6FB";
      g.beginPath(); g.moveTo(0, ampit + u * .2);
      for (let i = 0; i <= 24; i++) { const xx = i / 24 * W; g.lineTo(xx, ampit - gruix * (.75 + .25 * Math.sin(i * 1.7))); }
      g.lineTo(W, ampit + u * .2); g.closePath(); g.fill();
    }
  };

  // ---------- les plomes que es tornen neu ----------
  const caient = [];
  const bufada = (x, y, n) => {
    if (quieto) return;
    for (let i = 0; i < n; i++) {
      const y0 = y - Math.random() * 40 * dpr;
      caient.push({
        x: x + (Math.random() - .5) * 70 * dpr, y: y0, v: 60 + Math.random() * 50, a: 14 + Math.random() * 22, w: 2 + Math.random() * 1.4,
        ph: Math.random() * 6.28, s: .8 + Math.random() * .6, m: 0,
        gir: y0 + (base - y0) * (.35 + Math.random() * .25), fi: base - H * .03 + Math.random() * (ampit - base),
      });
    }
    if (caient.length > 220) caient.splice(0, caient.length - 220);
  };

  let p = 0, objP = 0, ultim = 0, temps = 0;
  const pinta = (t) => {
    const dt = quieto ? 0 : Math.min(50, t - (ultim || t)); ultim = t; temps += dt / 1000;
    p += (objP - p) * (quieto ? 1 : Math.min(1, dt / 1400));
    if (Math.abs(p - pintatN) > .004) { pintaFons(p); pintatN = p; }
    cx.clearRect(0, 0, W, H); cx.drawImage(fons, 0, 0);
    // la nevada de fons: com més avançat, més espessa
    const quants = Math.round(flocs.length * (.1 + .9 * p));
    cx.fillStyle = "#F0F5FC";
    for (let i = 0; i < quants; i++) {
      const f = flocs[i];
      f.y += f.v * dt / 1000 * dpr;
      if (f.y > H) { f.y = -4 * dpr; f.x = Math.random() * W; }
      cx.globalAlpha = f.o; cx.beginPath(); cx.arc(f.x + Math.sin(temps * f.w + f.f) * f.a * dpr, f.y, f.r * dpr, 0, 6.283); cx.fill();
    }
    // les plomes: cauen en arcs de pèndol i a mig camí es tornen flocs
    for (let i = caient.length - 1; i >= 0; i--) {
      const q = caient[i];
      q.y += q.v * (1 - .3 * q.m) * dt / 1000 * dpr; q.ph += dt / 1000 * q.w;
      if (q.y > q.gir) q.m = Math.min(1, q.m + dt / 380);
      if (q.y > q.fi) { caient.splice(i, 1); continue; }
      const rot = Math.cos(q.ph) * .9, k = dpr * q.s;
      cx.save(); cx.translate(q.x + Math.sin(q.ph) * q.a * dpr, q.y); cx.rotate(rot);
      if (q.m < 1) {
        cx.globalAlpha = 1 - q.m;
        cx.fillStyle = "#F2F5FA"; cx.beginPath(); cx.ellipse(0, 0, 1.7 * k, 5.6 * k, 0, 0, 6.283); cx.fill();
        cx.strokeStyle = "rgba(150,160,182,.85)"; cx.lineWidth = .7 * dpr;
        cx.beginPath(); cx.moveTo(0, -5.4 * k); cx.lineTo(0, 7.2 * k); cx.stroke();
      }
      if (q.m > 0) {
        cx.globalAlpha = q.m; cx.rotate(-rot + q.ph * .3);
        cx.strokeStyle = "#F4F8FD"; cx.lineWidth = 1.1 * dpr; cx.lineCap = "round";
        const r = 3.4 * k; cx.beginPath();
        for (let j = 0; j < 3; j++) { const a = j * Math.PI / 3; cx.moveTo(-Math.cos(a) * r, -Math.sin(a) * r); cx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
        cx.stroke();
      }
      cx.restore();
    }
    cx.globalAlpha = 1;
  };
  const bucle = (t) => { requestAnimationFrame(bucle); pinta(t); };
  if (quieto) { p = objP = 1; pinta(0); } else requestAnimationFrame(bucle);
  addEventListener("resize", () => { tam(); if (quieto) pinta(0); });

  let vist = false;
  addEventListener("flyview", (e) => {
    const { index, total, dir } = e.detail;
    objP = quieto ? 1 : total > 2 ? Math.min(1, index / (total - 2)) : 1;
    if (dir > 0 || !vist) setTimeout(() => bufada(W * (.2 + Math.random() * .6), -12 * dpr, mobil ? 12 : 18), vist ? 0 : 500);
    vist = true;
    if (dir) zum(dir > 0 ? [8, 30, 8] : 6);
    if (quieto) pinta(0);
  });

  // tocar el cel: una bufada més, just on has tocat
  stage.addEventListener("click", (e) => {
    if (e.target.closest(".slab, button, a")) return;
    const x = e.clientX * dpr, y = e.clientY * dpr;
    if (y > base - H * .04) return;
    bufada(x, y, mobil ? 9 : 12); zum([6, 20, 6]);
  });

  // ---------- plomes de DOM: surten del coixí o del botó, cauen i es tornen flocs ----------
  const plomes = (x, y, n, ample, llarg = 1) => {
    if (quieto) return;
    for (let i = 0; i < n; i++) {
      const s = document.createElement("i"), t = 1.3 + Math.random() * .8;
      s.className = "pluma"; s.setAttribute("aria-hidden", "true");
      s.style.left = (x + (Math.random() - .5) * ample).toFixed(0) + "px"; s.style.top = (y + (Math.random() - .5) * 10).toFixed(0) + "px";
      s.style.setProperty("--dx", ((Math.random() - .5) * 70).toFixed(0) + "px");
      s.style.setProperty("--dy", ((120 + Math.random() * 160) * llarg).toFixed(0) + "px");
      s.style.setProperty("--r", (20 + Math.random() * 40).toFixed(0) + "deg");
      s.style.setProperty("--t", t.toFixed(2) + "s"); s.style.setProperty("--d", (i * .035).toFixed(2) + "s");
      document.body.appendChild(s); setTimeout(() => s.remove(), (t + i * .035) * 1000 + 200);
    }
  };

  // ---------- cada prompt és dins del coixí fins que el sacseges ----------
  const vacia = (caixa) => {
    if (caixa.classList.contains("buit")) return;
    const f = caixa.querySelector(".funda");
    if (f) { const b = caixa.getBoundingClientRect(); plomes(b.left + b.width / 2, b.top + b.height / 2, 10, b.width * .4); }
    caixa.classList.add("buit"); caixa.classList.remove("grab", "sac"); caixa.style.transform = "";
    f?.remove(); caixa.querySelector(".trau")?.remove();
  };
  document.querySelectorAll(".code").forEach((code) => {
    const caixa = document.createElement("div");
    caixa.className = "pillow";
    code.replaceWith(caixa); caixa.appendChild(code);
    if (quieto) { caixa.classList.add("buit"); return; }
    caixa.insertAdjacentHTML("beforeend", `<div class="funda" data-nofly role="button" tabindex="0" aria-label="Shake the prompt out of the pillow: drag it side to side, or hold the button"><p class="cue">Shake it out</p><p class="cue sub">drag it side to side</p><i class="hold" aria-hidden="true">Hold to shake</i></div><i class="trau" aria-hidden="true"></i>`);
    const funda = caixa.querySelector(".funda"), hold = funda.querySelector(".hold"), trau = caixa.querySelector(".trau");
    let cops = 0, lx = null, sentit = 0, tram = 0, d = 0, rellotge = 0;
    const atura = () => { clearInterval(rellotge); rellotge = 0; };
    const sacseja = () => {
      if (caixa.classList.contains("buit")) return;
      cops++;
      const o = Math.min(1, cops / 6);
      caixa.style.setProperty("--rx", (7 + 61 * o).toFixed(1) + "%");
      caixa.style.setProperty("--ry", (5 + 65 * o).toFixed(1) + "%");
      if (o > .55) trau.style.opacity = "0";
      const b = caixa.getBoundingClientRect();
      plomes(b.left + b.width / 2, b.top + b.height / 2, 5 + (cops % 2), b.width * (.08 + .3 * o));
      zum(12);
      if (cops >= 6) setTimeout(() => { vacia(caixa); zum([8, 30, 8]); }, 140);
    };
    const sac = () => {
      if (caixa.classList.contains("buit")) return atura();
      caixa.classList.remove("sac"); void caixa.offsetWidth; caixa.classList.add("sac"); sacseja();
    };
    funda.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      try { funda.setPointerCapture(e.pointerId); } catch {}
      caixa.classList.add("grab");
      if (e.target === hold) { sac(); atura(); rellotge = setInterval(sac, 260); return; }
      lx = e.clientX; sentit = 0; tram = 0; d = 0;
    });
    funda.addEventListener("pointermove", (e) => {
      if (lx === null) return;
      const dx = e.clientX - lx; lx = e.clientX;
      if (!dx) return;
      d = Math.max(-24, Math.min(24, d + dx * .6));
      caixa.style.transform = `translateX(${d.toFixed(1)}px) rotate(${(d * .05).toFixed(2)}deg)`;
      const s = Math.sign(dx);
      if (s !== sentit) { if (Math.abs(tram) >= 26) sacseja(); sentit = s; tram = 0; }
      tram += dx;
    });
    const deixa = () => {
      if (lx !== null && Math.abs(tram) >= 26) sacseja();
      lx = null; atura(); caixa.classList.remove("grab"); caixa.style.transform = "";
    };
    funda.addEventListener("pointerup", deixa); funda.addEventListener("pointercancel", deixa); funda.addEventListener("lostpointercapture", deixa);
    funda.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      e.preventDefault(); vacia(caixa); zum([8, 30, 8]);
    });
    // el botó de copiar sempre copia, i de pas buida el coixí
    caixa.parentElement.querySelector(".cp")?.addEventListener("click", () => vacia(caixa));
  });

  // en copiar: una bufada de plomes que surt del botó i es torna neu
  document.querySelectorAll(".cp[data-copy]").forEach((b) => b.addEventListener("click", () => {
    const r = b.getBoundingClientRect();
    plomes(r.left + r.width / 2, r.top + r.height / 2, 12, r.width * .6, .8);
    zum(14);
  }));

  // ---------- regles: teulades que, en encendre's, s'enneven a tres graons ----------
  const regles = [...document.querySelectorAll(".slab.rule")];
  regles.forEach((s) => {
    s.insertAdjacentHTML("afterbegin", `<i class="nevada" aria-hidden="true"></i>`);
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
