// GLASS (T25) — "Don't touch the glass." Fons: la paret rosada de la joieria amb el llum de llautó. Cada prompt és dins una
// vitrina amb el rètol "Please don't touch the glass" i una etiqueta de preu ("More than your house"). Tocar-la (o Enter, o el
// botó) hi deixa la teva empremta: sona la campaneta, l'etiqueta es gira a "Free" i el vidre puja. Cada vitrina oberta encén
// una part del collaret del racó; l'última, el safir gros del mig, i el comptador diu "You're the manager now.".
(() => {
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const vibra = (p) => { try { navigator.userActivation && navigator.userActivation.hasBeenActive && navigator.vibrate && navigator.vibrate(p); } catch {} };
  let ac = null;
  const ctx = () => (ac = ac || new (window.AudioContext || window.webkitAudioContext)());
  const soroll = (dur, fort, freq, quan = 0) => {
    try {
      const c = ctx(), t = c.currentTime + quan, n = Math.floor(c.sampleRate * dur);
      const buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.min(1, i / 600, (n - i) / 3000);
      const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
      f.type = "bandpass"; f.frequency.value = freq; f.Q.value = .8; g.gain.value = fort;
      s.buffer = buf; s.connect(f).connect(g).connect(c.destination); s.start(t);
    } catch {}
  };
  const to = (fr, dur, fort, quan = 0) => {
    try {
      const c = ctx(), t = c.currentTime + quan, o = c.createOscillator(), g = c.createGain();
      o.type = "sine"; o.frequency.setValueAtTime(fr, t);
      g.gain.setValueAtTime(fort, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
      o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + .02);
    } catch {}
  };
  const toc = () => { soroll(.05, .12, 900); };
  const campana = () => { to(2093, .9, .06, .18); to(4186, .5, .02, .18); };
  const puja = () => soroll(.55, .05, 420, .75);
  const pedra = () => { to(1568, .5, .04, .95); to(2349, .6, .03, 1.03); };
  const fi = () => [1047, 1319, 1568, 2093].forEach((f, i) => to(f, .9, .05, 1 + i * .12));

  // l'empremta: sis arcs dins un oval
  const ditada = `<svg class="ditada" viewBox="0 0 60 78" aria-hidden="true"><g fill="none" stroke-width="2.4" stroke-linecap="round"><path d="M12 58 C4 36 10 10 30 9 C50 10 56 34 50 54"/><path d="M18 64 C10 42 14 18 30 17 C46 18 49 40 44 62"/><path d="M24 68 C17 48 19 26 30 25 C41 26 43 46 38 68"/><path d="M29 71 C25 54 25 34 30 33 C36 35 36 54 33 71"/><path d="M8 44 C7 28 12 14 20 8"/><path d="M52 44 C54 28 50 16 42 9"/></g></svg>`;

  // ---------- la botiga i el collaret ----------
  const fons = document.createElement("div");
  fons.id = "vitrina"; fons.setAttribute("aria-hidden", "true");
  const pedres = [[31, 45], [52, 66], [100, 78], [148, 66], [169, 45]];
  fons.innerHTML = `<div class="paret"></div><div class="llum"></div>`
    + `<div class="coixi"><svg viewBox="0 0 200 130"><path class="cadena" d="M20 14 C24 50 60 74 100 74 C140 74 176 50 180 14"/>`
    + pedres.map(([x, y], i) => { const r = i === 2 ? 15 : 9.5; return `<g class="pedra" data-k="${i}" transform="translate(${x} ${y + (i === 2 ? 12 : 0)})"><circle r="${r + 2.6}"/><path class="cos" d="M0 ${-r} L${r * .82} ${-r * .4} L${r * .82} ${r * .45} L0 ${r} L${-r * .82} ${r * .45} L${-r * .82} ${-r * .4} Z"/><path class="faceta" d="M0 ${-r} L${r * .36} ${-r * .15} L0 ${r * .35} L${-r * .36} ${-r * .15} Z"/></g>`; }).join("")
    + `</svg></div>`;
  document.body.prepend(fons);
  const pedra1 = (k) => fons.querySelector(`.pedra[data-k="${k}"]`);
  const grups = [[0], [4], [1, 3], [2]].map((g) => g.map(pedra1));

  // ---------- el comptador ----------
  const slabs = [...document.querySelectorAll(".slab .code")];
  const total = slabs.length;
  const hud = document.createElement("div");
  hud.id = "cases"; hud.setAttribute("aria-live", "polite");
  hud.innerHTML = `<span class="k">Cases opened</span><b>0</b><span class="sub">of ${total}. Don't touch the glass.</span>`;
  document.body.append(hud);
  let fets = 0;
  const suma = () => {
    fets++;
    hud.querySelector("b").textContent = fets;
    hud.querySelector(".sub").textContent = fets >= total ? "You're the manager now." : fets === 1 ? `of ${total}. You touched it.` : `of ${total}. You missed a spot, dear.`;
    grups.slice(0, Math.round(grups.length * fets / total)).flat().forEach((g) => g.classList.add("on"));
    if (fets >= total) { hud.classList.add("fi"); fons.classList.add("tot"); fi(); vibra([20, 80, 20, 80, 60]); } else pedra();
    if (!quieto) { hud.classList.remove("pop"); hud.offsetWidth; hud.classList.add("pop"); }
  };

  // ---------- la vitrina sobre cada prompt ----------
  slabs.forEach((pre) => {
    const box = document.createElement("div");
    box.className = "pbox";
    pre.before(box); box.append(pre);
    box.insertAdjacentHTML("beforeend", `<div class="tapa" data-nofly tabindex="0" role="button" aria-label="A prompt behind a jewellery shop glass. Tap or press Enter to touch the glass and open it."><i class="reflex"></i><div class="placa">Please don't touch the glass</div><div class="etiqueta"><i class="fil"></i><span class="cara a"><small>Price</small>More than your house</span><span class="cara b"><small>Price</small>Free, dear</span></div><div class="estat">Go on. One finger.</div><button class="serveix" type="button">Open the case</button></div>`);
    const tapa = box.querySelector(".tapa"), estat = box.querySelector(".estat");
    let fet = false;
    const obre = (e) => {
      if (fet) return;
      fet = true;
      const r = tapa.getBoundingClientRect(), ambPunt = e && e.clientX && e.target.closest && !e.target.closest(".serveix");
      const x = ambPunt ? e.clientX - r.left : r.width * .5, y = ambPunt ? e.clientY - r.top : r.height * .5;
      tapa.insertAdjacentHTML("beforeend", ditada);
      const d = tapa.querySelector(".ditada");
      d.style.left = `${Math.max(34, Math.min(r.width - 34, x))}px`; d.style.top = `${Math.max(44, Math.min(r.height - 44, y))}px`;
      toc(); campana(); vibra(15);
      tapa.classList.add("tocada"); estat.textContent = "You touched it.";
      const fora = () => { box.classList.add("open"); box.closest(".slab")?.classList.add("passat"); };
      if (quieto) { suma(); fora(); return; }
      puja();
      setTimeout(suma, 500);
      setTimeout(fora, 1050);
    };
    box.posa = obre;
    tapa.addEventListener("click", (e) => { e.stopPropagation(); obre(e); });
    tapa.addEventListener("keydown", (e) => { if (e.target === tapa && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); e.stopPropagation(); obre(); } });
    ["touchstart", "touchmove", "mousedown", "wheel"].forEach((t) => tapa.addEventListener(t, (e) => e.stopPropagation(), { passive: true }));
    box.querySelector(".serveix").addEventListener("click", (e) => { e.stopPropagation(); obre(); });
  });

  // ---------- copiar: obre la vitrina si cal ----------
  document.querySelectorAll(".cp[data-copy]").forEach((b) => b.addEventListener("click", () => {
    b.closest(".slab")?.querySelector(".pbox")?.posa();
  }));

  // ---------- regles: deixar-hi una empremta ----------
  document.querySelectorAll(".slab.rule").forEach((s) => {
    s.tabIndex = 0;
    s.insertAdjacentHTML("beforeend", `<span class="toc">Tap to leave a fingerprint</span>`);
    const marca = () => { if (s.classList.contains("marcada")) return; s.classList.add("marcada"); s.insertAdjacentHTML("beforeend", ditada); s.querySelector(".toc").textContent = "You missed a spot, dear."; toc(); to(2093, .6, .04, .08); vibra(20); };
    s.addEventListener("click", (e) => { if (!e.target.closest("a, button")) marca(); });
    s.addEventListener("keydown", (e) => { if (e.key === "Enter") marca(); });
  });
})();
