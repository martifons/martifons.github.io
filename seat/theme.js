// SEAT — el fons és una sala de cinema dels anys 30 buida: la pantalla gran, el feix del projector i les butaques de
// vellut d'esquena. A la sala no hi ha mai ningú, però a la pantalla es veu la mateixa sala en blanc i negre i, a cada
// parada, un acomodador hi surt una fila més a prop; a l'última vista el té assegut al costat. Cada prompt és darrere un
// teló de vellut que s'obre amb un toc. En copiar, salten crispetes. Les regles són entrades que es tallen. Càmera "aisle".
(() => {
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const zum = (p) => { try { if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return; navigator.vibrate && navigator.vibrate(p); } catch {} };

  // ---------- l'escena ----------
  const cv = document.createElement("canvas");
  cv.id = "house"; cv.setAttribute("aria-hidden", "true");
  document.body.prepend(cv);
  const cx = cv.getContext("2d");
  let W, H, dpr, u, fons, scr, pos = 0, posObj = 0, pols = [];

  // una butaca vista d'esquena; amb to = vellut a la sala o gris a la pantalla
  const butaca = (c, x, y, w, to, vora) => {
    const h = w * .95, r = w * .3;
    c.fillStyle = to;
    c.beginPath(); c.moveTo(x - w / 2, y + h); c.lineTo(x - w / 2, y + r);
    c.quadraticCurveTo(x - w / 2, y, x - w / 2 + r, y); c.lineTo(x + w / 2 - r, y);
    c.quadraticCurveTo(x + w / 2, y, x + w / 2, y + r); c.lineTo(x + w / 2, y + h); c.closePath(); c.fill();
    c.strokeStyle = vora; c.lineWidth = Math.max(1, w * .03); c.stroke();
  };

  const tam = () => {
    dpr = Math.min(2, devicePixelRatio || 1);
    W = cv.width = Math.round(innerWidth * dpr); H = cv.height = Math.round(innerHeight * dpr);
    cv.style.width = innerWidth + "px"; cv.style.height = innerHeight + "px";
    const mobil = innerWidth < 700; u = dpr * (mobil ? .75 : 1);
    const sw = Math.min(W * (mobil ? .96 : .62), H * .98), sh = sw * .62;
    scr = { x: (W - sw) / 2, y: H * (mobil ? .09 : .07), w: sw, h: sh };
    fons = document.createElement("canvas"); fons.width = W; fons.height = H;
    const c = fons.getContext("2d");
    let g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#0B0608"); g.addColorStop(.6, "#080506"); g.addColorStop(1, "#040203");
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    // el teló recollit a banda i banda i la volta daurada de l'escenari
    for (const s of [-1, 1]) {
      const x0 = s < 0 ? scr.x - 4 * u : scr.x + sw + 4 * u, ample = 74 * u;
      for (let k = 0; k < 7; k++) {
        const x = x0 + s * ample * k / 7;
        g = c.createLinearGradient(x, 0, x + s * ample / 7, 0); g.addColorStop(0, "#5C0D14"); g.addColorStop(.5, "#8A1620"); g.addColorStop(1, "#33060B");
        c.fillStyle = g; c.fillRect(Math.min(x, x + s * ample / 7), scr.y - 26 * u, ample / 7 + 1, sh + 60 * u);
      }
    }
    c.fillStyle = "#8A1620"; c.fillRect(scr.x - 78 * u, scr.y - 40 * u, sw + 156 * u, 26 * u);
    c.fillStyle = "#4A0A10"; for (let x = scr.x - 78 * u; x < scr.x + sw + 78 * u; x += 22 * u) { c.beginPath(); c.arc(x + 11 * u, scr.y - 15 * u, 11 * u, 0, Math.PI); c.fill(); }
    c.fillStyle = "#B8893A"; c.fillRect(scr.x - 78 * u, scr.y - 42 * u, sw + 156 * u, 3 * u);
    // les files de la sala: buides sempre
    const y0 = scr.y + sh + 46 * u;
    for (let f = 0; f < 6; f++) {
      const k = f / 5, w = (26 + 88 * k * k) * u, y = y0 + (H - y0) * Math.pow(k, 1.35) * .9, n = Math.ceil(W / w / 1.12) + 2;
      for (let i = 0; i < n; i++) {
        const x = W / 2 + (i - n / 2 + .5) * w * 1.12;
        const llum = Math.max(0, 1 - Math.abs(x - W / 2) / (W * .62));
        butaca(c, x, y, w, `rgb(${Math.round(34 + 62 * llum * (1 - k * .5))},${Math.round(7 + 8 * llum)},${Math.round(11 + 12 * llum)})`, `rgba(200,215,235,${(.22 * llum * (1 - k * .4)).toFixed(3)})`);
      }
    }
    pols = Array.from({ length: mobil ? 22 : 46 }, () => ({ x: Math.random(), y: Math.random(), v: rnd(.00001, .00004), f: rnd(0, 6), r: rnd(.5, 1.5) }));
  };
  tam();

  const pinta = (t) => {
    pos += (posObj - pos) * .05;
    cx.drawImage(fons, 0, 0);
    const { x, y, w, h } = scr, batec = quieto ? 1 : .94 + .06 * Math.sin(t / 47) * Math.sin(t / 131);
    // la pantalla: la mateixa sala, en blanc i negre, vista de cara
    cx.save(); cx.beginPath(); cx.rect(x, y, w, h); cx.clip();
    let g = cx.createRadialGradient(x + w / 2, y + h * .45, 0, x + w / 2, y + h * .45, w * .62);
    g.addColorStop(0, `rgba(150,156,164,${batec})`); g.addColorStop(.7, `rgba(78,82,90,${batec})`); g.addColorStop(1, `rgba(30,32,37,${batec})`);
    cx.fillStyle = "#16181C"; cx.fillRect(x, y, w, h); cx.fillStyle = g; cx.fillRect(x, y, w, h);
    const files = 6, fila = pos * (files - 1);
    for (let f = 0; f < files; f++) {
      const k = f / (files - 1), bw = w * (.05 + .13 * k * k), by = y + h * (.2 + .56 * Math.pow(k, 1.25)), n = Math.ceil(w / bw / 1.1) + 2, to = Math.round(34 + 34 * k);
      for (let i = 0; i < n; i++) butaca(cx, x + w / 2 + (i - n / 2 + .5) * bw * 1.1, by, bw, `rgb(${to},${to + 2},${to + 6})`, "rgba(210,216,224,.16)");
      // l'acomodador: només existeix aquí, i a cada parada és una fila més a prop
      const a = Math.max(0, 1 - Math.abs(fila - f) * 1.25);
      if (a > .01) {
        const c = Math.round(n / 2), px = x + w / 2 + (c - n / 2 + 1.5) * bw * 1.1, cap = bw * .3, cy = by - bw * .12;
        cx.globalAlpha = a;
        cx.fillStyle = "#101216";
        cx.beginPath(); cx.ellipse(px, by + bw * .62, bw * .46, bw * .5, 0, Math.PI, 0); cx.lineTo(px + bw * .46, by + bw); cx.lineTo(px - bw * .46, by + bw); cx.fill();
        cx.fillStyle = "#C9CDD3"; cx.beginPath(); cx.ellipse(px, cy, cap * .74, cap * .95, 0, 0, 6.283); cx.fill();
        cx.fillStyle = "#101216"; cx.beginPath(); cx.roundRect(px - cap * .78, cy - cap * 1.5, cap * 1.56, cap * .86, cap * .14); cx.fill();
        cx.fillStyle = "#E9ECF0"; for (let b = 0; b < 3; b++) { cx.beginPath(); cx.arc(px, by + bw * (.3 + b * .16), bw * .028, 0, 6.283); cx.fill(); }
        cx.fillStyle = "rgba(16,18,22,.9)"; cx.beginPath(); cx.arc(px - cap * .26, cy, cap * .09, 0, 6.283); cx.arc(px + cap * .26, cy, cap * .09, 0, 6.283); cx.fill();
        cx.globalAlpha = 1;
      }
    }
    // gra i ratlles de la pel·lícula
    if (!quieto) {
      cx.fillStyle = "rgba(255,255,255,.1)"; for (let i = 0; i < 26; i++) cx.fillRect(x + rnd(0, w), y + rnd(0, h), dpr * rnd(1, 2), dpr * rnd(1, 2));
      cx.fillStyle = "rgba(0,0,0,.22)"; for (let i = 0; i < 14; i++) cx.fillRect(x + rnd(0, w), y + rnd(0, h), dpr * 2, dpr * 2);
      if (Math.random() < .25) { cx.fillStyle = "rgba(255,255,255,.1)"; cx.fillRect(x + rnd(0, w), y, dpr, h); }
    }
    cx.restore();
    // el feix del projector, de la vora de baix (darrere teu) cap a la pantalla
    cx.save(); cx.globalCompositeOperation = "lighter";
    const ox = W / 2, oy = H * 1.08;
    g = cx.createLinearGradient(0, oy, 0, y); g.addColorStop(0, `rgba(190,208,235,${(.2 * batec).toFixed(3)})`); g.addColorStop(1, "rgba(190,208,235,.02)");
    cx.fillStyle = g; cx.beginPath(); cx.moveTo(ox - 6 * u, oy); cx.lineTo(x, y + h); cx.lineTo(x, y); cx.lineTo(x + w, y); cx.lineTo(x + w, y + h); cx.lineTo(ox + 6 * u, oy); cx.closePath(); cx.fill();
    for (const p of pols) {
      const py = quieto ? p.y : (p.y + t * p.v) % 1, yy = y + h + (H - y - h) * (1 - py), k = (yy - y - h) / (oy - y - h), ample = w * (1 - k) / 2;
      const xx = ox + (p.x * 2 - 1) * ample + (quieto ? 0 : Math.sin(t / 1600 + p.f) * 8 * dpr);
      cx.fillStyle = `rgba(225,235,255,${(.16 + .14 * Math.sin(t / 700 + p.f)).toFixed(3)})`; cx.beginPath(); cx.arc(xx, yy, p.r * dpr, 0, 6.283); cx.fill();
    }
    cx.restore();
  };
  let vist = true;
  const bucle = (t) => { if (vist) pinta(t); requestAnimationFrame(bucle); };
  if (quieto) pinta(0); else requestAnimationFrame(bucle);
  addEventListener("resize", () => { tam(); if (quieto) pinta(0); });
  document.addEventListener("visibilitychange", () => { vist = !document.hidden; });
  addEventListener("flyview", (ev) => {
    const { index, total } = ev.detail;
    posObj = total > 1 ? index / (total - 1) : 0;
    if (posObj === 1) zum([10, 80, 30]);
    if (quieto) { pos = posObj; pinta(0); }
  });

  // ---------- cada prompt, darrere un teló de vellut ----------
  const obre = (caixa) => {
    if (caixa.classList.contains("open")) return;
    caixa.classList.add("open"); zum([8, 30, 16]);
    setTimeout(() => caixa.querySelector(".velvet")?.remove(), quieto ? 0 : 1700);
  };
  document.querySelectorAll(".code").forEach((code) => {
    const caixa = document.createElement("div");
    caixa.className = "stagebox";
    code.replaceWith(caixa); caixa.appendChild(code);
    if (quieto) { caixa.classList.add("open"); return; }
    caixa.insertAdjacentHTML("beforeend", `<div class="velvet" data-nofly role="button" tabindex="0" aria-label="Open the curtain to read the prompt"><i class="half l"></i><i class="half r"></i><i class="valance"></i><p class="cue"><b>Take your seat</b><span>tap to open the curtain</span></p></div>`);
    const v = caixa.querySelector(".velvet");
    v.addEventListener("click", () => obre(caixa));
    v.addEventListener("keydown", (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); obre(caixa); } });
    caixa.parentElement.querySelector(".cp")?.addEventListener("click", () => obre(caixa));
  });

  // ---------- en copiar: salten crispetes ----------
  document.querySelectorAll(".cp[data-copy]").forEach((b) => b.addEventListener("click", () => {
    if (quieto) return;
    const r = b.getBoundingClientRect();
    for (let i = 0; i < 16; i++) {
      const p = document.createElement("i");
      p.className = "pop"; p.setAttribute("aria-hidden", "true");
      p.style.cssText = `left:${r.left + r.width * rnd(.2, .8)}px;top:${r.top}px;--x:${rnd(-120, 120).toFixed(0)}px;--y:${rnd(-190, -80).toFixed(0)}px;--g:${rnd(-260, 260).toFixed(0)}deg;--s:${rnd(.7, 1.25).toFixed(2)};animation-delay:${(i * 22)}ms`;
      document.body.appendChild(p); setTimeout(() => p.remove(), 1500 + i * 22);
    }
    zum([4, 22, 4, 22, 4, 22, 4]);
  }));

  // ---------- regles: entrades de cinema; en arribar-hi, l'acomodador en talla la matriu ----------
  const regles = [...document.querySelectorAll(".slab.rule")];
  regles.forEach((s) => { s.insertAdjacentHTML("beforeend", `<span class="stub" aria-hidden="true">Admit one</span>`); if (quieto) s.classList.add("torn"); });
  addEventListener("flyview", (ev) => {
    regles.filter((s) => ev.detail.els.includes(s) && !s._vista)
      .forEach((s, n) => { s._vista = true; setTimeout(() => s.classList.add("torn"), (quieto ? 0 : 500) + n * 360); });
  });
})();
