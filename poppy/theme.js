// POPPY — el fons és un tronc amb molsa en un bosc gelat: l'esquerra amb gebre, la dreta al sol. La ratlla de sol avança amb
// la pàgina i la figureta de gel hi camina, s'agenolla i es fon de dalt a baix; la rosella no es mou de la seva alçada i és
// l'única cosa que queda. Tocar la molsa hi deixa entrar un raig. Cada prompt és sota una làmina de gel: s'arrossega la lupa
// amunt i avall fins al focus (punt petit i viu) i se segueix, perquè el sol es mou; si es perd, es torna a gelar. En copiar,
// una ratlla de sol creua el botó. Els títols de les regles arriben de gel i s'ensorren. Càmera "petal".
(() => {
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const suau = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  const zum = (p) => { try { if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return; navigator.vibrate && navigator.vibrate(p); } catch {} };
  const stage = document.getElementById("stage");

  // ---------- el bosc ----------
  const cv = document.createElement("canvas");
  cv.id = "glade"; cv.setAttribute("aria-hidden", "true");
  document.body.prepend(cv);
  const cx = cv.getContext("2d");
  const fig = document.createElement("canvas"), fx = fig.getContext("2d");
  let W, H, dpr, ombra, sol, terra = 0, alt = 0;
  const raigs = [];

  const escena = (clar) => {
    const c0 = document.createElement("canvas"); c0.width = W; c0.height = H;
    const c = c0.getContext("2d"), u = Math.min(W, H);
    let g = c.createLinearGradient(0, 0, 0, terra);
    if (clar) { g.addColorStop(0, "#2A3A2C"); g.addColorStop(.6, "#6E6A3C"); g.addColorStop(1, "#B8994E"); }
    else { g.addColorStop(0, "#0C1817"); g.addColorStop(.6, "#1B302E"); g.addColorStop(1, "#31504E"); }
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    // troncs desenfocats (mateixa llavor a les dues escenes)
    for (let k = 0; k < 16; k++) {
      const s = Math.abs(Math.sin(k * 12.9898) * 43758.5453) % 1, x = (k + s) / 16 * W, a = (.02 + s * .035) * u;
      g = c.createLinearGradient(x - a, 0, x + a, 0);
      const fosc = clar ? "48,40,22" : "6,14,14", v = .35 + s * .4;
      g.addColorStop(0, `rgba(${fosc},0)`); g.addColorStop(.5, `rgba(${fosc},${v})`); g.addColorStop(1, `rgba(${fosc},0)`);
      c.fillStyle = g; c.fillRect(x - a, 0, a * 2, terra);
    }
    // matolls: gebre o llum
    for (let k = 0; k < 40; k++) {
      const s = Math.abs(Math.sin(k * 78.233) * 43758.5453) % 1, s2 = Math.abs(Math.sin(k * 39.425) * 24634.6345) % 1;
      const x = s * W, y = terra - s2 * H * .2, r = (.02 + s2 * .05) * u;
      g = c.createRadialGradient(x, y, 0, x, y, r);
      const col = clar ? "255,220,120" : "150,196,196";
      g.addColorStop(0, `rgba(${col},${clar ? .22 : .13})`); g.addColorStop(1, `rgba(${col},0)`);
      c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
    }
    // el tronc caigut
    g = c.createLinearGradient(0, terra, 0, H);
    if (clar) { g.addColorStop(0, "#6A4A22"); g.addColorStop(1, "#2A1B0C"); } else { g.addColorStop(0, "#2E3836"); g.addColorStop(1, "#0D1211"); }
    c.fillStyle = g; c.fillRect(0, terra, W, H - terra);
    c.lineCap = "round";
    for (let k = 0; k < 24; k++) {
      const s = Math.abs(Math.sin(k * 5.171) * 9143.7) % 1, y = terra + 10 * dpr + s * (H - terra);
      c.strokeStyle = clar ? "rgba(30,18,6,.4)" : "rgba(0,0,0,.4)"; c.lineWidth = (1 + s * 2) * dpr;
      c.beginPath(); c.moveTo(s * W * .9, y); c.quadraticCurveTo(s * W + W * .1, y + 5 * dpr, s * W + W * .3, y - 2 * dpr); c.stroke();
    }
    // la molsa, amb gebre a l'ombra
    const n = Math.round(W / (3.2 * dpr));
    for (let k = 0; k < n; k++) {
      const s = Math.abs(Math.sin(k * 3.17) * 7351.3) % 1, s2 = Math.abs(Math.sin(k * 9.73) * 1931.7) % 1, x = k / n * W;
      const l = (4 + s * 11) * dpr, y = terra + s2 * 7 * dpr;
      c.strokeStyle = clar ? ["#9AA22E", "#C3B83A", "#7D8A28"][k % 3] : ["#5D7A78", "#8FAEAC", "#48625E"][k % 3];
      c.lineWidth = (1.4 + s2) * dpr;
      c.beginPath(); c.moveTo(x, y + 5 * dpr); c.quadraticCurveTo(x + (s - .5) * 6 * dpr, y - l * .5, x + (s2 - .5) * 12 * dpr, y - l); c.stroke();
    }
    return c0;
  };
  const tam = () => {
    dpr = Math.min(2, devicePixelRatio || 1);
    W = cv.width = Math.round(innerWidth * dpr); H = cv.height = Math.round(innerHeight * dpr);
    cv.style.width = innerWidth + "px"; cv.style.height = innerHeight + "px";
    const mobil = innerWidth < 700;
    terra = H * (mobil ? .955 : .9); alt = H * (mobil ? .12 : .34);
    ombra = escena(false); sol = escena(true);
    fig.width = Math.round(alt * 1.3); fig.height = Math.round(alt * 1.2);
    raigs.length = 0;
  };
  tam();
  addEventListener("resize", tam);

  // la figura, amb els peus a (bx, by) del llenç petit; fon 0-1 retalla de dalt a baix
  const rosella = (c, x, y, r, tija) => {
    c.strokeStyle = "#5E8A34"; c.lineWidth = Math.max(1.5, r * .22); c.lineCap = "round";
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + r * .3, y + tija * .5, x, y + tija); c.stroke();
    const g = c.createRadialGradient(x, y + r * .2, 0, x, y, r * 1.1);
    g.addColorStop(0, "#3A0B06"); g.addColorStop(.25, "#FF2A1F"); g.addColorStop(1, "#D8180C");
    c.fillStyle = g;
    for (const [dx, dy, q] of [[-.5, 0, .7], [.5, 0, .7], [0, -.25, .78]]) { c.beginPath(); c.ellipse(x + dx * r, y + dy * r, r * q, r * q * .82, 0, 0, 6.283); c.fill(); }
  };
  const mini = document.createElement("canvas"), mx = mini.getContext("2d");
  const figura = (pas, geno, fon) => {
    const w = fig.width, h = fig.height, A = alt, bx = w / 2, by = h - 2;
    fx.globalCompositeOperation = "source-over"; fx.globalAlpha = 1; fx.clearRect(0, 0, w, h);
    const baix = geno * .24 * A, maluc = by - .5 * A + baix, esp = by - .79 * A + baix, cap = by - .915 * A + baix;
    fx.save();
    const dalt = cap - .1 * A + fon * (by - cap + .12 * A);
    fx.beginPath(); fx.moveTo(0, dalt);
    for (let k = 0; k <= 10; k++) fx.lineTo(w * k / 10, dalt + (fon > 0 ? Math.sin(k * 2.1 + fon * 9) * .02 * A : 0));
    fx.lineTo(w, h); fx.lineTo(0, h); fx.closePath(); fx.clip();
    fx.lineCap = fx.lineJoin = "round"; fx.strokeStyle = fx.fillStyle = "#FFFFFF";
    const s = Math.sin(pas) * (1 - geno), q = 1 - fon * .3;
    // cames: cuixa, genoll, peu
    for (const d of [1, -1]) {
      const an = s * d * .5, x0 = bx + d * .035 * A, kx = x0 + Math.sin(an) * .25 * A + geno * .06 * A, ky = Math.min(by - .05 * A, maluc + Math.cos(an) * .25 * A);
      const px = x0 + Math.sin(an) * .42 * A * (1 - geno) - geno * .2 * A - Math.max(0, -s * d) * .04 * A, py = by - .03 * A - Math.max(0, -s * d) * .03 * A * (1 - geno);
      fx.lineWidth = .092 * A * q; fx.beginPath(); fx.moveTo(x0, maluc); fx.lineTo(kx, ky); fx.stroke();
      fx.lineWidth = .066 * A * q; fx.beginPath(); fx.moveTo(kx, ky); fx.lineTo(px, py); fx.stroke();
      fx.lineWidth = .05 * A * q; fx.beginPath(); fx.moveTo(px, py + .005 * A); fx.lineTo(px + .075 * A, py + .008 * A); fx.stroke();
    }
    // tors
    fx.beginPath(); fx.moveTo(bx - .05 * A, esp - .03 * A);
    fx.bezierCurveTo(bx - .16 * A * q, esp - .02 * A, bx - .125 * A * q, esp + .12 * A, bx - .078 * A * q, maluc - .1 * A);
    fx.quadraticCurveTo(bx - .07 * A * q, maluc, bx - .085 * A * q, maluc + .05 * A); fx.lineTo(bx + .085 * A * q, maluc + .05 * A);
    fx.quadraticCurveTo(bx + .07 * A * q, maluc, bx + .078 * A * q, maluc - .1 * A);
    fx.bezierCurveTo(bx + .125 * A * q, esp + .12 * A, bx + .16 * A * q, esp - .02 * A, bx + .05 * A, esp - .03 * A); fx.closePath(); fx.fill();
    // braços, separats del cos
    for (const d of [1, -1]) {
      const an = -s * d * .55 + d * .16, sx = bx + d * .115 * A * q, ex = sx + Math.sin(an) * .18 * A, ey = esp + .02 * A + Math.cos(an) * .18 * A;
      fx.lineWidth = .056 * A * q; fx.beginPath(); fx.moveTo(sx, esp + .015 * A); fx.lineTo(ex, ey); fx.stroke();
      fx.lineWidth = .044 * A * q; fx.beginPath(); fx.moveTo(ex, ey); fx.lineTo(ex + (Math.sin(an) * .1 - d * .015 + .03) * A, ey + .15 * A); fx.stroke();
    }
    fx.lineWidth = .055 * A; fx.beginPath(); fx.moveTo(bx, esp); fx.lineTo(bx + .005 * A, cap); fx.stroke();
    fx.beginPath(); fx.ellipse(bx + .012 * A, cap, .056 * A, .075 * A, .06, 0, 6.283); fx.fill();
    // gel: el centre deixa veure el que hi ha darrere, les vores brillen (silueta reduïda i tornada a estirar = desenfocada)
    mini.width = Math.max(4, Math.round(w / 9)); mini.height = Math.max(4, Math.round(h / 9));
    mx.drawImage(fig, 0, 0, mini.width, mini.height);
    fx.globalCompositeOperation = "destination-out"; fx.globalAlpha = .78; fx.imageSmoothingEnabled = true; fx.drawImage(mini, 0, 0, w, h); fx.globalAlpha = 1;
    fx.globalCompositeOperation = "source-atop";
    const g = fx.createLinearGradient(bx - .2 * A, 0, bx + .2 * A, 0);
    g.addColorStop(0, "rgba(120,190,205,.8)"); g.addColorStop(.5, "rgba(225,248,252,.35)"); g.addColorStop(1, "rgba(255,226,150,.85)");
    fx.fillStyle = g; fx.fillRect(0, 0, w, h);
    fx.globalCompositeOperation = "source-over";
    // bombolles i esquerdes, només on hi ha gel
    const punt = (a, b) => [bx + (a - .5) * .17 * A * q, esp + b * (by - esp - .06 * A)];
    fx.fillStyle = "rgba(255,255,255,.7)"; fx.strokeStyle = "rgba(255,255,255,.45)"; fx.lineWidth = Math.max(.6, A * .003);
    for (let k = 0; k < 26; k++) { const a = Math.abs(Math.sin(k * 7.7) * 913.7) % 1, b = Math.abs(Math.sin(k * 3.3) * 517.1) % 1, [x, y] = punt(a, b * .5); fx.beginPath(); fx.arc(x, y, (.4 + a * .9) * A * .006, 0, 6.283); fx.fill(); }
    for (let k = 0; k < 5; k++) { const a = Math.abs(Math.sin(k * 5.1) * 311.7) % 1, [x, y] = punt(a, .08 + k * .08); fx.beginPath(); fx.moveTo(x, y); fx.lineTo(x + .03 * A, y + .02 * A); fx.lineTo(x + .02 * A, y + .06 * A); fx.stroke(); }
    fx.restore();
    return by - .63 * A + baix; // alçada del pit: aquí viu la rosella
  };

  let p = 0, objP = 0, ultim = 0;
  const pinta = (t) => {
    const dt = Math.min(50, t - (ultim || t)); ultim = t;
    p += (objP - p) * (quieto ? 1 : Math.min(1, dt / 900));
    cx.drawImage(ombra, 0, 0);
    // la ratlla de sol, inclinada, entra per la dreta
    const ratlla = W * (.8 - .78 * suau(p / .72)), inc = H * .22;
    cx.save(); cx.beginPath(); cx.moveTo(ratlla + inc, 0); cx.lineTo(W, 0); cx.lineTo(W, H); cx.lineTo(ratlla, H); cx.lineTo(ratlla, terra); cx.closePath(); cx.clip();
    cx.drawImage(sol, 0, 0); cx.restore();
    cx.strokeStyle = "rgba(255,240,190,.55)"; cx.lineWidth = 2 * dpr;
    cx.beginPath(); cx.moveTo(ratlla + inc, 0); cx.lineTo(ratlla, terra); cx.lineTo(ratlla, H); cx.stroke();
    // la figura
    const mobil = innerWidth < 700, cami = suau(p / .5), geno = suau((p - .48) / .16), fon = suau((p - .62) / .36);
    const x = W * ((mobil ? .16 : .045) + (mobil ? .34 : .025) * cami), passa = cami * Math.PI * (mobil ? 6 : 4) + 1;
    if (fon > 0) {
      cx.fillStyle = `rgba(205,240,245,${(.5 * fon).toFixed(2)})`;
      cx.beginPath(); cx.ellipse(x, terra + 4 * dpr, alt * .34 * fon, alt * .06 * fon, 0, 0, 6.283); cx.fill();
      cx.strokeStyle = "rgba(255,255,255,.7)"; cx.lineWidth = dpr; cx.stroke();
    }
    const pit = figura(passa, geno, fon) - fig.height + terra;
    rosella(cx, x, pit, alt * .062, (terra - pit) * (fon > .5 ? 1 : .42 + .58 * suau(fon * 2)));
    if (fon < 1) { cx.globalAlpha = .95 * (1 - Math.max(0, fon - .9) * 10); cx.drawImage(fig, x - fig.width / 2, terra - fig.height + 2); cx.globalAlpha = 1; }
    // raigs que has deixat entrar
    for (let k = raigs.length - 1; k >= 0; k--) {
      const r = raigs[k], e = quieto ? .3 : (t - r.t0) / 2600;
      if (e > 1) { raigs.splice(k, 1); continue; }
      const a = Math.min(1, e * 6) * (1 - e), x0 = r.x + (r.y + 20 * dpr) * .45;
      const g = cx.createLinearGradient(x0, 0, r.x, r.y);
      g.addColorStop(0, `rgba(255,232,160,${(.05 * a).toFixed(3)})`); g.addColorStop(1, `rgba(255,232,160,${(.5 * a).toFixed(3)})`);
      cx.fillStyle = g; cx.beginPath(); cx.moveTo(x0 - 14 * dpr, 0); cx.lineTo(x0 + 14 * dpr, 0); cx.lineTo(r.x + r.r, r.y); cx.lineTo(r.x - r.r, r.y); cx.closePath(); cx.fill();
      const b = cx.createRadialGradient(r.x, r.y, 0, r.x, r.y, r.r * 1.5);
      b.addColorStop(0, `rgba(255,240,180,${(.85 * a).toFixed(3)})`); b.addColorStop(1, "rgba(255,220,120,0)");
      cx.fillStyle = b; cx.beginPath(); cx.ellipse(r.x, r.y, r.r * 1.5, r.r * .6, 0, 0, 6.283); cx.fill();
    }
  };
  const bucle = (t) => { requestAnimationFrame(bucle); pinta(t); };
  if (quieto) pinta(0); else requestAnimationFrame(bucle);
  addEventListener("resize", () => { if (quieto) pinta(0); });

  addEventListener("flyview", (e) => {
    const { index, total, dir } = e.detail;
    objP = total > 1 ? index / (total - 1) : 0;
    if (dir) zum(dir > 0 ? [8, 60, 8] : 6);
    if (quieto) pinta(0);
  });

  stage.addEventListener("click", (e) => {
    if (e.target.closest(".slab, button, a")) return;
    zum(10);
    raigs.push({ x: e.clientX * dpr, y: Math.max(terra, Math.min(H - 4, e.clientY * dpr)), r: rnd(26, 44) * dpr, t0: performance.now() });
    if (raigs.length > 8) raigs.shift();
    if (quieto) pinta(0);
  });

  // ---------- cada prompt, sota el gel: enfoca la lupa ----------
  document.querySelectorAll(".code").forEach((code) => {
    const caja = document.createElement("div");
    caja.className = "pane on";
    code.replaceWith(caja); caja.appendChild(code);
    caja.insertAdjacentHTML("beforeend", `<div class="icebox" data-nofly role="button" tabindex="0" aria-label="Drag the lens up and down to focus the sun, then keep it focused to melt the ice and reveal the prompt"><canvas aria-hidden="true"></canvas><p class="count">Melted <b>0</b>%</p><p class="cue">Drag the lens up or down</p><div class="meter"><i></i></div></div>`);
    const box = caja.querySelector(".icebox"), c0 = box.querySelector("canvas"), c = c0.getContext("2d");
    const num = box.querySelector(".count b"), avis = box.querySelector(".cue"), barra = box.querySelector(".meter i");
    const gel = document.createElement("canvas"), gc = gel.getContext("2d");
    let w = 0, h = 0, d = 1, ly = .16, foc = rnd(.3, .52), m = 0, fet = false, antes = 0, agafat = false, py = 0, auto = false, tocat = false, vist = "";
    const gotes = [];
    const di = (s) => { if (s !== vist) { vist = s; avis.textContent = s; } };
    const TX = .5, TY = .72;
    const focus = (t) => foc + (quieto ? 0 : Math.sin(t / 1500) * .035);
    const gelat = () => {
      gel.width = c0.width; gel.height = c0.height;
      const g = gc.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, "#D3EEF2"); g.addColorStop(.5, "#A9D3DA"); g.addColorStop(1, "#C6E7EC");
      gc.setTransform(d, 0, 0, d, 0, 0); gc.fillStyle = g; gc.fillRect(0, 0, w, h);
      gc.lineCap = "round";
      for (let k = 0; k < 13; k++) {
        let x = rnd(0, w), y = rnd(0, h), a = rnd(0, 6.283); gc.strokeStyle = `rgba(255,255,255,${rnd(.3, .75).toFixed(2)})`; gc.lineWidth = rnd(.6, 1.8);
        gc.beginPath(); gc.moveTo(x, y); for (let j = 0; j < 5; j++) { a += rnd(-.6, .6); x += Math.cos(a) * rnd(10, 34); y += Math.sin(a) * rnd(10, 34); gc.lineTo(x, y); } gc.stroke();
      }
      for (let k = 0; k < 70; k++) { gc.fillStyle = `rgba(255,255,255,${rnd(.25, .7).toFixed(2)})`; gc.beginPath(); gc.arc(rnd(0, w), rnd(0, h), rnd(.6, 2.8), 0, 6.283); gc.fill(); }
    };
    const vora = Array.from({ length: 28 }, () => rnd(.86, 1.14));
    const dibuixa = (t) => {
      if (!w) return;
      c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h);
      c.drawImage(gel, 0, 0, w, h);
      const x = TX * w, y = TY * h, err = Math.abs(ly - focus(t)), nit = Math.max(0, 1 - err / .05);
      // el forat fos, amb vora irregular
      const R = Math.hypot(Math.max(x, w - x), Math.max(y, h - y)) * 1.18 * m;
      if (R > 1) {
        const cami = () => { c.beginPath(); for (let k = 0; k <= 28; k++) { const a = k / 28 * 6.283, r = R * vora[k % 28]; k ? c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r) : c.moveTo(x + r, y); } c.closePath(); };
        c.globalCompositeOperation = "destination-out"; cami(); c.fill(); c.globalCompositeOperation = "source-over";
        cami(); c.strokeStyle = "rgba(255,255,255,.85)"; c.lineWidth = 3; c.stroke();
      }
      // el feix: del sol (dalt a la dreta) a la lupa, i de la lupa al punt
      const lx = TX * w, lyp = ly * h, rl = Math.min(34, w * .11), rp = 5 + Math.min(40, err * h * .55);
      let g = c.createLinearGradient(w, 0, lx, lyp);
      g.addColorStop(0, "rgba(255,226,130,.75)"); g.addColorStop(1, "rgba(255,236,170,.3)");
      c.fillStyle = g; c.beginPath(); c.moveTo(w - 6, -4); c.lineTo(w + 4, 40); c.lineTo(lx + rl, lyp); c.lineTo(lx - rl, lyp); c.closePath(); c.fill();
      c.fillStyle = `rgba(255,232,150,${(.28 + .4 * nit).toFixed(2)})`;
      c.beginPath(); c.moveTo(lx - rl, lyp); c.lineTo(lx + rl, lyp); c.lineTo(x + rp, y); c.lineTo(x - rp, y); c.closePath(); c.fill();
      g = c.createRadialGradient(x, y, 0, x, y, rp * 1.8);
      g.addColorStop(0, `rgba(255,255,240,${(.5 + .5 * nit).toFixed(2)})`); g.addColorStop(.5, `rgba(255,200,80,${(.3 + .6 * nit).toFixed(2)})`); g.addColorStop(1, "rgba(255,180,60,0)");
      c.fillStyle = g; c.beginPath(); c.arc(x, y, rp * 1.8, 0, 6.283); c.fill();
      // la lupa, vista de cantell
      c.fillStyle = "rgba(235,252,255,.6)"; c.strokeStyle = "#6B4A22"; c.lineWidth = 4;
      c.beginPath(); c.ellipse(lx, lyp, rl, rl * .34, 0, 0, 6.283); c.fill(); c.stroke();
      c.strokeStyle = "#B98A48"; c.lineWidth = 8; c.lineCap = "round"; c.beginPath(); c.moveTo(lx + rl + 4, lyp); c.lineTo(lx + rl + Math.min(52, w * .17), lyp + 4); c.stroke();
      c.strokeStyle = "rgba(255,255,255,.9)"; c.lineWidth = 2; c.beginPath(); c.ellipse(lx, lyp - 1, rl * .62, rl * .16, 0, 3.5, 5); c.stroke();
      if (!tocat) { c.fillStyle = "#123036"; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(lx - rl - 22, lyp + s * 18); c.lineTo(lx - rl - 30, lyp + s * 7); c.lineTo(lx - rl - 14, lyp + s * 7); c.closePath(); c.fill(); } }
      // gotes
      c.fillStyle = "rgba(240,253,255,.95)";
      for (const q of gotes) { c.beginPath(); c.ellipse(q.x, q.y, 2, 3.4, 0, 0, 6.283); c.fill(); }
      num.textContent = Math.round(Math.min(1, m) * 100); barra.style.width = (Math.min(1, m) * 100).toFixed(1) + "%";
      caja.style.setProperty("--m", Math.min(1, m).toFixed(2));
    };
    const obre = () => {
      if (fet) return; fet = true; m = 1; dibuixa(0); di("All water now");
      zum([10, 40, 10, 40, 20]);
      caja.style.removeProperty("--m"); caja.classList.remove("on"); caja.classList.add("off"); box.tabIndex = -1; box.setAttribute("aria-hidden", "true");
    };
    const munta = () => {
      w = box.clientWidth; h = box.clientHeight; if (!w || !h) return;
      d = Math.min(2, devicePixelRatio || 1); c0.width = Math.round(w * d); c0.height = Math.round(h * d);
      gelat(); dibuixa(performance.now());
    };
    const volta = (t) => {
      if (fet) return;
      requestAnimationFrame(volta);
      const dt = Math.min(50, t - (antes || t)); antes = t;
      if (!tocat && !auto) return;
      const f = focus(t);
      if (auto) ly += (f - ly) * Math.min(1, dt / 160);
      const err = Math.abs(ly - f);
      if (err < .038) {
        m += dt / 1700; di("Sharp. Follow the spot.");
        if (Math.random() < dt / 90) gotes.push({ x: TX * w + rnd(-20, 20), y: TY * h + rnd(0, 16), v: 0 });
        if (m >= 1) return obre();
      } else {
        const abans = m; m = Math.max(0, m - dt / 5200);
        di(abans > .02 && m > 0 ? "Out of focus. It's freezing again." : err < .14 ? "Close. Make the spot smaller." : "Make the spot smaller.");
      }
      for (let k = gotes.length - 1; k >= 0; k--) { const q = gotes[k]; q.v += dt * .0006; q.y += q.v * dt; if (q.y > h + 6) gotes.splice(k, 1); }
      dibuixa(t);
    };
    box.addEventListener("pointerdown", (e) => {
      if (fet) return;
      tocat = true; auto = false;
      if (quieto) { m += .5; dibuixa(0); if (m >= 1) obre(); return; }
      agafat = true; py = e.clientY; zum(6);
      try { box.setPointerCapture(e.pointerId); } catch {}
    });
    box.addEventListener("pointermove", (e) => {
      if (!agafat || fet) return;
      const r = box.getBoundingClientRect();
      ly = Math.max(.14, Math.min(.64, ly + (e.clientY - py) / (r.height || 1) * .8)); py = e.clientY;
    });
    const deixa = () => { agafat = false; };
    box.addEventListener("pointerup", deixa); box.addEventListener("pointercancel", deixa);
    box.addEventListener("keydown", (e) => {
      if (fet) return;
      if (e.key === "ArrowUp" || e.key === "ArrowDown") { e.preventDefault(); e.stopPropagation(); tocat = true; ly = Math.max(.14, Math.min(.64, ly + (e.key === "ArrowUp" ? -.015 : .015))); return; }
      if (e.key !== "Enter" && e.key !== " ") return;
      e.preventDefault(); if (quieto) return obre();
      tocat = auto = true; // amb teclat: la lupa troba el focus sola i el segueix
    });
    caja.parentElement.querySelector(".cp")?.addEventListener("click", obre);
    munta(); addEventListener("resize", munta);
    if (!w) requestAnimationFrame(munta);
    if (!quieto) requestAnimationFrame(volta);
  });

  // en copiar: la ratlla de sol creua el botó
  document.querySelectorAll(".cp[data-copy]").forEach((b) => b.addEventListener("click", () => {
    zum([6, 80, 14]);
    if (quieto) return;
    b.classList.remove("sunny"); void b.offsetWidth; b.classList.add("sunny");
    setTimeout(() => b.classList.remove("sunny"), 1000);
  }));

  // ---------- regles: el títol arriba de gel i s'ensorra ----------
  const regles = [...document.querySelectorAll(".slab.rule")];
  regles.forEach((s) => {
    const h3 = s.querySelector("h3"), text = h3.textContent;
    h3.setAttribute("aria-label", text);
    h3.innerHTML = text.split(" ").map((p) => `<span class="w" aria-hidden="true">${[...p].map((l) => `<span class="l">${l}</span>`).join("")}</span>`).join(" ") + `<i class="bud" aria-hidden="true"></i>`;
    [...h3.querySelectorAll(".l")].forEach((l, k) => { l.style.transitionDelay = (k * 55) + "ms"; });
    if (!quieto) s.classList.add("gel");
    s.setAttribute("role", "button"); s.tabIndex = 0;
    s._fon = () => { if (quieto) return; s.classList.add("gel"); void s.offsetWidth; setTimeout(() => s.classList.remove("gel"), 450); zum([6, 40, 6]); };
    s.addEventListener("click", s._fon);
    s.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); s._fon(); } });
  });
  addEventListener("flyview", (e) => {
    regles.filter((s) => e.detail.els.includes(s) && !s._vista)
      .forEach((s, n) => { s._vista = true; setTimeout(() => { s.classList.remove("gel"); zum([6, 40, 6]); }, (quieto ? 0 : 800) + n * 380); });
  });
})();
