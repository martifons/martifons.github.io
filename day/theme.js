// DAY (T24) — "One more day." Fons: un cel que passa de la nit de l'hospital a l'alba i a la llum daurada de la tarda,
// a mesura que es demanen dies. Cada prompt és sota un rellotge de sorra que s'ha acabat: un toc (o Enter, o el botó)
// és aixecar un dit i demanar un dia més; el rellotge es gira, la sorra cau i el prompt queda destapat. Cada dia concedit
// afegeix un tros al dibuix de cera del racó (herba, dos arbres, la nena, la figura, el sol). Amb tots, el paper
// s'envelleix i es plega, i el comptador diu "I'm ready now."
(() => {
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const vibra = (p) => { try { navigator.userActivation && navigator.userActivation.hasBeenActive && navigator.vibrate && navigator.vibrate(p); } catch {} };
  let ac = null;
  const ctx = () => (ac = ac || new (window.AudioContext || window.webkitAudioContext)());
  const soroll = (dur, fort, freq, quan = 0, pla = false) => {
    try {
      const c = ctx(), t = c.currentTime + quan, n = Math.floor(c.sampleRate * dur);
      const buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (pla ? Math.min(1, i / 800, (n - i) / 4000) : Math.pow(1 - i / n, 3));
      const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
      f.type = "bandpass"; f.frequency.value = freq; f.Q.value = .9; g.gain.value = fort;
      s.buffer = buf; s.connect(f).connect(g).connect(c.destination); s.start(t);
    } catch {}
  };
  const to = (fr, dur, fort, quan = 0, tipus = "sine") => {
    try {
      const c = ctx(), t = c.currentTime + quan, o = c.createOscillator(), g = c.createGain();
      o.type = tipus; o.frequency.setValueAtTime(fr, t);
      g.gain.setValueAtTime(fort, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
      o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + .02);
    } catch {}
  };
  const gira = () => { soroll(.06, .45, 900); to(180, .18, .06, 0, "triangle"); };
  const sorra = () => soroll(1.15, .05, 6200, .05, true);
  const dia = () => { to(784, .5, .05); to(1175, .7, .04, .12); };
  const fi = () => [523, 659, 784, 1047].forEach((f, i) => to(f, 1.1, .05, i * .18));

  // ---------- el cel i el dibuix ----------
  const fons = document.createElement("div");
  fons.id = "dayroom"; fons.setAttribute("aria-hidden", "true");
  let estels = ""; for (let i = 0; i < 40; i++) estels += `<i style="--x:${(i * 41) % 100}%;--y:${(i * 23) % 62}%;--d:${2 + (i % 5)}s;--r:${-((i * 1.3) % 5)}s"></i>`;
  const P = (d, c, w = 3) => `<path pathLength="1" d="${d}" stroke="${c}" stroke-width="${w}"/>`;
  const trossos = [
    P("M8 97 C40 93 100 99 142 95 M16 96 l2 -7 M30 96 l2 -6 M44 96 l2 -7 M104 96 l2 -6 M118 96 l2 -7 M136 96 l2 -6", "#3FA34D"),
    P("M22 95 L22 72", "#8A5A35", 4) + P("M11 64 a11 11 0 1 0 22 0 a11 11 0 1 0 -22 0", "#3FA34D"),
    P("M126 95 L126 72", "#8A5A35", 4) + P("M115 64 a11 11 0 1 0 22 0 a11 11 0 1 0 -22 0", "#3FA34D"),
    P("M50 50 a8 8 0 1 0 16 0 a8 8 0 1 0 -16 0 M55 52 q3 3 6 0", "#D9A27A", 2.5) + P("M58 60 L48 82 L68 82 Z M66 69 L77 67", "#F5C518") + P("M54 82 L54 94 M62 82 L62 94", "#D9A27A", 2.5),
    P("M92 38 C83 44 82 70 80 94 L104 94 C102 70 101 44 92 38 Z M84 67 L78 67", "#1A1A1A") + P("M86 50 a6 6 0 1 0 12 0 a6 6 0 1 0 -12 0 M89 49 l1 0 M94 49 l1 0", "#9A9A9A", 2),
    P("M124 18 a8 8 0 1 0 16 0 a8 8 0 1 0 -16 0 M132 4 l0 -3 M144 8 l2 -2 M146 18 l3 0 M120 8 l-2 -2 M118 18 l-3 0", "#F5B300")
  ];
  fons.innerHTML = `<div class="cel nit"></div><div class="estels">${estels}</div><div class="cel alba"></div><div class="cel daurat"></div>`
    + `<div class="paper"><svg viewBox="0 0 150 104"><defs><filter id="cera"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="1" seed="4"/><feDisplacementMap in="SourceGraphic" scale="1.6"/></filter></defs><g filter="url(#cera)" fill="none" stroke-linecap="round" stroke-linejoin="round">${trossos.map((t, i) => `<g class="tros" data-k="${i}">${t}</g>`).join("")}</g></svg><i class="plec h"></i><i class="plec v"></i></div>`;
  document.body.prepend(fons);
  const grups = [...fons.querySelectorAll(".tros")];

  // ---------- el comptador ----------
  const slabs = [...document.querySelectorAll(".slab .code")];
  const total = slabs.length;
  const hud = document.createElement("div");
  hud.id = "days"; hud.setAttribute("aria-live", "polite");
  hud.innerHTML = `<span class="k">Days given</span><b>0</b><span class="sub">of ${total}. Ask for one more</span>`;
  document.body.append(hud);
  let fets = 0;
  const suma = () => {
    fets++;
    hud.querySelector("b").textContent = fets;
    hud.querySelector(".sub").textContent = fets >= total ? "I'm ready now." : fets === total - 1 ? "You kept it." : `of ${total}. One more?`;
    fons.style.setProperty("--p", (fets / total).toFixed(3));
    grups.slice(0, Math.round(grups.length * fets / total)).forEach((g) => g.classList.add("on"));
    if (fets >= total) { hud.classList.add("fi"); setTimeout(() => fons.classList.add("tot"), quieto ? 0 : 900); fi(); vibra([20, 80, 20, 80, 60]); }
    else { dia(); }
    if (!quieto) { hud.classList.remove("pop"); hud.offsetWidth; hud.classList.add("pop"); }
  };

  // ---------- el rellotge de sorra sobre cada prompt ----------
  slabs.forEach((pre, n) => {
    const box = document.createElement("div");
    box.className = "pbox";
    pre.before(box); box.append(pre);
    const id = `bulb${n}`;
    box.insertAdjacentHTML("beforeend", `<div class="tapa" data-nofly tabindex="0" role="button" aria-label="A prompt under an hourglass that has run out. Tap or press Enter to ask for one more day."><div class="rellotge"><svg viewBox="0 0 100 160" aria-hidden="true"><defs><clipPath id="${id}a"><path d="M28 14 C28 50 48 66 48 80 L52 80 C52 66 72 50 72 14 Z"/></clipPath><clipPath id="${id}b"><path d="M48 80 C48 94 28 110 28 146 L72 146 C72 110 52 94 52 80 Z"/></clipPath></defs><g class="vol"><g clip-path="url(#${id}a)"><rect class="sa" x="20" y="14" width="60" height="66"/></g><g clip-path="url(#${id}b)"><rect class="sb" x="20" y="80" width="60" height="66"/></g><rect class="raig" x="49.2" y="80" width="1.6" height="64"/><path class="vidre" d="M28 14 C28 50 48 66 48 80 C48 94 28 110 28 146 L72 146 C72 110 52 94 52 80 C52 66 72 50 72 14 Z"/><rect class="fusta" x="10" y="5" width="80" height="10" rx="3"/><rect class="fusta" x="10" y="145" width="80" height="10" rx="3"/><rect class="pal" x="15" y="15" width="5" height="130"/><rect class="pal" x="80" y="15" width="5" height="130"/></g></svg></div><div class="diu">Can I have one more day?<br><span class="estat">Raise a finger: tap the hourglass.</span></div><button class="serveix" type="button">Ask for me</button></div>`);
    const tapa = box.querySelector(".tapa"), vol = box.querySelector(".vol"), estat = box.querySelector(".estat");
    let fet = false;
    const demana = () => {
      if (fet) return;
      fet = true;
      tapa.classList.add("gira"); gira(); vibra(15);
      estat.textContent = "One more day.";
      const obre = () => { box.classList.add("open"); box.closest(".slab")?.classList.add("passat"); };
      if (quieto) { tapa.classList.add("buit"); suma(); obre(); return; }
      setTimeout(() => {
        vol.style.transition = "none"; tapa.classList.remove("gira"); tapa.classList.add("ple"); vol.offsetWidth; vol.style.transition = "";
        requestAnimationFrame(() => { tapa.classList.add("cau"); sorra(); });
      }, 650);
      setTimeout(() => { estat.textContent = "Granted."; suma(); }, 1850);
      setTimeout(obre, 2500);
    };
    box.posa = demana;
    tapa.addEventListener("click", (e) => { e.stopPropagation(); demana(); });
    tapa.addEventListener("keydown", (e) => { if (e.target === tapa && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); e.stopPropagation(); demana(); } });
    ["touchstart", "touchmove", "mousedown", "wheel"].forEach((t) => tapa.addEventListener(t, (e) => e.stopPropagation(), { passive: true }));
    box.querySelector(".serveix").addEventListener("click", (e) => { e.stopPropagation(); demana(); });
  });

  // ---------- copiar: gira el rellotge si cal ----------
  document.querySelectorAll(".cp[data-copy]").forEach((b) => b.addEventListener("click", () => {
    b.closest(".slab")?.querySelector(".pbox")?.posa();
  }));

  // ---------- regles: aixecar un dit ----------
  document.querySelectorAll(".slab.rule").forEach((s) => {
    s.tabIndex = 0;
    s.insertAdjacentHTML("beforeend", `<span class="toc">Tap to raise a finger</span>`);
    const marca = () => { if (s.classList.contains("marcada")) return; s.classList.add("marcada"); s.querySelector(".toc").textContent = "One more. Noted"; to(988, .4, .05); vibra(20); };
    s.addEventListener("click", (e) => { if (!e.target.closest("a, button")) marca(); });
    s.addEventListener("keydown", (e) => { if (e.key === "Enter") marca(); });
  });
})();
