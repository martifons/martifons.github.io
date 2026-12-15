// HOPE (reel112) — "Pandora at the airport." El fons és el control de seguretat: un sostre de plaques de llum en
// perspectiva, finestrals grisos i una cinta amb maletes. A cada parada del vol s'apaga una fila de llums i el fum negre
// avança pel sostre. Cada prompt és dins d'una maleta granat: s'arrossega cap a la dreta per passar-la per l'escàner
// (o el botó "Scan it for me", o ArrowRight); la barra de raigs X la destapa. El monitor apunta què s'ha escapat de la
// caixa a cada maleta oberta; l'última és l'esperança, que es queda. Copiar dona un resguard: "THE WATER STAYS".
// Les regles, tocades, passen per l'arc detector. Només hi ha so després d'un gest; amb moviment reduït, res d'animació.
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
  const to = (fr, dur, fort, tipus = "sine", fi = fr) => {
    try {
      const a = ctx(), t = a.currentTime, o = a.createOscillator(), g = a.createGain();
      o.type = tipus; o.frequency.setValueAtTime(fr, t); o.frequency.exponentialRampToValueAtTime(fi, t + dur);
      g.gain.setValueAtTime(fort, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
      o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + .02);
    } catch {}
  };
  const cinta = () => soroll(.06, 320 + Math.random() * 90, .16, "lowpass");
  const clac = () => { soroll(.03, 2600, .12); to(90, .09, .1, "sine", 50); }; // un fluorescent que s'apaga
  const bip = () => { to(880, .09, .05, "square"); setTimeout(() => to(1175, .14, .05, "square"), 110); };
  const paperera = () => { to(120, .2, .16, "sine", 48); soroll(.12, 700, .1, "lowpass"); };
  const vent = () => soroll(.5, 480, .1, "lowpass");

  // ---------- la sala: sostre de llums en perspectiva, finestrals, cinta amb maletes, fum ----------
  const sala = document.createElement("div");
  sala.id = "room"; sala.setAttribute("aria-hidden", "true");
  const NF = 8; // files de llums
  const FU = [500, 235]; // punt de fuga
  let llums = "";
  for (let k = 0; k < NF; k++) { // k = 0 és la fila del fons (la primera que s'apaga)
    const z0 = 1 / (NF + .6 - k), z1 = 1 / (NF + .1 - k), y0 = FU[1] - 250 * z0 * 1.35, y1 = FU[1] - 250 * z1 * 1.35;
    for (let c = -3; c <= 3; c++) {
      const x = (u, z) => (FU[0] + u * 620 * z).toFixed(1);
      llums += `<path class="llum f${k + 1}" d="M${x(c - .36, z0)} ${y0.toFixed(1)} L${x(c + .36, z0)} ${y0.toFixed(1)} L${x(c + .36, z1)} ${y1.toFixed(1)} L${x(c - .36, z1)} ${y1.toFixed(1)} Z"/>`;
    }
  }
  const MAL = (w, h, c, e = "") => `<div class="mal" style="width:${w}px;height:${h}px;background:${c}"><b></b>${e}</div>`;
  const FILA = MAL(92, 62, "#5C6670") + MAL(64, 84, "#3E4851") + MAL(118, 54, "#6B2A38") + MAL(78, 70, "#77828C") + MAL(104, 60, "#2F3840") + MAL(58, 40, "#6F8A78", "<u></u>");
  sala.innerHTML = `<svg class="sostre" viewBox="0 0 1000 600" preserveAspectRatio="xMidYMin slice">`
    + `<rect x="330" y="212" width="340" height="120" fill="#8F9BA5"/><path d="M330 212 V332 M415 212 V332 M500 212 V332 M585 212 V332 M670 212 V332" stroke="#4C565F" stroke-width="5"/><rect x="330" y="298" width="340" height="34" fill="#5F6A73"/>`
    + llums + `</svg><div class="fum"></div>`
    + `<div class="cinta"><div class="tren">${FILA}${FILA}${FILA}${FILA}</div></div><div class="vora"></div>`;
  document.body.prepend(sala);
  let nPrev = 0;
  addEventListener("flyview", (e) => {
    const { index = 0, total = 1 } = e.detail || {};
    const u = total > 1 ? index / (total - 1) : 0, n = Math.round(u * (NF - 1)); // l'última fila queda encesa
    sala.style.setProperty("--g", u.toFixed(3));
    for (let k = 1; k <= NF; k++) sala.classList.toggle("off" + k, k <= n);
    if (n > nPrev && ac) clac();
    nPrev = n;
  });

  // ---------- tocar el fons: una bafarada de fum ----------
  let baix = null;
  addEventListener("pointerdown", (e) => {
    baix = e.target.closest && e.target.closest(".slab.on, button, a, nav, header") ? null : { x: e.clientX, y: e.clientY, t: performance.now() };
  });
  addEventListener("pointerup", (e) => {
    if (!baix || Math.hypot(e.clientX - baix.x, e.clientY - baix.y) > 10 || performance.now() - baix.t > 450) return;
    vent(); vibra(8);
    if (quieto) return;
    for (let k = 0; k < 4; k++) {
      const p = document.createElement("i");
      p.className = "puf"; p.style.left = baix.x + (k - 1.5) * 16 + "px"; p.style.top = baix.y + "px"; p.style.animationDelay = k * 70 + "ms";
      sala.append(p); setTimeout(() => p.remove(), 1900);
    }
  });

  // ---------- el monitor: què s'ha escapat ----------
  const COSES = ["Envy", "Plague", "War", "Grief", "Old age", "Mondays", "Group chats", "Hope"];
  const lib = document.createElement("aside");
  lib.id = "ledger"; lib.setAttribute("aria-hidden", "true");
  lib.innerHTML = `<b>BOX CONTENTS</b>${COSES.map((l, k) => `<div class="l" data-k="${k}"><span>${l}</span><span class="v">inside</span></div>`).join("")}<div class="tot"><span>Water, 500 ml</span><span>BIN</span></div>`;
  document.body.append(lib);
  let obertes = 0;
  const escapa = () => {
    const l = lib.querySelector(`.l[data-k="${obertes}"]`); obertes++;
    if (!l) return;
    l.classList.add("on");
    l.querySelector(".v").textContent = +l.dataset.k === COSES.length - 1 ? "STAYS" : "OUT";
  };

  // ---------- la maleta sobre cada prompt: s'arrossega cap a la dreta per passar-la per l'escàner ----------
  const MALETA = `<svg class="maleta" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid meet"><path d="M150 62 V36 Q150 22 164 22 H236 Q250 22 250 36 V62" fill="none" stroke="#1B2126" stroke-width="13"/><rect x="30" y="60" width="340" height="214" rx="24" fill="#6B2A38"/><path d="M78 60 V274 M126 60 V274 M274 60 V274 M322 60 V274" stroke="#4E1C28" stroke-width="7"/><rect x="172" y="50" width="56" height="26" rx="5" fill="#B9C2C9"/></svg>`;
  const CAL = 460; // px d'arrossegar
  document.querySelectorAll(".slab .code").forEach((pre) => {
    const box = document.createElement("div");
    box.className = "gbox";
    pre.before(box); box.append(pre);
    box.insertAdjacentHTML("beforeend", `<div class="tapa" data-nofly tabindex="0" role="group" aria-label="Locked suitcase. Drag right or press the right arrow key to scan it."><div class="closa"><div class="diu">Bag check. Drag right<br>to send it through.</div>${MALETA}</div><div class="raigx"></div><button class="serveix" type="button">Scan it for me</button></div>`);
    const tapa = box.querySelector(".tapa");
    let agafa = null, fet = 0, auto = false, ultim = 0;
    const pinta = () => box.style.setProperty("--u", Math.min(1, fet / CAL).toFixed(3));
    const obre = () => {
      if (box.classList.contains("open")) return;
      fet = CAL; pinta();
      box.classList.add("open");
      box.closest(".slab")?.classList.add("passat");
      escapa(); bip(); vibra([10, 40, 20]);
    };
    tapa.addEventListener("pointerdown", (e) => {
      e.stopPropagation();
      if (e.target.closest("button") || auto || box.classList.contains("open")) return;
      agafa = { x: e.clientX };
      try { tapa.setPointerCapture(e.pointerId); } catch {}
    });
    tapa.addEventListener("pointermove", (e) => {
      if (!agafa) return;
      const dx = e.clientX - agafa.x;
      agafa.x = e.clientX;
      fet = Math.max(0, fet + dx * Math.max(1, CAL / (tapa.clientWidth * .85)));
      const ara = performance.now();
      if (ara - ultim > 90 && Math.abs(dx) > 1) { cinta(); ultim = ara; }
      pinta();
      if (fet >= CAL) { agafa = null; obre(); }
    });
    const deixa = () => { agafa = null; };
    tapa.addEventListener("pointerup", deixa); tapa.addEventListener("pointercancel", deixa);
    tapa.addEventListener("keydown", (e) => {
      if (e.target !== tapa || box.classList.contains("open")) return;
      if (e.key === "ArrowRight" || e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); fet = Math.min(CAL, fet + CAL / 5); cinta(); pinta(); if (fet >= CAL) obre(); }
    });
    ["touchstart", "touchmove", "mousedown", "wheel", "click"].forEach((t) => tapa.addEventListener(t, (e) => e.stopPropagation(), { passive: true }));
    box.escaneja = () => {
      if (auto || box.classList.contains("open")) return;
      auto = true;
      if (quieto) { obre(); return; }
      let k = 0;
      const pas = () => { fet = CAL * (++k / 22); pinta(); if (k % 4 === 1) cinta(); if (k < 22) setTimeout(pas, 36); else obre(); };
      pas();
    };
    box.querySelector(".serveix").addEventListener("click", (e) => { e.stopPropagation(); box.escaneja(); });
  });

  // ---------- copiar: el resguard ----------
  const rebut = document.createElement("div"); rebut.id = "rebut"; rebut.setAttribute("aria-hidden", "true"); document.body.append(rebut);
  let num = 0;
  document.querySelectorAll(".cp[data-copy]").forEach((b) => b.addEventListener("click", () => {
    const box = b.closest(".slab")?.querySelector(".gbox");
    if (box && !box.classList.contains("open")) box.escaneja();
    num++;
    rebut.innerHTML = `<b>PROPERTY SLIP No. ${num}</b><div><span>Prompt</span><span>cleared</span></div><div><span>Hope</span><span>cleared</span></div><div><span>Water</span><span>no</span></div><span class="stamp">THE WATER<br>STAYS</span>Copied to clipboard`;
    if (!quieto) { rebut.classList.remove("on"); rebut.offsetWidth; rebut.classList.add("on"); }
    else { rebut.classList.add("fixe"); clearTimeout(rebut.t); rebut.t = setTimeout(() => rebut.classList.remove("fixe"), 2800); }
    paperera(); vibra(25);
  }));

  // ---------- regles: les toques i passen per l'arc detector ----------
  document.querySelectorAll(".slab.rule").forEach((s) => {
    s.tabIndex = 0;
    s.insertAdjacentHTML("beforeend", `<span class="toc">Random check</span>`);
    const f = () => { s.classList.add("net"); bip(); vibra(20); s.querySelector(".toc").textContent = "Cleared. Move along"; };
    s.addEventListener("click", f);
    s.addEventListener("keydown", (e) => { if (e.key === "Enter") f(); });
  });

  // ---------- el resguard final ----------
  const fi = [...document.querySelectorAll(".stop")].find((s) => /outro/i.test(s.dataset.label || ""));
  const txt = fi && fi.querySelector(".slab p:not(.k)");
  if (txt) txt.insertAdjacentHTML("beforebegin", `<div class="compte2"><div class="h"><span>INSPECTION REPORT</span><span>LANE 1</span></div><div><span>Images</span><span>9</span></div><div><span>Clips in the cut</span><span>7</span></div><div><span>Evils released</span><span>all</span></div><div class="tot"><span>Running time</span><span>31 s</span></div></div>`);
})();
