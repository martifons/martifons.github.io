// COOKIES (T27) — Fons: l'armari de l'àvia contra el paper de flors. Cada prompt és al fons d'una llauna de galetes: en tocar-la
// (o Enter, o el botó) salta la tapa, les galetes surten volant i a sota hi ha el prompt, com els bitllets del curt. Cada llauna
// oberta obre una mica més les portes de l'armari i omple una lleixa de feixos. Amb l'última, l'armari és ple fins a dalt i les
// portes es tanquen d'un cop de maluc, amb un bitllet que treu el nas. Les regles amaguen un feix sota una galeta.
(() => {
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const vibra = (p) => { try { navigator.userActivation && navigator.userActivation.hasBeenActive && navigator.vibrate && navigator.vibrate(p); } catch {} };
  let ac = null;
  const ctx = () => (ac = ac || new (window.AudioContext || window.webkitAudioContext)());
  const soroll = (dur, fort, de, a, quan = 0, tipus = "lowpass") => {
    try {
      const c = ctx(), t = c.currentTime + quan, n = Math.floor(c.sampleRate * dur);
      const buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.min(1, i / 60) * Math.pow(1 - i / n, 2);
      const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
      f.type = tipus; f.frequency.setValueAtTime(de, t); f.frequency.exponentialRampToValueAtTime(a, t + dur); g.gain.value = fort;
      s.buffer = buf; s.connect(f).connect(g).connect(c.destination); s.start(t);
    } catch {}
  };
  const to = (fr, a, dur, fort, quan = 0, ona = "sine") => {
    try {
      const c = ctx(), t = c.currentTime + quan, o = c.createOscillator(), g = c.createGain();
      o.type = ona; o.frequency.setValueAtTime(fr, t); o.frequency.exponentialRampToValueAtTime(a, t + dur);
      g.gain.setValueAtTime(fort, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
      o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + .02);
    } catch {}
  };
  const llauna = () => { to(880, 640, .5, .06, 0, "triangle"); to(1490, 1420, .7, .03); soroll(.08, .3, 4000, 900); };
  const cruix = (q) => soroll(.06, .22, 2600, 700, q, "bandpass");
  const feixos = () => { for (let i = 0; i < 6; i++) soroll(.07, .16, 900, 240, .15 + i * .07); };
  const porta = (q = 0) => { to(105, 48, .28, .3, q); soroll(.16, .4, 700, 120, q); };

  let llavor = 11;
  const atzar = () => { llavor = (llavor * 16807) % 2147483647; return llavor / 2147483647; };

  // una galeta: vora irregular, sucre i pepites
  const galeta = (classe = "galeta") => {
    const N = 18, p = [];
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2, r = 43 + atzar() * 4;
      p.push(`${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`);
    }
    let pep = "";
    const k = 6 + Math.floor(atzar() * 3), gir = atzar() * 6;
    for (let i = 0; i < k; i++) {
      const a = gir + i * 2.4, r = 6 + (i / k) * 28;
      pep += `<ellipse cx="${(Math.cos(a) * r).toFixed(1)}" cy="${(Math.sin(a) * r).toFixed(1)}" rx="${(4.4 + atzar() * 2.4).toFixed(1)}" ry="${(3.6 + atzar() * 1.8).toFixed(1)}" transform="rotate(${Math.round(atzar() * 180)} ${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)})"/>`;
    }
    return `<svg class="${classe}" viewBox="-50 -50 100 100" aria-hidden="true"><path fill="#B87934" stroke="#B87934" stroke-width="5" stroke-linejoin="round" d="M${p.join(" L")} Z"/><circle r="39" fill="#DDA15E"/><circle cx="-7" cy="-9" r="28" fill="#E9B878" opacity=".75"/><g fill="#5A3217">${pep}</g></svg>`;
  };
  // un feix de bitllets, sense cap xifra
  const feix = (x, y, w, h) => `<g transform="translate(${x} ${y})"><rect width="${w}" height="${h}" rx="2.5" fill="#7DB08A" stroke="#33553F" stroke-width="1.4"/><path d="M2 ${h * .3} H${w - 2} M2 ${h * .55} H${w - 2} M2 ${h * .8} H${w - 2}" stroke="#4F7F5F" stroke-width="1"/><rect x="${w * .4}" width="${w * .2}" height="${h}" fill="#FFFDF5" stroke="#CFC8B4" stroke-width=".8"/></g>`;

  // ---------- l'armari ----------
  const slabs = [...document.querySelectorAll(".slab .code")];
  const total = slabs.length;
  const mobil = innerWidth <= 760;
  const W = mobil ? 420 : 1500, H = 160, cols = mobil ? 6 : 20, files = 6;
  const lleixa = (k) => {
    let g = "";
    const w = W / cols;
    for (let f = 0; f < files; f++) for (let c = 0; c < cols; c++) {
      const cau = ((c * 7 + f * 13) % cols) / cols;
      g += `<g class="fx" style="--d:${(f * .09 + cau * .16).toFixed(2)}s">${feix((c * w + 2 + (atzar() - .5) * 3).toFixed(1), (H - (f + 1) * (H / (files + .4))).toFixed(1), (w - 4).toFixed(1), H / (files + .4) - 1.5)}</g>`;
    }
    return `<div class="lleixa" data-k="${k}"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">${g}</svg></div>`;
  };
  const sala = document.createElement("div");
  sala.id = "sala"; sala.setAttribute("aria-hidden", "true");
  sala.innerHTML = `<svg class="paper" width="100%" height="100%"><defs><pattern id="flors" width="92" height="92" patternUnits="userSpaceOnUse"><g fill="#D9A441"><circle cx="22" cy="15" r="5"/><circle cx="29" cy="21" r="5"/><circle cx="26" cy="29" r="5"/><circle cx="18" cy="29" r="5"/><circle cx="15" cy="21" r="5"/></g><circle cx="22" cy="23" r="4" fill="#B5541F"/><path d="M22 34 C22 46 32 48 36 56" stroke="#8C9A5B" stroke-width="2.5" fill="none"/><g fill="#C9762F"><circle cx="68" cy="61" r="5"/><circle cx="75" cy="67" r="5"/><circle cx="72" cy="75" r="5"/><circle cx="64" cy="75" r="5"/><circle cx="61" cy="67" r="5"/></g><circle cx="68" cy="69" r="4" fill="#7E2F1A"/></pattern></defs><rect width="100%" height="100%" fill="#F2DDAE"/><rect width="100%" height="100%" fill="url(#flors)" opacity=".55"/></svg>`
    + `<div class="armari"><div class="dins">${Array.from({ length: total }, (_, i) => lleixa(total - 1 - i)).join("")}</div>`
    + `<div class="fulla esq"><i></i><i></i><b></b></div><div class="fulla dre"><i></i><i></i><b></b></div>`
    + `<svg class="nas" viewBox="0 0 60 90"><path d="M4 4 L52 12 L46 84 L2 72 Z" fill="#8DBF98" stroke="#33553F" stroke-width="2"/><ellipse cx="26" cy="43" rx="13" ry="17" fill="#DCEBD8" transform="rotate(8 26 43)"/></svg></div><div class="terra"></div>`;
  document.body.prepend(sala);
  const armari = sala.querySelector(".armari");

  // ---------- el comptador ----------
  const hud = document.createElement("div");
  hud.id = "llaunes"; hud.setAttribute("aria-live", "polite");
  hud.innerHTML = `<span class="k">Tins opened</span><b>0</b><span class="sub">of ${total}. Cookies? Again?</span>`;
  document.body.append(hud);
  const frases = ["Open it in the car, dear.", "Chloe... look.", "What was in mine?", "Shh. Almost full."];
  let fets = 0;
  const suma = () => {
    fets++;
    hud.querySelector("b").textContent = fets;
    hud.querySelector(".sub").textContent = fets >= total ? "Do you like my sweater?" : `of ${total}. ${frases[Math.min(frases.length - 1, fets - 1)]}`;
    armari.style.setProperty("--obert", `${Math.min(1, .3 + .7 * fets / total) * 104}deg`);
    armari.querySelectorAll(".lleixa").forEach((l) => { if (+l.dataset.k < fets) l.classList.add("on"); });
    feixos();
    if (fets >= total) {
      hud.classList.add("fi"); vibra([20, 60, 20, 60, 60]);
      [523, 659, 784, 1047].forEach((f, i) => to(f, f, .8, .05, .5 + i * .13));
      if (!quieto) setTimeout(() => { armari.classList.add("tancat"); porta(.22); vibra(50); }, 4200);
    }
    if (!quieto) { hud.classList.remove("pop"); hud.offsetWidth; hud.classList.add("pop"); }
  };

  // ---------- la llauna sobre cada prompt ----------
  const corona = (() => {
    let g = "";
    for (let i = 0; i < 24; i++) { const a = i * 15; g += `<path d="M0 -58 C7 -66 7 -76 0 -82 C-7 -76 -7 -66 0 -58 Z" transform="rotate(${a})"/>`; }
    return `<svg class="corona" viewBox="-100 -100 200 200" aria-hidden="true"><g fill="#F6D78B">${g}</g><circle r="54" fill="none" stroke="#F6D78B" stroke-width="2"/></svg>`;
  })();
  const nGal = mobil ? 12 : 15;
  slabs.forEach((pre) => {
    const box = document.createElement("div");
    box.className = "pbox";
    pre.before(box); box.append(pre);
    const gals = Array.from({ length: nGal }, (_, i) => `<span style="--x:${Math.round((atzar() - .5) * 760)}px;--y:${-Math.round(160 + atzar() * 380)}px;--g:${Math.round((atzar() - .5) * 720)}deg;--d:${(atzar() * .22).toFixed(2)}s">${galeta()}</span>`).join("");
    box.insertAdjacentHTML("beforeend", `<div class="tapa" data-nofly tabindex="0" role="button" aria-label="A prompt at the bottom of a blue biscuit tin, under the cookies. Tap or press Enter to open the tin."><div class="safata">${gals}</div><div class="metall">${corona}<div class="frase">Grandma's<br>cookies</div><div class="estat">Look under the cookies.</div><button class="serveix" type="button">Open the tin</button></div></div>`);
    const tapa = box.querySelector(".tapa");
    let fet = false;
    const obre = () => {
      if (fet) return;
      fet = true;
      const fora = () => { box.classList.add("open"); box.closest(".slab")?.classList.add("passat"); };
      llauna(); vibra(25);
      if (quieto) { suma(); fora(); return; }
      tapa.classList.add("destapada");
      setTimeout(() => { tapa.classList.add("buida"); for (let i = 0; i < 7; i++) cruix(i * .055); }, 520);
      setTimeout(suma, 760);
      setTimeout(fora, 1180);
    };
    box.posa = obre;
    tapa.addEventListener("click", (e) => { e.stopPropagation(); obre(); });
    tapa.addEventListener("keydown", (e) => { if (e.target === tapa && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); e.stopPropagation(); obre(); } });
    ["touchstart", "touchmove", "mousedown", "wheel"].forEach((t) => tapa.addEventListener(t, (e) => e.stopPropagation(), { passive: true }));
    box.querySelector(".serveix").addEventListener("click", (e) => { e.stopPropagation(); obre(); });
  });

  // ---------- copiar: obre la llauna si cal ----------
  document.querySelectorAll(".cp[data-copy]").forEach((b) => b.addEventListener("click", () => {
    b.closest(".slab")?.querySelector(".pbox")?.posa();
  }));

  // ---------- regles: què hi ha sota la galeta ----------
  document.querySelectorAll(".slab.rule").forEach((s) => {
    s.tabIndex = 0;
    s.insertAdjacentHTML("beforeend", `<span class="toc">Tap to look under the cookie</span><span class="sota" aria-hidden="true"><svg class="fx1" viewBox="0 0 84 40">${feix(2, 2, 80, 36)}</svg>${galeta("tapadora")}</span>`);
    const mira = () => {
      if (s.classList.contains("mirada")) return;
      s.classList.add("mirada"); s.querySelector(".toc").textContent = "What was in mine?"; cruix(0); feixos(); vibra(20);
    };
    s.addEventListener("click", (e) => { if (!e.target.closest("a, button")) mira(); });
    s.addEventListener("keydown", (e) => { if (e.key === "Enter") mira(); });
  });
})();
