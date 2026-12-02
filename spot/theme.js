// SPOT (reel108) — "It's in my spot." El fons és el pàrquing del súper al vespre: asfalt mullat, fanals de sodi i una
// fila de places; a cada parada se n'il·lumina una més, i l'última és la seva. Tocar l'asfalt fa un bassal. Cada prompt
// va clavat sota una espasa al formigó: s'estira amunt; les dues primeres vegades no surt i torna al forat tremolant;
// la tercera surt, el formigó s'esquerda i el prompt queda destapat. Copiar imprimeix un tiquet de pàrquing.
(() => {
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const vibra = (p) => { try { navigator.vibrate && navigator.vibrate(p); } catch {} };

  // ---------- sons curts (només després d'un gest) ----------
  let ac = null;
  const soroll = (dur, tall, fort, tipus = "bandpass") => {
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      const n = Math.floor(ac.sampleRate * dur), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2);
      const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
      s.buffer = b; f.type = tipus; f.frequency.value = tall; g.gain.value = fort;
      s.connect(f).connect(g).connect(ac.destination); s.start();
    } catch {}
  };
  const raspa = () => soroll(.18, 1800, .4);
  const cop = () => soroll(.14, 260, 1, "lowpass");
  const esquerda = () => { soroll(.3, 700, 1.1, "lowpass"); setTimeout(() => soroll(.2, 3200, .3), 40); };
  const imprimeix = () => { for (let k = 0; k < 5; k++) setTimeout(() => soroll(.03, 5000, .18, "highpass"), k * 55); };
  const bassal = () => soroll(.12, 1200, .25);

  // ---------- el pàrquing ----------
  const lot = document.createElement("div");
  lot.id = "lot"; lot.setAttribute("aria-hidden", "true");
  const NB = 8;
  let places = "";
  for (let k = 0; k < NB; k++) places += `<div class="bay" data-n="${String(k + 1).padStart(2, "0")}"></div>`;
  lot.innerHTML = `<div class="lamp a"></div><div class="lamp b"></div><div class="floor"><div class="bays">${places}</div></div>`;
  document.body.prepend(lot);
  const bays = [...lot.querySelectorAll(".bay")];
  addEventListener("flyview", (e) => {
    const { index = 0, total = 1 } = e.detail || {};
    const u = total > 1 ? index / (total - 1) : 0, n = Math.round(u * (NB - 1));
    bays.forEach((b, k) => { b.classList.toggle("on", k <= n && k < NB - 1); b.classList.toggle("mine", k === NB - 1 && u >= 1); });
  });

  // ---------- tocar l'asfalt: un bassal ----------
  let baix = null;
  addEventListener("pointerdown", (e) => {
    baix = e.target.closest && e.target.closest(".slab.on, button, a, nav, header") ? null : { x: e.clientX, y: e.clientY, t: performance.now() };
  });
  addEventListener("pointerup", (e) => {
    if (!baix || Math.hypot(e.clientX - baix.x, e.clientY - baix.y) > 10 || performance.now() - baix.t > 450) return;
    if (quieto) return;
    const r = document.createElement("i");
    r.className = "ripple"; r.style.left = baix.x + "px"; r.style.top = baix.y + "px";
    lot.append(r); setTimeout(() => r.remove(), 1200);
    bassal(); vibra(8);
  });

  // ---------- l'espasa de cada prompt ----------
  const FRASES = ["Pull the sword up", "Lift with your legs. Nothing.", "Everyone's had a go. Once more.", "It's in your spot."];
  const ESQ = `<svg class="crack" viewBox="0 0 220 120"><path d="M110 60 L70 40 L52 48 L20 30"/><path d="M110 60 L150 34 L176 44 L206 22"/><path d="M110 60 L96 92 L60 110"/><path d="M110 60 L132 96 L170 112"/><path d="M70 40 L64 14"/></svg>`;
  document.querySelectorAll(".slab .code").forEach((pre) => {
    const box = document.createElement("div");
    box.className = "fbox";
    pre.before(box); box.append(pre);
    box.insertAdjacentHTML("beforeend", `<div class="tapa" data-nofly><div class="diu">${FRASES[0]}</div><div class="intent"><i></i><i></i><i></i></div><div class="linia"></div><div class="forat"></div>${ESQ}<div class="espasa"><div class="fulla"></div><div class="guarda"></div><div class="puny"></div><div class="pom"></div></div><button class="dona" type="button">Pull it out</button></div>`);
    const tapa = box.querySelector(".tapa"), esp = box.querySelector(".espasa"), diu = box.querySelector(".diu"), punts = box.querySelectorAll(".intent i");
    let intents = 0, auto = false, agafa = null, y = 0;
    const posa = (v) => { y = v; esp.style.setProperty("--y", v + "px"); };
    const pols = () => {
      if (quieto) return;
      const r = esp.getBoundingClientRect(), t = tapa.getBoundingClientRect(), k = tapa.offsetWidth / Math.max(1, t.width);
      for (let i = 0; i < 10; i++) {
        const m = document.createElement("i"); m.className = "pols";
        m.style.left = (r.left + r.width / 2 - t.left) * k + "px"; m.style.top = (r.bottom - t.top) * k - 6 + "px";
        m.style.setProperty("--dx", Math.random() * 160 - 80 + "px"); m.style.setProperty("--dy", -Math.random() * 70 + "px");
        tapa.append(m); setTimeout(() => m.remove(), 750);
      }
    };
    const falla = () => {
      intents++; punts[intents - 1].classList.add("fet");
      diu.textContent = FRASES[intents];
      esp.style.transition = "transform .18s cubic-bezier(.5, 1.8, .6, 1)"; posa(0);
      setTimeout(() => { esp.style.transition = ""; }, 200);
      tapa.classList.remove("tremola"); tapa.offsetWidth; tapa.classList.add("tremola");
      cop(); vibra([18, 30, 18]);
    };
    const surt = () => {
      if (box.classList.contains("out")) return;
      intents = 3; punts.forEach((p) => p.classList.add("fet"));
      diu.textContent = FRASES[3];
      esp.style.transition = ""; box.classList.add("out"); pols(); esquerda(); vibra([10, 30, 40]);
      setTimeout(() => box.classList.add("open"), quieto ? 0 : 350);
    };
    tapa.addEventListener("pointerdown", (e) => {
      e.stopPropagation();
      if (e.target.closest("button") || auto || box.classList.contains("out")) return;
      agafa = { y0: e.clientY };
      try { tapa.setPointerCapture(e.pointerId); } catch {}
      raspa();
    });
    tapa.addEventListener("pointermove", (e) => {
      if (!agafa) return;
      const r = tapa.getBoundingClientRect(), k = tapa.offsetWidth / Math.max(1, r.width); // la targeta va escalada en 3D
      const dy = Math.max(0, (agafa.y0 - e.clientY) * k);
      if (intents < 2) posa(-Math.min(28, dy * .22)); // no es mou: el formigó l'aguanta
      else { posa(-dy); if (dy > 110) { agafa = null; surt(); } }
    });
    const deixa = () => {
      if (!agafa) return;
      agafa = null;
      if (y < -8) falla(); else posa(0);
    };
    tapa.addEventListener("pointerup", deixa); tapa.addEventListener("pointercancel", deixa);
    ["touchstart", "touchmove", "mousedown", "wheel", "click"].forEach((t) => tapa.addEventListener(t, (e) => e.stopPropagation(), { passive: true }));
    // el botó fa els tres intents seguits
    box.dona = () => {
      if (auto || box.classList.contains("out")) return;
      auto = true;
      if (quieto) { surt(); return; }
      const pas = () => {
        if (intents >= 2) { esp.style.transition = "transform .25s ease-in"; posa(-60); setTimeout(surt, 220); return; }
        esp.style.transition = "transform .2s ease-out"; posa(-24); raspa();
        setTimeout(() => { falla(); setTimeout(pas, 420); }, 230);
      };
      pas();
    };
    box.querySelector(".dona").addEventListener("click", (e) => { e.stopPropagation(); box.dona(); });
  });

  // ---------- copiar: tiquet de pàrquing ----------
  const tiquet = document.createElement("div"); tiquet.id = "ticket"; tiquet.setAttribute("aria-hidden", "true"); document.body.append(tiquet);
  let numTiquet = 0;
  document.querySelectorAll(".cp[data-copy]").forEach((b) => b.addEventListener("click", () => {
    const box = b.closest(".slab")?.querySelector(".fbox");
    if (box && !box.classList.contains("out")) box.dona();
    const ara = new Date(), hh = String(ara.getHours()).padStart(2, "0"), mm = String(ara.getMinutes()).padStart(2, "0");
    numTiquet++;
    tiquet.innerHTML = `<b>PAID · BAY ${String(((numTiquet - 1) % NB) + 1).padStart(2, "0")}</b>Prompt copied<br>Time in ${hh}:${mm}<br>Stay: as long as you like<br>Display on dashboard`;
    if (!quieto) { tiquet.classList.remove("on"); tiquet.offsetWidth; tiquet.classList.add("on"); }
    imprimeix(); vibra(25);
  }));

  // ---------- regles: es segellen ----------
  document.querySelectorAll(".slab.rule").forEach((s) => {
    s.tabIndex = 0;
    s.insertAdjacentHTML("beforeend", `<span class="segell">PAID</span>`);
    const f = () => { if (!s.classList.contains("vist")) { s.classList.add("vist"); setTimeout(cop, 120); vibra(20); } };
    s.addEventListener("click", f);
    s.addEventListener("keydown", (e) => { if (e.key === "Enter") f(); });
  });

  // ---------- el rebut al final ----------
  const fora = [...document.querySelectorAll(".stop")].find((s) => /outro/i.test(s.dataset.label || ""));
  const txt = fora && fora.querySelector(".slab p:not(.k)");
  if (txt) txt.insertAdjacentHTML("beforebegin", `<div class="fulla2"><div class="h"><span>RECEIPT</span><span>BAY CLEARED</span></div><div><span>Images</span><span>10</span></div><div><span>Clips in the cut</span><span>5</span></div><div><span>Stills in the cut</span><span>4</span></div><div class="tot"><span>Running time</span><span>23.4 s</span></div></div>`);
})();
