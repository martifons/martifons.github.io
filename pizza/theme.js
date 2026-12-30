// JUST A CUSTOMER — "The tip jar". Fons: un carrer de nit sota la pluja i, al taulell, un pot de vidre per a les propines.
// Cada prompt arriba dins la seva caixa de pizza tancada: «Deliver» (o mantenir premuda la caixa, o Enter) obre la tapa.
// Cada caixa lliurada deixa caure una moneda al pot; amb totes, el pot és ple, para de ploure i s'encén el rètol del
// local. Copiar posa el segell «Keep the change». So només després d'un gest; respecta reduced-motion.
(() => {
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const actiu = () => !navigator.userActivation || navigator.userActivation.hasBeenActive;
  const vibra = (p) => { try { if (actiu() && navigator.vibrate) navigator.vibrate(p); } catch {} };
  let ac = null;
  const ctx = () => { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === "suspended") ac.resume(); return ac; };
  const to = (fr, dur, fort, quan = 0, tipus = "sine") => {
    try {
      if (!actiu()) return;
      const a = ctx(), t = a.currentTime + quan, o = a.createOscillator(), g = a.createGain();
      o.type = tipus; o.frequency.setValueAtTime(fr, t);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(fort, t + .01);
      g.gain.exponentialRampToValueAtTime(.0001, t + dur);
      o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + .02);
    } catch {}
  };
  const soroll = (dur, fort, quan = 0, freq = 1800) => {
    try {
      if (!actiu()) return;
      const a = ctx(), n = Math.floor(a.sampleRate * dur), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
      const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
      f.type = "bandpass"; f.frequency.value = freq; f.Q.value = .7; g.gain.value = fort;
      s.buffer = b; s.connect(f).connect(g).connect(a.destination); s.start(a.currentTime + quan);
    } catch {}
  };
  const moneda = () => { to(2400, .25, .05, 0, "triangle"); to(3100, .3, .035, .05, "triangle"); to(1900, .18, .03, .12, "triangle"); };
  const tapa = () => soroll(.12, .08, 0, 700);
  const campaneta = () => { to(1320, .9, .05); to(1980, .7, .025, .02); };
  const neo = () => { soroll(.3, .03, 0, 120); to(110, .6, .02, .05, "sawtooth"); };

  // ---------- el carrer, la pluja i el pot ----------
  const codes = [...document.querySelectorAll(".slab .code")];
  const N = codes.length;
  const fons = document.createElement("div");
  fons.id = "carrer"; fons.setAttribute("aria-hidden", "true");
  let gotes = "";
  if (!quieto) for (let k = 0; k < 60; k++) gotes += `<i style="--x:${(k * 37) % 100}%;--d:${(.5 + ((k * 13) % 7) / 10).toFixed(2)}s;--t:${((k * 0.17) % 1).toFixed(2)}s"></i>`;
  fons.innerHTML = `<div class="cel"></div><div class="aparador"><div class="retol"><span>Leo's Pizza</span></div><div class="vidre"></div></div>
    <div class="pluja">${gotes}</div><div class="taulell"></div>
    <div class="pot"><div class="monedes"></div><div class="reflex"></div><div class="tap"></div></div><div class="vinyeta"></div>`;
  document.body.prepend(fons);
  const pot = fons.querySelector(".pot"), monedes = fons.querySelector(".monedes");
  addEventListener("flyview", (e) => {
    const { index = 0, total = 1 } = e.detail || {};
    fons.style.setProperty("--p", total > 1 ? index / (total - 1) : 0);
  });

  // ---------- el comptador ----------
  const comp = document.createElement("div");
  comp.id = "propines"; comp.setAttribute("aria-live", "polite");
  comp.innerHTML = `<b>0/${N}</b><span>coins in the jar</span>`;
  document.body.append(comp);
  let fets = 0;
  const cau = () => {
    fets++;
    const m = document.createElement("u");
    m.style.setProperty("--k", fets - 1);
    m.style.setProperty("--x", `${12 + ((fets * 29) % 70)}%`);
    monedes.append(m);
    pot.style.setProperty("--f", fets / N);
    comp.querySelector("b").textContent = `${fets}/${N}`;
    moneda();
    if (fets >= N) {
      comp.classList.add("fi"); fons.classList.add("obert");
      comp.querySelector("span").textContent = "The pizzeria is yours.";
      setTimeout(neo, 500); setTimeout(campaneta, 1100);
    }
  };

  // ---------- la caixa de pizza sobre cada prompt ----------
  codes.forEach((pre, idx) => {
    const box = document.createElement("div");
    box.className = "caixa";
    pre.before(box); box.append(pre);
    box.insertAdjacentHTML("beforeend", `<div class="tapa" data-nofly tabindex="0" role="group" aria-label="Prompt ${idx + 1} is inside a pizza box. Press Enter, or use the Deliver button, to open it.">
      <div class="carto" aria-hidden="true"></div>
      <div class="info">
        <span class="n">Order ${String(idx + 1).padStart(2, "0")} of ${String(N).padStart(2, "0")}</span>
        <span class="t">Still hot. Ring the bell.</span>
        <div class="barra"><u></u></div>
        <button class="lliura" type="button">Deliver</button>
        <span class="ajuda">Tap Deliver, or press and hold the box</span>
      </div>
    </div>`);
    const capsa = box.querySelector(".tapa"), barra = box.querySelector(".barra u");
    let fet = false, t0 = 0, raf = 0, ultim = 0;
    const HOLD = 900;
    const obre = (mut = false) => {
      if (fet) return; fet = true;
      cancelAnimationFrame(raf); barra.style.width = "100%"; capsa.classList.remove("prement");
      box.querySelector(".t").textContent = "Delivered.";
      if (!mut) { campaneta(); vibra([15, 30, 40]); if (!quieto) setTimeout(tapa, 200); }
      box.classList.add("open"); box.closest(".slab")?.classList.add("lliurat");
      if (document.activeElement && capsa.contains(document.activeElement)) { pre.setAttribute("tabindex", "-1"); pre.focus({ preventScroll: true }); }
      setTimeout(cau, quieto ? 0 : 800);
    };
    const avança = () => {
      const p = Math.min(1, (performance.now() - t0) / HOLD);
      barra.style.width = p * 100 + "%";
      const pas = Math.floor(p * 5);
      if (pas > ultim) { ultim = pas; to(300 + pas * 60, .05, .03, 0, "square"); }
      if (p >= 1) return obre();
      raf = requestAnimationFrame(avança);
    };
    const prem = (e) => { if (fet || e.target.closest(".lliura")) return; t0 = performance.now(); ultim = 0; capsa.classList.add("prement"); raf = requestAnimationFrame(avança); };
    const deixa = () => { if (fet) return; cancelAnimationFrame(raf); capsa.classList.remove("prement"); barra.style.width = "0"; };
    box.posa = obre;
    capsa.addEventListener("pointerdown", prem);
    ["pointerup", "pointerleave", "pointercancel"].forEach((t) => capsa.addEventListener(t, deixa));
    capsa.addEventListener("contextmenu", (e) => e.preventDefault());
    capsa.addEventListener("keydown", (e) => { if (e.target === capsa && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); e.stopPropagation(); obre(); } });
    ["touchstart", "touchmove", "mousedown", "wheel", "pointerdown", "pointerup", "click"].forEach((t) => capsa.addEventListener(t, (e) => e.stopPropagation(), { passive: true }));
    box.querySelector(".lliura").addEventListener("click", (e) => { e.stopPropagation(); obre(); });
  });

  // ---------- copiar: segell «Keep the change» ----------
  document.querySelectorAll(".cp[data-copy]").forEach((b) => b.addEventListener("click", () => {
    b.closest(".slab")?.querySelector(".caixa")?.posa(true);
    moneda(); vibra(25);
    const r = b.getBoundingClientRect(), s = document.createElement("div");
    s.className = "segell"; s.setAttribute("aria-hidden", "true");
    s.style.left = r.left + r.width / 2 + "px"; s.style.top = r.top + r.height / 2 + "px";
    s.textContent = "Keep the change";
    if (quieto) s.style.animation = "none";
    document.body.append(s); setTimeout(() => s.remove(), 1100);
  }));

  // ---------- regles: tocar la campaneta del taulell ----------
  document.querySelectorAll(".slab.rule").forEach((s) => {
    s.setAttribute("tabindex", "0");
    s.insertAdjacentHTML("beforeend", `<span class="timbre">Tap to ring the counter bell</span>`);
    const f = () => { if (s.classList.contains("sonat")) return; s.classList.add("sonat"); campaneta(); vibra(14); s.querySelector(".timbre").textContent = "Order up."; };
    s.addEventListener("click", f);
    s.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); f(); } });
  });
})();
