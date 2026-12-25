// FAN (T29) — Fons: un estadi buit abans de l'alba, amb cinc torres de focus apagades i les grades fosques.
// Cada prompt és darrere d'una reixa de ferro de la porta de l'estadi: en tocar-la (o Enter, o el botó) gira la clau,
// les barres pugen i a sota hi ha el prompt. Cada porta oberta encén una torre de focus i fa sortir el sol una mica més.
// Amb l'última, s'encén tot, cau confeti i a la grada s'aixeca un sol aficionat. Les regles es "signen" amb una firma.
(() => {
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const vibra = (p) => { try { navigator.userActivation && navigator.userActivation.hasBeenActive && navigator.vibrate && navigator.vibrate(p); } catch {} };
  let ac = null;
  const ctx = () => (ac = ac || new (window.AudioContext || window.webkitAudioContext)());
  const soroll = (dur, fort, de, a, quan = 0, tipus = "lowpass") => {
    try {
      const c = ctx(), t = c.currentTime + quan, n = Math.floor(c.sampleRate * dur);
      const buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.min(1, i / 60) * Math.pow(1 - i / n, 2);
      const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
      f.type = tipus; f.frequency.setValueAtTime(de, t); f.frequency.exponentialRampToValueAtTime(a, t + dur); g.gain.value = fort;
      s.buffer = buf; s.connect(f).connect(g).connect(c.destination); s.start(t);
    } catch {}
  };
  const to = (fr, a, dur, fort, quan = 0, ona = "sine") => {
    try {
      const c = ctx(), t = c.currentTime + quan, o = c.createOscillator(), g = c.createGain();
      o.type = ona; o.frequency.setValueAtTime(fr, t); o.frequency.exponentialRampToValueAtTime(a, t + dur);
      g.gain.setValueAtTime(fort, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
      o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + .02);
    } catch {}
  };
  const clau = () => { soroll(.05, .35, 3000, 900); soroll(.06, .3, 2200, 600, .12, "bandpass"); to(220, 180, .12, .08, .12, "square"); };
  const reixa = () => { for (let i = 0; i < 5; i++) soroll(.12, .14, 1400 - i * 120, 300, .2 + i * .05, "bandpass"); to(140, 90, .5, .1, .25, "sawtooth"); };
  const focus = () => { soroll(.04, .5, 5000, 2000); to(60, 60, .9, .05, .02, "sawtooth"); to(2400, 2380, .5, .015, .05); };
  const xiulet = (q = 0) => { to(2900, 3000, .35, .05, q, "square"); to(2900, 3000, .6, .05, q + .45, "square"); };
  const ploma = () => soroll(.35, .2, 5000, 2500, 0, "highpass");

  let llavor = 29;
  const atzar = () => { llavor = (llavor * 16807) % 2147483647; return llavor / 2147483647; };

  const slabs = [...document.querySelectorAll(".slab .code")];
  const total = slabs.length;
  const mobil = innerWidth <= 760;

  // ---------- l'estadi ----------
  const torre = (i) => {
    const x = 8 + i * 21;
    let llums = "";
    for (let f = 0; f < 3; f++) for (let c = 0; c < 4; c++) llums += `<circle cx="${-15 + c * 10}" cy="${-14 + f * 9}" r="3.6"/>`;
    return `<g class="torre" data-k="${i}" transform="translate(${x * 10} ${i % 2 ? 150 : 120})">`
      + `<polygon class="feix" points="-26,-6 26,-6 260,760 -260,760"/>`
      + `<rect x="-3" y="10" width="6" height="640" fill="#141A22"/>`
      + `<rect x="-24" y="-22" width="48" height="32" rx="3" fill="#1C2430"/><g class="bombetes">${llums}</g></g>`;
  };
  let seients = "";
  for (let f = 0; f < 9; f++) for (let c = 0; c < 62; c++) {
    seients += `<rect x="${(c * 16.3 + (f % 2) * 8).toFixed(1)}" y="${560 + f * 22}" width="11" height="8" rx="2"/>`;
  }
  const estadi = document.createElement("div");
  estadi.id = "estadi"; estadi.setAttribute("aria-hidden", "true");
  estadi.innerHTML = `<div class="cel"></div><div class="sol"></div>`
    + `<svg class="nit" viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMax slice">`
    + `<path d="M0 520 L0 380 Q500 300 1000 380 L1000 520 Z" fill="#0E131A"/>`
    + `<g class="seients" fill="#1F2833">${seients}</g>`
    + `<rect class="gespa" x="0" y="770" width="1000" height="230"/>`
    + `<g class="ratlles">${Array.from({ length: 7 }, (_, i) => `<rect x="${i * 143}" y="770" width="72" height="230"/>`).join("")}</g>`
    + `<path d="M500 790 L500 1000 M380 1000 Q500 860 620 1000" stroke="rgba(255,255,255,.35)" stroke-width="3" fill="none"/>`
    + Array.from({ length: total }, (_, i) => torre(i)).join("")
    + `<g class="fan" transform="translate(612 722)"><circle cy="-30" r="7"/><path d="M-8 -22 L8 -22 L10 6 L-10 6 Z"/><path class="braç" d="M7 -18 L22 -40" stroke-width="5" stroke-linecap="round"/><path class="braç" d="M-7 -18 L-22 -40" stroke-width="5" stroke-linecap="round"/></g>`
    + `</svg><div class="confeti"></div>`;
  document.body.prepend(estadi);
  const conf = estadi.querySelector(".confeti");
  const colors = ["#FF6A13", "#FFFFFF", "#F6D04D", "#C7D3DF"];
  conf.innerHTML = Array.from({ length: mobil ? 46 : 90 }, () =>
    `<i style="left:${(atzar() * 100).toFixed(1)}%;--d:${(atzar() * 2.4).toFixed(2)}s;--t:${(3 + atzar() * 3).toFixed(2)}s;--g:${Math.round(atzar() * 720 - 360)}deg;background:${colors[Math.floor(atzar() * colors.length)]}"></i>`).join("");

  // ---------- el comptador ----------
  const hud = document.createElement("div");
  hud.id = "focus"; hud.setAttribute("aria-live", "polite");
  hud.innerHTML = `<span class="k">Floodlights on</span><b>0</b><span class="sub">of ${total}. It's still dark.</span>`;
  document.body.append(hud);
  const frases = ["Somebody's at the gate.", "Five a.m., champ.", "The ball's already out.", "Almost daylight."];
  let fets = 0;
  const suma = () => {
    fets++;
    hud.querySelector("b").textContent = fets;
    hud.querySelector(".sub").textContent = fets >= total ? "You were my first fan." : `of ${total}. ${frases[Math.min(frases.length - 1, fets - 1)]}`;
    estadi.style.setProperty("--alba", (fets / total).toFixed(2));
    estadi.querySelectorAll(".torre").forEach((t) => { if (+t.dataset.k < fets) t.classList.add("on"); });
    focus(); vibra(18);
    if (fets >= total) {
      estadi.classList.add("fi"); hud.classList.add("fi"); vibra([20, 60, 20, 60, 60]);
      xiulet(.4);
      [523, 659, 784, 1047].forEach((f, i) => to(f, f, .8, .04, 1.4 + i * .13));
    }
    if (!quieto) { hud.classList.remove("pop"); hud.offsetWidth; hud.classList.add("pop"); }
  };

  // ---------- la reixa sobre cada prompt ----------
  const barres = Array.from({ length: mobil ? 9 : 13 }, (_, i) => `<span style="--d:${(i * .025).toFixed(3)}s"></span>`).join("");
  slabs.forEach((pre, n) => {
    const box = document.createElement("div");
    box.className = "pbox";
    pre.before(box); box.append(pre);
    box.insertAdjacentHTML("beforeend", `<div class="porta" data-nofly tabindex="0" role="button" aria-label="A prompt behind the stadium gate. Tap or press Enter to unlock it.">`
      + `<div class="barres">${barres}</div><div class="travesser t1"></div><div class="travesser t2"></div>`
      + `<div class="placa"><span class="cadenat"><i></i></span><div class="frase">Gate ${n + 1}</div><div class="estat">Opens at 5:00 a.m.</div><button class="obre" type="button">Unlock the gate</button></div></div>`);
    const porta = box.querySelector(".porta");
    let fet = false;
    const obre = () => {
      if (fet) return;
      fet = true;
      const fora = () => { box.classList.add("open"); box.closest(".slab")?.classList.add("passat"); };
      clau();
      if (quieto) { suma(); fora(); return; }
      porta.classList.add("girada");
      setTimeout(() => { porta.classList.add("amunt"); reixa(); }, 380);
      setTimeout(suma, 820);
      setTimeout(fora, 1250);
    };
    box.posa = obre;
    porta.addEventListener("click", (e) => { e.stopPropagation(); obre(); });
    porta.addEventListener("keydown", (e) => { if (e.target === porta && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); e.stopPropagation(); obre(); } });
    ["touchstart", "touchmove", "mousedown", "wheel"].forEach((t) => porta.addEventListener(t, (e) => e.stopPropagation(), { passive: true }));
    box.querySelector(".obre").addEventListener("click", (e) => { e.stopPropagation(); obre(); });
  });

  // ---------- copiar: obre la porta si cal ----------
  document.querySelectorAll(".cp[data-copy]").forEach((b) => b.addEventListener("click", () => {
    b.closest(".slab")?.querySelector(".pbox")?.posa();
  }));

  // ---------- regles: es signen com el armilla ----------
  const firma = `<svg class="firma" viewBox="0 0 200 60" aria-hidden="true"><path d="M8 44 C20 8 34 8 30 40 C28 54 44 20 56 22 C66 24 52 46 64 44 C78 42 82 14 92 18 C100 22 88 48 100 46 C114 44 118 26 128 28 C138 30 130 46 142 44 C156 42 170 24 192 20"/></svg>`;
  document.querySelectorAll(".slab.rule").forEach((s) => {
    s.tabIndex = 0;
    s.insertAdjacentHTML("beforeend", `<span class="toc">Tap to sign it</span>${firma}`);
    const signa = () => {
      if (s.classList.contains("signada")) return;
      s.classList.add("signada"); s.querySelector(".toc").textContent = "Signed. Frank's will be worth more."; ploma(); vibra(20);
    };
    s.addEventListener("click", (e) => { if (!e.target.closest("a, button")) signa(); });
    s.addEventListener("keydown", (e) => { if (e.key === "Enter") signa(); });
  });
})();
