// PROM (T30) — Fons: l'entrada d'un hotel de nit, amb la marquesina de bombetes apagada i el carrer mullat.
// Cada prompt és darrere d'un carnet d'identitat: en tocar-lo (o Enter, o el botó) passa la llanterna del porter,
// cau un segell vermell «21+ · OK» i el carnet llisca fora. Cada carnet revisat encén una fila de bombetes.
// Amb l'últim, el fons es torna el saló de ball: s'encén l'aranya, una parella balla en silueta i cauen pètals.
// Les regles es «segellen» amb el tampó ADMITTED.
(() => {
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const vibra = (p) => { try { navigator.userActivation && navigator.userActivation.hasBeenActive && navigator.vibrate && navigator.vibrate(p); } catch {} };
  let ac = null;
  const ctx = () => (ac = ac || new (window.AudioContext || window.webkitAudioContext)());
  const to = (de, a, dur, fort, quan = 0, tipus = "sine") => {
    try {
      const c = ctx(), t = c.currentTime + quan, o = c.createOscillator(), g = c.createGain();
      o.type = tipus; o.frequency.setValueAtTime(de, t); o.frequency.exponentialRampToValueAtTime(a, t + dur);
      g.gain.setValueAtTime(fort, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
      o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + .02);
    } catch {}
  };
  const soroll = (dur, fort, de, a, quan = 0) => {
    try {
      const c = ctx(), t = c.currentTime + quan, n = Math.floor(c.sampleRate * dur);
      const buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
      const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
      f.type = "lowpass"; f.frequency.setValueAtTime(de, t); f.frequency.exponentialRampToValueAtTime(a, t + dur); g.gain.value = fort;
      s.buffer = buf; s.connect(f).connect(g).connect(c.destination); s.start(t);
    } catch {}
  };
  const segell = () => { soroll(.12, .9, 900, 120); to(110, 60, .12, .25); };
  const bombeta = () => { to(1760, 1760, .12, .03, 0, "triangle"); to(2637, 2637, .2, .02, .05, "triangle"); };
  const vals = () => [392, 494, 587, 784, 587, 494, 392].forEach((f, i) => to(f, f, .55, .035, .3 + i * .32, "triangle"));

  let llavor = 30;
  const atzar = () => { llavor = (llavor * 16807) % 2147483647; return llavor / 2147483647; };

  const slabs = [...document.querySelectorAll(".slab .code")];
  const total = slabs.length;
  const mobil = innerWidth <= 760;

  // ---------- l'hotel ----------
  const files = Array.from({ length: total }, (_, f) => {
    let b = "";
    const n = 15;
    for (let c = 0; c < n; c++) b += `<circle cx="${40 + c * (920 / (n - 1))}" cy="${150 + f * 22}" r="6"/>`;
    return `<g class="fila" data-k="${f}">${b}</g>`;
  }).join("");
  const hotel = document.createElement("div");
  hotel.id = "hotel"; hotel.setAttribute("aria-hidden", "true");
  hotel.innerHTML = `<div class="nit"></div><div class="sala"></div>`
    + `<svg class="marquesina" viewBox="0 0 1000 400" preserveAspectRatio="xMidYMin slice">`
    + `<rect class="tendal" x="0" y="120" width="1000" height="${40 + total * 22}" rx="6"/>${files}`
    + `<rect class="pal" x="60" y="${160 + total * 22}" width="10" height="400"/><rect class="pal" x="930" y="${160 + total * 22}" width="10" height="400"/></svg>`
    + `<div class="aranya"><i></i></div>`
    + `<svg class="parella" viewBox="-60 -150 120 160"><g class="gir">`
    + `<circle cx="-14" cy="-128" r="10"/><path d="M-24 -116 L-4 -116 L-2 -60 L-8 0 L-16 0 L-18 -60 Z"/>`
    + `<circle cx="16" cy="-122" r="9"/><path class="vestit" d="M6 -112 L26 -112 L30 -70 L48 0 L-6 0 L8 -70 Z"/>`
    + `<path d="M-4 -104 L10 -100" stroke-width="5"/></g></svg>`
    + `<div class="petals"></div>`;
  document.body.prepend(hotel);
  const pet = hotel.querySelector(".petals");
  pet.innerHTML = Array.from({ length: mobil ? 30 : 60 }, () =>
    `<i style="left:${(atzar() * 100).toFixed(1)}%;--d:${(atzar() * 3).toFixed(2)}s;--t:${(4 + atzar() * 4).toFixed(2)}s;--g:${Math.round(atzar() * 540 - 270)}deg;--x:${Math.round(atzar() * 120 - 60)}px"></i>`).join("");

  // ---------- el comptador del porter ----------
  const hud = document.createElement("div");
  hud.id = "porter"; hud.setAttribute("aria-live", "polite");
  hud.innerHTML = `<span class="k">IDs checked</span><b>0</b><span class="sub">of ${total}. The doorman is waiting.</span>`;
  document.body.append(hud);
  const frases = ["Twenty-one and over.", "Nice try.", "This is your mother's.", "You're fine, sir."];
  let fets = 0;
  const suma = () => {
    fets++;
    hud.querySelector("b").textContent = fets;
    hud.querySelector(".sub").textContent = fets >= total ? "Count me in." : `of ${total}. ${frases[Math.min(frases.length - 1, fets - 1)]}`;
    hotel.querySelectorAll(".fila").forEach((f) => { if (+f.dataset.k < fets) f.classList.add("on"); });
    bombeta(); vibra(16);
    if (fets >= total) { hotel.classList.add("fi"); hud.classList.add("fi"); vibra([20, 80, 20, 80, 60]); vals(); }
    if (!quieto) { hud.classList.remove("pop"); hud.offsetWidth; hud.classList.add("pop"); }
  };

  // ---------- el carnet sobre cada prompt ----------
  const anys = ["1956", "1956", "1956", "1951", "1956"];
  slabs.forEach((pre, n) => {
    const box = document.createElement("div");
    box.className = "pbox";
    pre.before(box); box.append(pre);
    box.insertAdjacentHTML("beforeend", `<div class="carnet" data-nofly tabindex="0" role="button" aria-label="A prompt behind an ID card. Tap or press Enter to show it to the doorman.">`
      + `<div class="targeta"><div class="cap"><span>Identification</span><span>Take ${n + 1}</span></div>`
      + `<div class="cos"><div class="foto"><i></i></div><div class="dades"><span class="l">Born</span><span class="v">${anys[n]}</span>`
      + `<span class="l">Tonight</span><span class="v">The ballroom</span></div></div>`
      + `<div class="banda"></div><div class="tampo">21+ · OK</div></div>`
      + `<div class="llum"></div><button class="mostra" type="button">Show your ID</button></div>`);
    const carnet = box.querySelector(".carnet");
    let fet = false;
    const mostra = () => {
      if (fet) return;
      fet = true;
      const fora = () => { box.classList.add("open"); box.closest(".slab")?.classList.add("passat"); };
      if (quieto) { segell(); suma(); fora(); return; }
      carnet.classList.add("llanterna");
      setTimeout(() => { carnet.classList.add("segellat"); segell(); }, 650);
      setTimeout(suma, 900);
      setTimeout(() => carnet.classList.add("fora"), 1350);
      setTimeout(fora, 1800);
    };
    box.posa = mostra;
    carnet.addEventListener("click", (e) => { e.stopPropagation(); mostra(); });
    carnet.addEventListener("keydown", (e) => { if (e.target === carnet && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); e.stopPropagation(); mostra(); } });
    ["touchstart", "touchmove", "mousedown", "wheel"].forEach((t) => carnet.addEventListener(t, (e) => e.stopPropagation(), { passive: true }));
    box.querySelector(".mostra").addEventListener("click", (e) => { e.stopPropagation(); mostra(); });
  });

  // ---------- copiar: ensenya el carnet si cal ----------
  document.querySelectorAll(".cp[data-copy]").forEach((b) => b.addEventListener("click", () => {
    b.closest(".slab")?.querySelector(".pbox")?.posa();
  }));

  // ---------- regles: tampó ADMITTED ----------
  document.querySelectorAll(".slab.rule").forEach((s) => {
    s.tabIndex = 0;
    s.insertAdjacentHTML("beforeend", `<span class="toc">Tap to stamp it</span><span class="admes" aria-hidden="true">Admitted</span>`);
    const tampa = () => {
      if (s.classList.contains("segellada")) return;
      s.classList.add("segellada"); s.querySelector(".toc").textContent = "Admitted. Enjoy the party."; segell(); vibra(20);
    };
    s.addEventListener("click", (e) => { if (!e.target.closest("a, button")) tampa(); });
    s.addEventListener("keydown", (e) => { if (e.key === "Enter") tampa(); });
  });
})();
