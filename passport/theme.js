// PASSPORT (reel107) — "I never am". El fons és l'oficina de passaports, verda i fluorescent; tocar-la fa parpellejar els
// fluorescents. Cada prompt va darrere la cortina d'un fotomaton: tres fotos (tres flaixos) i la cortina s'obre. Copiar
// fa sortir una tira de quatre fotos amb el tamboret buit. Les regles són segells de passaport que cauen de cop.
(() => {
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const vibra = (p) => { try { navigator.vibrate && navigator.vibrate(p); } catch {} };

  // ---------- sons curts (només després d'un gest) ----------
  let ac = null;
  const AC = () => (ac = ac || new (window.AudioContext || window.webkitAudioContext)());
  const soroll = (dur, tall, fort, tipus = "bandpass", ret = 0) => {
    try {
      const a = AC(), n = Math.floor(a.sampleRate * dur), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2);
      const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
      s.buffer = b; f.type = tipus; f.frequency.value = tall; g.gain.value = fort;
      s.connect(f).connect(g).connect(a.destination); s.start(a.currentTime + ret);
    } catch {}
  };
  const to = (hz, dur, fort, ret = 0, forma = "sine") => {
    try {
      const a = AC(), o = a.createOscillator(), g = a.createGain(), t = a.currentTime + ret;
      o.type = forma; o.frequency.value = hz; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(fort, t + .005);
      g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + .02);
    } catch {}
  };
  const flaix = () => { to(2400, .05, .05, 0, "square"); soroll(.05, 3200, .3, "highpass", .02); soroll(.22, 700, .12, "lowpass", .05); };
  const cortina = () => soroll(.45, 2400, .14);
  const motor = () => { for (let k = 0; k < 6; k++) soroll(.05, 900, .14, "bandpass", k * .07); };
  const segell = () => { soroll(.12, 180, .55, "lowpass"); soroll(.05, 1200, .18); };
  const brunzit = () => { to(100, .35, .03, 0, "sawtooth"); to(120, .3, .02, .05, "sawtooth"); };

  // ---------- l'oficina ----------
  const fons = document.createElement("div");
  fons.id = "oficina"; fons.setAttribute("aria-hidden", "true");
  fons.innerHTML = `<div class="foto"></div><div class="vel"></div><div class="tub"></div>`;
  document.body.prepend(fons);
  let baix = null;
  addEventListener("pointerdown", (e) => {
    baix = e.target.closest && e.target.closest(".slab, button, a, nav, header") ? null : { x: e.clientX, y: e.clientY, t: performance.now() };
  });
  addEventListener("pointerup", (e) => {
    if (quieto || !baix || Math.hypot(e.clientX - baix.x, e.clientY - baix.y) > 10 || performance.now() - baix.t > 450) return;
    fons.classList.remove("parpelleja"); void fons.offsetWidth; fons.classList.add("parpelleja"); brunzit(); vibra(8);
  });

  // ---------- la cortina del fotomaton ----------
  document.querySelectorAll(".slab .code").forEach((pre) => {
    const box = document.createElement("div");
    box.className = "tbox";
    pre.before(box); box.append(pre);
    box.insertAdjacentHTML("beforeend", `<div class="tapa" data-nofly>
      <div class="rail"><span>PHOTOS</span></div>
      <div class="cort e"></div><div class="cort d"></div>
      <div class="llum" aria-hidden="true"><i></i><i></i><i></i></div>
      <div class="blanc" aria-hidden="true"></div>
      <div class="diu" aria-live="polite">Tap to take three photos.</div>
      <button type="button" class="salta">Skip</button></div>`);
    const tapa = box.querySelector(".tapa"), diu = box.querySelector(".diu"), blanc = box.querySelector(".blanc");
    const punts = [...box.querySelectorAll(".llum i")];
    let cops = 0, obert = false, ocupat = false;
    const obre = () => {
      if (obert) return;
      obert = true; cops = 3; punts.forEach((p) => p.classList.add("on")); diu.textContent = "";
      tapa.classList.add("fi"); cortina(); vibra([15, 40, 60]);
      setTimeout(() => box.classList.add("open"), quieto ? 0 : 750);
    };
    const foto = () => {
      if (obert || ocupat) return;
      cops++; punts[cops - 1].classList.add("on"); flaix(); vibra(18);
      if (!quieto) { blanc.classList.remove("pop"); void blanc.offsetWidth; blanc.classList.add("pop"); }
      if (cops >= 3) { ocupat = true; diu.textContent = ""; setTimeout(obre, quieto ? 0 : 420); }
      else diu.textContent = cops === 1 ? "Again." : "Last one.";
    };
    tapa.addEventListener("click", (e) => { e.stopPropagation(); if (!e.target.closest("button")) foto(); });
    tapa.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); foto(); } });
    tapa.tabIndex = 0; tapa.setAttribute("role", "button"); tapa.setAttribute("aria-label", "Take a photo. Three photos open the curtain");
    ["pointerdown", "touchstart", "touchmove", "mousedown", "wheel"].forEach((t) => tapa.addEventListener(t, (e) => e.stopPropagation(), { passive: true }));
    box.dona = obre;
    box.querySelector(".salta").addEventListener("click", (e) => { e.stopPropagation(); obre(); });
  });

  // ---------- copiar: surt una tira de quatre fotos amb el tamboret buit ----------
  const tamboret = (y) => `<g transform="translate(0 ${y})"><rect x="2" y="0" width="36" height="28" fill="#5E7268"/><rect x="2" y="0" width="36" height="28" fill="url(#pp-g)"/>
    <ellipse cx="20" cy="17" rx="8" ry="2.2" fill="#2A2F2C"/><rect x="19" y="18" width="2" height="8" fill="#2A2F2C"/><rect x="14" y="25.5" width="12" height="1.6" fill="#2A2F2C"/></g>`;
  const TIRA = `<svg viewBox="0 0 40 132" aria-hidden="true"><defs><linearGradient id="pp-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset="1" stop-color="#000" stop-opacity=".12"/></linearGradient></defs>
    <rect width="40" height="132" fill="#F4F1E8"/>${[3, 35, 67, 99].map(tamboret).join("")}</svg>`;
  document.querySelectorAll(".cp[data-copy]").forEach((b) => b.addEventListener("click", () => {
    const s = b.closest(".slab"), box = s?.querySelector(".tbox");
    if (box) box.dona();
    if (s && !s.querySelector(".tira")) {
      s.insertAdjacentHTML("beforeend", `<span class="ranura" aria-hidden="true"></span><span class="tira">${TIRA}</span>`);
      motor();
    } else flaix();
    vibra(25);
  }));

  // ---------- regles: segells de passaport ----------
  const TEXTS = ["NOT IN THE PHOTO", "STILL IMAGE", "SEEN BY HER"];
  document.querySelectorAll(".slab.rule").forEach((s, k) => {
    s.tabIndex = 0;
    s.insertAdjacentHTML("beforeend", `<span class="segell" aria-hidden="true"><b>${TEXTS[k % 3]}</b><i>30 NOV 2026</i></span>`);
    const f = () => {
      if (s.classList.contains("segellat")) { s.classList.remove("segellat"); void s.offsetWidth; }
      s.classList.add("segellat"); setTimeout(segell, quieto ? 0 : 180); setTimeout(() => vibra(30), quieto ? 0 : 180);
    };
    s.addEventListener("click", f);
    s.addEventListener("keydown", (e) => { if (e.key === "Enter") f(); });
  });

  // ---------- la targeta d'embarcament al final ----------
  const fora = [...document.querySelectorAll(".stop")].find((s) => /outro/i.test(s.dataset.label || ""));
  const txt = fora && fora.querySelector(".slab p:not(.k)");
  if (txt) txt.insertAdjacentHTML("beforebegin", `<div class="embarca"><div class="h"><span>Boarding pass · I never am</span><span class="p">Gate 7</span></div><div><span>Images, Nano Banana Pro in Google Flow</span><span>13 · free</span></div><div><span>Clips, Omni 1.1 Flash, 4 × 4 s</span><span>28 cr</span></div><div><span>Clips, Omni 1.1 Flash, 2 × 6 s</span><span>20 cr</span></div><div><span>Shots in the cut</span><span>15</span></div><div><span>Running time</span><span>36 s</span></div><div class="tot"><span>Photos he shows up in</span><span>0</span></div></div>`);
})();
