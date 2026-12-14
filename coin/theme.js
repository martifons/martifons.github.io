// COIN — el fons és un moll de fusta de nit: mar fosc, els llums del poble a l'altra banda, la barana de ferro i, al
// mig, la cabina d'endevina amb l'anell de bombetes ambre que fan una cursa lenta. Cada prompt és darrere el vidre fosc
// de la cabina: s'hi tira una moneda (toc), la moneda cau per la ranura, les bombetes corren i el vidre s'aclareix.
// En copiar, surt de la safata una targeta de la sort. A l'última vista s'encenen totes les bombetes. Càmera "chute".
(() => {
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const zum = (p) => { try { if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return; navigator.vibrate && navigator.vibrate(p); } catch {} };

  // ---------- l'escena ----------
  const cv = document.createElement("canvas");
  cv.id = "pier"; cv.setAttribute("aria-hidden", "true");
  document.body.prepend(cv);
  const cx = cv.getContext("2d");
  let W, H, dpr, fons, cab = null, bombes = [], ple = 0, pleObj = 0, onades = [];
  const tam = () => {
    dpr = Math.min(2, devicePixelRatio || 1);
    W = cv.width = Math.round(innerWidth * dpr); H = cv.height = Math.round(innerHeight * dpr);
    cv.style.width = innerWidth + "px"; cv.style.height = innerHeight + "px";
    const mobil = innerWidth < 700, u = dpr * (mobil ? .75 : 1), horit = H * (mobil ? .5 : .52);
    fons = document.createElement("canvas"); fons.width = W; fons.height = H;
    const c = fons.getContext("2d");
    // cel
    let g = c.createLinearGradient(0, 0, 0, horit);
    g.addColorStop(0, "#02040B"); g.addColorStop(1, "#0E1A36");
    c.fillStyle = g; c.fillRect(0, 0, W, horit);
    for (let i = 0; i < 110; i++) { c.fillStyle = `rgba(220,230,255,${rnd(.12, .5).toFixed(2)})`; c.fillRect(rnd(0, W), rnd(0, horit * .75), dpr, dpr); }
    // mar
    g = c.createLinearGradient(0, horit, 0, H);
    g.addColorStop(0, "#0B1430"); g.addColorStop(1, "#03060F");
    c.fillStyle = g; c.fillRect(0, horit, W, H - horit);
    // els llums del poble a l'horitzó, i el seu reflex a l'aigua
    for (let x = 0; x < W; x += rnd(3, 9) * u) {
      const y = horit - rnd(1, 7) * u, a = rnd(.35, .9);
      c.fillStyle = `rgba(255,${Math.round(rnd(170, 215))},${Math.round(rnd(110, 150))},${a.toFixed(2)})`; c.fillRect(x, y, 1.6 * u, 1.6 * u);
      c.fillStyle = `rgba(255,190,120,${(a * .12).toFixed(3)})`; c.fillRect(x, horit + rnd(2, 40) * u, 1.6 * u, rnd(6, 26) * u);
    }
    // les fustes del moll, en perspectiva
    const moll = H * (mobil ? .7 : .72);
    g = c.createLinearGradient(0, moll, 0, H);
    g.addColorStop(0, "#2A1D14"); g.addColorStop(1, "#120C08");
    c.fillStyle = g; c.fillRect(0, moll, W, H - moll);
    c.strokeStyle = "rgba(0,0,0,.45)"; c.lineWidth = 1.2 * u;
    for (let k = 0; k < 14; k++) { const y = moll + (H - moll) * Math.pow(k / 14, 1.7); c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
    // la barana de ferro
    c.fillStyle = "#06070B";
    const bar = moll - 46 * u;
    c.fillRect(0, bar, W, 4 * u); c.fillRect(0, moll - 8 * u, W, 3 * u);
    for (let x = 0; x < W; x += 22 * u) { c.fillRect(x, bar, 2.2 * u, 46 * u); c.beginPath(); c.arc(x + 1.1 * u, bar + 22 * u, 5 * u, 0, 6.283); c.lineWidth = 1.4 * u; c.strokeStyle = "#06070B"; c.stroke(); }
    // la cabina, on va (es pinta cada fotograma per les bombetes)
    const ch = (mobil ? 260 : 330) * u, cw = ch * .42;
    cab = { x: W / 2 - cw / 2, y: moll + 14 * u - ch, w: cw, h: ch, u };
    // l'anell de bombetes al voltant del vidre
    const vx = cab.x + cw * .14, vy = cab.y + ch * .12, vw = cw * .72, vh = ch * .36;
    cab.v = { x: vx, y: vy, w: vw, h: vh };
    bombes = [];
    const n = 9, m = 7;
    for (let i = 0; i < n; i++) bombes.push([vx + vw * i / (n - 1), vy]);
    for (let i = 1; i < m; i++) bombes.push([vx + vw, vy + vh * i / m]);
    for (let i = n - 1; i >= 0; i--) bombes.push([vx + vw * i / (n - 1), vy + vh]);
    for (let i = m - 1; i > 0; i--) bombes.push([vx, vy + vh * i / m]);
    onades = Array.from({ length: mobil ? 18 : 34 }, () => ({ x: rnd(0, W), y: rnd(horit + 6 * u, moll - 50 * u), l: rnd(20, 90) * u, f: rnd(0, 6) }));
  };
  tam();

  const pinta = (t) => {
    ple += (pleObj - ple) * .04;
    cx.drawImage(fons, 0, 0);
    // reflexos de les onades
    for (const o of onades) {
      const a = quieto ? .08 : .05 + .05 * Math.sin(t / 900 + o.f);
      cx.fillStyle = `rgba(180,200,255,${a.toFixed(3)})`; cx.fillRect(o.x + (quieto ? 0 : Math.sin(t / 2400 + o.f) * 8 * dpr), o.y, o.l, dpr);
    }
    const { x, y, w, h, u, v } = cab;
    // halo ambre al terra
    let g = cx.createRadialGradient(x + w / 2, y + h, 0, x + w / 2, y + h, (140 + ple * 360) * u);
    g.addColorStop(0, `rgba(255,170,80,${(.28 + ple * .3).toFixed(3)})`); g.addColorStop(1, "rgba(255,150,60,0)");
    cx.fillStyle = g; cx.fillRect(x - 500 * u, y, w + 1000 * u, h + 200 * u);
    // el moble de fusta
    g = cx.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, "#3A1E10"); g.addColorStop(.5, "#5A3019"); g.addColorStop(1, "#2C160B");
    cx.fillStyle = g; cx.fillRect(x, y, w, h);
    cx.fillStyle = "#24120A"; cx.fillRect(x - 6 * u, y - 10 * u, w + 12 * u, 12 * u); cx.fillRect(x - 6 * u, y + h * .56, w + 12 * u, 8 * u);
    cx.beginPath(); cx.moveTo(x + w * .3, y - 10 * u); cx.quadraticCurveTo(x + w / 2, y - 30 * u, x + w * .7, y - 10 * u); cx.fill();
    // l'interior: cortina vermella i la bola
    g = cx.createLinearGradient(v.x, v.y, v.x, v.y + v.h); g.addColorStop(0, "#5E0C12"); g.addColorStop(1, "#2A0508");
    cx.fillStyle = g; cx.fillRect(v.x, v.y, v.w, v.h);
    cx.fillStyle = "rgba(0,0,0,.25)"; for (let k = 1; k < 6; k++) cx.fillRect(v.x + v.w * k / 6, v.y, 1.2 * u, v.h);
    g = cx.createRadialGradient(x + w / 2, v.y + v.h * .74, 0, x + w / 2, v.y + v.h * .74, v.w * .16);
    g.addColorStop(0, "rgba(235,245,255,.9)"); g.addColorStop(1, "rgba(170,200,255,.15)");
    cx.fillStyle = g; cx.beginPath(); cx.arc(x + w / 2, v.y + v.h * .74, v.w * .13, 0, 6.283); cx.fill();
    // la ranura i la safata
    cx.fillStyle = "#B8893A"; cx.fillRect(x + w * .36, y + h * .66, w * .1, h * .05); cx.fillRect(x + w * .56, y + h * .67, w * .14, h * .04);
    cx.fillStyle = "#0A0503"; cx.fillRect(x + w * .4, y + h * .675, w * .02, h * .03);
    // les bombetes: una cursa lenta; a l'última vista, totes enceses
    const N = bombes.length, cap = quieto ? -1 : Math.floor(t / 140) % N;
    bombes.forEach(([bx, by], i) => {
      const d = cap < 0 ? 9 : Math.min((i - cap + N) % N, (cap - i + N) % N), viu = Math.max(ple, .45 + .55 * Math.max(0, 1 - d / 4));
      const r = 3.4 * u;
      g = cx.createRadialGradient(bx, by, 0, bx, by, r * 4.5);
      g.addColorStop(0, `rgba(255,196,110,${(.55 * viu).toFixed(3)})`); g.addColorStop(1, "rgba(255,160,70,0)");
      cx.fillStyle = g; cx.beginPath(); cx.arc(bx, by, r * 4.5, 0, 6.283); cx.fill();
      cx.fillStyle = `rgba(255,${Math.round(200 + 40 * viu)},${Math.round(120 + 70 * viu)},${(.5 + .5 * viu).toFixed(3)})`;
      cx.beginPath(); cx.arc(bx, by, r, 0, 6.283); cx.fill();
    });
  };
  let vist = true;
  const bucle = (t) => { if (vist) pinta(t); requestAnimationFrame(bucle); };
  if (quieto) pinta(0); else requestAnimationFrame(bucle);
  addEventListener("resize", () => { tam(); if (quieto) pinta(0); });
  document.addEventListener("visibilitychange", () => { vist = !document.hidden; });
  addEventListener("flyview", (ev) => {
    const { index, total } = ev.detail;
    pleObj = total > 1 && index === total - 1 ? 1 : 0;
    if (pleObj) zum([10, 60, 10, 60, 10]);
    if (quieto) { ple = pleObj; pinta(0); }
  });

  // ---------- cada prompt, darrere el vidre fosc: s'hi tira una moneda ----------
  const obre = (caixa) => {
    if (caixa.classList.contains("open") || caixa.classList.contains("paid")) return;
    caixa.classList.add("paid"); zum([8, 40, 8, 40, 30]);
    setTimeout(() => caixa.classList.add("open"), quieto ? 0 : 900);
    setTimeout(() => caixa.querySelector(".glass")?.remove(), quieto ? 0 : 2200);
  };
  const anell = (n) => Array.from({ length: n }, (_, i) => `<i class="bulb" style="--i:${i}"></i>`).join("");
  document.querySelectorAll(".code").forEach((code) => {
    const caixa = document.createElement("div");
    caixa.className = "boothbox";
    code.replaceWith(caixa); caixa.appendChild(code);
    if (quieto) { caixa.classList.add("open"); return; }
    caixa.insertAdjacentHTML("beforeend", `<div class="glass" data-nofly role="button" tabindex="0" aria-label="Insert a coin to light up the prompt"><span class="bulbs top">${anell(11)}</span><span class="bulbs bot">${anell(11)}</span><p class="cue">Insert coin</p><p class="cue sub">tap to drop a coin in the slot</p><i class="slot"></i><i class="coin"></i></div>`);
    const glass = caixa.querySelector(".glass");
    glass.addEventListener("click", () => obre(caixa));
    glass.addEventListener("keydown", (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); obre(caixa); } });
    caixa.parentElement.querySelector(".cp")?.addEventListener("click", () => obre(caixa));
  });

  // ---------- en copiar: de la safata surt una targeta de la sort ----------
  const sorts = [
    "A stranger will ask you for a prompt.",
    "Your next render comes out clean.",
    "Somebody is waiting behind the glass.",
    "Count the bulbs. Then count them again.",
    "You will be here a very long time.",
    "The model forgets. You don't.",
    "One coin. One more take.",
  ];
  let ns = 0;
  document.querySelectorAll(".cp[data-copy]").forEach((b) => b.addEventListener("click", () => {
    if (quieto) return;
    const r = b.getBoundingClientRect(), s = document.createElement("div");
    s.className = "fortune"; s.setAttribute("aria-hidden", "true");
    s.innerHTML = `<b>Your fortune</b><span>${sorts[ns++ % sorts.length]}</span>`;
    s.style.left = Math.min(innerWidth - 130, Math.max(130, r.left + r.width / 2)) + "px"; s.style.top = (r.top - 8) + "px";
    document.body.appendChild(s); setTimeout(() => s.remove(), 2600);
    zum([6, 40, 6]);
  }));

  // ---------- regles: targetes de la sort amb una filera de bombetes que s'encén en arribar-hi ----------
  const regles = [...document.querySelectorAll(".slab.rule")];
  regles.forEach((s) => { s.insertAdjacentHTML("beforeend", `<span class="marquee" aria-hidden="true">${anell(9)}</span>`); if (quieto) s.classList.add("lit"); });
  addEventListener("flyview", (ev) => {
    regles.filter((s) => ev.detail.els.includes(s) && !s._vista)
      .forEach((s, n) => { s._vista = true; setTimeout(() => s.classList.add("lit"), (quieto ? 0 : 400) + n * 380); });
  });
})();
