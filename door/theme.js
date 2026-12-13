// DOOR — el fons és un camp nevat de nit amb una línia de pins i, al mig, una porta vermella sola, dreta, amb una
// corona i llum càlida que surt per sota i fa un bassal a la neu. Neva poc i lent. Cada prompt és darrere una porta
// vermella tancada: es truca (toc) i s'obre cap a dins, i la llum surt. En copiar, la llum fa un esclat càlid.
// A l'última vista, la porta del fons s'entreobre i la llum de dins omple el camp. Càmera "walk".
(() => {
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const zum = (p) => { try { if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return; navigator.vibrate && navigator.vibrate(p); } catch {} };

  // ---------- l'escena ----------
  const cv = document.createElement("canvas");
  cv.id = "field"; cv.setAttribute("aria-hidden", "true");
  document.body.prepend(cv);
  const cx = cv.getContext("2d");
  let W, H, dpr, fons, neu = [], porta = { x: 0, y: 0, w: 0, h: 0 }, obert = 0, obertObj = 0;
  const tam = () => {
    dpr = Math.min(2, devicePixelRatio || 1);
    W = cv.width = Math.round(innerWidth * dpr); H = cv.height = Math.round(innerHeight * dpr);
    cv.style.width = innerWidth + "px"; cv.style.height = innerHeight + "px";
    const mobil = innerWidth < 700, u = dpr * (mobil ? .75 : 1), horit = H * (mobil ? .58 : .62);
    fons = document.createElement("canvas"); fons.width = W; fons.height = H;
    const c = fons.getContext("2d");
    let g = c.createLinearGradient(0, 0, 0, horit);
    g.addColorStop(0, "#03060F"); g.addColorStop(1, "#13224A");
    c.fillStyle = g; c.fillRect(0, 0, W, horit);
    for (let i = 0; i < 140; i++) { c.fillStyle = `rgba(220,230,255,${rnd(.15, .6).toFixed(2)})`; c.fillRect(rnd(0, W), rnd(0, horit * .8), dpr, dpr); }
    // pins: triangles apilats, negres sobre el cel
    c.fillStyle = "#040812";
    for (let x = -20 * u; x < W + 20 * u; x += rnd(14, 30) * u) {
      const h = rnd(50, 120) * u, w = h * rnd(.32, .42);
      for (let k = 0; k < 3; k++) { const y0 = horit - h * k / 3.2; c.beginPath(); c.moveTo(x - w / 2 * (1 - k * .22), y0 + 2 * u); c.lineTo(x, y0 - h * .5); c.lineTo(x + w / 2 * (1 - k * .22), y0 + 2 * u); c.fill(); }
    }
    // el terra nevat
    g = c.createLinearGradient(0, horit, 0, H);
    g.addColorStop(0, "#5A6C92"); g.addColorStop(.3, "#3A4A70"); g.addColorStop(1, "#1A2444");
    c.fillStyle = g; c.fillRect(0, horit, W, H - horit);
    for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(200,215,245,${rnd(.03, .08).toFixed(2)})`; c.beginPath(); c.ellipse(rnd(0, W), rnd(horit, H), rnd(40, 160) * u, rnd(4, 12) * u, 0, 0, 6.283); c.fill(); }
    // la porta: on va, es pinta cada fotograma (s'obre)
    const ph = (mobil ? 150 : 190) * u, pw = ph * .44;
    porta = { x: W / 2 - pw / 2, y: horit + 26 * u - ph, w: pw, h: ph, u };
    neu = Array.from({ length: mobil ? 70 : 130 }, () => ({ x: rnd(0, W), y: rnd(0, H), r: rnd(.6, 2.2) * dpr, v: rnd(.15, .5) * dpr, f: rnd(0, 6) }));
  };
  tam();

  const pinta = (t) => {
    obert += (obertObj - obert) * .04;
    cx.drawImage(fons, 0, 0);
    const { x, y, w, h, u } = porta, llum = .55 + obert * .45, ful = Math.max(0, 1 - obert * .78);
    // bassal de llum a la neu
    let g = cx.createRadialGradient(x + w / 2, y + h, 0, x + w / 2, y + h + 40 * u, (120 + obert * 520) * u);
    g.addColorStop(0, `rgba(255,190,110,${(.55 * llum).toFixed(3)})`); g.addColorStop(1, "rgba(255,170,90,0)");
    cx.fillStyle = g; cx.beginPath(); cx.ellipse(x + w / 2, y + h + 30 * u, (90 + obert * 380) * u, (34 + obert * 90) * u, 0, 0, 6.283); cx.fill();
    // marc blanc i l'interior càlid
    cx.fillStyle = "#D9DDE6"; cx.fillRect(x - 6 * u, y - 7 * u, w + 12 * u, h + 7 * u);
    g = cx.createLinearGradient(x, y, x, y + h); g.addColorStop(0, "#F7C77E"); g.addColorStop(1, "#B8682C");
    cx.fillStyle = g; cx.fillRect(x, y, w, h);
    // el full de la porta, que gira cap a dins (s'estreny cap a l'esquerra)
    const fw = w * ful;
    cx.fillStyle = "#8E1F1A"; cx.fillRect(x, y, fw, h);
    if (fw > 8 * u) {
      cx.strokeStyle = "rgba(40,6,6,.55)"; cx.lineWidth = 2 * u;
      cx.strokeRect(x + fw * .14, y + h * .08, fw * .72, h * .36); cx.strokeRect(x + fw * .14, y + h * .52, fw * .72, h * .38);
      cx.strokeStyle = "#1E4A2A"; cx.lineWidth = 4 * u; cx.beginPath(); cx.arc(x + fw / 2, y + h * .26, Math.min(fw, w) * .17, 0, 6.283); cx.stroke();
      cx.fillStyle = "#E7B865"; cx.beginPath(); cx.arc(x + fw * .84, y + h * .56, 2.6 * u, 0, 6.283); cx.fill();
    }
    // la ratlla de llum de sota
    cx.fillStyle = `rgba(255,214,150,${(.9 * llum).toFixed(3)})`; cx.fillRect(x, y + h - 3 * u, w, 3 * u);
    // neu
    cx.fillStyle = "rgba(235,242,255,.85)";
    for (const f of neu) {
      if (!quieto) { f.y += f.v; f.x += Math.sin(t / 1600 + f.f) * .25 * dpr; if (f.y > H) { f.y = -4; f.x = rnd(0, W); } }
      cx.beginPath(); cx.arc(f.x, f.y, f.r, 0, 6.283); cx.fill();
    }
  };
  let vist = true;
  const bucle = (t) => { if (vist) pinta(t); requestAnimationFrame(bucle); };
  if (quieto) pinta(0); else requestAnimationFrame(bucle);
  addEventListener("resize", () => { tam(); if (quieto) pinta(0); });
  document.addEventListener("visibilitychange", () => { vist = !document.hidden; });
  addEventListener("flyview", (ev) => {
    const { index, total } = ev.detail;
    obertObj = total > 1 && index === total - 1 ? 1 : 0;
    if (obertObj) zum([10, 60, 10]);
    if (quieto) { obert = obertObj; pinta(0); }
  });

  // ---------- cada prompt, darrere una porta tancada: es truca i s'obre ----------
  const obre = (caixa) => {
    if (caixa.classList.contains("open")) return;
    caixa.classList.add("knock"); zum([12, 70, 12]);
    setTimeout(() => { caixa.classList.add("open"); }, quieto ? 0 : 380);
    setTimeout(() => caixa.querySelector(".leaf")?.remove(), quieto ? 0 : 1600);
  };
  document.querySelectorAll(".code").forEach((code) => {
    const caixa = document.createElement("div");
    caixa.className = "doorbox";
    code.replaceWith(caixa); caixa.appendChild(code);
    if (quieto) { caixa.classList.add("open"); return; }
    caixa.insertAdjacentHTML("beforeend", `<div class="leaf" data-nofly role="button" tabindex="0" aria-label="Knock to open the door and read the prompt"><i class="panel a"></i><i class="panel b"></i><i class="knob"></i><p class="cue">Knock</p><p class="cue sub">tap to open the door</p><i class="glow"></i></div>`);
    const leaf = caixa.querySelector(".leaf");
    leaf.addEventListener("click", () => obre(caixa));
    leaf.addEventListener("keydown", (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); obre(caixa); } });
    caixa.parentElement.querySelector(".cp")?.addEventListener("click", () => obre(caixa));
  });

  // ---------- en copiar: un esclat de llum càlida del botó ----------
  document.querySelectorAll(".cp[data-copy]").forEach((b) => b.addEventListener("click", () => {
    if (quieto) return;
    const r = b.getBoundingClientRect(), s = document.createElement("i");
    s.className = "warmth"; s.setAttribute("aria-hidden", "true");
    s.style.left = (r.left + r.width / 2) + "px"; s.style.top = (r.top + r.height / 2) + "px";
    document.body.appendChild(s); setTimeout(() => s.remove(), 1200);
    zum([6, 50, 4]);
  }));

  // ---------- regles: cada una amb la seva ratlla de llum sota; en arribar-hi, s'encén ----------
  const regles = [...document.querySelectorAll(".slab.rule")];
  regles.forEach((s) => { s.insertAdjacentHTML("beforeend", `<i class="sill" aria-hidden="true"></i>`); if (quieto) s.classList.add("lit"); });
  addEventListener("flyview", (ev) => {
    regles.filter((s) => ev.detail.els.includes(s) && !s._vista)
      .forEach((s, n) => { s._vista = true; setTimeout(() => s.classList.add("lit"), (quieto ? 0 : 400) + n * 380); });
  });
})();
