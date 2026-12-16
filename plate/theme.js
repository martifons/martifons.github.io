// PLATE (reel113) — "The extra plate." El fons és el menjador: paret verda, finestra amb neu, làmpada de llautó i una taula
// rodona amb tres llocs. A cada parada la làmpada fa més llum i la neu gruixeja a l'ampit; a l'última, el tercer plat és ple.
// Cada prompt és a un lloc buit: s'arrossega el plat fins al tovalló individual (o "Set it for me", o Enter) i s'obre.
// Cada plat posat fa passar deu anys al comptador; amb el sisè, ell arriba. Tocar el fons truca a la porta.
// Copiar deixa una targeta de lloc. Les regles són plats freds que es reescalfen. So només després d'un gest.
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
  const plat = () => { to(2100, .28, .07, 2060); to(3350, .16, .04, 3300); to(170, .08, .12, 90); };
  const truca = () => [0, .2, .4].forEach((q) => { to(150, .1, .3, 62, q); to(420, .04, .08, 200, q); });

  const PLAT = (ple = "") => `<svg class="platsvg" viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="94" fill="#2C4F86"/><circle cx="100" cy="100" r="88" fill="#F4F1E8"/><circle cx="100" cy="100" r="60" fill="#E7E2D4"/><circle cx="100" cy="98" r="57" fill="#F8F6EF"/>${ple}<path d="M158 30 l14 8 -4 12 -13 -6 z" fill="#22252B"/></svg>`;
  const TALL = `<g class="menjar"><ellipse cx="86" cy="92" rx="30" ry="22" fill="#8A4B24"/><path d="M62 88 q24 -18 48 0" stroke="#6B3617" stroke-width="5" fill="none"/><circle cx="122" cy="104" r="14" fill="#D9A441"/><circle cx="112" cy="124" r="11" fill="#E0B458"/><circle cx="80" cy="124" r="6" fill="#5F8A3A"/><circle cx="93" cy="130" r="6" fill="#6E9A45"/><circle cx="72" cy="114" r="5" fill="#5F8A3A"/></g>`;

  // ---------- el menjador ----------
  const sala = document.createElement("div");
  sala.id = "room"; sala.setAttribute("aria-hidden", "true");
  let flocs = "";
  for (let k = 0; k < 26; k++) flocs += `<i style="left:${(k * 37) % 100}%;animation-duration:${5 + (k * 7) % 6}s;animation-delay:-${(k * 13) % 11}s;--m:${3 + k % 4}px"></i>`;
  sala.innerHTML = `<div class="finestra"><div class="neu">${flocs}</div><div class="ampit"></div></div>
    <div class="penja"><div class="fil"></div><div class="pantalla"></div></div><div class="con"></div>
    <div class="taula"><div class="lloc a">${PLAT(TALL)}</div><div class="lloc b">${PLAT()}</div><div class="lloc c">${PLAT(TALL)}</div></div>`;
  document.body.prepend(sala);
  addEventListener("flyview", (e) => {
    const { index = 0, total = 1 } = e.detail || {};
    sala.style.setProperty("--g", (total > 1 ? index / (total - 1) : 0).toFixed(3));
    sala.classList.toggle("arribat", total > 1 && index === total - 1);
  });

  // ---------- tocar el fons: truquen a la porta ----------
  let baix = null;
  addEventListener("pointerdown", (e) => {
    baix = e.target.closest && e.target.closest(".slab.on, button, a, nav, header") ? null : { x: e.clientX, y: e.clientY, t: performance.now() };
  });
  addEventListener("pointerup", (e) => {
    if (!baix || Math.hypot(e.clientX - baix.x, e.clientY - baix.y) > 10 || performance.now() - baix.t > 450) return;
    truca(); vibra([12, 190, 12, 190, 12]);
    if (quieto) return;
    const p = document.createElement("i");
    p.className = "toctoc"; p.textContent = "knock knock"; p.style.left = Math.min(innerWidth - 80, Math.max(80, baix.x)) + "px"; p.style.top = baix.y + "px";
    document.body.append(p); setTimeout(() => p.remove(), 1300);
    sala.classList.remove("cop"); sala.offsetWidth; sala.classList.add("cop");
  });

  // ---------- el comptador d'anys ----------
  const slabs = [...document.querySelectorAll(".slab .code")];
  const any = document.createElement("div");
  any.id = "anys"; any.setAttribute("aria-live", "polite");
  any.innerHTML = `<span class="k">Years waiting</span><b>0</b><span class="f">${slabs.map(() => "<i></i>").join("")}</span>`;
  document.body.append(any);
  let posats = 0;
  const posa = () => {
    any.querySelectorAll(".f i")[posats]?.classList.add("on");
    posats++;
    const fi = posats >= slabs.length;
    any.querySelector("b").textContent = fi ? "He came" : posats * 10;
    if (fi) { any.querySelector(".k").textContent = "Fifty years late"; any.classList.add("fi"); setTimeout(truca, 500); }
  };

  // ---------- el lloc buit sobre cada prompt ----------
  slabs.forEach((pre) => {
    const box = document.createElement("div");
    box.className = "gbox";
    pre.before(box); box.append(pre);
    box.insertAdjacentHTML("beforeend", `<div class="tapa" data-nofly tabindex="0" role="group" aria-label="An empty place at the table. Drag the plate onto the mat, or press Enter."><div class="diu">One place is empty.<br>Drag the plate onto the mat.</div><div class="estora"><span class="forq"></span><span class="cerc"></span><span class="gani"></span></div><div class="plat">${PLAT()}</div><button class="serveix" type="button">Set it for me</button></div>`);
    const tapa = box.querySelector(".tapa"), pl = box.querySelector(".plat"), cerc = box.querySelector(".cerc");
    let x = 0, y = 0, ag = null, fet = false;
    const pinta = () => { pl.style.transform = `translate(${x}px, ${y}px)`; };
    // La càmera gira les targetes en 3D: les distàncies es calculen en coordenades locals, no amb getBoundingClientRect
    const local = (el) => { let a = el.offsetWidth / 2, b = el.offsetHeight / 2; while (el && el !== tapa) { a += el.offsetLeft; b += el.offsetTop; el = el.offsetParent; } return [a, b]; };
    const falta = () => { const [a, b] = local(cerc), [c, d] = local(pl); return [a - c, b - d]; };
    const obre = () => {
      if (fet) return; fet = true;
      [x, y] = falta(); pl.classList.add("solt"); pinta();
      plat(); vibra([10, 40, 20]); posa();
      setTimeout(() => { box.classList.add("open"); box.closest(".slab")?.classList.add("passat"); }, quieto ? 0 : 420);
    };
    box.posa = obre;
    tapa.addEventListener("pointerdown", (e) => {
      e.stopPropagation();
      if (fet || e.target.closest("button") || !e.target.closest(".plat")) return;
      pl.classList.remove("solt");
      ag = { x: e.clientX - x, y: e.clientY - y };
      try { tapa.setPointerCapture(e.pointerId); } catch {}
    });
    tapa.addEventListener("pointermove", (e) => {
      if (!ag || fet) return;
      x = e.clientX - ag.x; y = e.clientY - ag.y; pinta();
      const [a, b] = falta();
      tapa.classList.toggle("aprop", Math.hypot(a - x, b - y) < cerc.offsetWidth * .7);
    });
    const deixa = () => {
      if (!ag || fet) return; ag = null;
      const [a, b] = falta();
      if (Math.hypot(a - x, b - y) < cerc.offsetWidth * .7) obre();
      else { pl.classList.add("solt"); x = y = 0; pinta(); }
    };
    tapa.addEventListener("pointerup", deixa); tapa.addEventListener("pointercancel", deixa);
    tapa.addEventListener("keydown", (e) => { if (e.target === tapa && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); e.stopPropagation(); obre(); } });
    ["touchstart", "touchmove", "mousedown", "wheel", "click"].forEach((t) => tapa.addEventListener(t, (e) => e.stopPropagation(), { passive: true }));
    box.querySelector(".serveix").addEventListener("click", (e) => { e.stopPropagation(); obre(); });
  });

  // ---------- copiar: la targeta de lloc ----------
  const t = document.createElement("div"); t.id = "targeta"; t.setAttribute("aria-hidden", "true"); document.body.append(t);
  const NOMS = ["For the stranger", "For the boy", "For whoever knocks", "For him", "For you"];
  let num = 0;
  document.querySelectorAll(".cp[data-copy]").forEach((b) => b.addEventListener("click", () => {
    b.closest(".slab")?.querySelector(".gbox")?.posa();
    t.innerHTML = `<b>${NOMS[num++ % NOMS.length]}</b><span>Copied to clipboard. Still warm.</span>`;
    t.classList.remove("on"); t.offsetWidth; t.classList.add("on");
    clearTimeout(t.t); t.t = setTimeout(() => t.classList.remove("on"), 2600);
    vibra(25);
  }));

  // ---------- regles: plats freds que es reescalfen ----------
  document.querySelectorAll(".slab.rule").forEach((s) => {
    s.tabIndex = 0;
    s.insertAdjacentHTML("beforeend", `<span class="toc">Gone cold. Tap to warm it</span>`);
    const f = () => { s.classList.add("calent"); to(330, .5, .07, 495); vibra(20); s.querySelector(".toc").textContent = "Still warm"; };
    s.addEventListener("click", f);
    s.addEventListener("keydown", (e) => { if (e.key === "Enter") f(); });
  });

  // ---------- el compte final ----------
  const fi = [...document.querySelectorAll(".stop")].find((s) => /outro/i.test(s.dataset.label || ""));
  const txt = fi && fi.querySelector(".slab p:not(.k)");
  if (txt) txt.insertAdjacentHTML("beforebegin", `<div class="menu"><div class="h">Christmas Eve, table for three</div><div><span>Images</span><span>8</span></div><div><span>Clips</span><span>5</span></div><div><span>Plates set</span><span>3</span></div><div><span>Seats empty</span><span>0</span></div></div>`);
})();
