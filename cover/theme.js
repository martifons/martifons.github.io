// THE COVER — "The auction". Fons: un saló de gala amb llums d'aranya i, a l'escenari, un cotxe tapat amb una funda de seda
// crema que té una taca d'or. Cada prompt és un lot tapat amb la seva pròpia seda: «Bid» (o mantenir premut, o Enter) puja la
// puja fins que cau el martell i la seda llisca. Cada lot guanyat pinta una ratlla del tigre a la funda gran; amb tots, el
// tigre és sencer i sona l'aplaudiment. Copiar posa el segell «SOLD». So només després d'un gest; respecta reduced-motion.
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
  const soroll = (dur, fort, quan = 0) => {
    try {
      if (!actiu()) return;
      const a = ctx(), n = Math.floor(a.sampleRate * dur), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
      const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
      f.type = "bandpass"; f.frequency.value = 1800; f.Q.value = .6; g.gain.value = fort;
      s.buffer = b; s.connect(f).connect(g).connect(a.destination); s.start(a.currentTime + quan);
    } catch {}
  };
  const martell = () => { to(140, .18, .2, 0, "triangle"); soroll(.06, .25); };
  const seda = () => soroll(.5, .05);
  const aplaudiment = () => { for (let k = 0; k < 40; k++) soroll(.04, .12, Math.random() * 2.2); };
  const preu = (m) => "$" + m.toFixed(1) + "M";

  // ---------- el saló i la funda gran ----------
  const codes = [...document.querySelectorAll(".slab .code")];
  const N = codes.length;
  const fons = document.createElement("div");
  fons.id = "salo"; fons.setAttribute("aria-hidden", "true");
  let ratlles = "";
  for (let k = 0; k < N; k++) ratlles += `<i style="--k:${k};--x:${8 + (k * 84) / Math.max(1, N - 1)}%;--r:${(k % 2 ? 1 : -1) * (8 + (k * 7) % 14)}deg"></i>`;
  fons.innerHTML = `<div class="cortina"></div><div class="aranyes">${"<b></b>".repeat(5)}</div><div class="escenari"></div>
    <div class="funda"><div class="taca"></div><div class="pell"></div><div class="ratlles">${ratlles}</div><div class="plecs"></div></div>
    <div class="public">${"<u></u>".repeat(14)}</div><div class="vinyeta"></div>`;
  document.body.prepend(fons);
  const funda = fons.querySelector(".funda"), linies = [...fons.querySelectorAll(".ratlles i")];
  addEventListener("flyview", (e) => {
    const { index = 0, total = 1 } = e.detail || {};
    fons.style.setProperty("--p", total > 1 ? index / (total - 1) : 0);
  });

  // ---------- el marcador ----------
  const comp = document.createElement("div");
  comp.id = "marcador"; comp.setAttribute("aria-live", "polite");
  comp.innerHTML = `<b>0/${N}</b><span>lots won</span>`;
  document.body.append(comp);
  let fets = 0;
  const guanya = () => {
    fets++;
    linies[fets - 1]?.classList.add("on");
    funda.style.setProperty("--f", fets / N);
    comp.querySelector("b").textContent = `${fets}/${N}`;
    if (fets >= N) {
      comp.classList.add("fi"); funda.classList.add("tigre");
      comp.querySelector("span").textContent = "The tiger is yours.";
      setTimeout(aplaudiment, 400);
    }
  };

  // ---------- la seda sobre cada prompt ----------
  codes.forEach((pre, idx) => {
    const box = document.createElement("div");
    box.className = "lot";
    pre.before(box); box.append(pre);
    const sortida = 1 + idx * .5;
    box.insertAdjacentHTML("beforeend", `<div class="tela" data-nofly tabindex="0" role="group" aria-label="Prompt ${idx + 1} is under a silk cover. Press Enter, or use the Bid button, to reveal it.">
      <div class="seda" aria-hidden="true"></div>
      <div class="info">
        <span class="n">Lot ${String(idx + 1).padStart(2, "0")} of ${String(N).padStart(2, "0")}</span>
        <span class="preu" aria-hidden="true">${preu(sortida)}</span>
        <span class="t">Opening bid. Do I hear more?</span>
        <div class="barra"><u></u></div>
        <button class="puja" type="button">Bid</button>
        <span class="ajuda">Tap Bid, or press and hold the silk</span>
      </div>
    </div>`);
    const tela = box.querySelector(".tela"), barra = box.querySelector(".barra u"), xifra = box.querySelector(".preu");
    let fet = false, t0 = 0, raf = 0, ultim = 0;
    const HOLD = 900;
    const obre = (mut = false) => {
      if (fet) return; fet = true;
      cancelAnimationFrame(raf); barra.style.width = "100%"; tela.classList.remove("prement");
      xifra.textContent = preu(sortida * 10); box.querySelector(".t").textContent = "Sold.";
      if (!mut) { martell(); vibra([20, 30, 50]); if (!quieto) setTimeout(seda, 250); }
      box.classList.add("open"); box.closest(".slab")?.classList.add("venut");
      if (document.activeElement && tela.contains(document.activeElement)) { pre.setAttribute("tabindex", "-1"); pre.focus({ preventScroll: true }); }
      setTimeout(guanya, quieto ? 0 : 900);
    };
    const avança = () => {
      const p = Math.min(1, (performance.now() - t0) / HOLD);
      barra.style.width = p * 100 + "%";
      xifra.textContent = preu(sortida * (1 + p * 9));
      const pas = Math.floor(p * 6);
      if (pas > ultim) { ultim = pas; to(520 + pas * 70, .05, .03); }
      if (p >= 1) return obre();
      raf = requestAnimationFrame(avança);
    };
    const prem = (e) => { if (fet || e.target.closest(".puja")) return; t0 = performance.now(); ultim = 0; tela.classList.add("prement"); raf = requestAnimationFrame(avança); };
    const deixa = () => {
      if (fet) return; cancelAnimationFrame(raf); tela.classList.remove("prement"); barra.style.width = "0"; xifra.textContent = preu(sortida);
    };
    box.posa = obre;
    tela.addEventListener("pointerdown", prem);
    ["pointerup", "pointerleave", "pointercancel"].forEach((t) => tela.addEventListener(t, deixa));
    tela.addEventListener("contextmenu", (e) => e.preventDefault());
    tela.addEventListener("keydown", (e) => { if (e.target === tela && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); e.stopPropagation(); obre(); } });
    ["touchstart", "touchmove", "mousedown", "wheel", "pointerdown", "pointerup", "click"].forEach((t) => tela.addEventListener(t, (e) => e.stopPropagation(), { passive: true }));
    box.querySelector(".puja").addEventListener("click", (e) => { e.stopPropagation(); obre(); });
  });

  // ---------- copiar: segell SOLD ----------
  document.querySelectorAll(".cp[data-copy]").forEach((b) => b.addEventListener("click", () => {
    b.closest(".slab")?.querySelector(".lot")?.posa(true);
    martell(); vibra(25);
    const r = b.getBoundingClientRect(), s = document.createElement("div");
    s.className = "segell"; s.setAttribute("aria-hidden", "true");
    s.style.left = r.left + r.width / 2 + "px"; s.style.top = r.top + r.height / 2 + "px";
    s.textContent = "Sold";
    if (quieto) s.style.animation = "none";
    document.body.append(s); setTimeout(() => s.remove(), 1100);
  }));

  // ---------- regles: aixecar la paleta ----------
  document.querySelectorAll(".slab.rule").forEach((s) => {
    s.setAttribute("tabindex", "0");
    s.insertAdjacentHTML("beforeend", `<span class="paleta">Tap to raise your paddle</span>`);
    const f = () => { if (s.classList.contains("alcada")) return; s.classList.add("alcada"); to(880, .1, .03); vibra(14); s.querySelector(".paleta").textContent = "Noted."; };
    s.addEventListener("click", f);
    s.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); f(); } });
  });
})();
