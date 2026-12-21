// HAIR (T23) — "It grows back." Fons: una finestra de nit amb neu que cau i una capsa de regal blanca amb llaç vermell
// a baix. Cada prompt és darrere una cortina de cabells rossos llargs: tres cops de tisora (toc, Enter o el botó), com les
// tres tisorades del vídeo, i la cortina cau. Cada prompt destapat omple una mica la capsa; quan són tots, es tanca amb el
// llaç i el comptador diu "Merry Christmas, Lily."
(() => {
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const vibra = (p) => { try { navigator.userActivation && navigator.userActivation.hasBeenActive && navigator.vibrate && navigator.vibrate(p); } catch {} };
  let ac = null;
  const ctx = () => (ac = ac || new (window.AudioContext || window.webkitAudioContext)());
  const soroll = (dur, fort, freq, quan = 0) => {
    try {
      const c = ctx(), t = c.currentTime + quan, n = Math.floor(c.sampleRate * dur);
      const buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
      const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
      f.type = "bandpass"; f.frequency.value = freq; f.Q.value = .9; g.gain.value = fort;
      s.buffer = buf; s.connect(f).connect(g).connect(c.destination); s.start(t);
    } catch {}
  };
  const to = (fr, dur, fort, quan = 0, tipus = "triangle") => {
    try {
      const c = ctx(), t = c.currentTime + quan, o = c.createOscillator(), g = c.createGain();
      o.type = tipus; o.frequency.setValueAtTime(fr, t);
      g.gain.setValueAtTime(fort, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
      o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + .02);
    } catch {}
  };
  const tisorada = () => { soroll(.07, .5, 3200); soroll(.05, .3, 1400, .03); };
  const caure = () => soroll(.35, .12, 5200, .05);
  const campanetes = () => [1175, 1397, 1760, 2349].forEach((f, i) => to(f, .7, .05, i * .13));

  const ROS = ["#E9CB8E", "#D8B06A", "#F3DDAA", "#C99B55", "#EFD39C"];

  // ---------- la finestra amb neu i la capsa ----------
  const fons = document.createElement("div");
  fons.id = "snowroom"; fons.setAttribute("aria-hidden", "true");
  let neu = ""; for (let i = 0; i < 34; i++) neu += `<i style="--x:${(i * 37) % 100}vw;--d:${6 + (i % 7)}s;--r:${-((i * 1.7) % 9)}s;--s:${3 + (i % 4)}px"></i>`;
  let dins = ""; for (let i = 0; i < 16; i++) dins += `<i style="--i:${i};--c:${ROS[i % 5]}"></i>`;
  fons.innerHTML = `<div class="neu">${neu}</div><div class="capsa"><div class="tapa-c"></div><div class="dins">${dins}</div><div class="cinta"></div><div class="llac"><span></span><span></span></div></div>`;
  document.body.prepend(fons);
  const fils = [...fons.querySelectorAll(".dins i")];

  // ---------- el comptador ----------
  const slabs = [...document.querySelectorAll(".slab .code")];
  const total = slabs.length;
  const hud = document.createElement("div");
  hud.id = "locks"; hud.setAttribute("aria-live", "polite");
  hud.innerHTML = `<span class="k">In the box</span><b>0</b><span class="sub">of ${total}. Three snips each</span>`;
  document.body.append(hud);
  let fets = 0;
  const suma = () => {
    fets++;
    hud.querySelector("b").textContent = fets;
    hud.querySelector(".sub").textContent = fets >= total ? "Merry Christmas, Lily." : `of ${total}. Keep cutting`;
    const quants = Math.round(fils.length * fets / total);
    fils.forEach((f, i) => f.classList.toggle("on", i < quants));
    if (fets >= total) { hud.classList.add("fi"); fons.classList.add("tot"); campanetes(); vibra([20, 60, 20, 60, 40]); }
    if (!quieto) { hud.classList.remove("pop"); hud.offsetWidth; hud.classList.add("pop"); }
  };

  // ---------- la cortina de cabells sobre cada prompt ----------
  const S = 27;
  slabs.forEach((pre) => {
    const box = document.createElement("div");
    box.className = "pbox";
    pre.before(box); box.append(pre);
    let cabells = "";
    for (let i = 0; i < S; i++) cabells += `<i data-g="${Math.floor(i * 3 / S)}" style="--i:${i};--c:${ROS[(i * 3) % 5]};--w:${2 + (i % 3) * .6}%;--o:${(i % 4) * 3 - 4}px"></i>`;
    box.insertAdjacentHTML("beforeend", `<div class="tapa" data-nofly tabindex="0" role="group" aria-label="A prompt hidden behind long hair. Tap three times to cut it, or press Enter three times."><div class="cabells">${cabells}</div><div class="linia"></div><div class="tisora"><svg viewBox="0 0 64 64" aria-hidden="true"><g class="fulla a"><path d="M32 30 L60 18 L58 14 Z"/><circle cx="14" cy="40" r="8"/></g><g class="fulla b"><path d="M32 34 L60 46 L58 50 Z"/><circle cx="14" cy="24" r="8"/></g><circle class="eix" cx="32" cy="32" r="2.6"/></svg></div><div class="diu">Sorry, Mommy.<br><span class="estat">Tap the hair to cut it. 3 snips.</span></div><button class="serveix" type="button">Cut it for me</button></div>`);
    const tapa = box.querySelector(".tapa"), tisora = box.querySelector(".tisora"), estat = box.querySelector(".estat");
    const grups = [0, 1, 2].map((g) => [...box.querySelectorAll(`.cabells i[data-g="${g}"]`)]);
    let talls = 0, fet = false;
    const posa = (g) => { tisora.style.left = `${(g * 2 + 1) * 100 / 6}%`; };
    posa(0);
    const talla = () => {
      if (fet) return;
      const g = talls;
      posa(g);
      tisora.classList.remove("tanca"); tisora.offsetWidth; tisora.classList.add("tanca");
      tisorada(); vibra(15);
      grups[g].forEach((f) => f.classList.add("cau"));
      talls++;
      if (talls < 3) {
        estat.textContent = talls === 1 ? "Snip. Two more." : "Snip. One more.";
        setTimeout(() => posa(talls), quieto ? 0 : 260);
        return;
      }
      fet = true;
      estat.textContent = "Lily needs it more.";
      caure(); suma();
      tapa.classList.add("on");
      setTimeout(() => { box.classList.add("open"); box.closest(".slab")?.classList.add("passat"); }, quieto ? 0 : 900);
    };
    const tot = () => { if (fet) return; const r = 3 - talls; for (let k = 0; k < r; k++) setTimeout(talla, quieto ? 0 : k * 220); };
    box.posa = tot;
    tapa.addEventListener("click", (e) => { e.stopPropagation(); if (!e.target.closest("button")) talla(); });
    tapa.addEventListener("keydown", (e) => { if (e.target === tapa && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); e.stopPropagation(); talla(); } });
    ["touchstart", "touchmove", "mousedown", "wheel"].forEach((t) => tapa.addEventListener(t, (e) => e.stopPropagation(), { passive: true }));
    box.querySelector(".serveix").addEventListener("click", (e) => { e.stopPropagation(); tot(); });
  });

  // ---------- copiar: talla si cal ----------
  document.querySelectorAll(".cp[data-copy]").forEach((b) => b.addEventListener("click", () => {
    b.closest(".slab")?.querySelector(".pbox")?.posa();
  }));

  // ---------- regles: lligar el llaç ----------
  document.querySelectorAll(".slab.rule").forEach((s) => {
    s.tabIndex = 0;
    s.insertAdjacentHTML("beforeend", `<span class="toc">Tap to tie the bow</span>`);
    const lliga = () => { if (s.classList.contains("marcada")) return; s.classList.add("marcada"); s.querySelector(".toc").textContent = "Tied. Noted"; to(1568, .4, .05); vibra(20); };
    s.addEventListener("click", (e) => { if (!e.target.closest("a, button")) lliga(); });
    s.addEventListener("keydown", (e) => { if (e.key === "Enter") lliga(); });
  });
})();
