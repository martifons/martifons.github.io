// DINNER (T20) — "Two ways to walk past." El fons és un portal de nit: maó vermell, una porta verda amb picaporta de
// llautó, un fanal que s'encén parada a parada i neu que cau. A cada parada el picaporta pica; a l'última la porta s'obre.
// Cada prompt és un plat tapat amb paper d'alumini: s'estira la punta d'esquerra a dreta fins que es destapa
// (o "Unwrap it for me", o Enter). Tocar el fons deixa un plat calent al graó i suma un sopar al comptador DINNERS
// (Age 7 → Age 28; a 23, "He left her the key"). Copiar dona una clau de llautó. Les regles són postals de Nadal
// que se segellen on les toques. So només després d'un gest.
(() => {
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const vibra = (p) => { try { navigator.vibrate && navigator.vibrate(p); } catch {} };
  let ac = null;
  const ctx = () => (ac = ac || new (window.AudioContext || window.webkitAudioContext)());
  const to = (fr, dur, fort, fi = fr, quan = 0, tipus = "sine") => {
    try {
      const c = ctx(), t = c.currentTime + quan, o = c.createOscillator(), g = c.createGain();
      o.type = tipus; o.frequency.setValueAtTime(fr, t); o.frequency.exponentialRampToValueAtTime(fi, t + dur);
      g.gain.setValueAtTime(fort, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
      o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + .02);
    } catch {}
  };
  const soroll = (dur, fort, de, a, quan = 0, tipus = "lowpass") => {
    try {
      const c = ctx(), t = c.currentTime + quan, n = Math.ceil(c.sampleRate * dur), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
      s.buffer = b; f.type = tipus; f.frequency.setValueAtTime(de, t); f.frequency.exponentialRampToValueAtTime(a, t + dur);
      g.gain.setValueAtTime(fort, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
      s.connect(f).connect(g).connect(c.destination); s.start(t); s.stop(t + dur + .02);
    } catch {}
  };
  const clinc = () => { to(1850, .4, .06, 1830); to(2470, .3, .035, 2450, .01); soroll(.06, .08, 6000, 2600, 0, "highpass"); };
  const crec = () => soroll(.06, .07, 5200, 2400, 0, "highpass");
  const destapa = () => { soroll(.4, .18, 7000, 1400, 0, "highpass"); to(660, .2, .05, 660, .08, "triangle"); to(880, .26, .05, 880, .16, "triangle"); };
  const pica = () => { to(120, .1, .3, 70); soroll(.09, .2, 900, 200); to(120, .1, .26, 70, .22); soroll(.09, .18, 900, 200, .22); };
  const campanes = () => [784, 988, 1175, 1568].forEach((f, i) => to(f, .7, .06, f, i * .13, "triangle"));

  const PORTA = `<svg viewBox="0 0 180 300" aria-hidden="true"><rect width="180" height="300" rx="2" fill="#2F5A3E"/><g fill="#29503A" stroke="#21422F" stroke-width="3"><rect x="22" y="22" width="58" height="96" rx="2"/><rect x="100" y="22" width="58" height="96" rx="2"/><rect x="22" y="152" width="58" height="124" rx="2"/><rect x="100" y="152" width="58" height="124" rx="2"/></g><rect x="62" y="130" width="56" height="10" rx="2" fill="#C9A24E"/><rect x="66" y="133" width="48" height="4" fill="#5E4A1E"/><circle cx="90" cy="54" r="8" fill="#B88F3E"/><g class="anella"><circle cx="90" cy="76" r="15" fill="none" stroke="#D9B45E" stroke-width="5"/></g><circle cx="158" cy="168" r="6" fill="#D2AA54"/></svg>`;
  const FANAL = `<svg viewBox="0 0 60 110" aria-hidden="true"><path d="M4 8 h26 v8" stroke="#2A2622" stroke-width="5" fill="none"/><path d="M30 16 l-14 14 h28 z" fill="#2A2622"/><rect class="vidre" x="18" y="30" width="24" height="44" fill="#FFD27A"/><path d="M18 30 v44 M42 30 v44 M30 30 v44" stroke="#2A2622" stroke-width="3"/><path d="M14 74 h32 l-6 10 h-20 z" fill="#2A2622"/></svg>`;
  const CLAU = `<svg viewBox="0 0 120 50" aria-hidden="true"><circle cx="22" cy="25" r="17" fill="none" stroke="#D4A64A" stroke-width="7"/><path d="M39 25 h70" stroke="#D4A64A" stroke-width="7" stroke-linecap="round"/><path d="M92 25 v14 M104 25 v10" stroke="#D4A64A" stroke-width="7" stroke-linecap="round"/></svg>`;

  // ---------- el portal ----------
  const portal = document.createElement("div");
  portal.id = "doorstep"; portal.setAttribute("aria-hidden", "true");
  portal.innerHTML = `<div class="neu"></div><div class="mur"><div class="llum"></div><div class="fanal">${FANAL}</div>
    <div class="marc"><div class="dins"></div><div class="fulla">${PORTA}</div></div><div class="grao"><div class="pila"></div></div></div>
    <div class="vorera"></div>`;
  document.body.prepend(portal);
  const anella = portal.querySelector(".anella"), pila = portal.querySelector(".pila");
  addEventListener("flyview", (e) => {
    const { index = 0, total = 1 } = e.detail || {};
    portal.style.setProperty("--g", (total > 1 ? index / (total - 1) : 0).toFixed(3));
    portal.classList.toggle("torn", total > 1 && index === total - 1);
    if (!quieto) { anella.classList.remove("pica"); void anella.getBoundingClientRect(); anella.classList.add("pica"); }
  });

  // ---------- el comptador de sopars ----------
  const hud = document.createElement("div");
  hud.id = "dinners"; hud.setAttribute("aria-live", "polite");
  hud.innerHTML = `<span class="k">Dinners</span><b>0</b><span class="edat">Age 7</span>`;
  document.body.append(hud);
  let fets = 0;
  const suma = () => {
    fets++;
    hud.querySelector("b").textContent = fets;
    hud.querySelector(".edat").textContent = fets >= 23 ? "He left her the key" : `Age ${6 + fets}`;
    if (fets <= 8) pila.insertAdjacentHTML("beforeend", `<i style="--n:${fets - 1}"></i>`);
    if (fets === 23) { hud.classList.add("fi"); portal.classList.add("torn"); setTimeout(campanes, 250); vibra([20, 60, 20, 60, 40]); }
    if (!quieto) { hud.classList.remove("pop"); hud.offsetWidth; hud.classList.add("pop"); }
  };

  // ---------- un plat calent ----------
  const plat = (x, y, gran = 1) => {
    if (quieto) return;
    const p = document.createElement("div");
    p.className = "puf"; p.style.left = x + "px"; p.style.top = y + "px";
    let h = `<b style="--k:${gran}"></b>`;
    for (let k = 0; k < 5; k++) h += `<i style="--dx:${(k - 2) * 13 + Math.round(Math.random() * 8 - 4)}px;--d:${(k * .07).toFixed(2)}s"></i>`;
    p.innerHTML = h + `<em>+1 dinner</em>`;
    document.body.append(p); setTimeout(() => p.remove(), 1500);
  };

  // ---------- tocar el fons: un sopar més ----------
  let baix = null;
  addEventListener("pointerdown", (e) => {
    baix = e.target.closest && e.target.closest(".slab.on, button, a, nav, header, .tapa") ? null : { x: e.clientX, y: e.clientY, t: performance.now() };
  });
  addEventListener("pointerup", (e) => {
    if (!baix || Math.hypot(e.clientX - baix.x, e.clientY - baix.y) > 10 || performance.now() - baix.t > 450) return;
    clinc(); vibra(15); plat(baix.x, baix.y); suma();
  });

  // ---------- el paper d'alumini sobre cada prompt ----------
  const slabs = [...document.querySelectorAll(".slab .code")];
  slabs.forEach((pre) => {
    const box = document.createElement("div");
    box.className = "gbox";
    pre.before(box); box.append(pre);
    box.insertAdjacentHTML("beforeend", `<div class="tapa" data-nofly tabindex="0" role="group" aria-label="A plate wrapped in foil. Pull the corner across to unwrap it, or press Enter."><div class="foil"></div><div class="vora"></div><div class="diu">Still warm.<br><span class="estat">Pull the foil off to see the prompt.</span></div><div class="punta"></div><button class="serveix" type="button">Unwrap it for me</button></div>`);
    const tapa = box.querySelector(".tapa"), punta = box.querySelector(".punta"), estat = box.querySelector(".estat");
    let x = 0, fet = false, ag = null, so = 0;
    const max = () => Math.max(1, tapa.offsetWidth - punta.offsetWidth - 24);
    const pinta = () => {
      const p = Math.min(1, x / max());
      punta.style.transform = `translateX(${x}px)`;
      tapa.style.setProperty("--fins", (x + 12 + punta.offsetWidth / 2) + "px");
      tapa.style.setProperty("--p", p.toFixed(3));
      if (!fet && x > 0) estat.textContent = p < .5 ? `Keep pulling. ${Math.round(p * 100)}% unwrapped` : `Nearly there. ${Math.round(p * 100)}% unwrapped`;
      return p;
    };
    const obre = () => {
      if (fet) return; fet = true;
      tapa.classList.add("estira"); x = max(); punta.classList.add("solt"); pinta();
      estat.textContent = "Unwrapped. Here's the prompt.";
      destapa(); vibra([10, 40, 20]); suma();
      const r = tapa.getBoundingClientRect(); plat(r.left + r.width / 2, r.top + r.height / 2, 1.4);
      setTimeout(() => { box.classList.add("open"); box.closest(".slab")?.classList.add("passat"); }, quieto ? 0 : 520);
    };
    box.posa = obre;
    tapa.addEventListener("pointerdown", (e) => {
      e.stopPropagation();
      if (fet || e.target.closest("button")) return;
      punta.classList.remove("solt"); tapa.classList.add("estira");
      ag = e.clientX;
      try { tapa.setPointerCapture(e.pointerId); } catch {}
    });
    tapa.addEventListener("pointermove", (e) => {
      if (ag === null || fet) return;
      const nou = Math.min(max(), Math.max(x, x + e.clientX - ag));
      so += nou - x; x = nou; ag = e.clientX;
      if (so > 40) { so = 0; crec(); }
      if (pinta() >= .97) obre();
    });
    const deixa = () => { ag = null; };
    tapa.addEventListener("pointerup", deixa); tapa.addEventListener("pointercancel", deixa);
    tapa.addEventListener("keydown", (e) => { if (e.target === tapa && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); e.stopPropagation(); obre(); } });
    ["touchstart", "touchmove", "mousedown", "wheel", "click"].forEach((t) => tapa.addEventListener(t, (e) => e.stopPropagation(), { passive: true }));
    box.querySelector(".serveix").addEventListener("click", (e) => { e.stopPropagation(); obre(); });
  });

  // ---------- copiar: una clau de llautó ----------
  const t = document.createElement("div"); t.id = "clau"; t.setAttribute("aria-hidden", "true"); document.body.append(t);
  document.querySelectorAll(".cp[data-copy]").forEach((b) => b.addEventListener("click", () => {
    b.closest(".slab")?.querySelector(".gbox")?.posa();
    t.innerHTML = `<i class="key">${CLAU}</i><div><b>Your turn</b><span>Copied. Bring dinner.</span></div>`;
    t.classList.remove("on"); t.offsetWidth; t.classList.add("on");
    clearTimeout(t.t); t.t = setTimeout(() => t.classList.remove("on"), 2600);
    vibra(25);
  }));

  // ---------- regles: postals de Nadal que se segellen ----------
  document.querySelectorAll(".slab.rule").forEach((s) => {
    s.tabIndex = 0;
    s.insertAdjacentHTML("beforeend", `<span class="toc">Unsigned. Tap to seal it</span>`);
    let marques = 0;
    const marca = (px, py) => {
      if (marques < 4) {
        marques++;
        s.insertAdjacentHTML("beforeend", `<i class="segell" style="left:${px}px;top:${py}px;--r:${Math.round(Math.random() * 50 - 25)}deg"></i>`);
      }
      s.classList.add("marcada"); s.querySelector(".toc").textContent = "Sealed. From you";
      pica(); vibra(20); suma();
    };
    s.addEventListener("click", (e) => {
      if (e.target.closest("a, button")) return;
      const r = s.getBoundingClientRect(), kx = s.offsetWidth / (r.width || 1), ky = s.offsetHeight / (r.height || 1);
      marca((e.clientX - r.left) * kx, (e.clientY - r.top) * ky + s.scrollTop);
    });
    s.addEventListener("keydown", (e) => { if (e.key === "Enter") marca(s.offsetWidth * .8, s.offsetHeight * .3 + s.scrollTop); });
  });

  // ---------- el testament ----------
  const fi = [...document.querySelectorAll(".stop")].find((s) => /outro/i.test(s.dataset.label || ""));
  const txt = fi && fi.querySelector(".slab p:not(.k)");
  if (txt) txt.insertAdjacentHTML("beforebegin", `<div class="menu"><div class="h">Last will</div><div><span>Images</span><span>12</span></div><div><span>Clips</span><span>6</span></div><div><span>Seconds</span><span>22.9</span></div><div><span>Christmas dinners</span><span>23</span></div><div><span>The house</span><span>To her</span></div></div>`);
})();
