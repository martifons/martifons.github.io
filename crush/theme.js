// CRUSH (T21) — "Santa knew all along." Fons: un saló de Nadal de nit, vellut vermell, arbre amb llums càlides i flocs.
// Cada prompt és amagat sota una barba blanca i esponjosa: s'arrossega cap avall (o toc, Enter, o el botó) i la barba cau
// com al final de la peça. El comptador PULLED suma cada barba; a la tercera, la cinquena... "It's Leo" quan són totes.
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
  const cascavell = () => [1568, 2093, 2637].forEach((f, i) => to(f, .5, .05, f, i * .09, "triangle"));
  const gomet = () => { to(300, .18, .12, 90, 0, "triangle"); to(180, .12, .1, 70, .1); };
  const toc = () => to(900, .05, .04, 700, 0, "square");

  // ---------- el saló ----------
  const sala = document.createElement("div");
  sala.id = "parlour"; sala.setAttribute("aria-hidden", "true");
  let llums = ""; for (let i = 0; i < 18; i++) llums += `<i style="--i:${i};--c:${["#FFD27A", "#E8453C", "#FFF1C9", "#3E8E5A"][i % 4]}"></i>`;
  sala.innerHTML = `<div class="cordill">${llums}</div><div class="floc a"></div><div class="floc b"></div><div class="foc"></div>`;
  document.body.prepend(sala);

  // ---------- el comptador de barbes ----------
  const slabs = [...document.querySelectorAll(".slab .code")];
  const total = slabs.length;
  const hud = document.createElement("div");
  hud.id = "pulled"; hud.setAttribute("aria-live", "polite");
  hud.innerHTML = `<span class="k">Beards pulled</span><b>0</b><span class="sub">of ${total}. Tap to pull</span>`;
  document.body.append(hud);
  let fets = 0;
  const suma = () => {
    fets++;
    hud.querySelector("b").textContent = fets;
    hud.querySelector(".sub").textContent = fets >= total ? "It was Leo" : `of ${total}. Keep pulling`;
    if (fets >= total) { hud.classList.add("fi"); cascavell(); vibra([20, 60, 20, 60, 40]); }
    if (!quieto) { hud.classList.remove("pop"); hud.offsetWidth; hud.classList.add("pop"); }
  };

  // ---------- la barba sobre cada prompt ----------
  slabs.forEach((pre) => {
    const box = document.createElement("div");
    box.className = "bbox";
    pre.before(box); box.append(pre);
    box.insertAdjacentHTML("beforeend", `<div class="tapa" data-nofly tabindex="0" role="group" aria-label="A prompt hidden under a Santa beard. Pull the beard down to read it, or press Enter."><div class="barba"><div class="goma"></div><div class="flocs"></div></div><div class="diu">Not a word.<br><span class="estat">Pull the beard down to see the prompt.</span></div><button class="serveix" type="button">Pull it for me</button></div>`);
    const tapa = box.querySelector(".tapa"), barba = box.querySelector(".barba"), estat = box.querySelector(".estat");
    let y = 0, fet = false, ag = null, so = 0;
    const max = () => Math.max(1, tapa.offsetHeight * .5);
    const pinta = () => {
      const p = Math.min(1, y / max());
      barba.style.transform = `translateY(${y}px) rotate(${(p * 2).toFixed(2)}deg)`;
      if (!fet && y > 0) estat.textContent = p < .5 ? `Keep pulling. ${Math.round(p * 100)}%` : `Almost off. ${Math.round(p * 100)}%`;
      return p;
    };
    const obre = () => {
      if (fet) return; fet = true;
      tapa.classList.add("cau"); estat.textContent = "Beard off. Here's the prompt.";
      gomet(); vibra([10, 40, 20]); suma();
      setTimeout(() => { box.classList.add("open"); box.closest(".slab")?.classList.add("passat"); }, quieto ? 0 : 650);
    };
    box.posa = obre;
    tapa.addEventListener("pointerdown", (e) => {
      e.stopPropagation();
      if (fet || e.target.closest("button")) return;
      ag = e.clientY;
      try { tapa.setPointerCapture(e.pointerId); } catch {}
    });
    tapa.addEventListener("pointermove", (e) => {
      if (ag === null || fet) return;
      const nou = Math.min(max(), Math.max(y, y + e.clientY - ag));
      so += nou - y; y = nou; ag = e.clientY;
      if (so > 30) { so = 0; toc(); }
      if (pinta() >= .97) obre();
    });
    const deixa = (e) => { if (ag !== null && !fet && y < 6 && e.type === "pointerup") obre(); ag = null; };
    tapa.addEventListener("pointerup", deixa); tapa.addEventListener("pointercancel", deixa);
    tapa.addEventListener("keydown", (e) => { if (e.target === tapa && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); e.stopPropagation(); obre(); } });
    ["touchstart", "touchmove", "mousedown", "wheel", "click"].forEach((t) => tapa.addEventListener(t, (e) => e.stopPropagation(), { passive: true }));
    box.querySelector(".serveix").addEventListener("click", (e) => { e.stopPropagation(); obre(); });
  });

  // ---------- copiar: obre la barba si cal ----------
  document.querySelectorAll(".cp[data-copy]").forEach((b) => b.addEventListener("click", () => {
    b.closest(".slab")?.querySelector(".bbox")?.posa();
  }));

  // ---------- regles: cartes de felicitació que s'obren ----------
  document.querySelectorAll(".slab.rule").forEach((s) => {
    s.tabIndex = 0;
    s.insertAdjacentHTML("beforeend", `<span class="toc">Tap to ring a bell</span>`);
    const sona = () => { s.classList.add("marcada"); s.querySelector(".toc").textContent = "Ho ho. Noted"; cascavell(); vibra(20); };
    s.addEventListener("click", (e) => { if (!e.target.closest("a, button")) sona(); });
    s.addEventListener("keydown", (e) => { if (e.key === "Enter") sona(); });
  });
})();
