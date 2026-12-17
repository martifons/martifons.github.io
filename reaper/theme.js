// REAPER (reel116) — "Knock three times." El fons és un carrer de poble nevat de nit, amb neu que cau.
// Cada prompt és darrere una porta vermella amb corona: tres trucs (o "Open the door", o Enter) l'obren cap endins i surt
// llum càlida. Cada porta oberta encén dues finestres del poble i el cel es fa de dia a poc a poc; amb l'última, és l'alba
// i surt "Same time next year?". Copiar lliga un llaç vermell. Les regles són espelmes que s'encenen. So només després d'un gest.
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
  const truc = () => { to(130, .12, .22, 70, 0, "triangle"); to(420, .04, .05, 200); };
  const grinyol = () => { to(320, .7, .03, 520, 0, "sawtooth"); to(880, .8, .025, 1320, .5); };
  const campana = () => [0, .14, .28, .5].forEach((q, i) => to([784, 988, 1175, 1568][i], 1.1, .045, undefined, q));

  // ---------- el poble ----------
  const poble = document.createElement("div");
  poble.id = "poble"; poble.setAttribute("aria-hidden", "true");
  const NC = 7;
  let cases = "";
  for (let k = 0; k < NC; k++) cases += `<div class="casa"><i></i><i></i></div>`;
  let flocs = "";
  if (!quieto) for (let k = 0; k < 46; k++) {
    const m = 2 + (k * 7) % 4;
    flocs += `<b style="left:${(k * 37) % 100}%;--m:${m}px;--t:${7 + (k * 13) % 9}s;--d:-${(k * 1.7) % 12}s;--x:${((k * 29) % 60) - 30}px"></b>`;
  }
  poble.innerHTML = `<div class="cel"></div><div class="flocs">${flocs}</div><div class="serra"><svg viewBox="0 0 100 40" preserveAspectRatio="none"><path class="lluny" d="M0 40 L0 22 L12 10 L22 18 L36 4 L50 16 L62 8 L76 20 L88 9 L100 17 L100 40 Z"/><path class="neu" d="M36 4 L31 9 L34 8 L37 10 L40 7 Z M62 8 L58 12 L61 11 L64 13 Z M88 9 L84 13 L87 12 L90 14 Z M12 10 L9 13 L12 12 L15 14 Z"/></svg></div><div class="cases">${cases}</div><div class="terra"></div>`;
  document.body.prepend(poble);

  addEventListener("flyview", (e) => {
    const { index = 0, total = 1 } = e.detail || {};
    poble.style.setProperty("--p", total > 1 ? index / (total - 1) : 0);
  });
  // tocar el fons: "knock" on toques
  addEventListener("pointerup", (e) => {
    if (e.target.closest(".slab, a, button, [data-nofly]")) return;
    const b = document.createElement("span");
    b.className = "truc"; b.textContent = "knock"; b.style.left = e.clientX - 28 + "px"; b.style.top = e.clientY - 12 + "px";
    document.body.append(b); setTimeout(() => b.remove(), 950);
  });

  // ---------- comptador de portes ----------
  const slabs = [...document.querySelectorAll(".slab .code")];
  const cnt = document.createElement("div");
  cnt.id = "portes"; cnt.setAttribute("aria-live", "polite");
  cnt.innerHTML = `<span class="k">Doors opened</span><b>0 / ${slabs.length}</b><span class="f">${slabs.map(() => "<i></i>").join("")}</span>`;
  document.body.append(cnt);
  const fin = [...poble.querySelectorAll(".casa i")];
  let fets = 0;
  const obertes = () => {
    cnt.querySelectorAll(".f i")[fets]?.classList.add("on");
    fets++;
    const fi = fets >= slabs.length;
    const n = Math.ceil((fets / slabs.length) * fin.length);
    fin.forEach((f, i) => { if (i < n) f.classList.add("on"); });
    poble.style.setProperty("--alba", fets / slabs.length);
    cnt.querySelector("b").textContent = fi ? "Same time next year?" : `${fets} / ${slabs.length}`;
    if (fi) { cnt.querySelector(".k").textContent = "Morning. Every door."; cnt.classList.add("fi"); poble.classList.add("dia"); setTimeout(campana, 500); }
  };

  // ---------- la porta sobre cada prompt ----------
  slabs.forEach((pre) => {
    const box = document.createElement("div");
    box.className = "dbox";
    pre.before(box); box.append(pre);
    box.insertAdjacentHTML("beforeend", `<div class="marc" aria-hidden="true"></div><div class="porta" data-nofly tabindex="0" role="group" aria-label="A red front door. Knock three times to open it, or press Enter."><span class="frontis"></span><span class="frontissa a"></span><span class="frontissa b"></span><span class="corona"></span><span class="pom"></span><div class="diu">Someone's at the door.<br>Knock three times.</div><div class="punts"><i></i><i></i><i></i></div><button class="obre" type="button">Open the door</button></div>`);
    const porta = box.querySelector(".porta"), punts = box.querySelectorAll(".punts i");
    let toc = 0, fet = false;
    const obre = () => {
      if (fet) return; fet = true;
      punts.forEach((p) => p.classList.add("on"));
      grinyol(); vibra([10, 30, 40]);
      box.classList.add("open"); box.closest(".slab")?.classList.add("passat"); obertes();
    };
    const truca = () => {
      if (fet) return;
      punts[toc]?.classList.add("on"); toc++; truc(); vibra(14);
      porta.classList.remove("truca"); porta.offsetWidth; porta.classList.add("truca");
      if (toc >= 3) setTimeout(obre, quieto ? 0 : 320);
    };
    box.posa = obre;
    porta.addEventListener("click", (e) => { e.stopPropagation(); if (!e.target.closest(".obre")) truca(); });
    porta.addEventListener("keydown", (e) => { if (e.target === porta && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); e.stopPropagation(); obre(); } });
    ["touchstart", "touchmove", "mousedown", "wheel", "pointerdown", "pointerup"].forEach((t) => porta.addEventListener(t, (e) => e.stopPropagation(), { passive: true }));
    box.querySelector(".obre").addEventListener("click", (e) => { e.stopPropagation(); obre(); });
  });

  // ---------- copiar: un llaç vermell ----------
  const ll = document.createElement("div");
  ll.id = "llac"; ll.setAttribute("aria-hidden", "true");
  ll.innerHTML = `<span>Copied. Tied with a bow.</span><b>Same time next year?</b>`;
  document.body.append(ll);
  document.querySelectorAll(".cp[data-copy]").forEach((b) => b.addEventListener("click", () => {
    b.closest(".slab")?.querySelector(".dbox")?.posa();
    ll.classList.remove("on"); ll.offsetWidth; ll.classList.add("on");
    clearTimeout(ll.t); ll.t = setTimeout(() => ll.classList.remove("on"), 2600);
  }));

  // ---------- regles: espelmes que s'encenen ----------
  document.querySelectorAll(".slab.rule").forEach((s) => {
    s.setAttribute("tabindex", "0");
    s.insertAdjacentHTML("afterbegin", `<span class="espelma" aria-hidden="true"></span><span class="toc">Tap to light it</span>`);
    const f = () => { if (s.classList.contains("encesa")) return; s.classList.add("encesa"); to(520, .6, .05, 780); vibra(20); s.querySelector(".toc").textContent = "Lit"; };
    s.addEventListener("click", f);
    s.addEventListener("keydown", (e) => { if (e.key === "Enter") f(); });
  });
})();
