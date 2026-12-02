// STARS — el fons és el mar abans de l'alba vist des de dins de la barca: un cel ple d'estrelles, el mar llis que les
// reflecteix, la borda de la barca a baix i, al fons de la barca, la pila de xarxa. A cada parada endavant s'apaga una
// franja d'estrelles, de l'horitzó cap amunt, i cada estrella que s'apaga cau a la xarxa; el cel s'aclareix cap a l'alba
// fins que no en queda cap. Tocar el cel pesca l'estrella més propera; tocar el mar hi fa una rodona.
// Cada prompt és dins d'una xarxa mullada amb estrelles enganxades: s'estira cap amunt mà sobre mà (arrossegar amunt, o
// mantenir premut «Hold to haul») i a cada estirada la xarxa puja, degota i deixa veure el text de baix a dalt. Enter la
// treu sencera. En copiar, una estrella salta del botó a la pila. Les regles són butxaques d'hule groc: quan s'encenen,
// hi entra una estrella i la butxaca brilla a través de la roba. Càmera "haul".
(() => {
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const zum = (p) => { try { if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return; navigator.vibrate && navigator.vibrate(p); } catch {} };
  const stage = document.getElementById("stage");
  // ---------- el cel, el mar i la barca ----------
  const cv = document.createElement("canvas");
  cv.id = "sky"; cv.setAttribute("aria-hidden", "true");
  document.body.prepend(cv);
  const cx = cv.getContext("2d");
  const fons = document.createElement("canvas"), fx = fons.getContext("2d"); // cel, mar i barca, repintats quan canvia l'alba
  let W, H, dpr, mobil, hor, borda, estels = [], pintatN = -1;
  let llavor = 1;
  const rnd = () => (llavor = (llavor * 16807) % 2147483647) / 2147483647;
  const hex = (a) => { const n = parseInt(a.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const mix = (a, b, t, al = 1) => {
    const pa = hex(a), pb = hex(b), c = (i) => Math.round(pa[i] + (pb[i] - pa[i]) * t);
    return `rgba(${c(0)},${c(1)},${c(2)},${al})`;
  };
  // la pila de xarxa: el centre i els radis, en píxels de canvas
  const pila = () => {
    const fill = Math.min(1, (aterrats.length) / 90);
    return { x: W * .5, y: borda + (H - borda) * .64, rx: W * (mobil ? .26 : .13) * (.75 + .25 * fill), ry: (H - borda) * (.36 + .12 * fill) };
  };
  const aterrats = []; // punts de llum dins la pila: {s, mx, my, pols}
  const tam = () => {
    dpr = Math.min(2, devicePixelRatio || 1);
    W = cv.width = fons.width = Math.round(innerWidth * dpr); H = cv.height = fons.height = Math.round(innerHeight * dpr);
    cv.style.width = innerWidth + "px"; cv.style.height = innerHeight + "px";
    mobil = innerWidth < 700;
    hor = H * (mobil ? .7 : .66); borda = H * (mobil ? .87 : .85);
    llavor = 7;
    estels = Array.from({ length: mobil ? 150 : 280 }, () => ({
      x: rnd() * W, y: Math.pow(rnd(), .9) * hor * .96, r: (.5 + rnd() * 1.2) * (rnd() < .07 ? 1.9 : 1),
      f: rnd() * 6.28, v: .5 + rnd() * 1.5, estat: 0, pres: false,
    }));
    aterrats.length = 0; caient.length = 0; pintatN = -1;
  };
  const pintaFons = (p) => {
    const g = fx;
    // el cel: de nit a l'alba; l'horitzó passa de blau fosc a préssec
    let gr = g.createLinearGradient(0, 0, 0, hor);
    gr.addColorStop(0, mix("#02050D", "#2A5A92", p));
    gr.addColorStop(.62, mix("#08122A", "#6D96C2", p));
    gr.addColorStop(1, mix("#16264A", "#F2B48A", p));
    g.fillStyle = gr; g.fillRect(0, 0, W, hor + 1);
    // una franja pàl·lida a l'horitzó, ja abans de l'alba
    gr = g.createLinearGradient(0, hor - H * .08, 0, hor);
    gr.addColorStop(0, "rgba(200,210,225,0)"); gr.addColorStop(1, `rgba(200,210,225,${(.12 + .1 * p).toFixed(3)})`);
    g.fillStyle = gr; g.fillRect(0, hor - H * .08, W, H * .08);
    // el mar: llis, més fosc com més a prop
    gr = g.createLinearGradient(0, hor, 0, borda);
    gr.addColorStop(0, mix("#101C36", "#C89A86", p * .85));
    gr.addColorStop(.35, mix("#07101F", "#4E6C92", p));
    gr.addColorStop(1, mix("#02060D", "#1C2C44", p));
    g.fillStyle = gr; g.fillRect(0, hor, W, borda - hor + H * .03);
    g.fillStyle = mix("#2A3B5C", "#FFE0C4", p, .5); g.fillRect(0, hor - dpr * .5, W, dpr * 1.2);
    // el terra de la barca, amb taulons
    const corba = H * .022;
    g.beginPath(); g.moveTo(0, borda - corba); g.quadraticCurveTo(W / 2, borda + corba, W, borda - corba); g.lineTo(W, H); g.lineTo(0, H); g.closePath();
    gr = g.createLinearGradient(0, borda, 0, H);
    gr.addColorStop(0, mix("#0E1712", "#2B3A30", p * .6)); gr.addColorStop(1, mix("#060907", "#151C17", p * .6));
    g.fillStyle = gr; g.fill();
    g.strokeStyle = "rgba(0,0,0,.35)"; g.lineWidth = dpr;
    for (let i = 1; i < 5; i++) {
      const y = borda + (H - borda) * (i / 5) + corba * .5;
      g.beginPath(); g.moveTo(0, y - corba * (1 - i / 5)); g.quadraticCurveTo(W / 2, y + corba * (1 - i / 5) * .6, W, y - corba * (1 - i / 5)); g.stroke();
    }
    // la borda: casc verd fosc i la regala blanca gastada
    g.lineCap = "round";
    g.strokeStyle = mix("#13281D", "#2E5240", p * .7); g.lineWidth = 12 * dpr;
    g.beginPath(); g.moveTo(-10, borda - corba + 8 * dpr); g.quadraticCurveTo(W / 2, borda + corba + 8 * dpr, W + 10, borda - corba + 8 * dpr); g.stroke();
    g.strokeStyle = mix("#9C9A8E", "#E9E4D6", p * .8); g.lineWidth = 4.5 * dpr;
    g.beginPath(); g.moveTo(-10, borda - corba); g.quadraticCurveTo(W / 2, borda + corba, W + 10, borda - corba); g.stroke();
  };
  // ---------- les estrelles que cauen a la xarxa ----------
  const caient = [];
  const llanca = (s, x, y) => {
    const q = pila();
    const a = Math.random() * 6.283, rr = Math.sqrt(Math.random());
    const mx = Math.cos(a) * rr * .78, my = -Math.abs(Math.sin(a)) * rr * .7 + .1;
    if (quieto || caient.length > 70) { s.estat = 2; aterrats.push({ s, mx, my, pols: 0 }); return; }
    caient.push({ s, x0: x, y0: y, mx, my, t: 0, dur: 850 + Math.random() * 650, cpx: x + (q.x - x) * .15, cpy: q.y - (q.y - y) * .45 });
  };
  const lloc = (d) => { const q = pila(); return [q.x + d.mx * q.rx, q.y + d.my * q.ry]; };
  // una estrella de fora (en copiar, en treure una xarxa) entra a la pila
  const extra = (pols = 1) => { aterrats.push({ s: null, mx: (Math.random() - .5) * 1.5, my: -Math.random() * .6 + .1, pols }); if (aterrats.length > 260) aterrats.splice(aterrats.findIndex((d) => !d.s), 1); };
  // les ones al mar quan hi toques
  const ones = [];
  let p = 0, objP = 0, ultim = 0, temps = 0;
  const ratlla = () => hor * (1 - p) * 1.02; // per sota d'aquesta altura les estrelles ja s'han apagat
  const pinta = (t) => {
    const dt = quieto ? 0 : Math.min(50, t - (ultim || t)); ultim = t; temps += dt / 1000;
    p += (objP - p) * (quieto ? 1 : Math.min(1, dt / 1600));
    if (Math.abs(p - pintatN) > .004) { pintaFons(p); pintatN = p; }
    cx.clearRect(0, 0, W, H); cx.drawImage(fons, 0, 0);
    const lin = ratlla(), banda = H * .05;
    // les estrelles del cel, i el seu reflex al mar
    for (const s of estels) {
      const viva = Math.max(0, Math.min(1, (lin - s.y) / banda));
      if (s.estat === 0 && (viva < .5 || s.pres)) { s.estat = 1; llanca(s, s.x, s.y); }
      else if (s.estat === 2 && viva > .6 && !s.pres) { // tornar enrere: l'estrella torna al cel
        s.estat = 0; const i = aterrats.findIndex((d) => d.s === s); if (i >= 0) aterrats.splice(i, 1);
      } else if (s.estat === 1 && viva > .6 && !s.pres) {
        s.estat = 0; const i = caient.findIndex((c) => c.s === s); if (i >= 0) caient.splice(i, 1);
      }
      if (s.estat !== 0) continue;
      const tw = quieto ? 1 : .72 + .28 * Math.sin(temps * s.v + s.f);
      const al = viva * tw * (1 - .35 * p), r = s.r * dpr;
      cx.fillStyle = `rgba(244,247,255,${al.toFixed(3)})`;
      cx.beginPath(); cx.arc(s.x, s.y, r, 0, 6.283); cx.fill();
      if (s.r > 1.4) { cx.fillStyle = `rgba(200,220,255,${(al * .16).toFixed(3)})`; cx.beginPath(); cx.arc(s.x, s.y, r * 4, 0, 6.283); cx.fill(); }
      const ry = hor + (hor - s.y) * .16;
      if (ry < borda - H * .03) {
        const w = r * (2.5 + Math.sin(temps * 1.3 + s.f) * 1.2);
        cx.fillStyle = `rgba(230,238,255,${(al * .3).toFixed(3)})`; cx.fillRect(s.x - w, ry, w * 2, Math.max(1, r * .6));
      }
    }
    // les ones
    for (let i = ones.length - 1; i >= 0; i--) {
      const o = ones[i]; o.t += dt / 1000;
      if (o.t > 1.6) { ones.splice(i, 1); continue; }
      const k = o.t / 1.6;
      cx.strokeStyle = `rgba(220,232,250,${(.5 * (1 - k)).toFixed(3)})`; cx.lineWidth = 1.4 * dpr;
      cx.beginPath(); cx.ellipse(o.x, o.y, (8 + 70 * k) * dpr, (2 + 14 * k) * dpr, 0, 0, 6.283); cx.stroke();
    }
    // la pila de xarxa al fons de la barca
    const q = pila(), n = aterrats.length;
    const llum = Math.min(.5, n * .006);
    if (llum > 0) {
      const gr = cx.createRadialGradient(q.x, q.y, 0, q.x, q.y, q.rx * 2.4);
      gr.addColorStop(0, `rgba(235,242,255,${llum.toFixed(3)})`); gr.addColorStop(1, "rgba(235,242,255,0)");
      cx.fillStyle = gr; cx.fillRect(q.x - q.rx * 2.4, q.y - q.rx * 2.4, q.rx * 4.8, q.rx * 4.8);
    }
    cx.save();
    cx.beginPath(); cx.ellipse(q.x, q.y, q.rx, q.ry, 0, 0, 6.283);
    const gp = cx.createRadialGradient(q.x, q.y - q.ry * .4, 0, q.x, q.y, q.rx);
    gp.addColorStop(0, "#2A251C"); gp.addColorStop(1, "#0D0B08");
    cx.fillStyle = gp; cx.fill(); cx.clip();
    cx.strokeStyle = "rgba(96,82,60,.55)"; cx.lineWidth = dpr;
    const pas = 8 * dpr; cx.beginPath();
    for (let x = q.x - q.rx - q.ry * 2; x < q.x + q.rx + q.ry * 2; x += pas) {
      cx.moveTo(x, q.y - q.ry); cx.lineTo(x + q.ry * 2, q.y + q.ry);
      cx.moveTo(x, q.y + q.ry); cx.lineTo(x + q.ry * 2, q.y - q.ry);
    }
    cx.stroke();
    cx.restore();
    for (const d of aterrats) {
      const [x, y] = lloc(d), tw = quieto ? 1 : .8 + .2 * Math.sin(temps * 2 + d.mx * 9);
      d.pols = Math.max(0, d.pols - dt / 900);
      const r = (1.6 + 2.2 * d.pols) * dpr;
      const gr = cx.createRadialGradient(x, y, 0, x, y, r * 4);
      gr.addColorStop(0, `rgba(240,246,255,${(.9 * tw).toFixed(3)})`); gr.addColorStop(.3, `rgba(210,226,255,${(.35 * tw).toFixed(3)})`); gr.addColorStop(1, "rgba(210,226,255,0)");
      cx.fillStyle = gr; cx.fillRect(x - r * 4, y - r * 4, r * 8, r * 8);
    }
    // les que cauen: una corba des del cel fins a la pila, amb cua
    for (let i = caient.length - 1; i >= 0; i--) {
      const c = caient[i]; c.t += dt;
      const [x1, y1] = lloc(c);
      const k = Math.min(1, c.t / c.dur), e = k * k, e0 = Math.max(0, k - .07) ** 2;
      const pt = (u) => [(1 - u) * (1 - u) * c.x0 + 2 * (1 - u) * u * c.cpx + u * u * x1, (1 - u) * (1 - u) * c.y0 + 2 * (1 - u) * u * c.cpy + u * u * y1];
      const [x, y] = pt(e), [xa, ya] = pt(e0);
      cx.strokeStyle = "rgba(230,240,255,.45)"; cx.lineWidth = 1.6 * dpr; cx.lineCap = "round";
      cx.beginPath(); cx.moveTo(xa, ya); cx.lineTo(x, y); cx.stroke();
      cx.fillStyle = "#F6F9FF"; cx.beginPath(); cx.arc(x, y, 1.9 * dpr, 0, 6.283); cx.fill();
      if (k >= 1) { caient.splice(i, 1); c.s.estat = 2; aterrats.push({ s: c.s, mx: c.mx, my: c.my, pols: 1 }); }
    }
  };
  tam();
  const bucle = (t) => { requestAnimationFrame(bucle); pinta(t); };
  if (quieto) pinta(0); else requestAnimationFrame(bucle);
  addEventListener("resize", () => { const pv = p; tam(); p = pv; pintatN = -1; if (quieto) pinta(0); });
  addEventListener("flyview", (e) => {
    const { index, total, dir } = e.detail;
    objP = total > 2 ? Math.min(1, index / (total - 2)) : 1;
    if (dir) zum(dir > 0 ? [10, 40, 10] : 6);
    if (quieto) pinta(0);
  });
  // tocar el cel: pesques l'estrella encesa més propera; tocar el mar: una rodona
  stage.addEventListener("click", (e) => {
    if (e.target.closest(".slab, button, a")) return;
    const x = e.clientX * dpr, y = e.clientY * dpr;
    if (y < hor) {
      const lin = ratlla(); let millor = null, dm = (mobil ? 90 : 70) * dpr;
      for (const s of estels) {
        if (s.estat !== 0 || s.y > lin - H * .03) continue;
        const d = Math.hypot(s.x - x, s.y - y); if (d < dm) { dm = d; millor = s; }
      }
      if (millor) { millor.pres = true; zum([6, 24, 6]); if (quieto) { millor.estat = 2; aterrats.push({ s: millor, mx: 0, my: 0, pols: 0 }); pinta(0); } }
    } else if (y < borda - H * .02 && !quieto) { ones.push({ x, y, t: 0 }); zum(8); }
  });
  // ---------- estrelles de DOM: salten d'un botó o d'una xarxa a la pila ----------
  const salta = (x0, y0, retard = 0) => {
    if (quieto || !Element.prototype.animate) { extra(1); return; }
    const q = pila(), hx = q.x / dpr + (Math.random() - .5) * q.rx / dpr, hy = q.y / dpr - q.ry / dpr * .3;
    const s = document.createElement("i");
    s.className = "estel"; s.setAttribute("aria-hidden", "true");
    s.style.left = x0.toFixed(0) + "px"; s.style.top = y0.toFixed(0) + "px";
    document.body.appendChild(s);
    const dx = hx - x0, dy = hy - y0;
    const a = s.animate([
      { transform: "translate(0,0) scale(.4)", opacity: 0 },
      { transform: `translate(${(dx * .12).toFixed(0)}px, ${(-50 - Math.random() * 40).toFixed(0)}px) scale(1.2)`, opacity: 1, offset: .28 },
      { transform: `translate(${dx.toFixed(0)}px, ${dy.toFixed(0)}px) scale(.55)`, opacity: .9 },
    ], { duration: 1150 + Math.random() * 350, delay: retard, easing: "cubic-bezier(.4,0,.8,1)", fill: "backwards" });
    a.onfinish = () => { s.remove(); extra(1); };
  };
  const gotes = (x, y, ample, n) => {
    if (quieto) return;
    for (let i = 0; i < n; i++) {
      const g = document.createElement("i"), t = .5 + Math.random() * .35;
      g.className = "gota"; g.setAttribute("aria-hidden", "true");
      g.style.left = (x + (Math.random() - .5) * ample).toFixed(0) + "px"; g.style.top = y.toFixed(0) + "px";
      g.style.setProperty("--t", t.toFixed(2) + "s"); g.style.setProperty("--d", (Math.random() * .12).toFixed(2) + "s");
      g.style.setProperty("--dy", (40 + Math.random() * 50).toFixed(0) + "px");
      document.body.appendChild(g); setTimeout(() => g.remove(), (t + .2) * 1000);
    }
  };
  // ---------- cada prompt és dins d'una xarxa fins que l'estires ----------
  const COPS = 5;
  const treu = (caixa) => {
    if (caixa.classList.contains("fora")) return;
    const x = caixa.querySelector(".xarxa");
    const cb = caixa.getBoundingClientRect(); // la xarxa ja pot ser fora de la caixa: les estrelles surten de la vora de dalt
    if (x) x.querySelectorAll(".pres").forEach((pr, i) => { const r = pr.getBoundingClientRect(); salta(r.left + r.width / 2, Math.max(cb.top + 10, r.top + r.height / 2), i * 90); });
    caixa.classList.add("fora"); caixa.classList.remove("grab");
    caixa.style.setProperty("--o", 1);
    setTimeout(() => x?.remove(), quieto ? 0 : 520);
  };
  document.querySelectorAll(".code").forEach((code) => {
    const caixa = document.createElement("div");
    caixa.className = "catch";
    code.replaceWith(caixa); caixa.appendChild(code);
    if (quieto) { caixa.classList.add("fora"); return; }
    let pres = "";
    for (let i = 0, n = 5 + (Math.random() * 3 | 0); i < n; i++)
      pres += `<i class="pres" style="left:${(8 + Math.random() * 84).toFixed(0)}%;top:${(34 + Math.random() * 58).toFixed(0)}%;--d:${(Math.random() * 2).toFixed(2)}s"></i>`;
    caixa.insertAdjacentHTML("beforeend", `<div class="xarxa" data-nofly role="button" tabindex="0" aria-label="Haul the prompt out of the net: drag up hand over hand, or hold the button">${pres}<i class="plom" aria-hidden="true"></i><p class="cue">Haul it in</p><p class="cue sub">Drag up, hand over hand</p><em class="hold">Hold to haul</em></div>`);
    const xarxa = caixa.querySelector(".xarxa"), hold = xarxa.querySelector(".hold");
    let cops = 0, ly = null, tram = 0, rellotge = 0;
    const atura = () => { clearInterval(rellotge); rellotge = 0; };
    const estira = () => {
      if (caixa.classList.contains("fora")) return atura();
      cops++;
      caixa.style.setProperty("--o", (cops / COPS).toFixed(3));
      caixa.style.setProperty("--m", cops);
      caixa.classList.remove("tiba"); void caixa.offsetWidth; caixa.classList.add("tiba");
      const b = caixa.getBoundingClientRect();
      gotes(b.left + b.width / 2, b.bottom - b.height * (cops / COPS), b.width * .8, 7);
      zum(12);
      if (cops >= COPS) { atura(); setTimeout(() => { treu(caixa); zum([8, 30, 8]); }, 160); }
    };
    xarxa.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      try { xarxa.setPointerCapture(e.pointerId); } catch {}
      caixa.classList.add("grab");
      if (e.target === hold) { estira(); atura(); rellotge = setInterval(estira, 300); return; }
      ly = e.clientY; tram = 0;
    });
    xarxa.addEventListener("pointermove", (e) => {
      if (ly === null) return;
      const dy = ly - e.clientY; ly = e.clientY;
      tram = Math.max(-10, tram + dy);
      xarxa.style.setProperty("--tug", Math.max(0, Math.min(16, tram * .5)).toFixed(1) + "px");
      if (tram >= 34) { estira(); tram = 0; }
    });
    const deixa = () => { ly = null; tram = 0; atura(); caixa.classList.remove("grab"); xarxa.style.removeProperty("--tug"); };
    xarxa.addEventListener("pointerup", deixa); xarxa.addEventListener("pointercancel", deixa); xarxa.addEventListener("lostpointercapture", deixa);
    xarxa.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      e.preventDefault(); treu(caixa); zum([8, 30, 8]);
    });
    // el botó de copiar sempre copia, i de pas treu la xarxa
    document.querySelector(`.cp[data-copy="${code.id}"]`)?.addEventListener("click", () => treu(caixa));
  });
  // en copiar: una estrella salta del botó a la pila
  document.querySelectorAll(".cp[data-copy]").forEach((b) => b.addEventListener("click", () => {
    const r = b.getBoundingClientRect();
    salta(r.left + r.width / 2, r.top + r.height / 2);
    zum(14);
  }));
  // ---------- regles: butxaques d'hule; en encendre's hi entra una estrella i brillen a través de la roba ----------
  const regles = [...document.querySelectorAll(".slab.rule")];
  regles.forEach((s) => {
    s.insertAdjacentHTML("afterbegin", `<i class="butxaca" aria-hidden="true"><i class="dins"></i><i class="cau"></i></i>`);
    if (quieto) s.classList.add("lit");
    s.setAttribute("role", "button"); s.tabIndex = 0;
    s._torna = () => { if (quieto) return; s.classList.remove("lit"); void s.offsetWidth; setTimeout(() => s.classList.add("lit"), 200); zum([6, 40, 6]); };
    s.addEventListener("click", s._torna);
    s.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); s._torna(); } });
  });
  addEventListener("flyview", (e) => {
    regles.filter((s) => e.detail.els.includes(s) && !s._vista)
      .forEach((s, n) => { s._vista = true; setTimeout(() => { s.classList.add("lit"); zum([6, 40, 6]); }, (quieto ? 0 : 500) + n * 420); });
  });
})();
