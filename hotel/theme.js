// HOTEL — "Check in." El fons és un passadís d'hotel de luxe de nit: moqueta estampada en perspectiva, apliques que
// s'encenen mentre avances i portes de fusta a banda i banda. Cada prompt és darrere la porta d'una habitació (caoba,
// placa de llautó amb el número, lector de targeta amb el llum vermell): dos tocs a la targeta (o "Check in", o Enter)
// la passen pel lector, el llum es posa verd i la porta s'obre. Cada porta oberta penja una clau al tauler de recepció;
// amb l'última, "Funny. I own it." Copiar fa sonar la campaneta de recepció. Les regles porten el cartell "Do not disturb"
// que es gira. So només després d'un gest.
(() => {
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const vibra = (p) => { try { if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return; navigator.vibrate && navigator.vibrate(p); } catch {} };
  let ac = null;
  const to = (fr, dur, fort, fi = fr, quan = 0, tipus = "sine") => {
    try {
      if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === "suspended") ac.resume();
      const t = ac.currentTime + quan, o = ac.createOscillator(), g = ac.createGain();
      o.type = tipus; o.frequency.setValueAtTime(fr, t); o.frequency.exponentialRampToValueAtTime(fi, t + dur);
      g.gain.setValueAtTime(fort, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur + .02);
    } catch {}
  };
  const lector = () => { to(1320, .07, .03, 1320, 0, "square"); to(1760, .09, .03, 1760, .09, "square"); };
  const nega = () => to(220, .12, .04, 200, 0, "square");
  const pany = () => { to(140, .06, .07, 70, 0, "square"); to(900, .04, .02, 600, .05, "triangle"); };
  const campaneta = () => { to(2637, 1.2, .05, 2620); to(3951, .8, .02, 3940); };
  const final = () => [0, .14, .28].forEach((q, i) => to([1319, 1568, 2093][i], 1.2, .035, undefined, q));

  // ---------- el passadís ----------
  const pas = document.createElement("div");
  pas.id = "passadis"; pas.setAttribute("aria-hidden", "true");
  let ap = "";
  for (let k = 0; k < 5; k++) ap += `<i class="apl e" style="--k:${k}"></i><i class="apl d" style="--k:${k}"></i>`;
  pas.innerHTML = `<div class="sostre"></div><div class="paret e"></div><div class="paret d"></div><div class="moqueta"></div>${ap}<div class="fons-porta"></div><div class="fosc"></div>`;
  document.body.prepend(pas);
  const apl = [...pas.querySelectorAll(".apl")];
  addEventListener("flyview", (e) => {
    const { index = 0, total = 1 } = e.detail || {};
    const p = total > 1 ? index / (total - 1) : 0;
    pas.style.setProperty("--p", p);
    apl.forEach((a, k) => a.classList.toggle("on", k / (apl.length - 1) <= p + .12));
  });
  addEventListener("pointerup", (e) => {
    if (e.target.closest(".slab, a, button, [data-nofly]")) return;
    const b = document.createElement("span");
    b.className = "clic"; b.textContent = "✦"; b.style.left = e.clientX - 8 + "px"; b.style.top = e.clientY - 12 + "px";
    document.body.append(b); setTimeout(() => b.remove(), 950);
    to(2200, .35, .02, 2150);
  });

  // ---------- el tauler de claus de recepció ----------
  const codes = [...document.querySelectorAll(".slab .code")];
  const N = codes.length;
  const tau = document.createElement("div");
  tau.id = "claus"; tau.setAttribute("aria-live", "polite");
  tau.innerHTML = `<span class="k">Rooms opened</span><b>0 / ${N}</b><div class="ganxos" aria-hidden="true">${"<i></i>".repeat(N)}</div>`;
  document.body.append(tau);
  const gx = [...tau.querySelectorAll(".ganxos i")];
  let fets = 0;
  const oberta = () => {
    gx[fets]?.classList.add("on");
    fets++;
    const fi = fets >= N;
    tau.querySelector("b").textContent = fi ? "Funny. I own it." : `${fets} / ${N}`;
    if (fi) { tau.querySelector(".k").textContent = "Every room, checked in."; tau.classList.add("fi"); pas.classList.add("fi"); setTimeout(final, 400); }
  };

  // ---------- la porta sobre cada prompt ----------
  codes.forEach((pre, idx) => {
    const box = document.createElement("div");
    box.className = "pbox";
    pre.before(box); box.append(pre);
    const num = 1201 + idx * 2, last = idx === N - 1;
    box.insertAdjacentHTML("beforeend", `<div class="porta" data-nofly tabindex="0" role="group" aria-label="Room ${num}. Tap the key card twice to open the door and reveal the prompt, or press Enter."><div class="fulla"><div class="plafo a"></div><div class="plafo b"></div><div class="placa" aria-hidden="true">${num}</div><div class="nom" aria-hidden="true">${last ? "The owner's suite." : "Locked."}</div><div class="pom" aria-hidden="true"></div><div class="lector" aria-hidden="true"><span class="led"></span><span class="targeta"></span></div><div class="tirs" aria-hidden="true"><i></i><i></i></div><div class="arr" aria-hidden="true">Tap the key card</div><button class="obre" type="button">Check in</button></div></div>`);
    const porta = box.querySelector(".porta"), lec = box.querySelector(".lector"), tirs = box.querySelectorAll(".tirs i");
    let n = 0, fet = false;
    const obre = () => {
      if (fet) return; fet = true;
      tirs.forEach((t) => t.classList.add("on"));
      box.classList.add("verd"); lector(); vibra([8, 40, 14]);
      setTimeout(() => { pany(); box.classList.add("open"); box.closest(".slab")?.classList.add("passat"); oberta(); }, quieto ? 0 : 520);
    };
    const passa = () => {
      if (fet) return;
      tirs[n]?.classList.add("on"); n++;
      lec.classList.remove("passa"); lec.offsetWidth; lec.classList.add("passa");
      if (n >= 2) obre(); else { nega(); vibra(12); porta.classList.remove("tremola"); porta.offsetWidth; porta.classList.add("tremola"); }
    };
    box.posa = obre;
    porta.addEventListener("click", (e) => { e.stopPropagation(); if (!e.target.closest(".obre")) passa(); });
    porta.addEventListener("keydown", (e) => { if (e.target === porta && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); e.stopPropagation(); obre(); } });
    ["touchstart", "touchmove", "mousedown", "wheel", "pointerdown", "pointerup"].forEach((t) => porta.addEventListener(t, (e) => e.stopPropagation(), { passive: true }));
    box.querySelector(".obre").addEventListener("click", (e) => { e.stopPropagation(); obre(); });
  });

  // ---------- copiar: la campaneta de recepció ----------
  const ts = document.createElement("div");
  ts.id = "toast"; ts.setAttribute("aria-hidden", "true");
  ts.innerHTML = `<span class="camp"></span><span>Copied. Ding.</span><b>Buy yourself a coffee.</b>`;
  document.body.append(ts);
  document.querySelectorAll(".cp[data-copy]").forEach((b) => b.addEventListener("click", () => {
    b.closest(".slab")?.querySelector(".pbox")?.posa();
    campaneta();
    ts.classList.remove("on"); ts.offsetWidth; ts.classList.add("on");
    clearTimeout(ts.t); ts.t = setTimeout(() => ts.classList.remove("on"), 2600);
  }));

  // ---------- regles: el cartell de la maneta ----------
  document.querySelectorAll(".slab.rule").forEach((s) => {
    s.setAttribute("tabindex", "0");
    s.insertAdjacentHTML("afterbegin", `<span class="cartell" aria-hidden="true"><em>Do not disturb</em><em>Welcome in</em></span>`);
    s.insertAdjacentHTML("beforeend", `<span class="toc">Tap to flip the sign</span>`);
    const f = () => { if (s.classList.contains("amb")) return; s.classList.add("amb"); campaneta(); vibra(18); s.querySelector(".toc").textContent = "Welcome in."; };
    s.addEventListener("click", f);
    s.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); f(); } });
  });
})();
