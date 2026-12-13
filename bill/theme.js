// BILL (reel111) — "Wake me in another hundred." El fons és la cambra del castell de la Bella Dorment: pedra gris amb
// pols, la silueta d'un llit amb dosser i una finestra amb un raig de llum. A cada parada del vol l'esbarzer creix per
// les vores (la tija es dibuixa) i hi floreixen més roses vermelles. Tocar el fons aixeca un núvol de pols. Cada prompt
// és dins d'un rotllo segellat amb una cinta vermella: s'arrossega cap avall per desenrotllar-lo (o el botó "Unroll it
// for me", o ArrowDown). Mentre es desenrotlla, un llibre de comptes (calefacció, servei, roses...) va comptant imports.
// Copiar fa sortir un rebut segellat "PAID — 100 years". Les regles, tocades, ronquen: "Shh, she's asleep".
// Només hi ha so després d'un gest; amb moviment reduït, res d'animació.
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
  const paper = () => { soroll(.05, 4800 + Math.random() * 1800, .09, "highpass"); setTimeout(() => soroll(.04, 3200, .06), 35); };
  const cop = (fr = 120, fort = .16) => { // un segell que cau: to baix que baixa
    try {
      const a = ctx(), t = a.currentTime, o = a.createOscillator(), g = a.createGain();
      o.type = "sine"; o.frequency.setValueAtTime(fr, t); o.frequency.exponentialRampToValueAtTime(fr * .45, t + .16);
      g.gain.setValueAtTime(fort, t); g.gain.exponentialRampToValueAtTime(.0001, t + .2);
      o.connect(g).connect(a.destination); o.start(t); o.stop(t + .22);
    } catch {}
  };
  const ronc = () => { // un ronc: dents de serra greu amb un tremolo lent, entra i surt
    try {
      const a = ctx(), t = a.currentTime, o = a.createOscillator(), g = a.createGain(), f = a.createBiquadFilter(), l = a.createOscillator(), lg = a.createGain();
      o.type = "sawtooth"; o.frequency.setValueAtTime(70, t); o.frequency.linearRampToValueAtTime(52, t + 1.1);
      f.type = "lowpass"; f.frequency.value = 340;
      l.frequency.value = 22; lg.gain.value = .05; l.connect(lg).connect(g.gain);
      g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.09, t + .45); g.gain.linearRampToValueAtTime(.0001, t + 1.15);
      o.connect(f).connect(g).connect(a.destination); o.start(t); l.start(t); o.stop(t + 1.2); l.stop(t + 1.2);
    } catch {}
  };
  const pols = () => soroll(.25, 900, .05, "lowpass");

  // ---------- la cambra: pedra, finestra, llit amb dosser, esbarzer amb roses, pols ----------
  const room = document.createElement("div");
  room.id = "room"; room.setAttribute("aria-hidden", "true");
  const NR = 8; // roses per costat de la progressió (4 + 4)
  const ROSA = (x, y, k, s = 1) => `<g class="rosa r${k}" transform="translate(${x} ${y}) scale(${s})"><circle r="15" fill="#8E1B28"/><circle r="10.5" fill="#C8283A"/><path d="M-7 1 Q0 -9 7 1 Q0 8 -7 1 Z" fill="#E04256"/><path d="M-4 -1 Q0 -5 4 -1" fill="none" stroke="#8E1B28" stroke-width="2"/></g>`;
  const TIJA = (d, k) => `<path class="tija t${k}" pathLength="1" d="${d}" fill="none" stroke="#3B4638" stroke-width="5" stroke-linecap="round"/>`;
  const FULL = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="9" ry="4" fill="#4C5C48" transform="rotate(-30 ${x} ${y})"/>`;
  const ESB = `<svg class="esb" viewBox="0 0 200 600" preserveAspectRatio="xMinYMid slice">`
    + TIJA("M0 590 C60 520 20 450 80 380 S30 260 90 190 S50 90 110 20", 1)
    + TIJA("M0 480 C50 470 70 430 120 440", 2) + TIJA("M0 300 C40 290 80 310 140 280", 3) + TIJA("M0 130 C40 140 70 110 130 120", 4)
    + FULL(60, 420) + FULL(70, 250) + FULL(95, 120) + FULL(100, 440) + FULL(110, 290)
    + ROSA(80, 380, 1, 1.1) + ROSA(120, 440, 2) + ROSA(90, 190, 3, 1.2) + ROSA(140, 280, 4, .9) + ROSA(130, 120, 5, .9) + ROSA(110, 20, 6) + ROSA(50, 520, 7, 1.1) + ROSA(30, 330, 8, .9)
    + `</svg>`;
  room.innerHTML = `<div class="raig"></div>`
    + `<svg class="fons" viewBox="0 0 1000 600" preserveAspectRatio="xMidYMax slice"><g class="llit">`
    + `<rect x="300" y="60" width="400" height="14" fill="#2A262C"/><rect x="300" y="60" width="12" height="470" fill="#2A262C"/><rect x="688" y="60" width="12" height="470" fill="#2A262C"/>`
    + `<path d="M312 74 Q500 150 688 74 L688 120 Q500 190 312 120 Z" fill="#3A3238"/><path d="M312 120 Q330 220 318 330 M688 120 Q670 220 682 330" stroke="#3A3238" stroke-width="22" fill="none"/>`
    + `<rect x="300" y="380" width="400" height="60" rx="10" fill="#332D34"/><path d="M312 380 Q500 350 688 380 L688 400 L312 400 Z" fill="#6B5560"/><rect x="300" y="440" width="400" height="90" fill="#26222A"/>`
    + `<ellipse cx="380" cy="372" rx="52" ry="14" fill="#7E6A74"/></g>`
    + `<g class="telar" stroke="#5A5560" stroke-width="1.5" fill="none"><path d="M340 100 L420 150 L360 210 L450 250"/><path d="M660 100 L590 160 L650 220"/></g></svg>`
    + `<div class="terra"></div>${ESB.replace('class="esb"', 'class="esb e-esq"')}${ESB.replace('class="esb"', 'class="esb e-dre"')}`
    + `<div class="pols">${Array.from({ length: 16 }, (_, k) => `<i style="--x:${(k * 37) % 100}%;--d:${9 + (k * 7) % 9}s;--w:${-(k * 3) % 11}s;--s:${2 + k % 3}px"></i>`).join("")}</div>`
    + `<div class="zz"></div>`;
  document.body.prepend(room);
  const zz = room.querySelector(".zz");
  let nPrev = 0;
  addEventListener("flyview", (e) => {
    const { index = 0, total = 1 } = e.detail || {};
    const u = total > 1 ? index / (total - 1) : 0, n = Math.round(u * NR);
    room.style.setProperty("--g", u.toFixed(3));
    for (let k = 1; k <= NR; k++) room.classList.toggle("r" + k, k <= n);
    if (n > nPrev && ac) paper();
    nPrev = n;
  });
  const zeta = (x, y, t = "z") => {
    if (quieto) return;
    const z = document.createElement("i"); z.textContent = t; z.style.left = x + "px"; z.style.top = y + "px";
    zz.append(z); setTimeout(() => z.remove(), 2200);
  };

  // ---------- tocar el fons: un núvol de pols ----------
  let baix = null;
  addEventListener("pointerdown", (e) => {
    baix = e.target.closest && e.target.closest(".slab.on, button, a, nav, header") ? null : { x: e.clientX, y: e.clientY, t: performance.now() };
  });
  addEventListener("pointerup", (e) => {
    if (!baix || Math.hypot(e.clientX - baix.x, e.clientY - baix.y) > 10 || performance.now() - baix.t > 450) return;
    pols(); vibra(8);
    if (quieto) return;
    const p = document.createElement("i");
    p.className = "puf"; p.style.left = baix.x + "px"; p.style.top = baix.y + "px";
    room.append(p); setTimeout(() => p.remove(), 1500);
  });

  // ---------- el llibre de comptes: un import per cada rotllo ----------
  const LINIES = [["Heating, 100 yrs", 1200], ["Staff, 12, asleep", 840], ["Rose pruning", 310], ["Cobweb removal", 95], ["Interest", 4650]];
  const lib = document.createElement("aside");
  lib.id = "ledger"; lib.setAttribute("aria-hidden", "true");
  lib.innerHTML = `<b>BILL</b>${LINIES.map((l, k) => `<div class="l" data-k="${k}"><span>${l[0]}</span><span class="v">0</span></div>`).join("")}<div class="tot"><span>TOTAL</span><span class="v" id="ltot">£0</span></div>`;
  document.body.append(lib);
  const fmt = (n) => "£" + Math.round(n).toLocaleString("en-GB");
  const usos = LINIES.map(() => 0);
  const pintaLib = (k, u) => {
    usos[k] = u;
    const l = lib.querySelector(`.l[data-k="${k}"]`);
    l.querySelector(".v").textContent = fmt(LINIES[k][1] * u);
    l.classList.toggle("on", u > 0);
    lib.querySelector("#ltot").textContent = fmt(LINIES.reduce((s, x, i) => s + x[1] * usos[i], 0));
  };

  // ---------- el rotllo sobre cada prompt: s'arrossega cap avall per desenrotllar-lo ----------
  const CINTA = `<svg class="segell" viewBox="0 0 120 150"><path class="cinta" d="M44 0 L76 0 L76 150 L44 150 Z"/><path class="cinta" d="M0 62 L120 62 L120 88 L0 88 Z"/><circle cx="60" cy="75" r="30" fill="#8E1B28"/><circle cx="60" cy="75" r="23" fill="#C8283A"/><path d="M48 75 Q60 58 72 75 Q60 90 48 75 Z" fill="#8E1B28"/></svg>`;
  const CAL = 900; // px d'arrossegar per desenrotllar-lo del tot
  let nBox = 0;
  document.querySelectorAll(".slab .code").forEach((pre) => {
    const idx = nBox++ % LINIES.length;
    const box = document.createElement("div");
    box.className = "gbox";
    pre.before(box); box.append(pre);
    box.insertAdjacentHTML("beforeend", `<div class="tapa" data-nofly tabindex="0" role="group" aria-label="Sealed scroll. Drag down or press the arrow down key to unroll."><div class="diu">Sealed. Drag down<br>to unroll the bill.</div>${CINTA}<div class="rotllo"></div><div class="fil"><i></i></div><button class="serveix" type="button">Unroll it for me</button></div>`);
    const tapa = box.querySelector(".tapa"), fil = box.querySelector(".fil i");
    let agafa = null, fet = 0, auto = false, ultim = 0;
    const pinta = () => {
      const u = Math.min(1, fet / CAL);
      box.style.setProperty("--u", u.toFixed(3));
      fil.style.width = (u * 100).toFixed(1) + "%";
      pintaLib(idx, u);
    };
    const obre = () => {
      if (box.classList.contains("open")) return;
      fet = CAL; pinta();
      box.classList.add("open");
      box.closest(".slab")?.classList.add("pagat");
      cop(150, .1); vibra([10, 40, 20]);
    };
    tapa.addEventListener("pointerdown", (e) => {
      e.stopPropagation();
      if (e.target.closest("button") || auto || box.classList.contains("open")) return;
      agafa = { y: e.clientY };
      try { tapa.setPointerCapture(e.pointerId); } catch {}
    });
    tapa.addEventListener("pointermove", (e) => {
      if (!agafa) return;
      const dy = e.clientY - agafa.y;
      agafa.y = e.clientY;
      fet = Math.max(0, fet + dy); // cap avall suma, cap amunt torna a enrotllar
      const ara = performance.now();
      if (ara - ultim > 90 && Math.abs(dy) > 2) { paper(); ultim = ara; }
      pinta();
      if (fet >= CAL) { agafa = null; obre(); }
    });
    const deixa = () => { agafa = null; };
    tapa.addEventListener("pointerup", deixa); tapa.addEventListener("pointercancel", deixa);
    tapa.addEventListener("keydown", (e) => {
      if (e.target !== tapa || box.classList.contains("open")) return;
      if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); fet = Math.min(CAL, fet + CAL / 6); paper(); pinta(); if (fet >= CAL) obre(); }
    });
    ["touchstart", "touchmove", "mousedown", "wheel", "click"].forEach((t) => tapa.addEventListener(t, (e) => e.stopPropagation(), { passive: true }));
    box.desenrotlla = () => {
      if (auto || box.classList.contains("open")) return;
      auto = true;
      if (quieto) { obre(); return; }
      let k = 0;
      const pas = () => { fet = Math.min(CAL, fet + CAL / 9); pinta(); paper(); if (++k < 9) setTimeout(pas, 80); else setTimeout(obre, 100); };
      pas();
    };
    box.querySelector(".serveix").addEventListener("click", (e) => { e.stopPropagation(); box.desenrotlla(); });
  });

  // ---------- copiar: el rebut segellat ----------
  const rebut = document.createElement("div"); rebut.id = "rebut"; rebut.setAttribute("aria-hidden", "true"); document.body.append(rebut);
  let num = 0;
  document.querySelectorAll(".cp[data-copy]").forEach((b) => b.addEventListener("click", () => {
    const box = b.closest(".slab")?.querySelector(".gbox");
    if (box && !box.classList.contains("open")) box.desenrotlla();
    const ara = new Date(), hh = String(ara.getHours()).padStart(2, "0"), mm = String(ara.getMinutes()).padStart(2, "0");
    num++;
    rebut.innerHTML = `<b>RECEIPT No. ${num}</b><div><span>Prompt</span><span>paid in full</span></div><div><span>Interest</span><span>waived</span></div><span class="stamp">PAID<br>100 years</span>${hh}:${mm} · Copied to clipboard`;
    if (!quieto) { rebut.classList.remove("on"); rebut.offsetWidth; rebut.classList.add("on"); } else rebut.classList.add("fixe");
    if (quieto) { clearTimeout(rebut.t); rebut.t = setTimeout(() => rebut.classList.remove("fixe"), 2800); }
    cop(110, .14); setTimeout(() => paper(), 140); vibra(25);
  }));

  // ---------- regles: les toques i ronca ----------
  document.querySelectorAll(".slab.rule").forEach((s) => {
    s.tabIndex = 0;
    s.insertAdjacentHTML("beforeend", `<span class="toc">Wake her</span>`);
    const f = () => {
      const r = s.getBoundingClientRect();
      s.classList.add("dorm"); ronc(); vibra(20);
      s.querySelector(".toc").textContent = "Shh, she's asleep";
      for (let k = 0; k < 3; k++) setTimeout(() => zeta(r.left + r.width * (.3 + k * .2), r.top + 10, k === 2 ? "Z" : "z"), k * 260);
    };
    s.addEventListener("click", f);
    s.addEventListener("keydown", (e) => { if (e.key === "Enter") f(); });
  });

  // ---------- el compte final ----------
  const fi = [...document.querySelectorAll(".stop")].find((s) => /outro/i.test(s.dataset.label || ""));
  const txt = fi && fi.querySelector(".slab p:not(.k)");
  if (txt) txt.insertAdjacentHTML("beforebegin", `<div class="compte2"><div class="h"><span>FINAL STATEMENT</span><span>ROOM 1</span></div><div><span>Images</span><span>8</span></div><div><span>Clips in the cut</span><span>4</span></div><div><span>Years asleep</span><span>100</span></div><div class="tot"><span>Running time</span><span>25 s</span></div></div>`);
})();
