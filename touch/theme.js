// THE GOLDEN TOUCH — "Touched". Fons: un llac turquesa que, en baixar per la pàgina, s'enfosqueix fins a un búnquer
// amb tres pantalles apagades. Cada prompt és sota una làmina d'aigua quieta: mantenir-hi el dit (o «Touch», o Enter)
// fa anells i l'or s'escampa des del punt tocat fins que la làmina és d'or i es fon. Cada prompt tocat encén una pantalla;
// amb tots, la del mig mostra una mà d'or que saluda. Copiar deixa una empremta d'or. So només després d'un gest.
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
  const gota = () => { to(1180, .07, .05); to(760, .12, .03, .03); };
  const dring = () => { [1568, 2093, 2637].forEach((f, k) => to(f, .5, .03, k * .07)); };
  const beep = () => { to(880, .09, .035, 0, "square"); };
  const codes = [...document.querySelectorAll(".slab .code")];
  const N = codes.length;

  // ---------- el llac i el búnquer ----------
  const fons = document.createElement("div");
  fons.id = "llac"; fons.setAttribute("aria-hidden", "true");
  let pantalles = "";
  for (let k = 0; k < 3; k++) pantalles += `<i class="pt${k === 1 ? " mig" : ""}"><b></b>${k === 1 ? `<span class="ma"><u></u><u></u><u></u><u></u><s></s></span><em>She's done this before.</em>` : ""}</i>`;
  let bombolles = "";
  for (let k = 0; k < 9; k++) bombolles += `<b style="--k:${k}"></b>`;
  fons.innerHTML = `<div class="cel"></div><div class="aigua"></div><div class="raigs"></div><div class="bombolles">${bombolles}</div>
    <div class="bunker"><div class="consola"></div><div class="pantalles">${pantalles}</div></div><div class="vinyeta"></div>`;
  document.body.prepend(fons);
  addEventListener("flyview", (e) => {
    const { index = 0, total = 1 } = e.detail || {};
    fons.style.setProperty("--p", total > 1 ? index / (total - 1) : 0);
  });

  // ---------- el comptador ----------
  const comp = document.createElement("div");
  comp.id = "tocats"; comp.setAttribute("aria-live", "polite");
  comp.innerHTML = `<b>0/${N}</b><span>prompts still under water</span>`;
  document.body.append(comp);
  let fets = 0;
  const pts = [...fons.querySelectorAll(".pt")];
  const avança = () => {
    fets++;
    [0, 2, 1].slice(0, Math.ceil((fets / N) * 3)).forEach((j) => pts[j].classList.add("on"));
    beep();
    comp.querySelector("b").textContent = `${fets}/${N}`;
    comp.querySelector("span").textContent = fets >= N ? "She's done this before." : "touched";
    if (fets >= N) { comp.classList.add("fi"); fons.classList.add("saluda"); setTimeout(dring, 500); }
  };

  // ---------- la làmina d'aigua sobre cada prompt ----------
  codes.forEach((pre, idx) => {
    const box = document.createElement("div");
    box.className = "estany";
    pre.before(box); box.append(pre);
    box.insertAdjacentHTML("beforeend", `<div class="lamina" data-nofly tabindex="0" role="group" aria-label="Prompt ${idx + 1} is under still water. Press Enter, or use the Touch button, to turn it to gold.">
      <div class="superficie" aria-hidden="true"><div class="or"></div><div class="anells"></div></div>
      <div class="info">
        <span class="n">Pool ${String(idx + 1).padStart(2, "0")} of ${String(N).padStart(2, "0")}</span>
        <div class="barra"><u></u></div>
        <button class="toca" type="button">Touch</button>
        <span class="ajuda">Tap Touch, or hold your finger on the water</span>
      </div>
    </div>`);
    const lam = box.querySelector(".lamina"), barra = box.querySelector(".barra u"), or = box.querySelector(".or"), anells = box.querySelector(".anells");
    let fet = false, t0 = 0, raf = 0, ultim = 0;
    const HOLD = 1000;
    const punt = (x, y) => { lam.style.setProperty("--x", x + "%"); lam.style.setProperty("--y", y + "%"); };
    punt(50, 40);
    const anell = () => {
      if (quieto) return;
      const r = document.createElement("i"); anells.append(r); setTimeout(() => r.remove(), 1400);
    };
    const daura = (mut = false) => {
      if (fet) return; fet = true;
      cancelAnimationFrame(raf); barra.style.width = "100%"; lam.classList.remove("prement");
      or.style.setProperty("--r", "160%"); box.classList.add("daurat");
      if (!mut) { dring(); vibra([10, 30, 20]); }
      setTimeout(() => box.classList.add("open"), quieto ? 0 : 700);
      box.closest(".slab")?.classList.add("obert");
      if (document.activeElement && lam.contains(document.activeElement)) { pre.setAttribute("tabindex", "-1"); pre.focus({ preventScroll: true }); }
      setTimeout(avança, quieto ? 0 : 1000);
    };
    const puja = () => {
      const p = Math.min(1, (performance.now() - t0) / HOLD);
      barra.style.width = p * 100 + "%";
      or.style.setProperty("--r", p * 90 + "%");
      const pas = Math.floor(p * 3);
      if (pas > ultim) { ultim = pas; anell(); gota(); }
      if (p >= 1) return daura();
      raf = requestAnimationFrame(puja);
    };
    const prem = (e) => {
      if (fet || e.target.closest(".toca")) return;
      const r = lam.getBoundingClientRect();
      punt(((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100);
      t0 = performance.now(); ultim = 0; lam.classList.add("prement"); anell(); gota();
      raf = requestAnimationFrame(puja);
    };
    const deixa = () => { if (fet) return; cancelAnimationFrame(raf); lam.classList.remove("prement"); barra.style.width = "0"; or.style.setProperty("--r", "0%"); };
    box.posa = daura;
    lam.addEventListener("pointerdown", prem);
    ["pointerup", "pointerleave", "pointercancel"].forEach((t) => lam.addEventListener(t, deixa));
    lam.addEventListener("contextmenu", (e) => e.preventDefault());
    lam.addEventListener("keydown", (e) => { if (e.target === lam && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); e.stopPropagation(); anell(); daura(); } });
    ["touchstart", "touchmove", "mousedown", "wheel", "pointerdown", "pointerup", "click"].forEach((t) => lam.addEventListener(t, (e) => e.stopPropagation(), { passive: true }));
    box.querySelector(".toca").addEventListener("click", (e) => { e.stopPropagation(); anell(); gota(); setTimeout(() => daura(), quieto ? 0 : 300); });
  });

  // ---------- copiar: empremta d'or ----------
  document.querySelectorAll(".cp[data-copy]").forEach((b) => b.addEventListener("click", () => {
    b.closest(".slab")?.querySelector(".estany")?.posa(true);
    dring(); vibra(25);
    const r = b.getBoundingClientRect(), s = document.createElement("div");
    s.className = "empremta"; s.setAttribute("aria-hidden", "true");
    s.style.left = r.left + r.width / 2 + "px"; s.style.top = r.top + r.height / 2 + "px";
    s.innerHTML = `<i></i><span>Touched</span>`;
    if (quieto) s.style.animation = "none";
    document.body.append(s); setTimeout(() => s.remove(), 1300);
  }));

  // ---------- regles: daurar-les ----------
  document.querySelectorAll(".slab.rule").forEach((s) => {
    s.setAttribute("tabindex", "0");
    s.insertAdjacentHTML("beforeend", `<span class="toc">Tap to turn it to gold</span>`);
    const f = () => { if (s.classList.contains("daurada")) return; s.classList.add("daurada"); gota(); vibra(14); s.querySelector(".toc").textContent = "Gold. Don't touch anything else."; };
    s.addEventListener("click", f);
    s.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); f(); } });
  });
})();
