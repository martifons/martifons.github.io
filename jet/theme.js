// THE JET — "The paint booth". Fons: un hangar amb files de jets negres. Cada prompt és sota una capa de pintura negra
// brillant: «Spray» (o mantenir premut, o Enter) hi passa una pistola que pinta plomes daurades i la capa s'esvaeix.
// Cada prompt pintat encén un jet de la fila del fons; amb tots, el hangar s'il·lumina. Copiar fa una esquitxada vermella.
// So només després d'un gest; respecta reduced-motion.
(() => {
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const actiu = () => !navigator.userActivation || navigator.userActivation.hasBeenActive;
  const vibra = (p) => { try { if (actiu() && navigator.vibrate) navigator.vibrate(p); } catch {} };
  let ac = null;
  const ctx = () => { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === "suspended") ac.resume(); return ac; };
  const soroll = (dur, freq, fort, quan = 0, q = .8) => {
    try {
      if (!actiu()) return null;
      const a = ctx(), n = Math.floor(a.sampleRate * dur), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime + quan;
      s.buffer = b; f.type = "bandpass"; f.frequency.value = freq; f.Q.value = q;
      g.gain.setValueAtTime(fort, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
      s.connect(f).connect(g).connect(a.destination); s.start(t); return s;
    } catch { return null; }
  };
  const to = (fr, dur, fort, quan = 0) => {
    try {
      if (!actiu()) return;
      const a = ctx(), t = a.currentTime + quan, o = a.createOscillator(), g = a.createGain();
      o.type = "sine"; o.frequency.setValueAtTime(fr, t);
      g.gain.setValueAtTime(fort, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
      o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + .02);
    } catch {}
  };
  const esprai = () => soroll(.9, 5200, .05, 0, .5);
  const esquitx = () => { soroll(.25, 700, .12); soroll(.4, 1800, .05, .05); };
  const llums = () => [523, 659, 784, 1047].forEach((f, i) => to(f, .8, .03, i * .12));

  // ---------- el hangar ----------
  const codes = [...document.querySelectorAll(".slab .code")];
  const N = codes.length;
  const fons = document.createElement("div");
  fons.id = "hangar"; fons.setAttribute("aria-hidden", "true");
  const jet = `<svg viewBox="0 0 200 60"><path d="M6 34 C30 26 70 24 120 25 L168 26 C182 27 194 31 196 34 C194 37 182 40 168 41 L120 42 C70 43 30 41 6 34 Z"/><path d="M60 26 L96 6 L108 6 L88 26 Z M60 42 L96 58 L108 58 L88 42 Z M8 33 L18 12 L26 12 L24 30 Z"/></svg>`;
  let fila = "";
  for (let k = 0; k < N; k++) fila += `<i class="j" style="--k:${k}">${jet}</i>`;
  fons.innerHTML = `<div class="sostre"></div><div class="claraboies"></div><div class="fila">${fila}</div><div class="terra"></div><div class="vinyeta"></div>`;
  document.body.prepend(fons);
  const jets = [...fons.querySelectorAll(".j")];
  addEventListener("flyview", (e) => {
    const { index = 0, total = 1 } = e.detail || {};
    fons.style.setProperty("--p", total > 1 ? index / (total - 1) : 0);
  });

  // ---------- el comptador ----------
  const comp = document.createElement("div");
  comp.id = "pintats"; comp.setAttribute("aria-live", "polite");
  comp.innerHTML = `<span class="k">Jets painted</span><b>0</b><span class="de">of ${N} · take-off in 1 hour</span><div class="tira" aria-hidden="true"><u></u></div>`;
  document.body.append(comp);
  let fets = 0;
  const pinta = (idx) => {
    fets++;
    jets[idx]?.classList.add("or");
    comp.querySelector("b").textContent = fets;
    comp.querySelector(".tira u").style.width = (fets / N) * 100 + "%";
    if (fets >= N) {
      comp.classList.add("fi"); fons.classList.add("fi");
      comp.querySelector(".k").textContent = "Deal.";
      comp.querySelector(".de").textContent = "Now paint the others.";
      setTimeout(llums, 400);
    }
  };

  // ---------- la capa de pintura negra sobre cada prompt ----------
  codes.forEach((pre, idx) => {
    const box = document.createElement("div");
    box.className = "pbox";
    pre.before(box); box.append(pre);
    box.insertAdjacentHTML("beforeend", `<div class="capa" data-nofly tabindex="0" role="group" aria-label="Prompt ${idx + 1} is under black paint. Hold Spray, or press Enter, to paint it.">
      <div class="xapa"><span class="fin">${"<i></i>".repeat(9)}</span></div>
      <div class="plomes" aria-hidden="true"></div>
      <div class="info">
        <span class="n">Panel ${String(idx + 1).padStart(2, "0")} of ${String(N).padStart(2, "0")}</span>
        <span class="t">Black gloss. Ready to paint.</span>
        <div class="barra"><u></u></div>
        <button class="obre" type="button">Spray</button>
        <span class="ajuda">Hold anywhere on the panel, or tap Spray</span>
      </div>
    </div>`);
    const capa = box.querySelector(".capa"), barra = box.querySelector(".barra u"), plomes = box.querySelector(".plomes");
    let fet = false, t0 = 0, raf = 0, so = null;
    const HOLD = 900;
    const obre = () => {
      if (fet) return; fet = true;
      cancelAnimationFrame(raf); barra.style.width = "100%"; plomes.style.setProperty("--q", 1);
      if (!so) esprai(); vibra([10, 30, 10]);
      box.classList.add("open"); box.closest(".slab")?.classList.add("pintat");
      setTimeout(() => pinta(idx), quieto ? 0 : 500);
    };
    const avança = () => {
      const p = Math.min(1, (performance.now() - t0) / HOLD);
      barra.style.width = p * 100 + "%"; plomes.style.setProperty("--q", p);
      if (p >= 1) return obre();
      raf = requestAnimationFrame(avança);
    };
    const prem = (e) => { if (fet || e.target.closest(".obre")) return; t0 = performance.now(); capa.classList.add("prement"); so = esprai(); raf = requestAnimationFrame(avança); };
    const deixa = () => {
      if (fet) return; cancelAnimationFrame(raf); capa.classList.remove("prement");
      barra.style.width = "0"; plomes.style.setProperty("--q", 0);
      try { so?.stop(); } catch {} so = null;
    };
    box.posa = obre;
    capa.addEventListener("pointerdown", prem);
    ["pointerup", "pointerleave", "pointercancel"].forEach((t) => capa.addEventListener(t, deixa));
    capa.addEventListener("contextmenu", (e) => e.preventDefault());
    capa.addEventListener("keydown", (e) => { if (e.target === capa && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); e.stopPropagation(); obre(); } });
    ["touchstart", "touchmove", "mousedown", "wheel", "pointerdown", "pointerup", "click"].forEach((t) => capa.addEventListener(t, (e) => e.stopPropagation(), { passive: true }));
    box.querySelector(".obre").addEventListener("click", (e) => { e.stopPropagation(); obre(); });
  });

  // ---------- copiar: esquitxada vermella ----------
  document.querySelectorAll(".cp[data-copy]").forEach((b) => b.addEventListener("click", () => {
    b.closest(".slab")?.querySelector(".pbox")?.posa();
    esquitx(); vibra(18);
    if (quieto) return;
    const r = b.getBoundingClientRect(), s = document.createElement("div");
    s.className = "esquitx"; s.setAttribute("aria-hidden", "true");
    s.style.left = r.left + r.width / 2 + "px"; s.style.top = r.top + r.height / 2 + "px";
    for (let k = 0; k < 14; k++) s.insertAdjacentHTML("beforeend", `<i style="--a:${k * 26 + (k % 3) * 7}deg;--d:${38 + (k * 17) % 60}px;--m:${5 + (k * 7) % 9}px"></i>`);
    document.body.append(s); setTimeout(() => s.remove(), 900);
  }));

  // ---------- regles: encaixada ----------
  document.querySelectorAll(".slab.rule").forEach((s) => {
    s.setAttribute("tabindex", "0");
    s.insertAdjacentHTML("beforeend", `<span class="toc">Tap to shake on it</span>`);
    const f = () => { if (s.classList.contains("amb")) return; s.classList.add("amb"); to(880, .2, .025); vibra(14); s.querySelector(".toc").textContent = "Deal."; };
    s.addEventListener("click", f);
    s.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); f(); } });
  });
})();
