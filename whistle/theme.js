// THE WHISTLE — "The departures board". Fons: una estació a l'hora daurada amb un panell de sortides. Cada prompt és sota
// paletes en blanc: «Blow» (o mantenir premut, o Enter) fa sonar un xiulet i les paletes giren. Cada prompt posa una línia
// del panell a «ON TIME»; amb tots, el panell es torna d'or i sona la campaneta. Copiar segella el bitllet.
// So només després d'un gest; respecta reduced-motion.
(() => {
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const actiu = () => !navigator.userActivation || navigator.userActivation.hasBeenActive;
  const vibra = (p) => { try { if (actiu() && navigator.vibrate) navigator.vibrate(p); } catch {} };
  let ac = null;
  const ctx = () => { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === "suspended") ac.resume(); return ac; };
  const to = (fr, dur, fort, quan = 0, vib = 0) => {
    try {
      if (!actiu()) return;
      const a = ctx(), t = a.currentTime + quan, o = a.createOscillator(), g = a.createGain();
      o.type = "sine"; o.frequency.setValueAtTime(fr, t);
      if (vib) {
        const l = a.createOscillator(), lg = a.createGain();
        l.frequency.value = 26; lg.gain.value = vib; l.connect(lg).connect(o.frequency); l.start(t); l.stop(t + dur);
      }
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(fort, t + .03);
      g.gain.setValueAtTime(fort, t + dur * .7); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
      o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + .02);
    } catch {}
  };
  const xiulet = () => { to(2750, .6, .06, 0, 110); to(3320, .6, .022, 0, 130); };
  const clac = (quan) => to(190, .045, .05, quan);
  const campana = () => [784, 659, 523].forEach((f, i) => { to(f, 1.3, .05, i * .38); to(f * 2, .7, .012, i * .38); });

  // ---------- l'estació i el panell ----------
  const codes = [...document.querySelectorAll(".slab .code")];
  const N = codes.length;
  const LLOCS = ["Golden Hour", "Red Cap", "Old Friends", "Platform Nine", "Salute", "Long Way Home", "Caught Up", "Good Boy"];
  const fons = document.createElement("div");
  fons.id = "estacio"; fons.setAttribute("aria-hidden", "true");
  let files = "";
  for (let k = 0; k < N; k++) files += `<div class="f"><span>17:${String(5 + k * 6).padStart(2, "0")}</span><span>${LLOCS[k % LLOCS.length]}</span><span class="st">Waiting</span><em></em></div>`;
  fons.innerHTML = `<div class="mur"></div><div class="arcs">${"<i></i>".repeat(5)}</div><div class="raigs"></div><div class="terra"></div><div class="vinyeta"></div>
    <div class="panell"><div class="cap-p"><b>Departures</b><b>Central Station</b></div><div class="files">${files}</div></div>`;
  document.body.prepend(fons);
  const linies = [...fons.querySelectorAll(".f")];
  addEventListener("flyview", (e) => {
    const { index = 0, total = 1 } = e.detail || {};
    fons.style.setProperty("--p", total > 1 ? index / (total - 1) : 0);
  });

  // ---------- el comptador ----------
  const comp = document.createElement("div");
  comp.id = "horari"; comp.setAttribute("aria-live", "polite");
  comp.innerHTML = `<b>0/${N}</b><span>on time</span>`;
  document.body.append(comp);
  let fets = 0;
  const arriba = (idx) => {
    fets++;
    const f = linies[idx];
    if (f) { f.classList.add("ok"); f.querySelector(".st").textContent = "On time"; }
    comp.querySelector("b").textContent = `${fets}/${N}`;
    if (fets >= N) {
      comp.classList.add("fi"); fons.querySelector(".panell").classList.add("or");
      comp.querySelector("span").textContent = "All aboard.";
      setTimeout(campana, 500);
    }
  };

  // ---------- les paletes en blanc sobre cada prompt ----------
  codes.forEach((pre, idx) => {
    const box = document.createElement("div");
    box.className = "vbox";
    pre.before(box); box.append(pre);
    let paletes = "";
    for (let k = 0; k < 80; k++) paletes += `<i style="--d:${(k % 8) * 55 + Math.floor(k / 8) * 45 + (k * 37) % 60}"></i>`;
    box.insertAdjacentHTML("beforeend", `<div class="tapa" data-nofly tabindex="0" role="group" aria-label="Prompt ${idx + 1} is hidden behind the board. Press Enter, or use the Blow button, to reveal it.">
      <div class="paletes" aria-hidden="true">${paletes}</div>
      <div class="info">
        <span class="n">Platform ${String(idx + 1).padStart(2, "0")} of ${String(N).padStart(2, "0")}</span>
        <span class="t">Waiting for the whistle.</span>
        <div class="barra"><u></u></div>
        <button class="bufa" type="button">Blow</button>
        <span class="ajuda">Tap Blow, or press and hold the board</span>
      </div>
    </div>`);
    const tapa = box.querySelector(".tapa"), barra = box.querySelector(".barra u");
    let fet = false, t0 = 0, raf = 0;
    const HOLD = 700;
    const obre = (mut = false) => {
      if (fet) return; fet = true;
      cancelAnimationFrame(raf); barra.style.width = "100%"; tapa.classList.remove("prement");
      if (!mut) { xiulet(); vibra([30, 40, 60]); if (!quieto) for (let k = 0; k < 9; k++) clac(.25 + k * .085); }
      box.classList.add("open"); box.closest(".slab")?.classList.add("ontime");
      if (document.activeElement && tapa.contains(document.activeElement)) { pre.setAttribute("tabindex", "-1"); pre.focus({ preventScroll: true }); }
      setTimeout(() => arriba(idx), quieto ? 0 : 800);
    };
    const avança = () => {
      const p = Math.min(1, (performance.now() - t0) / HOLD);
      barra.style.width = p * 100 + "%";
      if (p >= 1) return obre();
      raf = requestAnimationFrame(avança);
    };
    const prem = (e) => { if (fet || e.target.closest(".bufa")) return; t0 = performance.now(); tapa.classList.add("prement"); raf = requestAnimationFrame(avança); };
    const deixa = () => {
      if (fet) return; cancelAnimationFrame(raf); tapa.classList.remove("prement"); barra.style.width = "0";
    };
    box.posa = obre;
    tapa.addEventListener("pointerdown", prem);
    ["pointerup", "pointerleave", "pointercancel"].forEach((t) => tapa.addEventListener(t, deixa));
    tapa.addEventListener("contextmenu", (e) => e.preventDefault());
    tapa.addEventListener("keydown", (e) => { if (e.target === tapa && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); e.stopPropagation(); obre(); } });
    ["touchstart", "touchmove", "mousedown", "wheel", "pointerdown", "pointerup", "click"].forEach((t) => tapa.addEventListener(t, (e) => e.stopPropagation(), { passive: true }));
    box.querySelector(".bufa").addEventListener("click", (e) => { e.stopPropagation(); obre(); });
  });

  // ---------- copiar: segell al bitllet ----------
  document.querySelectorAll(".cp[data-copy]").forEach((b) => b.addEventListener("click", () => {
    b.closest(".slab")?.querySelector(".vbox")?.posa(true);
    to(120, .12, .14); to(1500, .08, .03, .05); vibra(25);
    const r = b.getBoundingClientRect(), s = document.createElement("div");
    s.className = "segell"; s.setAttribute("aria-hidden", "true");
    s.style.left = r.left + r.width / 2 + "px"; s.style.top = r.top + r.height / 2 + "px";
    s.innerHTML = "Ticket<br>stamped";
    if (quieto) s.style.animation = "none";
    document.body.append(s); setTimeout(() => s.remove(), 1100);
  }));

  // ---------- regles: picar el bitllet ----------
  document.querySelectorAll(".slab.rule").forEach((s) => {
    s.setAttribute("tabindex", "0");
    s.insertAdjacentHTML("beforeend", `<span class="pica">Tap to punch the ticket</span>`);
    const f = () => { if (s.classList.contains("picat")) return; s.classList.add("picat"); to(1320, .12, .035); vibra(14); s.querySelector(".pica").textContent = "Punched."; };
    s.addEventListener("click", f);
    s.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); f(); } });
  });
})();
