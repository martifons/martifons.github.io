// PIE (reel115) — "Pull the string." El fons és l'aparador d'una pastisseria a l'hora de tancar: neu darrere el vidre,
// llums de Nadal que s'apaguen i un rètol que passa d'OPEN a CLOSED mentre avances. Cada prompt és dins una capsa blanca
// amb cordill de ratlles i finestra de cel·lofana: dues estirades al llaç (o "Pull the string", o Enter) la desfan i la
// tapa s'aixeca. Cada capsa oberta talla una porció del pastís del comptador; amb l'última, "Keep him." Copiar serveix una
// porció. Les regles reben una cirera. So només després d'un gest.
(() => {
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const vibra = (p) => { try { navigator.vibrate && navigator.vibrate(p); } catch {} };
  let ac = null;
  const to = (fr, dur, fort, fi = fr, quan = 0, tipus = "sine") => {
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      const t = ac.currentTime + quan, o = ac.createOscillator(), g = ac.createGain();
      o.type = tipus; o.frequency.setValueAtTime(fr, t); o.frequency.exponentialRampToValueAtTime(fi, t + dur);
      g.gain.setValueAtTime(fort, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur + .02);
    } catch {}
  };
  const tir = () => to(260, .16, .05, 520, 0, "triangle");
  const tapa = () => { to(180, .25, .06, 90, 0, "triangle"); to(1200, .1, .02, 1800, .05); };
  const campaneta = () => [0, .12, .24].forEach((q, i) => to([1319, 1568, 2093][i], .9, .04, undefined, q));

  // ---------- l'aparador ----------
  const forn = document.createElement("div");
  forn.id = "forn"; forn.setAttribute("aria-hidden", "true");
  let flocs = "";
  if (!quieto) for (let k = 0; k < 38; k++) {
    const m = 2 + (k * 7) % 4;
    flocs += `<b style="left:${(k * 37) % 100}%;--m:${m}px;--t:${6 + (k * 13) % 8}s;--d:-${(k * 1.7) % 10}s;--x:${((k * 29) % 50) - 25}px"></b>`;
  }
  const NL = 12;
  forn.innerHTML = `<div class="vidre"><div class="flocs">${flocs}</div></div><div class="llums">${"<i></i>".repeat(NL)}</div><div class="retol">OPEN</div><div class="taulell"></div><div class="fosc"></div>`;
  document.body.prepend(forn);
  const llums = [...forn.querySelectorAll(".llums i")], retol = forn.querySelector(".retol");
  addEventListener("flyview", (e) => {
    const { index = 0, total = 1 } = e.detail || {};
    const p = total > 1 ? index / (total - 1) : 0;
    forn.style.setProperty("--p", p);
    llums.forEach((l, i) => l.classList.toggle("off", i < Math.floor(p * NL * .7)));
    const t = p > .5; retol.textContent = t ? "CLOSED" : "OPEN"; retol.classList.toggle("tancat", t);
  });
  // tocar el fons: "crumbs"
  addEventListener("pointerup", (e) => {
    if (e.target.closest(".slab, a, button, [data-nofly]")) return;
    const b = document.createElement("span");
    b.className = "mossegada"; b.textContent = "crumbs"; b.style.left = e.clientX - 30 + "px"; b.style.top = e.clientY - 12 + "px";
    document.body.append(b); setTimeout(() => b.remove(), 950);
  });

  // ---------- el pastís del comptador ----------
  const slabs = [...document.querySelectorAll(".slab .code")];
  const N = slabs.length;
  let talls = "";
  for (let k = 0; k < N; k++) {
    const a = (k / N) * Math.PI * 2 - Math.PI / 2;
    talls += `<line class="tall" x1="42" y1="42" x2="${(42 + Math.cos(a) * 36).toFixed(1)}" y2="${(42 + Math.sin(a) * 36).toFixed(1)}"/>`;
  }
  const cnt = document.createElement("div");
  cnt.id = "pastis"; cnt.setAttribute("aria-live", "polite");
  cnt.innerHTML = `<span class="k">Slices cut</span><b>0 / ${N}</b><svg viewBox="0 0 84 84" aria-hidden="true"><circle cx="42" cy="42" r="39" fill="#C98B47"/><circle cx="42" cy="42" r="33" fill="#9E1F19"/><g stroke="#E2B26E" stroke-width="5" stroke-linecap="round"><line x1="18" y1="22" x2="66" y2="62"/><line x1="14" y1="40" x2="50" y2="72"/><line x1="34" y1="12" x2="72" y2="46"/><line x1="66" y1="22" x2="18" y2="62"/><line x1="72" y1="40" x2="36" y2="72"/><line x1="50" y1="12" x2="12" y2="46"/></g>${talls}</svg>`;
  document.body.append(cnt);
  const linies = [...cnt.querySelectorAll(".tall")];
  let fets = 0;
  const tallat = () => {
    linies[fets]?.classList.add("on");
    fets++;
    const fi = fets >= N;
    cnt.querySelector("b").textContent = fi ? "Keep him." : `${fets} / ${N}`;
    if (fi) { cnt.querySelector(".k").textContent = "You cut the pie."; cnt.classList.add("fi"); setTimeout(campaneta, 400); }
  };

  // ---------- la capsa sobre cada prompt ----------
  slabs.forEach((pre) => {
    const box = document.createElement("div");
    box.className = "cbox";
    pre.before(box); box.append(pre);
    box.insertAdjacentHTML("beforeend", `<div class="capsa" data-nofly tabindex="0" role="group" aria-label="A white bakery box tied with string. Pull the string twice to open it, or press Enter."><span class="finestra"></span><span class="cordill h"></span><span class="cordill v"></span><span class="llac"><b></b></span><div class="diu">The last one.<br>Pull the string.</div><div class="tirs"><i></i><i></i></div><button class="obre" type="button">Pull the string</button></div>`);
    const capsa = box.querySelector(".capsa"), tirs = box.querySelectorAll(".tirs i");
    let n = 0, fet = false;
    const obre = () => {
      if (fet) return; fet = true;
      tirs.forEach((t) => t.classList.add("on"));
      box.classList.add("estira"); tir(); vibra([10, 30, 20]);
      setTimeout(() => { box.classList.add("open"); tapa(); box.closest(".slab")?.classList.add("passat"); tallat(); }, quieto ? 0 : 380);
    };
    const estira = () => {
      if (fet) return;
      tirs[n]?.classList.add("on"); n++; tir(); vibra(12);
      capsa.classList.remove("tremola"); capsa.offsetWidth; capsa.classList.add("tremola");
      if (n >= 2) obre();
    };
    box.posa = obre;
    capsa.addEventListener("click", (e) => { e.stopPropagation(); if (!e.target.closest(".obre")) estira(); });
    capsa.addEventListener("keydown", (e) => { if (e.target === capsa && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); e.stopPropagation(); obre(); } });
    ["touchstart", "touchmove", "mousedown", "wheel", "pointerdown", "pointerup"].forEach((t) => capsa.addEventListener(t, (e) => e.stopPropagation(), { passive: true }));
    box.querySelector(".obre").addEventListener("click", (e) => { e.stopPropagation(); obre(); });
  });

  // ---------- copiar: una porció servida ----------
  const po = document.createElement("div");
  po.id = "porcio"; po.setAttribute("aria-hidden", "true");
  po.innerHTML = `<span>Copied. One slice, served.</span><b>Save one for Grandma.</b>`;
  document.body.append(po);
  document.querySelectorAll(".cp[data-copy]").forEach((b) => b.addEventListener("click", () => {
    b.closest(".slab")?.querySelector(".cbox")?.posa();
    po.classList.remove("on"); po.offsetWidth; po.classList.add("on");
    clearTimeout(po.t); po.t = setTimeout(() => po.classList.remove("on"), 2600);
  }));

  // ---------- regles: una cirera a sobre ----------
  document.querySelectorAll(".slab.rule").forEach((s) => {
    s.setAttribute("tabindex", "0");
    s.insertAdjacentHTML("afterbegin", `<span class="cirera" aria-hidden="true"></span>`);
    s.insertAdjacentHTML("beforeend", `<span class="toc">Tap for a cherry</span>`);
    const f = () => { if (s.classList.contains("amb")) return; s.classList.add("amb"); to(660, .35, .05, 990); vibra(18); s.querySelector(".toc").textContent = "Cherry on top"; };
    s.addEventListener("click", f);
    s.addEventListener("keydown", (e) => { if (e.key === "Enter") f(); });
  });
})();
