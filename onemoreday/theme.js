// ONE MORE DAY — "Tear off a day." El fons passa de la nit freda d'un hospital a la tarda daurada d'una cuina a mesura
// que vols per la pàgina. Cada prompt és darrere un full de calendari («Day 1», «Day 2»…): mantenir-lo premut (o el botó
// "One more day", o Enter) l'arrenca i el full cau. Cada dia arrencat afegeix una bola a la polsera de la cantonada
// (rosa, blau cel, groc… i l'estrella a l'última). Copiar fa sonar la campana de l'hospital. So només després d'un gest.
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
  // el paper que s'esquinça: soroll filtrat curt
  const esquinça = () => {
    try {
      if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      const n = ac.sampleRate * .28, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 1.5) * (Math.random() < .3 ? 1 : .35);
      const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
      s.buffer = b; f.type = "bandpass"; f.frequency.value = 2600; f.Q.value = .7; g.gain.value = .12;
      s.connect(f).connect(g).connect(ac.destination); s.start();
    } catch {}
  };
  const bola = (i) => to(880 * Math.pow(1.122, i % 7), .35, .03, undefined, 0, "triangle");
  const campana = () => { to(1318, 2.2, .05, 1310); to(2637, 1.4, .02, 2630, .005); to(659, 2.6, .03, 655, .01); };

  // ---------- el fons: de la nit de l'hospital a la cuina ----------
  const fons = document.createElement("div");
  fons.id = "dies"; fons.setAttribute("aria-hidden", "true");
  let ll = "";
  if (!quieto) for (let k = 0; k < 26; k++) ll += `<b style="left:${(k * 41) % 100}%;top:${(k * 23) % 100}%;--m:${2 + (k * 3) % 4}px;--t:${14 + (k * 7) % 12}s;--d:-${(k * 1.9) % 20}s"></b>`;
  fons.innerHTML = `<div class="nit"></div><div class="tarda"></div><div class="finestra"><i></i><i></i><i></i><i></i></div><div class="pols">${ll}</div><div class="vinyeta"></div>`;
  document.body.prepend(fons);
  addEventListener("flyview", (e) => {
    const { index = 0, total = 1 } = e.detail || {};
    fons.style.setProperty("--p", total > 1 ? index / (total - 1) : 0);
  });

  // ---------- la polsera ----------
  const codes = [...document.querySelectorAll(".slab .code")];
  const N = codes.length;
  const COL = ["#F59BB8", "#8FCBEF", "#F7D35C"];
  const pol = document.createElement("div");
  pol.id = "polsera"; pol.setAttribute("aria-live", "polite");
  let forats = "";
  for (let k = 0; k < N; k++) forats += k === N - 1 ? `<i class="estrella" style="--c:#F7D35C"></i>` : `<i style="--c:${COL[k % 3]}"></i>`;
  pol.innerHTML = `<span class="k">Days you asked for</span><b>0 / ${N}</b><div class="fil" aria-hidden="true">${forats}</div>`;
  document.body.append(pol);
  const bs = [...pol.querySelectorAll(".fil i")];
  let fets = 0;
  const dia = () => {
    bs[fets]?.classList.add("on");
    bola(fets);
    fets++;
    const fi = fets >= N;
    pol.querySelector("b").textContent = fi ? "You kept it." : `${fets} / ${N}`;
    if (fi) { pol.querySelector(".k").textContent = "Every day she asked for."; pol.classList.add("fi"); fons.classList.add("fi"); setTimeout(campana, 400); }
  };

  // ---------- el full de calendari sobre cada prompt ----------
  const DIES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  codes.forEach((pre, idx) => {
    const box = document.createElement("div");
    box.className = "cbox";
    pre.before(box); box.append(pre);
    const ultim = idx === N - 1;
    box.insertAdjacentHTML("beforeend", `<div class="full" data-nofly tabindex="0" role="group" aria-label="Calendar page, day ${idx + 1}. Press and hold to tear it off and reveal the prompt.">
      <div class="anelles"><i></i><i></i><i></i><i></i></div>
      <span class="cap">${DIES[idx % 7]}</span>
      <span class="dnum">${idx + 1}</span>
      <span class="mes">${ultim ? "the last one" : "one more day"}</span>
      <div class="barra"><u></u></div>
      <span class="arr">Press and hold to tear it off</span>
      <button class="obre" type="button">${ultim ? "I'm ready now" : "One more day"}</button>
    </div>`);
    const full = box.querySelector(".full"), barra = box.querySelector(".barra u");
    let fet = false, t0 = 0, raf = 0;
    const HOLD = 650;
    const arrenca = () => {
      if (fet) return; fet = true;
      cancelAnimationFrame(raf); barra.style.width = "100%";
      esquinça(); vibra([10, 30, 18]);
      box.classList.add("open"); box.closest(".slab")?.classList.add("passat");
      setTimeout(dia, quieto ? 0 : 380);
    };
    const avança = () => {
      const p = Math.min(1, (performance.now() - t0) / HOLD);
      barra.style.width = p * 100 + "%";
      full.style.setProperty("--tir", p);
      if (p >= 1) return arrenca();
      raf = requestAnimationFrame(avança);
    };
    const prem = (e) => { if (fet || e.target.closest(".obre")) return; t0 = performance.now(); full.classList.add("tibant"); to(220, .06, .02, 260, 0, "triangle"); raf = requestAnimationFrame(avança); };
    const deixa = () => { if (fet) return; cancelAnimationFrame(raf); full.classList.remove("tibant"); barra.style.width = "0"; full.style.setProperty("--tir", 0); };
    box.posa = arrenca;
    full.addEventListener("pointerdown", prem);
    ["pointerup", "pointerleave", "pointercancel"].forEach((t) => full.addEventListener(t, deixa));
    full.addEventListener("contextmenu", (e) => e.preventDefault());
    full.addEventListener("keydown", (e) => { if (e.target === full && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); e.stopPropagation(); arrenca(); } });
    ["touchstart", "touchmove", "mousedown", "wheel", "pointerdown", "pointerup", "click"].forEach((t) => full.addEventListener(t, (e) => e.stopPropagation(), { passive: true }));
    box.querySelector(".obre").addEventListener("click", (e) => { e.stopPropagation(); arrenca(); });
  });

  // ---------- copiar: la campana de l'hospital ----------
  const ts = document.createElement("div");
  ts.id = "toast"; ts.setAttribute("aria-hidden", "true");
  ts.innerHTML = `<span>Copied.</span><b>Ring the bell.</b>`;
  document.body.append(ts);
  document.querySelectorAll(".cp[data-copy]").forEach((b) => b.addEventListener("click", () => {
    b.closest(".slab")?.querySelector(".cbox")?.posa();
    campana();
    ts.classList.remove("on"); ts.offsetWidth; ts.classList.add("on");
    clearTimeout(ts.t); ts.t = setTimeout(() => ts.classList.remove("on"), 2600);
  }));

  // ---------- regles: un dit aixecat ----------
  document.querySelectorAll(".slab.rule").forEach((s) => {
    s.setAttribute("tabindex", "0");
    s.insertAdjacentHTML("beforeend", `<span class="toc">Tap to raise one finger</span>`);
    const f = () => { if (s.classList.contains("amb")) return; s.classList.add("amb"); bola(4); vibra(14); s.querySelector(".toc").textContent = "\u261D One more."; };
    s.addEventListener("click", f);
    s.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); f(); } });
  });
})();
