// RENTAL (reel106) — "It's a rental." El fons és la nit de la pel·lícula i, a mesura que s'avança, es fa l'endemà; un rellotge
// sense números va de les 11:48 a les 12:00. Cada prompt va tapat per un tiquet d'aparcacotxes: tres cops avall a l'encenedor,
// salten espurnes, s'encén i el tiquet es crema de baix a dalt. Copiar hi deixa caure una sabata de vidre. Les regles són
// clauers penjats que es gronxen. Tocar la paret fa espurnes.
(() => {
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const vibra = (p) => { try { navigator.vibrate && navigator.vibrate(p); } catch {} };
  const TA = "#FF7A1A"; // carabassa, l'únic accent

  // ---------- sons curts (només després d'un gest) ----------
  let ac = null;
  const AC = () => (ac = ac || new (window.AudioContext || window.webkitAudioContext)());
  const soroll = (dur, tall, fort, tipus = "bandpass") => {
    try {
      const a = AC(), n = Math.floor(a.sampleRate * dur), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2);
      const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
      s.buffer = b; f.type = tipus; f.frequency.value = tall; g.gain.value = fort;
      s.connect(f).connect(g).connect(a.destination); s.start();
    } catch {}
  };
  const to = (hz, dur, fort, ret = 0) => {
    try {
      const a = AC(), o = a.createOscillator(), g = a.createGain(), t = a.currentTime + ret;
      o.frequency.value = hz; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(fort, t + .005);
      g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + .02);
    } catch {}
  };
  const roda = () => { soroll(.06, 5200, .28, "highpass"); soroll(.03, 1800, .2); };
  const encen = () => { soroll(.5, 900, .35, "lowpass"); soroll(.18, 3000, .12); };
  const vidre = () => { to(2637, .5, .12); to(3951, .35, .07, .01); to(5274, .22, .04, .02); };
  const clauer = () => { to(3100, .18, .05); to(3700, .14, .04, .07); to(2900, .16, .04, .13); };
  const campana = (k) => { for (let i = 0; i < k; i++) { to(392, 1.6, .1, i * .55); to(784, 1, .03, i * .55); } };

  // ---------- la nit, el matí i el rellotge ----------
  const fons = document.createElement("div");
  fons.id = "nit"; fons.setAttribute("aria-hidden", "true");
  const marques = Array.from({ length: 12 }, (_, k) => `<line x1="50" y1="${k % 3 ? 9 : 7}" x2="50" y2="${k % 3 ? 15 : 18}" transform="rotate(${k * 30} 50 50)"/>`).join("");
  fons.innerHTML = `<div class="a"></div><div class="b"></div><div class="vel"></div><canvas></canvas>
    <svg class="rell" viewBox="0 0 100 100"><circle cx="50" cy="50" r="46"/><g class="m">${marques}</g>
    <line class="h" x1="50" y1="50" x2="50" y2="27"/><line class="mi" x1="50" y1="50" x2="50" y2="14"/><circle class="c" cx="50" cy="50" r="3"/></svg>`;
  document.body.prepend(fons);
  const dia = fons.querySelector(".b"), hh = fons.querySelector(".h"), mm = fons.querySelector(".mi");
  let tocat = false, darrer = -1;
  const hora = (u) => { // u 0..1 → de les 11:48 a les 12:00
    const min = 48 + 12 * u;
    mm.setAttribute("transform", `rotate(${min * 6} 50 50)`);
    hh.setAttribute("transform", `rotate(${330 + min * .5} 50 50)`);
  };
  hora(0);
  addEventListener("flyview", (e) => {
    const { index = 0, total = 1 } = e.detail || {}, u = total > 1 ? index / (total - 1) : 0;
    dia.style.opacity = u.toFixed(3); hora(u);
    if (u >= 1 && darrer !== index && tocat && !quieto) campana(3);
    darrer = index;
  });
  addEventListener("pointerdown", () => { tocat = true; }, { capture: true, once: true });

  // espurnes a la paret
  const cv = fons.querySelector("canvas"), cx = cv.getContext("2d");
  let W = 1, H = 1; const sp = [];
  const mida = () => {
    W = innerWidth; H = innerHeight; const d = Math.min(2, devicePixelRatio || 1);
    cv.width = W * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0);
  };
  mida(); addEventListener("resize", mida);
  const espurnes = (llista, x, y, n, forca = 1) => {
    for (let k = 0; k < n; k++) {
      const a = -Math.PI / 2 + (Math.random() - .5) * 2.6, v = (120 + Math.random() * 260) * forca;
      llista.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, d: .35 + Math.random() * .45 });
    }
  };
  const mouEspurnes = (llista, c, dt) => {
    for (let k = llista.length - 1; k >= 0; k--) {
      const p = llista[k]; p.t += dt; if (p.t > p.d) { llista.splice(k, 1); continue; }
      const px = p.x, py = p.y; p.vy += 900 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      const u = 1 - p.t / p.d; c.strokeStyle = `rgba(255,${150 + 90 * u | 0},${60 * u | 0},${u})`; c.lineWidth = 1.6;
      c.beginPath(); c.moveTo(px, py); c.lineTo(p.x, p.y); c.stroke();
    }
  };
  let viuParet = false, ultP = 0;
  const paret = (t) => {
    const dt = Math.min(.05, (t - ultP) / 1000 || .016); ultP = t;
    cx.clearRect(0, 0, W, H); mouEspurnes(sp, cx, dt);
    if (sp.length) requestAnimationFrame(paret); else viuParet = false;
  };
  let baix = null;
  addEventListener("pointerdown", (e) => {
    baix = e.target.closest && e.target.closest(".slab.on, button, a, nav, header") ? null : { x: e.clientX, y: e.clientY, t: performance.now() };
  });
  addEventListener("pointerup", (e) => {
    if (quieto || !baix || Math.hypot(e.clientX - baix.x, e.clientY - baix.y) > 10 || performance.now() - baix.t > 450) return;
    espurnes(sp, baix.x, baix.y, 16); roda(); vibra(10);
    if (!viuParet) { viuParet = true; ultP = performance.now(); requestAnimationFrame(paret); }
  });

  // ---------- el tiquet ----------
  const FONT = getComputedStyle(document.body).fontFamily || "sans-serif";
  const soroll2 = (x, y) => Math.sin(x * .021 + Math.sin(y * .013) * 2.1) * .5 + Math.sin(y * .034 + x * .011) * .3 + Math.sin((x + y) * .061) * .2;
  document.querySelectorAll(".slab .code").forEach((pre, n) => {
    const box = document.createElement("div");
    box.className = "tbox";
    pre.before(box); box.append(pre);
    box.insertAdjacentHTML("beforeend", `<div class="tapa" data-nofly><canvas></canvas><div class="diu" aria-live="polite"></div><button type="button" class="salta">Skip</button></div>`);
    const tapa = box.querySelector(".tapa"), c = tapa.querySelector("canvas"), x = c.getContext("2d"), diu = box.querySelector(".diu");
    const REPOS = "Swipe down on the lighter.";
    diu.textContent = REPOS;
    const num = String(1180 + n * 7).padStart(4, "0");
    let w = 0, h = 0, d = 1, pap = null, cops = 0, dit = null, cremant = false, obert = false, p = 0, viu = false, ult = 0;
    const llum = [], rx = () => w / 2, ry = () => h - 50;

    const tiquet = () => { // el paper, en una tela a part
      pap = document.createElement("canvas"); pap.width = w * d; pap.height = h * d;
      const g = pap.getContext("2d"); g.setTransform(d, 0, 0, d, 0, 0);
      g.fillStyle = "#0B1226"; g.fillRect(0, 0, w, h);
      const tw = Math.min(w - 40, 300), th = Math.max(120, Math.min(h - 140, 420)), tx = (w - tw) / 2, ty = Math.max(12, (h - 126 - th) / 2);
      const hh = Math.min(54, th * .2);
      g.fillStyle = "#F1EAD8"; g.fillRect(tx, ty, tw, th);
      g.fillStyle = TA; g.fillRect(tx, ty, tw, hh);
      g.fillStyle = "#0B1226"; g.textAlign = "center"; g.textBaseline = "middle";
      g.font = `900 ${Math.round(hh * .48)}px ${FONT}`; g.fillText("VALET", w / 2, ty + hh / 2);
      g.font = `700 ${th > 260 ? 12 : 10}px ${FONT}`; g.fillStyle = "#4A4640"; g.fillText("CLAIM TICKET", w / 2, ty + hh + th * .08);
      g.font = `900 ${Math.round(Math.min(64, th * .2, tw * .22))}px ${FONT}`; g.fillStyle = "#0B1226"; g.fillText(num, w / 2, ty + th * .4);
      const pl = ty + th * .6;
      g.strokeStyle = "#9A9286"; g.lineWidth = 1; g.setLineDash([5, 5]); g.beginPath(); g.moveTo(tx + 12, pl); g.lineTo(tx + tw - 12, pl); g.stroke(); g.setLineDash([]);
      g.fillStyle = "#0B1226"; [tx, tx + tw].forEach((cxp) => { g.beginPath(); g.arc(cxp, pl, 9, 0, 7); g.fill(); });
      if (th > 280) {
        g.font = `700 13px ${FONT}`; g.fillStyle = "#4A4640";
        g.fillText("Back by midnight.", w / 2, pl + th * .1);
        g.fillText("It's a rental.", w / 2, pl + th * .1 + 20);
      }
      g.font = `900 ${Math.round(Math.min(34, th * .12))}px ${FONT}`; g.fillStyle = TA; g.fillText(num, w / 2, ty + th - th * .1);
      g.textBaseline = "alphabetic";
      // l'encenedor: la roda d'esmeril
      const X = rx(), Y = ry();
      g.fillStyle = "#3A4155"; g.fillRect(X - 46, Y + 14, 92, 60);
      g.fillStyle = "#59617A"; g.fillRect(X - 46, Y + 14, 92, 5);
      g.fillStyle = "#2A2F3D"; g.beginPath(); g.arc(X, Y, 16, 0, 7); g.fill();
      g.strokeStyle = "#8C94AA"; g.lineWidth = 1.2;
      for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2; g.beginPath(); g.moveTo(X + Math.cos(a) * 10, Y + Math.sin(a) * 10); g.lineTo(X + Math.cos(a) * 16, Y + Math.sin(a) * 16); g.stroke(); }
      g.strokeStyle = "rgba(243,238,235,.55)"; g.lineWidth = 2; g.beginPath(); g.moveTo(X + 30, Y - 22); g.lineTo(X + 30, Y + 2); g.lineTo(X + 24, Y - 4); g.moveTo(X + 30, Y + 2); g.lineTo(X + 36, Y - 4); g.stroke();
    };
    const flama = (t) => {
      const X = rx(), Y = ry() - 14, s = 1 + Math.sin(t / 60) * .08, hgt = 46 * s;
      const gr = x.createRadialGradient(X, Y - hgt * .35, 2, X, Y - hgt * .35, hgt);
      gr.addColorStop(0, "rgba(255,240,190,.95)"); gr.addColorStop(.35, "rgba(255,150,40,.85)"); gr.addColorStop(1, "rgba(255,90,20,0)");
      x.fillStyle = gr; x.beginPath(); x.moveTo(X - 13, Y);
      x.quadraticCurveTo(X - 15, Y - hgt * .6, X + Math.sin(t / 90) * 4, Y - hgt);
      x.quadraticCurveTo(X + 15, Y - hgt * .6, X + 13, Y); x.closePath(); x.fill();
    };
    const pinta = (t) => {
      x.globalCompositeOperation = "source-over"; x.clearRect(0, 0, w, h);
      if (pap) x.drawImage(pap, 0, 0, w, h);
      if (p > 0) {
        const C = 6;
        x.globalCompositeOperation = "destination-out"; x.fillStyle = "#000";
        for (let yy = 0; yy < h; yy += C) for (let xx = 0; xx < w; xx += C) {
          const th = (1 - yy / h) * .82 + (soroll2(xx, yy) + 1) * .12;
          if (th < p) x.fillRect(xx, yy, C + .5, C + .5);
        }
        x.globalCompositeOperation = "source-over";
        for (let yy = 0; yy < h; yy += C) for (let xx = 0; xx < w; xx += C) {
          const th = (1 - yy / h) * .82 + (soroll2(xx, yy) + 1) * .12, e = th - p;
          if (e >= 0 && e < .045) { x.fillStyle = e < .018 ? "rgba(255,190,80,.95)" : "rgba(60,30,14,.85)"; x.fillRect(xx, yy, C + .5, C + .5); }
        }
      }
      if (cops >= 3 && p < .35) flama(t);
      mouEspurnes(llum, x, .016);
    };
    const posaMida = () => {
      const W2 = tapa.clientWidth, H2 = tapa.clientHeight; if (!W2 || !H2) return;
      if (W2 !== w || H2 !== h) {
        w = W2; h = H2; d = Math.min(2, devicePixelRatio || 1);
        c.width = w * d; c.height = h * d; x.setTransform(d, 0, 0, d, 0, 0); tiquet();
      }
      if (!obert) pinta(performance.now());
    };
    box.mida = posaMida;
    new ResizeObserver(posaMida).observe(tapa);
    if (document.fonts) document.fonts.ready.then(() => { if (w) { tiquet(); if (!obert) pinta(0); } });

    const cicle = (t) => {
      if (obert) { viu = false; return; }
      const dt = Math.min(.05, (t - ult) / 1000 || .016); ult = t;
      if (cremant) {
        p = Math.min(1.12, p + dt / (quieto ? .01 : 1.5));
        if (Math.random() < .5) espurnes(llum, Math.random() * w, h * (1 - p * .85), 1, .4);
        if (p >= 1.12) { obert = true; viu = false; box.classList.add("open"); return; }
      }
      pinta(t);
      if (cremant || llum.length || cops >= 3) requestAnimationFrame(cicle); else viu = false;
    };
    const engega = () => { if (viu || obert) return; viu = true; ult = performance.now(); requestAnimationFrame(cicle); };
    const crema = () => {
      if (cremant || obert) return;
      cops = 3; diu.textContent = ""; tapa.classList.add("fi"); encen(); vibra([15, 40, 80]);
      if (quieto) { obert = true; box.classList.add("open"); return; }
      setTimeout(() => { cremant = true; engega(); }, 450); engega();
    };
    const cop = () => {
      cops++; roda(); vibra(18);
      if (!quieto) { espurnes(llum, rx(), ry() - 10, 10 + cops * 6); engega(); }
      if (cops >= 3) crema(); else diu.textContent = cops === 1 ? "Again." : "One more.";
    };

    tapa.addEventListener("pointerdown", (e) => {
      e.stopPropagation();
      if (e.target.closest("button") || cops >= 3) return;
      dit = e.clientY; tocat = true;
      try { tapa.setPointerCapture(e.pointerId); } catch {}
      posaMida();
    });
    tapa.addEventListener("pointermove", (e) => {
      if (dit === null || cops >= 3) return;
      if (e.clientY - dit > 38) { dit = e.clientY; cop(); }
      else if (e.clientY < dit) dit = e.clientY;
    });
    const deixa = () => { dit = null; };
    ["pointerup", "pointercancel", "lostpointercapture"].forEach((t) => tapa.addEventListener(t, deixa));
    tapa.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); cop(); } });
    tapa.tabIndex = 0; tapa.setAttribute("role", "button"); tapa.setAttribute("aria-label", "Strike the lighter to burn the ticket");
    tapa.addEventListener("contextmenu", (e) => e.preventDefault());
    ["touchstart", "touchmove", "mousedown", "wheel", "click"].forEach((t) => tapa.addEventListener(t, (e) => e.stopPropagation(), { passive: true }));
    box.dona = crema;
    box.querySelector(".salta").addEventListener("click", (e) => { e.stopPropagation(); crema(); });
  });

  // copiar: si encara hi ha el tiquet, es crema sol; i hi cau una sabata de vidre
  const SABATA = `<svg viewBox="0 0 64 40" aria-hidden="true"><path d="M4 30c8-1 16-6 22-14 3-4 8-6 12-3l6 5c3 2 7 3 11 3 4 0 6 3 5 6l-1 3H30c-6 0-10 2-14 2H6c-3 0-4-1-2-2z" fill="rgba(200,225,255,.35)" stroke="rgba(235,245,255,.95)" stroke-width="1.6"/><path d="M50 30l4 9h-3l-4-9" fill="rgba(200,225,255,.5)" stroke="rgba(235,245,255,.9)" stroke-width="1.2"/><path d="M14 27c6-2 11-6 15-11" stroke="#fff" stroke-width="1.4" fill="none" opacity=".8"/></svg>`;
  document.querySelectorAll(".cp[data-copy]").forEach((b) => b.addEventListener("click", () => {
    const s = b.closest(".slab"), box = s?.querySelector(".tbox");
    if (box) box.dona();
    if (s && !s.querySelector(".sabata")) {
      s.insertAdjacentHTML("beforeend", `<span class="sabata">${SABATA}</span>`);
      setTimeout(vidre, quieto ? 0 : 420);
    } else vidre();
    vibra(25);
  }));

  // regles: clauers penjats que es gronxen
  document.querySelectorAll(".slab.rule").forEach((s) => {
    s.tabIndex = 0;
    s.insertAdjacentHTML("afterbegin", `<span class="clau" aria-hidden="true"><i></i></span>`);
    const k = s.querySelector(".clau");
    const f = () => {
      s.classList.add("tret"); k.classList.remove("gira"); void k.offsetWidth; k.classList.add("gira"); clauer(); vibra(20);
    };
    s.addEventListener("click", f);
    s.addEventListener("keydown", (e) => { if (e.key === "Enter") f(); });
  });

  // el rebut de l'aparcacotxes al final
  const fora = [...document.querySelectorAll(".stop")].find((s) => /outro/i.test(s.dataset.label || ""));
  const txt = fora && fora.querySelector(".slab p:not(.k)");
  if (txt) txt.insertAdjacentHTML("beforebegin", `<div class="rebut"><div class="h"><span>Valet receipt · It's a rental</span><span class="p">Returned 12:00</span></div><div><span>Images, Higgsfield (her face + 7)</span><span>24 cr</span></div><div><span>Images, free in Google Flow</span><span>4</span></div><div><span>Clips, 480p, 6 × 15</span><span>90 cr</span></div><div><span>Upscale to 1080p</span><span>18 cr</span></div><div><span>Music, two takes</span><span>8.44 cr</span></div><div><span>Shots in the cut</span><span>18</span></div><div><span>Running time</span><span>30.2 s</span></div><div class="tot"><span>Higgsfield credits</span><span>140.44</span></div></div>`);
})();
