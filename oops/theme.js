// OOPS (T26) — Fons: la paret blanca de la mansió, amb la finestra d'arc, el sòcol i el terra. Cada prompt és darrere un
// plafó de paret net ("This wall looks a bit empty"). Tocar-lo (o Enter, o el botó) hi llança una galleda de pintura blava:
// la taca s'obre on has tocat, regalima, creix fins a tapar el plafó i queda el prompt. Cada "oops" pinta un tros de l'onada
// gegant de la paret (mar, onada, escuma, vaixellet) i el comptador va dient les frases del curt.
(() => {
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const vibra = (p) => { try { navigator.userActivation && navigator.userActivation.hasBeenActive && navigator.vibrate && navigator.vibrate(p); } catch {} };
  let ac = null;
  const ctx = () => (ac = ac || new (window.AudioContext || window.webkitAudioContext)());
  const soroll = (dur, fort, de, a, quan = 0) => {
    try {
      const c = ctx(), t = c.currentTime + quan, n = Math.floor(c.sampleRate * dur);
      const buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.min(1, i / 200) * Math.pow(1 - i / n, 2);
      const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
      f.type = "lowpass"; f.frequency.setValueAtTime(de, t); f.frequency.exponentialRampToValueAtTime(a, t + dur); g.gain.value = fort;
      s.buffer = buf; s.connect(f).connect(g).connect(c.destination); s.start(t);
    } catch {}
  };
  const to = (fr, a, dur, fort, quan = 0) => {
    try {
      const c = ctx(), t = c.currentTime + quan, o = c.createOscillator(), g = c.createGain();
      o.type = "sine"; o.frequency.setValueAtTime(fr, t); o.frequency.exponentialRampToValueAtTime(a, t + dur);
      g.gain.setValueAtTime(fort, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
      o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + .02);
    } catch {}
  };
  const xof = () => { soroll(.45, .5, 2600, 180); to(150, 60, .22, .18); };
  const gota = (q) => to(700, 1300, .07, .05, q);
  const mar = () => { soroll(1.6, .16, 300, 1200, .1); };
  const fi = () => [523, 659, 784, 1047].forEach((f, i) => to(f, f, .8, .05, .7 + i * .13));

  // una taca: punxes que surten del mig, gotes soltes i regalims
  let llavor = 7;
  const atzar = () => { llavor = (llavor * 16807) % 2147483647; return llavor / 2147483647; };
  const taca = (regalims = 4, classe = "taca") => {
    const N = 15, dins = 44, p = [];
    let gotes = "";
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2 + atzar() * .2, r = 62 + atzar() * 36, b = a + Math.PI / N;
      const xy = (ang, rr) => `${(Math.cos(ang) * rr).toFixed(1)} ${(Math.sin(ang) * rr).toFixed(1)}`;
      p.push(`${i ? "" : `M${xy(a - Math.PI / N, dins)}`} Q${xy(a, dins + 8)} ${xy(a, r)} Q${xy(a, dins + 8)} ${xy(b, dins)}`);
      gotes += `<circle cx="${(Math.cos(a) * r).toFixed(1)}" cy="${(Math.sin(a) * r).toFixed(1)}" r="${(3 + atzar() * 4).toFixed(1)}"/>`;
      if (atzar() > .45) gotes += `<circle cx="${(Math.cos(a) * (r + 14)).toFixed(1)}" cy="${(Math.sin(a) * (r + 14)).toFixed(1)}" r="${(1.5 + atzar() * 2.5).toFixed(1)}"/>`;
    }
    let reg = "";
    for (let i = 0; i < regalims; i++) {
      const x = -36 + (72 / Math.max(1, regalims - 1)) * i + atzar() * 8, l = 70 + atzar() * 80, w = 5 + atzar() * 4;
      reg += `<rect class="reg" style="--q:${(.1 + atzar() * .25).toFixed(2)}s" x="${x.toFixed(1)}" y="20" width="${w.toFixed(1)}" height="${l.toFixed(1)}" rx="${(w / 2).toFixed(1)}"/>`;
    }
    return `<svg class="${classe}" viewBox="-130 -130 260 330" aria-hidden="true"><g>${reg}<g class="cos"><circle r="50"/><path d="${p.join("")}Z"/>${gotes}</g></g></svg>`;
  };

  // ---------- la paret i l'onada ----------
  const mobil = innerWidth <= 760, vb = mobil ? "330 0 440 600" : "0 0 1600 600", bx = mobil ? 690 : 1250;
  const capa = (k, dins) => `<svg class="ona o${k}" data-k="${k}" viewBox="${vb}" preserveAspectRatio="${mobil ? "xMidYMax slice" : "none"}">${dins}</svg>`;
  const escuma = [[604, 66, 17], [640, 74, 20], [676, 92, 21], [706, 118, 20], [728, 150, 19], [742, 186, 16], [744, 216, 11], [660, 60, 7], [716, 88, 8], [752, 140, 7], [768, 190, 5], [764, 232, 6]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join("");
  const esquitx = [[640, 24, 5], [700, 44, 7], [748, 84, 6], [790, 130, 8], [806, 196, 5], [560, 30, 4], [820, 90, 4], [672, 8, 4]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join("");
  const mur = document.createElement("div");
  mur.id = "mur"; mur.setAttribute("aria-hidden", "true");
  mur.innerHTML = `<div class="llum"></div><div class="mural">`
    + capa(0, `<path fill="#24489E" d="M0 600 V486 Q100 462 200 486 T400 486 T600 486 T800 486 T1000 486 T1200 486 T1400 486 T1600 486 V600 Z"/>`)
    + capa(1, `<path fill="#142C72" d="M0 600 V380 C130 370 200 290 270 200 C340 105 470 50 590 70 C690 88 750 150 745 225 C715 180 650 165 600 190 C530 225 520 310 570 380 C640 470 860 492 1100 470 C1300 450 1450 456 1600 440 V600 Z"/>`)
    + capa(2, `<g fill="none" stroke="#FFFDF7" stroke-width="7" stroke-linecap="round"><path d="M40 424 C180 404 240 330 310 246 C370 170 460 116 560 116"/><path d="M90 480 C240 448 300 368 360 298 C410 236 456 194 520 186"/><path d="M190 536 C320 500 380 428 424 356 C446 316 466 284 492 262"/><path d="M620 500 C760 530 900 534 1040 514"/><path d="M1080 540 C1200 520 1340 516 1470 500"/><path d="M430 560 C540 520 700 566 850 568"/></g><g fill="#FFFDF7" stroke="#142C72" stroke-width="3">${escuma}</g>`)
    + capa(3, `<g fill="#142C72">${esquitx}</g><g transform="translate(${bx} ${mobil ? 478 : 448}) scale(${mobil ? .9 : 1.25})"><g class="barca"><path fill="#FFFDF7" stroke="#142C72" stroke-width="4" stroke-linejoin="round" d="M-44 0 H44 L28 22 H-28 Z"/><path fill="none" stroke="#142C72" stroke-width="4" d="M0 0 V-74"/><path fill="#FFFDF7" stroke="#142C72" stroke-width="4" stroke-linejoin="round" d="M5 -70 L36 -10 H5 Z"/><path fill="#6F93E6" stroke="#142C72" stroke-width="4" stroke-linejoin="round" d="M-5 -58 L-26 -10 H-5 Z"/></g></g>`)
    + `</div><div class="socol"></div><div class="terra"></div>`;
  document.body.prepend(mur);
  const ones = [...mur.querySelectorAll(".ona")];

  // ---------- el comptador ----------
  const slabs = [...document.querySelectorAll(".slab .code")];
  const total = slabs.length;
  const hud = document.createElement("div");
  hud.id = "oopses"; hud.setAttribute("aria-live", "polite");
  hud.innerHTML = `<span class="k">Buckets thrown</span><b>0</b><span class="sub">of ${total}. A bit empty.</span>`;
  document.body.append(hud);
  const frases = ["Uh-oh.", "You're making it worse!", "It's just not finished."];
  let fets = 0;
  const suma = () => {
    fets++;
    hud.querySelector("b").textContent = fets;
    hud.querySelector(".sub").textContent = fets >= total ? "She's nine?" : `of ${total}. ${frases[Math.min(frases.length - 1, fets - 1)]}`;
    ones.slice(0, Math.round(ones.length * fets / total)).forEach((o) => o.classList.add("on"));
    mar();
    if (fets >= total) { hud.classList.add("fi"); mur.classList.add("tot"); fi(); vibra([20, 60, 20, 60, 60]); }
    if (!quieto) { hud.classList.remove("pop"); hud.offsetWidth; hud.classList.add("pop"); }
  };

  // ---------- el plafó net sobre cada prompt ----------
  const galleda = `<svg class="galleda" viewBox="0 0 90 90" aria-hidden="true"><path fill="none" stroke="#5B6470" stroke-width="4" d="M14 26 C16 -4 74 -4 76 26"/><path fill="#2F62D9" d="M10 26 H80 L71 84 H19 Z"/><path fill="#1E459F" d="M10 26 H80 L78.5 36 H11.5 Z"/><ellipse cx="45" cy="26" rx="35" ry="7" fill="#142C72"/><path fill="#142C72" d="M58 28 C60 46 66 44 66 30 Z"/></svg>`;
  slabs.forEach((pre) => {
    const box = document.createElement("div");
    box.className = "pbox";
    pre.before(box); box.append(pre);
    box.insertAdjacentHTML("beforeend", `<div class="tapa" data-nofly tabindex="0" role="button" aria-label="A prompt behind a clean white wall panel. Tap or press Enter to throw a bucket of blue paint at it and open it."><i class="motllura"></i><div class="frase">This wall looks<br>a bit empty.</div><div class="estat">Go on. Pick a spot.</div>${galleda}<button class="serveix" type="button">Throw the paint</button></div>`);
    const tapa = box.querySelector(".tapa"), estat = box.querySelector(".estat");
    let fet = false;
    const obre = (e) => {
      if (fet) return;
      fet = true;
      const r = tapa.getBoundingClientRect(), k = r.width / tapa.offsetWidth || 1;
      const punt = e && e.clientX && e.target.closest && !e.target.closest(".serveix");
      const x = punt ? (e.clientX - r.left) / k : tapa.offsetWidth * .5, y = punt ? (e.clientY - r.top) / k : tapa.offsetHeight * .4;
      tapa.classList.add("tirada");
      const cop = () => {
        tapa.insertAdjacentHTML("beforeend", taca(5));
        const t = tapa.querySelector(".taca");
        t.style.left = `${x}px`; t.style.top = `${y}px`;
        estat.textContent = "Oops."; tapa.classList.add("tacada");
        xof(); gota(.45); gota(.62); vibra(30); suma();
      };
      const fora = () => { box.classList.add("open"); box.closest(".slab")?.classList.add("passat"); };
      if (quieto) { cop(); fora(); return; }
      setTimeout(cop, 170);
      setTimeout(() => tapa.classList.add("plena"), 950);
      setTimeout(fora, 1400);
    };
    box.posa = obre;
    tapa.addEventListener("click", (e) => { e.stopPropagation(); obre(e); });
    tapa.addEventListener("keydown", (e) => { if (e.target === tapa && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); e.stopPropagation(); obre(); } });
    ["touchstart", "touchmove", "mousedown", "wheel"].forEach((t) => tapa.addEventListener(t, (e) => e.stopPropagation(), { passive: true }));
    box.querySelector(".serveix").addEventListener("click", (e) => { e.stopPropagation(); obre(); });
  });

  // ---------- copiar: tira la galleda si cal ----------
  document.querySelectorAll(".cp[data-copy]").forEach((b) => b.addEventListener("click", () => {
    b.closest(".slab")?.querySelector(".pbox")?.posa();
  }));

  // ---------- regles: una taca que regalima ----------
  document.querySelectorAll(".slab.rule").forEach((s) => {
    s.tabIndex = 0;
    s.insertAdjacentHTML("beforeend", `<span class="toc">Tap to spill some paint</span>`);
    const marca = () => {
      if (s.classList.contains("marcada")) return;
      s.classList.add("marcada"); s.insertAdjacentHTML("beforeend", taca(3, "taqueta"));
      s.querySelector(".toc").textContent = "It's just not finished."; xof(); gota(.4); vibra(20);
    };
    s.addEventListener("click", (e) => { if (!e.target.closest("a, button")) marca(); });
    s.addEventListener("keydown", (e) => { if (e.key === "Enter") marca(); });
  });
})();
