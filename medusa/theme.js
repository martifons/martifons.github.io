// MEDUSA (reel105) — "Medusa opens a gallery." El fons és la galeria de la pel·lícula: comença la nit de la inauguració i, a
// mesura que s'avança, es fa l'endemà. Una cinta de seda maragda hi serpenteja i persegueix l'últim toc; tocar la paret hi
// enganxa un punt vermell de venut. Cada prompt va tapat per un fotograma real (la cara del marxant o la mà del crític): es
// posa el dit a sobre sense moure'l i es torna marbre; si el dit es mou, recula. Quan és pedra, es trenca i cau. Copiar
// enganxa el punt vermell. Les regles es toquen i es tornen marbre gravat.
(() => {
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const vibra = (p) => { try { navigator.vibrate && navigator.vibrate(p); } catch {} };

  // ---------- sons curts (només després d'un gest) ----------
  let ac = null;
  const soroll = (dur, tall, fort, tipus = "bandpass") => {
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      const n = Math.floor(ac.sampleRate * dur), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2);
      const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
      s.buffer = b; f.type = tipus; f.frequency.value = tall; g.gain.value = fort;
      s.connect(f).connect(g).connect(ac.destination); s.start();
    } catch {}
  };
  const clic = () => soroll(.05, 3800, .22, "highpass");
  const crec = () => soroll(.04, 1500, .16);
  const trenca = () => { soroll(.45, 420, 1, "lowpass"); soroll(.3, 2400, .3); setTimeout(() => soroll(.35, 700, .4), 160); };

  // ---------- la galeria ----------
  const paret = document.createElement("div");
  paret.id = "gal"; paret.setAttribute("aria-hidden", "true");
  paret.innerHTML = `<div class="nit"></div><div class="dia"></div><div class="vel"></div><canvas></canvas>`;
  document.body.prepend(paret);
  const dia = paret.querySelector(".dia"), cv = paret.querySelector("canvas"), cx = cv.getContext("2d");
  let objectiu = null, W = 1, H = 1;
  addEventListener("flyview", (e) => {
    const { index = 0, total = 1 } = e.detail || {};
    dia.style.opacity = total > 1 ? (index / (total - 1)).toFixed(3) : 0;
  });
  const mida = () => {
    W = innerWidth; H = innerHeight;
    const d = Math.min(2, devicePixelRatio || 1);
    cv.width = W * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0);
  };
  mida(); addEventListener("resize", mida);

  // la cinta: el cap va fent vuits i la cua el segueix
  const NP = 46, pts = Array.from({ length: NP }, (_, k) => ({ x: -20 - k * 6, y: H * .3 }));
  const pinta = (t) => {
    const s = t / 1000, amp = objectiu ? 60 : 1;
    const cap = objectiu
      ? { x: objectiu.x + Math.cos(s * 1.6) * amp, y: objectiu.y + Math.sin(s * 1.6) * amp * .7 }
      : { x: W * (.5 + .52 * Math.sin(s * .31)), y: H * (.5 + .4 * Math.sin(s * .47 + 1)) };
    const dx = cap.x - pts[0].x, dy = cap.y - pts[0].y, dd = Math.hypot(dx, dy) || 1, pas = Math.min(dd, 7);
    const on = Math.sin(s * 5) * 2.4; // ondula de costat mentre avança
    pts[0].x += dx / dd * pas - dy / dd * on; pts[0].y += dy / dd * pas + dx / dd * on;
    for (let k = 1; k < NP; k++) {
      const a = pts[k - 1], b = pts[k], ex = a.x - b.x, ey = a.y - b.y, l = Math.hypot(ex, ey) || 1, L = Math.min(15, W / 34);
      if (l > L) { b.x = a.x - ex / l * L; b.y = a.y - ey / l * L; }
    }
    cx.clearRect(0, 0, W, H);
    const P = (c, f, ox) => {
      cx.strokeStyle = c; cx.lineCap = "round";
      for (let k = 1; k < NP; k++) {
        const u = k / NP;
        cx.lineWidth = Math.max(1, f * Math.sin(Math.PI * Math.min(1, .12 + u * .9)) * (1 + .35 * Math.sin(u * 16 - s * 4)));
        cx.beginPath(); cx.moveTo(pts[k - 1].x + ox, pts[k - 1].y + ox); cx.lineTo(pts[k].x + ox, pts[k].y + ox); cx.stroke();
      }
    };
    P("rgba(0,0,0,.35)", 30, 8); P("#064A33", 28, 0); P("#0B7A52", 18, -2); P("rgba(120,230,180,.45)", 4, -5);
  };
  if (!quieto) (function cicle(t) { requestAnimationFrame(cicle); if (!document.hidden) pinta(t || 0); })(0);

  // tocar la paret: punt vermell de venut (dins de #stage l'arrossegament mou la càmera: un punt és un toc curt i quiet)
  let baix = null; const punts = [];
  addEventListener("pointerdown", (e) => {
    baix = e.target.closest && e.target.closest(".slab.on, button, a, nav, header") ? null : { x: e.clientX, y: e.clientY, t: performance.now() };
  });
  addEventListener("pointerup", (e) => {
    if (!baix || Math.hypot(e.clientX - baix.x, e.clientY - baix.y) > 10 || performance.now() - baix.t > 450) return;
    objectiu = { x: baix.x, y: baix.y }; clearTimeout(objectiu.q);
    const meu = objectiu; setTimeout(() => { if (objectiu === meu) objectiu = null; }, 7000);
    const p = document.createElement("i");
    p.className = "venut"; p.style.left = baix.x + "px"; p.style.top = baix.y + "px";
    paret.append(p); punts.push(p);
    if (punts.length > 12) punts.shift().remove();
    clic(); vibra(12);
  });

  // ---------- hold still ----------
  const fulls = ["hand.jpg", "dealer.jpg"].map((s) => { const i = new Image(); i.src = s; return i; });
  const CW = 400, CH = 480, NF = 16, DUR = 2300;
  document.querySelectorAll(".slab .code").forEach((pre, n) => {
    const full = fulls[n % 2];
    const box = document.createElement("div");
    box.className = "mbox";
    pre.before(box); box.append(pre);
    box.insertAdjacentHTML("beforeend", `<div class="tapa" data-nofly><canvas></canvas><div class="diu" aria-live="polite"></div><button type="button" class="salta">Skip</button></div>`);
    const tapa = box.querySelector(".tapa"), c = tapa.querySelector("canvas"), x = c.getContext("2d"), diu = box.querySelector(".diu");
    const REPOS = n % 2 ? "Put a finger on his face. Hold still." : "Put a finger on the hand. Hold still.";
    diu.textContent = REPOS;
    let w = 0, h = 0, v = 0, dit = null, pausa = 0, auto = false, viu = false, ult = 0, marca = 0, obert = false;

    const rect = () => { // el fotograma omple l'alt; si la targeta és més estreta, omple l'ample
      const k = Math.max(h / CH, w < h ? w / CW : 0);
      return [(w - CW * k) / 2, (h - CH * k) / 2, CW * k, CH * k];
    };
    const quadre = (i, al) => {
      const [a, b, cw, ch] = rect(); x.globalAlpha = al;
      x.drawImage(full, i % 4 * CW, Math.floor(i / 4) * CH, CW, CH, a, b, cw, ch); x.globalAlpha = 1;
    };
    const cara = () => {
      const [a, , cw] = rect();
      x.fillStyle = "#0A0807"; x.fillRect(0, 0, w, h);
      if (!full.complete || !full.naturalWidth) return;
      const f = v * (NF - 1), i = Math.floor(f);
      quadre(i, 1); if (i < NF - 1 && f - i > .02) quadre(i + 1, f - i);
      if (a > 2) [[a, a + cw * .16], [a + cw, a + cw * .84]].forEach(([p, q]) => {
        const g = x.createLinearGradient(p, 0, q, 0); g.addColorStop(0, "#0A0807"); g.addColorStop(1, "rgba(10,8,7,0)");
        x.fillStyle = g; x.fillRect(Math.min(p, q), 0, Math.abs(q - p) + 1, h);
      });
    };
    const posaMida = () => {
      const W2 = tapa.clientWidth, H2 = tapa.clientHeight; if (!W2 || !H2) return;
      if (W2 !== w || H2 !== h) {
        w = W2; h = H2; const d = Math.min(2, devicePixelRatio || 1);
        c.width = w * d; c.height = h * d; x.setTransform(d, 0, 0, d, 0, 0);
      }
      if (!obert) cara();
    };
    box.mida = posaMida;
    new ResizeObserver(posaMida).observe(tapa);
    if (!full.complete) full.addEventListener("load", posaMida);

    const obre = () => {
      obert = true; trenca(); vibra([20, 30, 60]);
      tapa.classList.add("fi"); diu.textContent = "";
      if (quieto) { box.classList.add("open"); return; }
      // còpia de la pedra i nou tascons que cauen
      const pedra = document.createElement("canvas"); pedra.width = c.width; pedra.height = c.height;
      pedra.getContext("2d").drawImage(c, 0, 0);
      const ix = w * .52, iy = h * .46, R = Math.hypot(w, h), K = 9, ang = [];
      for (let k = 0; k < K; k++) ang.push((k + (Math.random() - .5) * .55) / K * Math.PI * 2);
      const tr = ang.map((a, k) => ({ a, b: k + 1 < K ? ang[k + 1] : ang[0] + Math.PI * 2, g: (Math.random() - .5) * 1.1, r: Math.random() * .18, vx: (Math.random() - .5) * 90 }));
      const t0 = performance.now();
      const cau = () => {
        const t = (performance.now() - t0) / 1000;
        if (t > 1.25) { box.classList.add("open"); return; }
        requestAnimationFrame(cau);
        x.clearRect(0, 0, w, h);
        tr.forEach((s) => {
          const u = Math.max(0, t - .22 - s.r), m = (s.a + s.b) / 2, ob = Math.min(1, t / .16) * 3;
          x.save();
          x.translate(ix + Math.cos(m) * ob + s.vx * u, iy + Math.sin(m) * ob + 1500 * u * u);
          x.rotate(s.g * u * 1.6);
          x.beginPath(); x.moveTo(0, 0);
          for (let k = 0; k <= 4; k++) { const a = s.a + (s.b - s.a) * k / 4; x.lineTo(Math.cos(a) * R, Math.sin(a) * R); }
          x.closePath(); x.clip();
          x.drawImage(pedra, -ix, -iy, w, h);
          x.restore();
        });
      };
      requestAnimationFrame(cau);
    };
    const pas = (ara) => {
      if (obert) { viu = false; return; }
      const dt = Math.min(60, ara - ult || 16); ult = ara;
      const quiet = auto || (dit && ara > pausa);
      v = quiet ? Math.min(1, v + dt / (auto ? 1200 : DUR)) : Math.max(0, v - dt / 900);
      if (dit && quiet && !auto) diu.textContent = v < .34 ? "Hold still." : v < .72 ? "Don't blink." : "Almost art.";
      if (quiet && Math.floor(v * 8) > marca) { crec(); vibra(8); }
      marca = Math.floor(v * 8);
      tapa.classList.toggle("mou", !!dit && !quiet);
      cara();
      if (v >= 1) { viu = false; dit = null; obre(); return; }
      if (!dit && !auto && v <= 0) { viu = false; diu.textContent = REPOS; return; }
      requestAnimationFrame(pas);
    };
    const engega = () => { if (viu || obert) return; viu = true; ult = performance.now(); requestAnimationFrame(pas); };

    tapa.addEventListener("pointerdown", (e) => {
      e.stopPropagation();
      if (e.target.closest("button") || obert || auto) return;
      dit = { x: e.clientX, y: e.clientY }; pausa = 0;
      try { tapa.setPointerCapture(e.pointerId); } catch {}
      posaMida(); engega();
    });
    tapa.addEventListener("pointermove", (e) => {
      if (!dit || Math.hypot(e.clientX - dit.x, e.clientY - dit.y) < 11) return;
      dit = { x: e.clientX, y: e.clientY };
      if (performance.now() > pausa) { diu.textContent = "You moved."; vibra(30); }
      pausa = performance.now() + 260;
    });
    const deixa = () => { if (!dit) return; dit = null; tapa.classList.remove("mou"); if (!obert) diu.textContent = v > .5 ? "So close. Stay longer." : "Stay longer."; };
    ["pointerup", "pointercancel", "lostpointercapture"].forEach((t) => tapa.addEventListener(t, deixa));
    tapa.addEventListener("contextmenu", (e) => e.preventDefault());
    ["touchstart", "touchmove", "mousedown", "wheel", "click"].forEach((t) => tapa.addEventListener(t, (e) => e.stopPropagation(), { passive: true }));
    box.dona = () => {
      if (auto || obert) return;
      auto = true; diu.textContent = "Hold still.";
      if (quieto) { v = 1; obre(); return; }
      posaMida(); engega();
    };
    box.querySelector(".salta").addEventListener("click", (e) => { e.stopPropagation(); box.dona(); });
  });

  // copiar: si encara hi ha la tapa, es torna pedra sola; i el punt vermell
  document.querySelectorAll(".cp[data-copy]").forEach((b) => b.addEventListener("click", () => {
    const s = b.closest(".slab"), box = s?.querySelector(".mbox");
    if (box) box.dona();
    if (s && !s.querySelector(".venda")) s.insertAdjacentHTML("beforeend", `<span class="venda" aria-hidden="true"></span>`);
    clic(); vibra(25);
  }));

  // regles: es tornen marbre gravat
  document.querySelectorAll(".slab.rule").forEach((s) => {
    s.tabIndex = 0;
    const f = () => { if (!s.classList.contains("pedra")) { s.classList.add("pedra"); trenca(); vibra(30); } };
    s.addEventListener("click", f);
    s.addEventListener("keydown", (e) => { if (e.key === "Enter") f(); });
  });

  // la fitxa de catàleg al final
  const fora = [...document.querySelectorAll(".stop")].find((s) => /outro/i.test(s.dataset.label || ""));
  const txt = fora && fora.querySelector(".slab p:not(.k)");
  if (txt) txt.insertAdjacentHTML("beforebegin", `<div class="fitxa"><div class="h"><span>Untitled (Medusa)</span><span class="p">Sold</span></div><div><span>Images, free in Google Flow</span><span>9</span></div><div><span>Clips</span><span>6</span></div><div><span>Shots in the cut</span><span>18</span></div><div><span>Running time</span><span>26.5 s</span></div><div><span>Video, at 480p</span><span>90 cr</span></div><div><span>Upscale to 1080p</span><span>18 cr</span></div><div><span>Music, two takes</span><span>8.44 cr</span></div><div class="tot"><span>Higgsfield credits</span><span>116.44</span></div></div>`);
})();
