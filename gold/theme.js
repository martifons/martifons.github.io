// GOLD (reel109) — "It was bread when I picked it up." El fons és la caixa del súper de nit: tubs fluorescents i una
// cinta transportadora que corre amb la compra a sobre; a cada parada un producte més s'ha tornat d'or. Tocar el fons
// fa caure una moneda que dringa. Cada prompt va tapat per un guant de pell negra: s'estira cap a un costat per treure'l
// i, en tocar el text amb la mà nua, la targeta es torna d'or. Copiar imprimeix el tiquet de caixa. Les regles són de
// paper gris i es tornen d'or quan les toques.
(() => {
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const vibra = (p) => { try { navigator.vibrate && navigator.vibrate(p); } catch {} };

  // ---------- sons curts (només després d'un gest) ----------
  let ac = null;
  const ctx = () => (ac = ac || new (window.AudioContext || window.webkitAudioContext)());
  const soroll = (dur, tall, fort, tipus = "bandpass") => {
    try {
      const a = ctx(), n = Math.floor(a.sampleRate * dur), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2);
      const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
      s.buffer = b; f.type = tipus; f.frequency.value = tall; g.gain.value = fort;
      s.connect(f).connect(g).connect(a.destination); s.start();
    } catch {}
  };
  const dring = (fr = 2400) => { // metall: dos sinus que s'apaguen
    try {
      const a = ctx(), t = a.currentTime;
      [fr, fr * 2.76].forEach((h, k) => {
        const o = a.createOscillator(), g = a.createGain();
        o.frequency.value = h; g.gain.setValueAtTime(k ? .05 : .12, t); g.gain.exponentialRampToValueAtTime(.0001, t + .5);
        o.connect(g).connect(a.destination); o.start(t); o.stop(t + .55);
      });
    } catch {}
  };
  const pell = () => soroll(.22, 900, .5);
  const beep = () => { try { const a = ctx(), t = a.currentTime, o = a.createOscillator(), g = a.createGain(); o.type = "square"; o.frequency.value = 1850; g.gain.setValueAtTime(.05, t); g.gain.setValueAtTime(0, t + .09); o.connect(g).connect(a.destination); o.start(t); o.stop(t + .1); } catch {} };
  const imprimeix = () => { for (let k = 0; k < 6; k++) setTimeout(() => soroll(.03, 5000, .16, "highpass"), k * 55); };

  // ---------- la caixa: tubs, cinta i la compra ----------
  const caixa = document.createElement("div");
  caixa.id = "till"; caixa.setAttribute("aria-hidden", "true");
  const COSES = ["baguette", "apple", "milk", "banana", "cheese", "apple", "baguette", "can"];
  caixa.innerHTML = `<div class="tubs"><i></i><i></i><i></i></div><div class="cinta"><div class="goma"></div><div class="coses">${COSES.map((c) => `<span class="cosa ${c}"></span>`).join("")}</div></div>`;
  document.body.prepend(caixa);
  const coses = [...caixa.querySelectorAll(".cosa")];
  addEventListener("flyview", (e) => {
    const { index = 0, total = 1 } = e.detail || {};
    const u = total > 1 ? index / (total - 1) : 0, n = Math.round(u * coses.length);
    coses.forEach((c, k) => c.classList.toggle("or", k < n));
  });

  // ---------- tocar el fons: una moneda d'or ----------
  let baix = null;
  addEventListener("pointerdown", (e) => {
    baix = e.target.closest && e.target.closest(".slab.on, button, a, nav, header") ? null : { x: e.clientX, y: e.clientY, t: performance.now() };
  });
  addEventListener("pointerup", (e) => {
    if (!baix || Math.hypot(e.clientX - baix.x, e.clientY - baix.y) > 10 || performance.now() - baix.t > 450) return;
    dring(2200 + Math.random() * 600); vibra(8);
    if (quieto) return;
    const m = document.createElement("i");
    m.className = "moneda"; m.style.left = baix.x + "px"; m.style.top = baix.y + "px";
    caixa.append(m); setTimeout(() => m.remove(), 1000);
  });

  // ---------- el guant sobre cada prompt ----------
  const GUANT = `<svg class="guant" viewBox="0 0 200 240"><path d="M62 236 L58 150 C40 132 24 112 20 92 C17 80 30 74 38 84 L58 112 L56 40 C56 28 72 28 73 40 L76 104 L80 22 C81 9 98 9 98 22 L98 102 L104 30 C105 18 121 18 121 31 L118 106 L128 50 C130 39 146 40 145 52 L138 140 C136 160 130 178 128 236 Z"/><path class="cus" d="M64 214 L126 214"/><path class="cus" d="M78 112 L80 60 M100 106 L101 50 M119 110 L121 66"/></svg>`;
  document.querySelectorAll(".slab .code").forEach((pre) => {
    const box = document.createElement("div");
    box.className = "fbox";
    pre.before(box); box.append(pre);
    box.insertAdjacentHTML("beforeend", `<div class="tapa" data-nofly><div class="diu">Don't touch it bare-handed.<br>Pull the glove off.</div><div class="mà">${GUANT}</div><div class="fil"><i></i></div><button class="dona" type="button">Take it off</button></div>`);
    const tapa = box.querySelector(".tapa"), ma = box.querySelector(".mà"), fil = box.querySelector(".fil i");
    let agafa = null, x = 0, auto = false;
    const posa = (v) => { x = v; ma.style.setProperty("--x", v + "px"); fil.style.width = Math.min(100, Math.abs(v) / 2.2) + "%"; };
    const fora = () => {
      if (box.classList.contains("out")) return;
      box.classList.add("out"); pell(); vibra([10, 40, 30]);
      setTimeout(() => {
        box.classList.add("open");
        box.closest(".slab")?.classList.add("daurat");
        dring(1800); setTimeout(() => dring(2600), 90);
      }, quieto ? 0 : 380);
    };
    tapa.addEventListener("pointerdown", (e) => {
      e.stopPropagation();
      if (e.target.closest("button") || auto || box.classList.contains("out")) return;
      agafa = { x0: e.clientX };
      ma.style.transition = "none";
      try { tapa.setPointerCapture(e.pointerId); } catch {}
      pell();
    });
    tapa.addEventListener("pointermove", (e) => {
      if (!agafa) return;
      const r = tapa.getBoundingClientRect(), k = tapa.offsetWidth / Math.max(1, r.width); // la targeta va escalada en 3D
      const dx = (e.clientX - agafa.x0) * k;
      posa(dx);
      if (Math.abs(dx) > tapa.offsetWidth * .32) { agafa = null; fora(); }
    });
    const deixa = () => {
      if (!agafa) return;
      agafa = null; ma.style.transition = ""; posa(0); // el guant torna al seu lloc
    };
    tapa.addEventListener("pointerup", deixa); tapa.addEventListener("pointercancel", deixa);
    ["touchstart", "touchmove", "mousedown", "wheel", "click"].forEach((t) => tapa.addEventListener(t, (e) => e.stopPropagation(), { passive: true }));
    box.dona = () => {
      if (auto || box.classList.contains("out")) return;
      auto = true;
      if (quieto) { fora(); return; }
      ma.style.transition = "transform .45s cubic-bezier(.5, 0, .7, .4)"; posa(tapa.offsetWidth * .5); pell();
      setTimeout(fora, 300);
    };
    box.querySelector(".dona").addEventListener("click", (e) => { e.stopPropagation(); box.dona(); });
  });

  // ---------- copiar: tiquet de caixa ----------
  const tiquet = document.createElement("div"); tiquet.id = "ticket"; tiquet.setAttribute("aria-hidden", "true"); document.body.append(tiquet);
  let num = 0;
  document.querySelectorAll(".cp[data-copy]").forEach((b) => b.addEventListener("click", () => {
    const box = b.closest(".slab")?.querySelector(".fbox");
    if (box && !box.classList.contains("out")) box.dona();
    const ara = new Date(), hh = String(ara.getHours()).padStart(2, "0"), mm = String(ara.getMinutes()).padStart(2, "0");
    num++;
    tiquet.innerHTML = `<b>THANK YOU FOR SHOPPING</b><div><span>PROMPT x1</span><span>£0.00</span></div><div><span>GOLD x${num}</span><span>£0.00</span></div><div class="tot"><span>TOTAL</span><span>£0.00</span></div>${hh}:${mm} · Copied to clipboard<br>Please don't touch the staff`;
    if (!quieto) { tiquet.classList.remove("on"); tiquet.offsetWidth; tiquet.classList.add("on"); }
    beep(); setTimeout(imprimeix, 120); vibra(25);
  }));

  // ---------- regles: es tornen d'or quan les toques ----------
  document.querySelectorAll(".slab.rule").forEach((s) => {
    s.tabIndex = 0;
    s.insertAdjacentHTML("beforeend", `<span class="toc">Touch to gild</span>`);
    const f = () => { if (!s.classList.contains("daurat")) { s.classList.add("daurat"); dring(2000); vibra(20); s.querySelector(".toc").textContent = "24 carat"; } };
    s.addEventListener("click", f);
    s.addEventListener("keydown", (e) => { if (e.key === "Enter") f(); });
  });

  // ---------- el tiquet final ----------
  const fi = [...document.querySelectorAll(".stop")].find((s) => /outro/i.test(s.dataset.label || ""));
  const txt = fi && fi.querySelector(".slab p:not(.k)");
  if (txt) txt.insertAdjacentHTML("beforebegin", `<div class="fulla2"><div class="h"><span>RECEIPT</span><span>NIGHT SHIFT</span></div><div><span>Images</span><span>9</span></div><div><span>Clips in the cut</span><span>6</span></div><div><span>Gold statues</span><span>2</span></div><div class="tot"><span>Running time</span><span>25.4 s</span></div></div>`);
})();
