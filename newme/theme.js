// NEW YEAR, NEW ME — "The line". Fons: la mateixa sala partida per una costura vertical; a l'esquerra, 31 de desembre
// (verd bosc fosc, llum de làmpada); a la dreta, 1 de gener (sàlvia). Cada prompt encara és al 31 de desembre: una tapa
// amb el rellotge a 23:59 que s'arrossega cap a la dreta des de la costura (o el botó, o Enter) fins que el prompt passa
// a gener. Al passar, compte enrere 5-4-3-2-1 ràpid i focs a la finestra del fons. Copiar = un «Woo!» amb espurnes.
// Comptador: «resolutions kept». So només després d'un gest.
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
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(fort, t + .008);
      g.gain.exponentialRampToValueAtTime(.0001, t + dur);
      o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + .02);
    } catch {}
  };
  const tic = () => to(1320, .05, .03, 0, "triangle");
  const pum = () => { to(90, .35, .09); to(2400, .25, .015, .05, "triangle"); };
  const festa = () => { [784, 988, 1175, 1568].forEach((f, k) => to(f, .35, .03, k * .06)); };
  const codes = [...document.querySelectorAll(".slab .code")];
  const N = codes.length;

  // ---------- la sala partida ----------
  const fons = document.createElement("div");
  fons.id = "sala"; fons.setAttribute("aria-hidden", "true");
  let llums = "";
  for (let k = 0; k < 14; k++) llums += `<b style="--k:${k}"></b>`;
  fons.innerHTML = `<div class="dec"><i class="lampada"></i></div><div class="gen"><i class="finestra"><u></u></i></div>
    <div class="garlanda">${llums}</div><div class="costura"></div><div class="focs"></div>
    <span class="any a">2026</span><span class="any b">2027</span>`;
  document.body.prepend(fons);
  addEventListener("flyview", (e) => {
    const { index = 0, total = 1 } = e.detail || {};
    fons.style.setProperty("--p", total > 1 ? index / (total - 1) : 0);
  });
  const focs = fons.querySelector(".focs");
  const foc = (x, y, n = 18) => {
    if (quieto) return;
    const f = document.createElement("div");
    f.className = "foc"; f.style.left = x; f.style.top = y;
    f.style.setProperty("--c", ["#FDF8A4", "#FF8A7A", "#CCFF00", "#9FD3FF"][Math.floor(Math.random() * 4)]);
    for (let k = 0; k < n; k++) f.insertAdjacentHTML("beforeend", `<i style="--a:${(360 / n) * k}deg"></i>`);
    focs.append(f); setTimeout(() => f.remove(), 1500);
  };

  // ---------- el comptador ----------
  const comp = document.createElement("div");
  comp.id = "propositos"; comp.setAttribute("aria-live", "polite");
  comp.innerHTML = `<b>0/${N}</b><span>resolutions kept</span>`;
  document.body.append(comp);
  let fets = 0;
  const avança = () => {
    fets++;
    comp.querySelector("b").textContent = `${fets}/${N}`;
    if (fets >= N) {
      comp.querySelector("span").textContent = "kept. See you February 1st.";
      comp.classList.add("fi"); fons.classList.add("gener");
      [0, 250, 500].forEach((d, k) => setTimeout(() => { foc(`${62 + k * 12}%`, `${18 + (k % 2) * 10}%`, 22); pum(); }, d));
      setTimeout(festa, 300);
    }
  };

  // ---------- la tapa del 31 de desembre sobre cada prompt ----------
  codes.forEach((pre, idx) => {
    const box = document.createElement("div");
    box.className = "nit";
    pre.before(box); box.append(pre);
    box.insertAdjacentHTML("beforeend", `<div class="tapa" data-nofly tabindex="0" role="group" aria-label="Prompt ${idx + 1} is still on December 31st. Press Enter, or use the button, to step it into January.">
      <div class="desembre" aria-hidden="true"><span class="data">Dec 31</span><span class="rellotge">23:59</span><span class="compte"></span></div>
      <div class="vora" aria-hidden="true"><i></i></div>
      <div class="info">
        <span class="n">Resolution ${String(idx + 1).padStart(2, "0")} of ${String(N).padStart(2, "0")}</span>
        <button class="creua" type="button">Step into January</button>
        <span class="ajuda">or drag the line to the right</span>
      </div>
    </div>`);
    const tapa = box.querySelector(".tapa"), compte = box.querySelector(".compte");
    let fet = false, arrossega = false, x0 = 0, w = 0;
    const posa = (p) => { w = Math.max(0, Math.min(1, p)); tapa.style.setProperty("--w", (w * 100).toFixed(2) + "%"); };
    const creua = (mut = false) => {
      if (fet) return; fet = true;
      tapa.classList.add("passa"); posa(1);
      const num = [5, 4, 3, 2, 1];
      const acaba = () => {
        box.classList.add("open"); box.closest(".slab")?.classList.add("obert");
        const r = box.getBoundingClientRect();
        if (!mut) { foc(r.left + r.width * .5 + "px", r.top + r.height * .35 + "px"); pum(); vibra([12, 40, 20]); }
        if (document.activeElement && tapa.contains(document.activeElement)) { pre.setAttribute("tabindex", "-1"); pre.focus({ preventScroll: true }); }
        avança();
      };
      if (quieto || mut) return acaba();
      box.classList.add("comptant");
      num.forEach((n, k) => setTimeout(() => { compte.textContent = n; compte.style.animation = "none"; void compte.offsetWidth; compte.style.animation = ""; tic(); }, k * 170));
      setTimeout(acaba, num.length * 170 + 120);
    };
    const mou = (e) => {
      if (!arrossega) return;
      const r = tapa.getBoundingClientRect();
      posa((e.clientX - r.left) / r.width);
      if (w > .82) { arrossega = false; creua(); }
    };
    tapa.addEventListener("pointerdown", (e) => {
      if (fet || e.target.closest(".creua")) return;
      arrossega = true; x0 = e.clientX; tapa.setPointerCapture?.(e.pointerId); tapa.classList.add("tocant"); mou(e);
    });
    tapa.addEventListener("pointermove", mou);
    ["pointerup", "pointercancel"].forEach((t) => tapa.addEventListener(t, () => { if (fet) return; arrossega = false; tapa.classList.remove("tocant"); posa(0); }));
    tapa.addEventListener("keydown", (e) => { if (e.target === tapa && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); e.stopPropagation(); creua(); } });
    ["touchstart", "touchmove", "mousedown", "wheel", "pointerdown", "pointerup", "click"].forEach((t) => tapa.addEventListener(t, (e) => e.stopPropagation(), { passive: true }));
    box.querySelector(".creua").addEventListener("click", (e) => { e.stopPropagation(); creua(); });
    box.creua = creua;
  });

  // ---------- copiar: «Woo!» ----------
  document.querySelectorAll(".cp[data-copy]").forEach((b) => b.addEventListener("click", () => {
    b.closest(".slab")?.querySelector(".nit")?.creua(true);
    festa(); vibra(25);
    const r = b.getBoundingClientRect(), s = document.createElement("div");
    s.className = "woo"; s.setAttribute("aria-hidden", "true");
    s.style.left = r.left + r.width / 2 + "px"; s.style.top = r.top + "px";
    s.textContent = "Woo!";
    if (quieto) s.style.animation = "none";
    document.body.append(s); setTimeout(() => s.remove(), 1200);
    foc(r.left + r.width / 2 + "px", r.top + "px", 14);
  }));

  // ---------- regles: creuar la línia ----------
  document.querySelectorAll(".slab.rule").forEach((s) => {
    s.setAttribute("tabindex", "0");
    s.insertAdjacentHTML("beforeend", `<span class="toc">Tap to make it a resolution</span>`);
    const f = () => { if (s.classList.contains("feta")) return; s.classList.add("feta"); tic(); vibra(14); s.querySelector(".toc").textContent = "Kept. For now."; };
    s.addEventListener("click", f);
    s.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); f(); } });
  });
})();
