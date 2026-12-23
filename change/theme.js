// KEEP THE CHANGE — "The cash machine". Fons: un carrer nevat al capvespre de Nadal (maó, garlandes, neu que cau).
// Cada prompt és darrere la pantalla d'un caixer: «Withdraw» (o mantenir premut, o Enter) el fa pagar i la pantalla baixa
// com un feix de bitllets. El comptador de la cantonada suma fins a $10,000; l'últim prompt només paga UN bitllet.
// Copiar imprimeix un rebut. So només després d'un gest; respecta reduced-motion.
(() => {
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const actiu = () => !navigator.userActivation || navigator.userActivation.hasBeenActive;
  const vibra = (p) => { try { if (actiu() && navigator.vibrate) navigator.vibrate(p); } catch {} };
  let ac = null;
  const ctx = () => { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === "suspended") ac.resume(); return ac; };
  const to = (fr, dur, fort, quan = 0, tipus = "square") => {
    try {
      if (!actiu()) return;
      const a = ctx(), t = a.currentTime + quan, o = a.createOscillator(), g = a.createGain();
      o.type = tipus; o.frequency.setValueAtTime(fr, t);
      g.gain.setValueAtTime(fort, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
      o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + .02);
    } catch {}
  };
  const soroll = (dur, freq, fort, quan = 0) => {
    try {
      if (!actiu()) return;
      const a = ctx(), n = Math.floor(a.sampleRate * dur), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (i % 900 < 600 ? 1 : .3);
      const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
      s.buffer = b; f.type = "bandpass"; f.frequency.value = freq; f.Q.value = .9; g.gain.value = fort;
      s.connect(f).connect(g).connect(a.destination); s.start(a.currentTime + quan);
    } catch {}
  };
  const tecla = () => to(1650, .07, .025);
  const paga = () => { soroll(.55, 1800, .09); to(520, .05, .02, .6, "triangle"); };
  const imprimeix = () => soroll(.8, 3200, .05);
  const campanetes = () => [1568, 1976, 2349, 3136].forEach((f, i) => to(f, .9, .03, i * .09, "sine"));

  // ---------- el carrer nevat ----------
  const fons = document.createElement("div");
  fons.id = "carrer"; fons.setAttribute("aria-hidden", "true");
  let neu = "", llums = "";
  if (!quieto) for (let k = 0; k < 40; k++) neu += `<b style="left:${(k * 37) % 100}%;--m:${2 + (k * 5) % 4}px;--t:${9 + (k * 7) % 9}s;--d:-${(k * 1.3) % 18}s;--x:${(k % 5) * 8 - 16}px"></b>`;
  for (let k = 0; k < 18; k++) llums += `<i style="left:${3 + k * 5.6}%;--c:${["#FFC86B", "#FF6B5A", "#FFE6A8", "#9BD8FF"][k % 4]};--d:${(k * .37) % 3}s"></i>`;
  fons.innerHTML = `<div class="cel"></div><div class="mao"></div><div class="garlanda">${llums}</div><div class="neu">${neu}</div><div class="vorera"></div><div class="vinyeta"></div>`;
  document.body.prepend(fons);
  addEventListener("flyview", (e) => {
    const { index = 0, total = 1 } = e.detail || {};
    fons.style.setProperty("--p", total > 1 ? index / (total - 1) : 0);
  });

  // ---------- el comptador ----------
  const codes = [...document.querySelectorAll(".slab .code")];
  const N = codes.length, TOTAL = 10000;
  // els N-1 primers paguen la resta a parts iguals; l'últim, un sol bitllet de $100
  const parts = codes.map((_, i) => (i === N - 1 ? 100 : Math.round((TOTAL - 100) / Math.max(1, N - 1))));
  parts[N - 2 >= 0 ? N - 2 : 0] += TOTAL - parts.reduce((a, b) => a + b, 0);
  const comp = document.createElement("div");
  comp.id = "saldo"; comp.setAttribute("aria-live", "polite");
  comp.innerHTML = `<span class="k">Cash withdrawn</span><b>$0</b><span class="de">of $10,000</span><div class="feix" aria-hidden="true"><u></u></div>`;
  document.body.append(comp);
  const fmt = (v) => "$" + v.toLocaleString("en-US");
  let suma = 0, mostra = 0;
  const anima = () => {
    const b = comp.querySelector("b");
    if (quieto) { mostra = suma; b.textContent = fmt(suma); return; }
    const pas = () => { mostra = Math.min(suma, mostra + Math.max(37, Math.ceil((suma - mostra) / 9))); b.textContent = fmt(mostra); if (mostra < suma) requestAnimationFrame(pas); };
    requestAnimationFrame(pas);
  };
  const cobra = (v) => {
    suma = Math.min(TOTAL, suma + v);
    comp.querySelector(".feix u").style.width = (suma / TOTAL) * 100 + "%";
    anima();
    if (suma >= TOTAL) {
      comp.classList.add("fi");
      comp.querySelector(".k").textContent = "All of it. Except one bill.";
      comp.querySelector(".de").textContent = "Keep the change, sweetie.";
      fons.classList.add("fi");
      setTimeout(campanetes, 500);
    }
  };

  // ---------- el caixer sobre cada prompt ----------
  codes.forEach((pre, idx) => {
    const box = document.createElement("div");
    box.className = "cbox";
    pre.before(box); box.append(pre);
    const ultim = idx === N - 1;
    box.insertAdjacentHTML("beforeend", `<div class="caixer" data-nofly tabindex="0" role="group" aria-label="Cash machine ${idx + 1}. Press Withdraw, or hold, to take the prompt.">
      <div class="marc">
        <div class="pantalla">
          <span class="banc">Prompt ${String(idx + 1).padStart(2, "0")} of ${String(N).padStart(2, "0")}</span>
          <span class="msg">${ultim ? "One bill left." : "Select amount"}</span>
          <span class="imp">${ultim ? "$100" : fmt(parts[idx])}</span>
          <div class="barra"><u></u></div>
          <span class="ajuda">Press and hold, or tap Withdraw</span>
        </div>
        <div class="teclat" aria-hidden="true">${"123456789*0#".split("").map((c) => `<i>${c}</i>`).join("")}</div>
        <button class="obre" type="button">${ultim ? "Keep the change" : "Withdraw"}</button>
        <div class="ranura" aria-hidden="true"></div>
      </div>
    </div>`);
    const cx = box.querySelector(".caixer"), barra = box.querySelector(".barra u");
    let fet = false, t0 = 0, raf = 0, tic = 0;
    const HOLD = 700;
    const obre = () => {
      if (fet) return; fet = true;
      cancelAnimationFrame(raf); barra.style.width = "100%";
      paga(); vibra([8, 40, 8, 40, 8]);
      box.classList.add("open"); box.closest(".slab")?.classList.add("cobrat");
      setTimeout(() => cobra(parts[idx]), quieto ? 0 : 420);
    };
    const avança = () => {
      const p = Math.min(1, (performance.now() - t0) / HOLD);
      barra.style.width = p * 100 + "%";
      if (p * 4 > tic) { tic++; tecla(); }
      if (p >= 1) return obre();
      raf = requestAnimationFrame(avança);
    };
    const prem = (e) => { if (fet || e.target.closest(".obre")) return; t0 = performance.now(); tic = 0; cx.classList.add("prement"); raf = requestAnimationFrame(avança); };
    const deixa = () => { if (fet) return; cancelAnimationFrame(raf); cx.classList.remove("prement"); barra.style.width = "0"; };
    box.posa = obre;
    cx.addEventListener("pointerdown", prem);
    ["pointerup", "pointerleave", "pointercancel"].forEach((t) => cx.addEventListener(t, deixa));
    cx.addEventListener("contextmenu", (e) => e.preventDefault());
    cx.addEventListener("keydown", (e) => { if (e.target === cx && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); e.stopPropagation(); obre(); } });
    ["touchstart", "touchmove", "mousedown", "wheel", "pointerdown", "pointerup", "click"].forEach((t) => cx.addEventListener(t, (e) => e.stopPropagation(), { passive: true }));
    box.querySelector(".obre").addEventListener("click", (e) => { e.stopPropagation(); obre(); });
  });

  // ---------- copiar: el rebut ----------
  const rebut = document.createElement("div");
  rebut.id = "rebut"; rebut.setAttribute("aria-hidden", "true");
  rebut.innerHTML = `<span class="cap">Transaction receipt</span><span class="l">Prompt copied</span><span class="l">Fee <em>$0.00</em></span><b>Keep the change.</b>`;
  document.body.append(rebut);
  document.querySelectorAll(".cp[data-copy]").forEach((b) => b.addEventListener("click", () => {
    b.closest(".slab")?.querySelector(".cbox")?.posa();
    imprimeix();
    rebut.classList.remove("on"); rebut.offsetWidth; rebut.classList.add("on");
    clearTimeout(rebut.t); rebut.t = setTimeout(() => rebut.classList.remove("on"), 2600);
  }));

  // ---------- regles: un sol bitllet ----------
  document.querySelectorAll(".slab.rule").forEach((s) => {
    s.setAttribute("tabindex", "0");
    s.insertAdjacentHTML("beforeend", `<span class="toc">Tap to hand back one bill</span>`);
    const f = () => { if (s.classList.contains("amb")) return; s.classList.add("amb"); to(880, .2, .02, 0, "triangle"); vibra(14); s.querySelector(".toc").textContent = "$1. Merry Christmas."; };
    s.addEventListener("click", f);
    s.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); f(); } });
  });
})();
