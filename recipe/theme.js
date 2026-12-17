// RECIPE (T19) — "Two ways to bake." El fons és la cuina de nit: rajoles crema, un ganxo amb el davantal mostassa,
// les cassoles de coure i el taulell de fusta a baix. A cada parada el davantal es gronxa; a l'última deixa el ganxo.
// Cada prompt és sota una làmina de massa: es passa el corró d'un costat a l'altre fins que queda plana i s'obre
// (o "Roll it for me", o Enter). Tocar el fons llança farina i suma un desastre al comptador MESSES
// (Age 6 → Age 15 → Age 30; a 21, "Recipe saved"), i la farina s'acumula al taulell.
// Copiar estampa una galeta d'estrella. Les regles són fitxes de recepta que queden marcades on les toques.
// So només després d'un gest.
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
  const soroll = (dur, fort, de, a, quan = 0) => {
    try {
      const c = ctx(), t = c.currentTime + quan, n = Math.ceil(c.sampleRate * dur), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
      s.buffer = b; f.type = "lowpass"; f.frequency.setValueAtTime(de, t); f.frequency.exponentialRampToValueAtTime(a, t + dur);
      g.gain.setValueAtTime(fort, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
      s.connect(f).connect(g).connect(c.destination); s.start(t); s.stop(t + dur + .02);
    } catch {}
  };
  const puf = () => { soroll(.42, .45, 2600, 180); to(92, .12, .1, 55); };
  const roda = () => soroll(.11, .1, 420, 150);
  const cop = () => { to(130, .14, .28, 58); soroll(.3, .32, 1800, 200, .03); };
  const salvada = () => [523, 659, 784, 1047].forEach((f, i) => to(f, .5, .06, f, i * .11, "triangle"));

  const DAVANTAL = `<svg viewBox="0 0 160 240" aria-hidden="true"><path d="M57 44 L80 6 L103 44" stroke="#B88422" stroke-width="5" fill="none" stroke-linejoin="round"/><path d="M54 40 h52 v52 l30 128 q-56 12 -112 0 l30 -128 z" fill="#D9A43A"/><path d="M54 93 h52" stroke="#B88422" stroke-width="5"/><path d="M54 95 q-30 6 -40 34 M106 95 q30 8 38 36" stroke="#D9A43A" stroke-width="5" fill="none" stroke-linecap="round"/><rect x="58" y="128" width="44" height="34" rx="4" fill="#C28F2C"/><path d="M58 136 h44" stroke="#AE7E22" stroke-width="2"/></svg>`;
  const GANXO = `<svg viewBox="0 0 40 50" aria-hidden="true"><rect x="12" y="0" width="16" height="22" rx="3" fill="#7E6132"/><path d="M20 14 v18 q0 12 11 9" stroke="#C9A24E" stroke-width="5" fill="none" stroke-linecap="round"/></svg>`;

  // ---------- la cuina ----------
  const cuina = document.createElement("div");
  cuina.id = "kitchen"; cuina.setAttribute("aria-hidden", "true");
  cuina.innerHTML = `<div class="penjador"><div class="ganxo">${GANXO}</div><div class="davantal"><div class="gira">${DAVANTAL}</div></div></div>
    <div class="barra"><i></i><i></i><i></i></div>
    <div class="farina"></div><div class="banc"></div>`;
  document.body.prepend(cuina);
  const gira = cuina.querySelector(".gira");
  addEventListener("flyview", (e) => {
    const { index = 0, total = 1 } = e.detail || {};
    cuina.style.setProperty("--g", (total > 1 ? index / (total - 1) : 0).toFixed(3));
    cuina.classList.toggle("torn", total > 1 && index === total - 1);
    if (!quieto) { gira.classList.remove("balla"); gira.offsetWidth; gira.classList.add("balla"); }
  });

  // ---------- el comptador de desastres ----------
  const hud = document.createElement("div");
  hud.id = "messes"; hud.setAttribute("aria-live", "polite");
  hud.innerHTML = `<span class="k">Messes</span><b>0</b><span class="edat">Age 6</span>`;
  document.body.append(hud);
  let fets = 0;
  const embruta = () => {
    fets++;
    hud.querySelector("b").textContent = fets;
    hud.querySelector(".edat").textContent = fets >= 21 ? "Recipe saved" : fets >= 19 ? "Age 30" : fets >= 7 ? "Age 15" : "Age 6";
    cuina.style.setProperty("--m", Math.min(1, fets / 21).toFixed(3));
    if (fets === 21) { hud.classList.add("fi"); setTimeout(salvada, 250); vibra([20, 60, 20, 60, 40]); }
    if (!quieto) { hud.classList.remove("pop"); hud.offsetWidth; hud.classList.add("pop"); }
  };

  // ---------- un núvol de farina ----------
  const farina = (x, y, gran = 1) => {
    if (quieto) return;
    const p = document.createElement("div");
    p.className = "puf"; p.style.left = x + "px"; p.style.top = y + "px";
    let h = `<b style="--k:${gran}"></b>`;
    for (let k = 0; k < 14; k++) {
      const a = (k / 14) * 6.283 + Math.random() * .4, r = (40 + Math.random() * 70) * gran;
      h += `<i style="--dx:${(Math.cos(a) * r).toFixed(0)}px;--dy:${(Math.sin(a) * r - 30).toFixed(0)}px;--s:${3 + (k % 4) * 2}px"></i>`;
    }
    p.innerHTML = h + `<em>+1 mess</em>`;
    document.body.append(p); setTimeout(() => p.remove(), 1300);
  };

  // ---------- tocar el fons: farina pertot ----------
  let baix = null;
  addEventListener("pointerdown", (e) => {
    baix = e.target.closest && e.target.closest(".slab.on, button, a, nav, header, .tapa") ? null : { x: e.clientX, y: e.clientY, t: performance.now() };
  });
  addEventListener("pointerup", (e) => {
    if (!baix || Math.hypot(e.clientX - baix.x, e.clientY - baix.y) > 10 || performance.now() - baix.t > 450) return;
    puf(); vibra(15); farina(baix.x, baix.y); embruta();
  });

  // ---------- la massa sobre cada prompt ----------
  const slabs = [...document.querySelectorAll(".slab .code")];
  const BONYS = [[14, 30, 46], [36, 64, 38], [58, 24, 52], [72, 62, 40], [86, 36, 34], [46, 44, 28]];
  slabs.forEach((pre) => {
    const box = document.createElement("div");
    box.className = "gbox";
    pre.before(box); box.append(pre);
    box.insertAdjacentHTML("beforeend", `<div class="tapa" data-nofly tabindex="0" role="group" aria-label="A lumpy sheet of dough. Roll the pin across it, or press Enter."><div class="pla"></div>${BONYS.map(([l, t, s]) => `<span class="bony" style="left:${l}%;top:${t}%;width:${s}px;height:${s * .7}px"></span>`).join("")}<div class="diu">The dough is lumpy.<br><span class="estat">Roll the pin across to open it.</span></div><div class="corro"></div><button class="serveix" type="button">Roll it for me</button></div>`);
    const tapa = box.querySelector(".tapa"), corro = box.querySelector(".corro"), estat = box.querySelector(".estat");
    let x = 0, fet = false, ag = null, fins = 0, cami = 0, so = 0;
    const max = () => Math.max(0, tapa.offsetWidth - corro.offsetWidth - 24);
    const cal = () => max() * 1.5 || 1;
    const pinta = () => {
      const p = Math.min(1, cami / cal());
      corro.style.transform = `translateX(${x}px)`;
      fins = Math.max(fins, x + corro.offsetWidth / 2);
      tapa.style.setProperty("--p", p.toFixed(3));
      tapa.style.setProperty("--fins", fins + "px");
      if (!fet && cami > 0) estat.textContent = p < .5 ? `Keep rolling. ${Math.round(p * 100)}% flat` : `Nearly there. ${Math.round(p * 100)}% flat`;
      return p;
    };
    const obre = () => {
      if (fet) return; fet = true;
      cami = cal(); x = max(); corro.classList.add("solt"); pinta();
      estat.textContent = "Flat. Here's the recipe.";
      cop(); vibra([10, 40, 20]); embruta();
      const r = tapa.getBoundingClientRect(); farina(r.left + r.width / 2, r.top + r.height / 2, 1.4);
      setTimeout(() => { box.classList.add("open"); box.closest(".slab")?.classList.add("passat"); }, quieto ? 0 : 520);
    };
    box.posa = obre;
    tapa.addEventListener("pointerdown", (e) => {
      e.stopPropagation();
      if (fet || e.target.closest("button")) return;
      corro.classList.remove("solt");
      ag = e.clientX;
      try { tapa.setPointerCapture(e.pointerId); } catch {}
    });
    tapa.addEventListener("pointermove", (e) => {
      if (ag === null || fet) return;
      const nou = Math.min(max(), Math.max(0, x + e.clientX - ag));
      cami += Math.abs(nou - x); so += Math.abs(nou - x); x = nou; ag = e.clientX;
      if (so > 70) { so = 0; roda(); }
      if (pinta() >= 1) obre();
    });
    const deixa = () => { ag = null; };
    tapa.addEventListener("pointerup", deixa); tapa.addEventListener("pointercancel", deixa);
    tapa.addEventListener("keydown", (e) => { if (e.target === tapa && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); e.stopPropagation(); obre(); } });
    ["touchstart", "touchmove", "mousedown", "wheel", "click"].forEach((t) => tapa.addEventListener(t, (e) => e.stopPropagation(), { passive: true }));
    box.querySelector(".serveix").addEventListener("click", (e) => { e.stopPropagation(); obre(); });
  });

  // ---------- copiar: una galeta d'estrella ----------
  const t = document.createElement("div"); t.id = "galeta"; t.setAttribute("aria-hidden", "true"); document.body.append(t);
  document.querySelectorAll(".cp[data-copy]").forEach((b) => b.addEventListener("click", () => {
    b.closest(".slab")?.querySelector(".gbox")?.posa();
    t.innerHTML = `<i class="estrella"></i><div><b>Your turn</b><span>Copied. Make a mess.</span></div>`;
    t.classList.remove("on"); t.offsetWidth; t.classList.add("on");
    clearTimeout(t.t); t.t = setTimeout(() => t.classList.remove("on"), 2600);
    vibra(25);
  }));

  // ---------- regles: fitxes de recepta que queden marcades ----------
  document.querySelectorAll(".slab.rule").forEach((s) => {
    s.tabIndex = 0;
    s.insertAdjacentHTML("beforeend", `<span class="toc">Spotless. Go on, touch it</span>`);
    let marques = 0;
    const marca = (px, py) => {
      if (marques < 4) {
        marques++;
        s.insertAdjacentHTML("beforeend", `<i class="ditada" style="left:${px}px;top:${py}px;--r:${Math.round(Math.random() * 60 - 30)}deg"></i>`);
      }
      s.classList.add("marcada"); s.querySelector(".toc").textContent = "Your mess. Keep it";
      soroll(.25, .25, 1600, 200); vibra(20); embruta();
    };
    s.addEventListener("click", (e) => {
      if (e.target.closest("a, button")) return;
      const r = s.getBoundingClientRect(), kx = s.offsetWidth / (r.width || 1), ky = s.offsetHeight / (r.height || 1);
      marca((e.clientX - r.left) * kx, (e.clientY - r.top) * ky + s.scrollTop);
    });
    s.addEventListener("keydown", (e) => { if (e.key === "Enter") marca(s.offsetWidth * .8, s.offsetHeight * .3 + s.scrollTop); });
  });

  // ---------- la fitxa final ----------
  const fi = [...document.querySelectorAll(".stop")].find((s) => /outro/i.test(s.dataset.label || ""));
  const txt = fi && fi.querySelector(".slab p:not(.k)");
  if (txt) txt.insertAdjacentHTML("beforebegin", `<div class="menu"><div class="h">Grandma's cookies</div><div><span>Images</span><span>12</span></div><div><span>Clips</span><span>6</span></div><div><span>Seconds</span><span>20.5</span></div><div><span>Messes allowed</span><span>All of them</span></div></div>`);
})();
