// THE LINE — "Occupied". Fons: un passadís de museu de nit, amb cordons de cua i una porta de lavabo al fons.
// Cada prompt és darrere una porta de lavabo tancada amb el pestell en vermell («OCCUPIED»): «Knock» (o mantenir premuda
// la porta, o Enter) gira el pestell a verd i obre la porta. Cada porta oberta avança el número de la cua; amb totes,
// la porta del fons es despenja de la paret i hi apareix la cartel·la del museu. Copiar posa el segell «It's art».
// So només després d'un gest; respecta reduced-motion.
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
  const truca = () => { to(140, .09, .14, 0, "triangle"); to(150, .09, .12, .16, "triangle"); };
  const pestell = () => { to(900, .03, .05, 0, "square"); to(620, .05, .05, .05, "square"); };
  const xiulet = () => { to(660, .12, .04); to(880, .18, .04, .12); };
  const codes = [...document.querySelectorAll(".slab .code")];
  const N = codes.length;

  // ---------- el passadís ----------
  const fons = document.createElement("div");
  fons.id = "galeria"; fons.setAttribute("aria-hidden", "true");
  let quadres = "";
  for (let k = 0; k < 6; k++) quadres += `<i style="--k:${k}"></i>`;
  let gent = "";
  for (let k = 0; k < 7; k++) gent += `<u style="--k:${k};--h:${(78 + ((k * 23) % 22))}px"></u>`;
  fons.innerHTML = `<div class="paret"></div><div class="quadres">${quadres}</div>
    <div class="porta"><div class="fusta"></div><div class="rotul"></div></div><div class="ganxos"><b></b><b></b></div>
    <div class="cartela"><span>Untitled (Door)</span><em>Oil on oak panel. Returns to storage today.</em></div>
    <div class="cua">${gent}</div><div class="cordo"></div><div class="terra"></div><div class="vinyeta"></div>`;
  document.body.prepend(fons);
  addEventListener("flyview", (e) => {
    const { index = 0, total = 1 } = e.detail || {};
    fons.style.setProperty("--p", total > 1 ? index / (total - 1) : 0);
  });

  // ---------- el número de la cua ----------
  const comp = document.createElement("div");
  comp.id = "torn"; comp.setAttribute("aria-live", "polite");
  comp.innerHTML = `<b>0/${N}</b><span>doors still occupied</span>`;
  document.body.append(comp);
  let fets = 0;
  const avança = () => {
    fets++;
    fons.style.setProperty("--f", fets / N);
    comp.querySelector("b").textContent = `${fets}/${N}`;
    comp.querySelector("span").textContent = fets >= N ? "It was never a door." : "doors opened";
    if (fets >= N) { comp.classList.add("fi"); fons.classList.add("despenjada"); setTimeout(xiulet, 600); }
  };

  // ---------- la porta del lavabo sobre cada prompt ----------
  codes.forEach((pre, idx) => {
    const box = document.createElement("div");
    box.className = "cabina";
    pre.before(box); box.append(pre);
    box.insertAdjacentHTML("beforeend", `<div class="fulla" data-nofly tabindex="0" role="group" aria-label="Prompt ${idx + 1} is behind a restroom door. Press Enter, or use the Knock button, to open it.">
      <div class="plafons" aria-hidden="true"><i></i><i></i></div>
      <div class="info">
        <span class="n">Stall ${String(idx + 1).padStart(2, "0")} of ${String(N).padStart(2, "0")}</span>
        <span class="pestell"><i></i><em>Occupied</em></span>
        <div class="barra"><u></u></div>
        <button class="truca" type="button">Knock</button>
        <span class="ajuda">Tap Knock, or press and hold the door</span>
      </div>
    </div>`);
    const fulla = box.querySelector(".fulla"), barra = box.querySelector(".barra u"), estat = box.querySelector(".pestell em");
    let fet = false, t0 = 0, raf = 0, ultim = 0;
    const HOLD = 900;
    const obre = (mut = false) => {
      if (fet) return; fet = true;
      cancelAnimationFrame(raf); barra.style.width = "100%"; fulla.classList.remove("prement");
      estat.textContent = "Vacant"; box.classList.add("lliure");
      if (!mut) { pestell(); vibra([12, 40, 12]); }
      setTimeout(() => box.classList.add("open"), quieto ? 0 : 450);
      box.closest(".slab")?.classList.add("obert");
      if (document.activeElement && fulla.contains(document.activeElement)) { pre.setAttribute("tabindex", "-1"); pre.focus({ preventScroll: true }); }
      setTimeout(avança, quieto ? 0 : 900);
    };
    const puja = () => {
      const p = Math.min(1, (performance.now() - t0) / HOLD);
      barra.style.width = p * 100 + "%";
      const pas = Math.floor(p * 3);
      if (pas > ultim) { ultim = pas; truca(); }
      if (p >= 1) return obre();
      raf = requestAnimationFrame(puja);
    };
    const prem = (e) => { if (fet || e.target.closest(".truca")) return; t0 = performance.now(); ultim = 0; fulla.classList.add("prement"); raf = requestAnimationFrame(puja); };
    const deixa = () => { if (fet) return; cancelAnimationFrame(raf); fulla.classList.remove("prement"); barra.style.width = "0"; };
    box.posa = obre;
    fulla.addEventListener("pointerdown", prem);
    ["pointerup", "pointerleave", "pointercancel"].forEach((t) => fulla.addEventListener(t, deixa));
    fulla.addEventListener("contextmenu", (e) => e.preventDefault());
    fulla.addEventListener("keydown", (e) => { if (e.target === fulla && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); e.stopPropagation(); obre(); } });
    ["touchstart", "touchmove", "mousedown", "wheel", "pointerdown", "pointerup", "click"].forEach((t) => fulla.addEventListener(t, (e) => e.stopPropagation(), { passive: true }));
    box.querySelector(".truca").addEventListener("click", (e) => { e.stopPropagation(); truca(); setTimeout(() => obre(), quieto ? 0 : 350); });
  });

  // ---------- copiar: segell «It's art» ----------
  document.querySelectorAll(".cp[data-copy]").forEach((b) => b.addEventListener("click", () => {
    b.closest(".slab")?.querySelector(".cabina")?.posa(true);
    pestell(); vibra(25);
    const r = b.getBoundingClientRect(), s = document.createElement("div");
    s.className = "segell"; s.setAttribute("aria-hidden", "true");
    s.style.left = r.left + r.width / 2 + "px"; s.style.top = r.top + r.height / 2 + "px";
    s.textContent = "It's art";
    if (quieto) s.style.animation = "none";
    document.body.append(s); setTimeout(() => s.remove(), 1100);
  }));

  // ---------- regles: agafar número ----------
  let tiquet = 0;
  document.querySelectorAll(".slab.rule").forEach((s) => {
    s.setAttribute("tabindex", "0");
    s.insertAdjacentHTML("beforeend", `<span class="tiquet">Tap to take a number</span>`);
    const f = () => { if (s.classList.contains("agafat")) return; s.classList.add("agafat"); tiquet++; to(1200, .04, .04, 0, "square"); vibra(14); s.querySelector(".tiquet").textContent = `You are number ${String(tiquet + 30).padStart(3, "0")}.`; };
    s.addEventListener("click", f);
    s.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); f(); } });
  });
})();
