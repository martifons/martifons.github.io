// LIGHTS (T22) — "Good job, Dad." Fons: la façana d'una casa de nit, amb una tira de bombetes grosses apagades al canaló.
// Cada prompt és a les fosques: s'arrossega l'endoll fins a l'endoll de la paret (o toc, Enter, o el botó) i les bombetes
// s'encenen. Cada endoll encén una part de la tira del fons; quan són tots, el comptador diu "Good job, Dad."
(() => {
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const vibra = (p) => { try { navigator.userActivation && navigator.userActivation.hasBeenActive && navigator.vibrate && navigator.vibrate(p); } catch {} };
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
  const clic = () => { to(1800, .03, .09, 900, 0, "square"); to(120, .06, .08, 60, .01); };
  const brunzit = () => { to(60, .5, .05, 60, .02, "sawtooth"); to(120, .4, .03, 118, .02); };
  const fregar = () => to(400, .04, .025, 300, 0, "triangle");
  const campanes = () => [1319, 1568, 2093].forEach((f, i) => to(f, .6, .05, f, i * .12, "triangle"));

  // ---------- la façana ----------
  const casa = document.createElement("div");
  casa.id = "porch"; casa.setAttribute("aria-hidden", "true");
  const N = 22;
  let bombetes = ""; for (let i = 0; i < N; i++) bombetes += `<i style="--i:${i};--c:${["#FFC864", "#FF6B4A", "#FFE6A8", "#7FD39A"][i % 4]}"></i>`;
  casa.innerHTML = `<div class="fil"></div><div class="tira">${bombetes}</div><div class="fanal"></div><div class="gespa"></div>`;
  document.body.prepend(casa);
  const totes = [...casa.querySelectorAll(".tira i")];

  // ---------- el comptador ----------
  const slabs = [...document.querySelectorAll(".slab .code")];
  const total = slabs.length;
  const hud = document.createElement("div");
  hud.id = "lit"; hud.setAttribute("aria-live", "polite");
  hud.innerHTML = `<span class="k">Plugged in</span><b>0</b><span class="sub">of ${total}. Find the socket</span>`;
  document.body.append(hud);
  let fets = 0;
  const encen = () => {
    const quantes = Math.round(N * fets / total);
    totes.forEach((b, i) => b.classList.toggle("on", i < quantes));
  };
  const suma = () => {
    fets++;
    hud.querySelector("b").textContent = fets;
    hud.querySelector(".sub").textContent = fets >= total ? "Good job, Dad." : `of ${total}. Keep plugging`;
    encen();
    if (fets >= total) { hud.classList.add("fi"); casa.classList.add("tot"); campanes(); vibra([20, 60, 20, 60, 40]); }
    if (!quieto) { hud.classList.remove("pop"); hud.offsetWidth; hud.classList.add("pop"); }
  };

  // ---------- l'endoll sobre cada prompt ----------
  slabs.forEach((pre) => {
    const box = document.createElement("div");
    box.className = "pbox";
    pre.before(box); box.append(pre);
    let llum = ""; for (let i = 0; i < 9; i++) llum += `<i style="--i:${i};--c:${["#FFC864", "#FF6B4A", "#FFE6A8", "#7FD39A"][i % 4]}"></i>`;
    box.insertAdjacentHTML("beforeend", `<div class="tapa" data-nofly tabindex="0" role="group" aria-label="A prompt left in the dark. Drag the plug into the socket to read it, or press Enter."><div class="mini">${llum}</div><div class="diu">The lights don't work.<br><span class="estat">Drag the plug into the socket.</span></div><div class="carril"><div class="cable"></div><div class="endoll"><span></span><span></span></div><div class="presa"><span></span><span></span></div></div><button class="serveix" type="button">Plug it in for me</button></div>`);
    const tapa = box.querySelector(".tapa"), carril = box.querySelector(".carril"), endoll = box.querySelector(".endoll"), cable = box.querySelector(".cable"), estat = box.querySelector(".estat");
    let x = 0, fet = false, ag = null, so = 0;
    const max = () => Math.max(1, carril.offsetWidth - endoll.offsetWidth - box.querySelector(".presa").offsetWidth + 6);
    const pinta = () => {
      const p = Math.min(1, x / max());
      endoll.style.transform = `translateX(${x}px)`;
      cable.style.width = `${x + 24}px`;
      if (!fet && x > 0) estat.textContent = p < .6 ? `Closer. ${Math.round(p * 100)}%` : `Almost in. ${Math.round(p * 100)}%`;
      return p;
    };
    const obre = () => {
      if (fet) return; fet = true;
      x = max(); pinta();
      tapa.classList.add("on"); estat.textContent = "Click. Here's the prompt.";
      clic(); brunzit(); vibra([10, 40, 20]); suma();
      setTimeout(() => { box.classList.add("open"); box.closest(".slab")?.classList.add("passat"); }, quieto ? 0 : 900);
    };
    box.posa = obre;
    endoll.addEventListener("pointerdown", (e) => {
      e.stopPropagation();
      if (fet) return;
      ag = e.clientX;
      try { endoll.setPointerCapture(e.pointerId); } catch {}
    });
    endoll.addEventListener("pointermove", (e) => {
      if (ag === null || fet) return;
      const nou = Math.min(max(), Math.max(0, x + e.clientX - ag));
      so += Math.abs(nou - x); x = nou; ag = e.clientX;
      if (so > 28) { so = 0; fregar(); }
      if (pinta() >= .97) obre();
    });
    const deixa = (e) => { if (ag !== null && !fet && x < 6 && e.type === "pointerup") obre(); ag = null; };
    endoll.addEventListener("pointerup", deixa); endoll.addEventListener("pointercancel", deixa);
    tapa.addEventListener("click", (e) => { e.stopPropagation(); if (!e.target.closest(".endoll, button")) obre(); });
    tapa.addEventListener("keydown", (e) => { if (e.target === tapa && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); e.stopPropagation(); obre(); } });
    ["touchstart", "touchmove", "mousedown", "wheel"].forEach((t) => tapa.addEventListener(t, (e) => e.stopPropagation(), { passive: true }));
    box.querySelector(".serveix").addEventListener("click", (e) => { e.stopPropagation(); obre(); });
  });

  // ---------- copiar: endolla si cal ----------
  document.querySelectorAll(".cp[data-copy]").forEach((b) => b.addEventListener("click", () => {
    b.closest(".slab")?.querySelector(".pbox")?.posa();
  }));

  // ---------- regles: interruptors ----------
  document.querySelectorAll(".slab.rule").forEach((s) => {
    s.tabIndex = 0;
    s.insertAdjacentHTML("beforeend", `<span class="toc">Tap to flip the switch</span>`);
    const sona = () => { if (s.classList.contains("marcada")) return; s.classList.add("marcada"); s.querySelector(".toc").textContent = "On. Noted"; clic(); vibra(20); };
    s.addEventListener("click", (e) => { if (!e.target.closest("a, button")) sona(); });
    s.addEventListener("keydown", (e) => { if (e.key === "Enter") sona(); });
  });
})();
