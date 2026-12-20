// TREE — "Plug it in." El fons és un carrer nevat de nit amb una sola casa fosca al final. Cada prompt és darrere una
// garlanda de llums apagades amb un endoll desendollat: dos tocs a l'endoll (o "Plug it in", o Enter) l'endollen, les
// bombetes s'encenen d'una en una i la tapa cau. Cada garlanda endollada encén una finestra de la casa fosca; amb
// l'última, la casa s'encén sencera i surt l'arbre. Copiar fa un "clic" d'endoll. So només després d'un gest.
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
  const clic = () => { to(180, .05, .06, 90, 0, "square"); to(2400, .03, .02, 1800, .01, "triangle"); };
  const empeny = () => to(260, .08, .04, 330, 0, "triangle");
  const bombeta = (i) => to(1046 * Math.pow(1.122, i % 8), .22, .025, undefined, 0);
  const campanes = () => [0, .16, .32, .48].forEach((q, i) => to([1568, 1319, 1175, 1568][i], 1.1, .035, undefined, q));

  // ---------- el carrer ----------
  const carrer = document.createElement("div");
  carrer.id = "carrer"; carrer.setAttribute("aria-hidden", "true");
  const NC = 7, FOSCA = 5;
  let cases = "";
  for (let k = 0; k < NC; k++) cases += k === FOSCA ? `<div class="casa fosca"><i></i><i></i><i></i><span class="arbret"></span></div>` : `<div class="casa"><i></i><i></i><i></i></div>`;
  let fl = "";
  if (!quieto) for (let k = 0; k < 40; k++) fl += `<b style="left:${(k * 37) % 100}%;--m:${2 + (k * 3) % 5}px;--t:${9 + (k * 7) % 10}s;--d:-${(k * 1.7) % 16}s;--x:${((k * 29) % 80) - 40}px"></b>`;
  carrer.innerHTML = `<div class="lluna"></div><div class="cases">${cases}</div><div class="neu-terra"></div><div class="flocs">${fl}</div><div class="fosc"></div>`;
  document.body.prepend(carrer);
  const fines = [...carrer.querySelectorAll(".casa.fosca i")].slice(0, 2);
  addEventListener("flyview", (e) => {
    const { index = 0, total = 1 } = e.detail || {};
    carrer.style.setProperty("--p", total > 1 ? index / (total - 1) : 0);
  });
  addEventListener("pointerup", (e) => {
    if (e.target.closest(".slab, a, button, [data-nofly]")) return;
    const b = document.createElement("span");
    b.className = "clic"; b.textContent = "✦"; b.style.left = e.clientX - 8 + "px"; b.style.top = e.clientY - 12 + "px";
    document.body.append(b); setTimeout(() => b.remove(), 950);
    to(1760, .4, .025, 1700);
  });

  // ---------- el comptador ----------
  const codes = [...document.querySelectorAll(".slab .code")];
  const N = codes.length;
  const cnt = document.createElement("div");
  cnt.id = "llums"; cnt.setAttribute("aria-live", "polite");
  cnt.innerHTML = `<span class="k">Lights plugged in</span><b>0 / ${N}</b><div class="finestres" aria-hidden="true">${"<i></i>".repeat(N)}</div>`;
  document.body.append(cnt);
  const fc = [...cnt.querySelectorAll(".finestres i")];
  let fets = 0;
  const encesa = () => {
    fc[fets]?.classList.add("on");
    fets++;
    if (fets >= Math.ceil(N / 2)) fines[0]?.classList.add("on");
    const fi = fets >= N;
    cnt.querySelector("b").textContent = fi ? "So I brought you mine." : `${fets} / ${N}`;
    if (fi) { cnt.querySelector(".k").textContent = "The whole street is lit."; cnt.classList.add("fi"); fines.forEach((f) => f.classList.add("on")); carrer.classList.add("fi"); setTimeout(campanes, 500); }
  };

  // ---------- la garlanda sobre cada prompt ----------
  const COL = [["#FF5A4E", "rgba(255,90,78,.6)"], ["#FFD27A", "rgba(255,210,122,.6)"], ["#59D18B", "rgba(89,209,139,.55)"], ["#6FB6FF", "rgba(111,182,255,.55)"]];
  const NB = 9;
  codes.forEach((pre, idx) => {
    const box = document.createElement("div");
    box.className = "gbox";
    pre.before(box); box.append(pre);
    let bulbs = "", d = "M0 10";
    for (let k = 0; k < NB; k++) {
      const x = (k + .5) / NB * 100, y = 18 + Math.sin(k / (NB - 1) * Math.PI) * 26;
      const [c, g] = COL[k % 4];
      bulbs += `<u style="left:${x}%;top:${y}px;--c:${c};--g:${g};--r:${(k % 2 ? 8 : -8)}deg"></u>`;
      d += ` L${x} ${y - 4}`;
    }
    d += " L100 10";
    const last = idx === N - 1;
    box.insertAdjacentHTML("beforeend", `<div class="tapa" data-nofly tabindex="0" role="group" aria-label="String of lights number ${idx + 1}. Tap the plug twice to light it and reveal the prompt, or press Enter."><div class="cap" aria-hidden="true">String no. ${idx + 1}</div><div class="tit" aria-hidden="true">${last ? "The last string." : "Switched off."}</div><div class="fil" aria-hidden="true"><svg viewBox="0 0 100 70" preserveAspectRatio="none"><path d="${d}" fill="none" stroke="#1F2B22" stroke-width="1.4" vector-effect="non-scaling-stroke"/></svg>${bulbs}</div><div class="endoll" aria-hidden="true"><span class="cable"></span><span class="clavilla"></span><span class="presa"></span></div><div class="tirs" aria-hidden="true"><i></i><i></i></div><div class="arr" aria-hidden="true">Tap the plug</div><button class="obre" type="button">Plug it in</button></div>`);
    const tapa = box.querySelector(".tapa"), endoll = box.querySelector(".endoll"), tirs = box.querySelectorAll(".tirs i"), us = [...box.querySelectorAll(".fil u")];
    let n = 0, fet = false;
    const obre = () => {
      if (fet) return; fet = true;
      tirs.forEach((t) => t.classList.add("on"));
      box.classList.add("endollat"); clic(); vibra([8, 40, 14]);
      const pas = quieto ? 0 : 90;
      us.forEach((u, k) => setTimeout(() => { u.classList.add("on"); bombeta(k); }, 200 + k * pas));
      setTimeout(() => { box.classList.add("open"); box.closest(".slab")?.classList.add("passat"); encesa(); }, quieto ? 0 : 300 + NB * pas + 250);
    };
    const tira = () => {
      if (fet) return;
      tirs[n]?.classList.add("on"); n++; empeny(); vibra(12);
      endoll.classList.add("mig");
      tapa.classList.remove("tremola"); tapa.offsetWidth; tapa.classList.add("tremola");
      if (n >= 2) obre();
    };
    box.posa = obre;
    tapa.addEventListener("click", (e) => { e.stopPropagation(); if (!e.target.closest(".obre")) tira(); });
    tapa.addEventListener("keydown", (e) => { if (e.target === tapa && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); e.stopPropagation(); obre(); } });
    ["touchstart", "touchmove", "mousedown", "wheel", "pointerdown", "pointerup"].forEach((t) => tapa.addEventListener(t, (e) => e.stopPropagation(), { passive: true }));
    box.querySelector(".obre").addEventListener("click", (e) => { e.stopPropagation(); obre(); });
  });

  // ---------- copiar: el clic de l'endoll ----------
  const ts = document.createElement("div");
  ts.id = "toast"; ts.setAttribute("aria-hidden", "true");
  ts.innerHTML = `<span>Copied. Plugged in.</span><b>Now light someone's street.</b>`;
  document.body.append(ts);
  document.querySelectorAll(".cp[data-copy]").forEach((b) => b.addEventListener("click", () => {
    b.closest(".slab")?.querySelector(".gbox")?.posa();
    clic();
    ts.classList.remove("on"); ts.offsetWidth; ts.classList.add("on");
    clearTimeout(ts.t); ts.t = setTimeout(() => ts.classList.remove("on"), 2600);
  }));

  // ---------- regles: una estrella a dalt ----------
  document.querySelectorAll(".slab.rule").forEach((s) => {
    s.setAttribute("tabindex", "0");
    s.insertAdjacentHTML("afterbegin", `<span class="estel" aria-hidden="true"></span>`);
    s.insertAdjacentHTML("beforeend", `<span class="toc">Tap to light the star</span>`);
    const f = () => { if (s.classList.contains("amb")) return; s.classList.add("amb"); campanes(); vibra(18); s.querySelector(".toc").textContent = "Star on top."; };
    s.addEventListener("click", f);
    s.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); f(); } });
  });
})();
