// VAULT (T32) — Fons: el vestíbul de marbre verd d'un banc amb la cambra cuirassada oberta i set piles de bitllets. Cada prompt és
// darrere una porta d'acer amb un volant de llautó: en tocar-la (o Enter, o el botó) el volant gira, els forrellats salten i la porta
// s'obre. Cada porta oberta s'endú una pila de la cambra. Amb l'última, la Granny passa conduint el toro amb tota la pasta.
// A les regles, el timbre de la finestreta.
(() => {
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const vibra = (p) => { try { navigator.userActivation && navigator.userActivation.hasBeenActive && navigator.vibrate && navigator.vibrate(p); } catch {} };
  let ac = null;
  const ctx = () => (ac = ac || new (window.AudioContext || window.webkitAudioContext)());
  const soroll = (dur, fort, de, a, quan = 0, tipus = "lowpass") => {
    try {
      const c = ctx(), t = c.currentTime + quan, n = Math.floor(c.sampleRate * dur);
      const buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.min(1, i / 400) * Math.pow(1 - i / n, 1.4);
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
  const clic = (quan, f = 1) => { to(2300 * f, 1500 * f, .03, .06, quan, "square"); soroll(.03, .12, 5200, 1800, quan, "bandpass"); };
  const roda = () => { for (let i = 0; i < 9; i++) clic(i * .075, 1 + (i % 3) * .06); };
  const forrellats = () => { to(150, 62, .16, .34, .74, "triangle"); soroll(.18, .34, 900, 160, .74); to(118, 54, .2, .3, .84, "triangle"); };
  const porta = () => { soroll(.9, .13, 260, 620, .98, "bandpass"); to(88, 128, .8, .05, 1, "sawtooth"); };
  const botzina = (q = 0) => { [0, .2].forEach((d) => { to(560, 552, .13, .11, q + d, "square"); to(702, 694, .13, .07, q + d, "square"); }); };
  const toroSo = () => { for (let i = 0; i < 40; i++) to(84 + (i % 2) * 9, 70, .08, .07, i * .07, "sawtooth"); botzina(.5); botzina(1.6); };

  let llavor = 32;
  const atzar = () => { llavor = (llavor * 16807) % 2147483647; return llavor / 2147483647; };

  // un feix: paper verd amb un oval buit i una faixa blanca, sense cap xifra
  const feix = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="0" y="6" width="64" height="20" rx="2" fill="#4F7F5F"/><rect x="0" y="0" width="64" height="20" rx="2" fill="#8FBF9C" stroke="#2F5240" stroke-width="1.4"/><ellipse cx="32" cy="10" rx="9" ry="6" fill="none" stroke="#4F7F5F" stroke-width="1.6"/><rect x="44" y="-.6" width="9" height="27" fill="#F7F0DF"/></g>`;
  const pila = (x, y, n) => `<g class="pila">${Array.from({ length: n }, (_, i) => feix(x + (atzar() - .5) * 7, y - i * 15)).join("")}</g>`;

  // la Granny al toro groc
  const cap = `<circle cx="0" cy="-22" r="13" fill="#E4E2DC"/><path d="M-26 2 C-30 -22 -14 -34 2 -33 C20 -32 30 -18 27 4 Z" fill="#EDEBE5"/><path d="M-20 0 C-20 -14 -8 -20 4 -20 C18 -20 27 -10 26 6 C25 20 14 28 2 28 C-10 28 -20 18 -20 0 Z" fill="#F0BE9A"/><circle cx="26" cy="9" r="6" fill="#E89A82"/><g fill="rgba(255,255,255,.45)" stroke="#5A3318" stroke-width="3.4"><circle cx="4" cy="2" r="9"/><circle cx="22" cy="2" r="8"/></g><path d="M-6 0 L-20 -3" stroke="#5A3318" stroke-width="3"/><path d="M6 18 C11 22 17 21 20 17" stroke="#8A3B2A" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
  const toro = `<svg viewBox="0 0 620 330" aria-hidden="true"><path d="M60 306 H600" stroke="rgba(0,0,0,.35)" stroke-width="10" stroke-linecap="round"/>
<g stroke="#3B3A36" stroke-width="9" fill="none"><path d="M110 212 L128 64 L268 64 L292 196"/></g><path d="M112 58 H282" stroke="#26251F" stroke-width="12" stroke-linecap="round"/>
<path d="M172 196 C170 150 186 138 208 138 C234 138 244 154 244 196 Z" fill="#C99527"/><path d="M182 140 C196 154 224 154 236 140 L238 152 C222 166 196 166 180 152 Z" fill="#5E7C98"/><path d="M186 150 C176 170 172 184 170 204 L184 204 C184 184 190 170 196 156 Z" fill="#6D8CA8"/><g transform="translate(208 114)">${cap}</g>
<path d="M230 160 C252 166 262 168 276 166" stroke="#C99527" stroke-width="15" stroke-linecap="round" fill="none"/><circle cx="280" cy="164" r="8" fill="#F0BE9A"/><path d="M272 146 L292 186" stroke="#26251F" stroke-width="7" stroke-linecap="round"/>
<path d="M64 194 C64 182 72 178 84 178 L156 178 L170 204 L300 204 C314 204 322 212 322 226 L322 270 L64 270 Z" fill="#F2B51C" stroke="#8A5F06" stroke-width="3"/><path d="M64 244 H322" stroke="#26251F" stroke-width="8"/><path d="M64 194 L64 270 L92 270 L92 180" fill="#D99B0E"/>
<rect x="334" y="70" width="12" height="218" fill="#3B3A36"/><rect x="352" y="70" width="8" height="218" fill="#5B5A54"/><path d="M352 284 H590" stroke="#3B3A36" stroke-width="9"/>
<g fill="#8A5A2A" stroke="#4A2A15" stroke-width="2"><rect x="372" y="258" width="216" height="9"/><rect x="380" y="267" width="22" height="12"/><rect x="468" y="267" width="22" height="12"/><rect x="556" y="267" width="22" height="12"/></g>
${[[374, 9], [444, 10], [514, 8]].map(([x, n]) => Array.from({ length: n }, (_, i) => feix(x + (atzar() - .5) * 6, 232 - i * 18, 1.06)).join("")).join("")}
<g class="roda"><circle cx="112" cy="276" r="30" fill="#1D1C18"/><circle cx="112" cy="276" r="13" fill="#F2B51C"/><path d="M112 250 V302 M86 276 H138" stroke="#3B3A36" stroke-width="4"/></g><g class="roda b"><circle cx="282" cy="276" r="30" fill="#1D1C18"/><circle cx="282" cy="276" r="13" fill="#F2B51C"/><path d="M282 250 V302 M256 276 H308" stroke="#3B3A36" stroke-width="4"/></g></svg>`;

  const slabs = [...document.querySelectorAll(".slab .code")];
  const total = slabs.length;
  const mobil = innerWidth <= 760;

  // ---------- el vestíbul del banc, amb la cambra oberta ----------
  const vetes = Array.from({ length: 26 }, () => { const x = atzar() * 1600, y = atzar() * 640; return `<path d="M${x.toFixed(0)} ${y.toFixed(0)} q${(30 + atzar() * 90).toFixed(0)} ${(10 + atzar() * 70).toFixed(0)} ${(60 + atzar() * 190).toFixed(0)} ${(20 + atzar() * 120).toFixed(0)}" stroke="#4F7F6C" stroke-width="${(1 + atzar() * 2.4).toFixed(1)}" fill="none" opacity="${(.12 + atzar() * .26).toFixed(2)}"/>`; }).join("");
  const sala = document.createElement("div");
  sala.id = "banc"; sala.setAttribute("aria-hidden", "true");
  sala.innerHTML = `<svg class="vista" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice"><defs><linearGradient id="marbre" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0F2A24"/><stop offset="1" stop-color="#1B4539"/></linearGradient><linearGradient id="terra" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2B3230"/><stop offset="1" stop-color="#121715"/></linearGradient></defs>
<rect width="1600" height="700" fill="url(#marbre)"/>${vetes}${[0, 320, 640, 960, 1280, 1600].map((x) => `<rect x="${x - 5}" width="10" height="700" fill="#A97C31"/><rect x="${x - 5}" width="3" height="700" fill="#E0B255"/>`).join("")}<rect y="96" width="1600" height="8" fill="#A97C31"/>
<rect y="690" width="1600" height="210" fill="url(#terra)"/><rect y="684" width="1600" height="12" fill="#A97C31"/>${[-500, -100, 300, 700, 1100, 1500, 1900].map((x) => `<path d="M${800 + (x - 800) * .62} 696 L${x} 900" stroke="#0B0F0D" stroke-width="3"/>`).join("")}<path d="M0 768 H1600" stroke="#0B0F0D" stroke-width="3"/></svg>
<div class="cambra"><svg viewBox="0 0 700 700"><defs><radialGradient id="dins" cx=".5" cy=".62" r=".62"><stop offset="0" stop-color="#FFE7A6"/><stop offset=".55" stop-color="#D99F3C"/><stop offset="1" stop-color="#5E3D10"/></radialGradient><clipPath id="forat"><circle cx="350" cy="350" r="246"/></clipPath></defs>
<circle cx="350" cy="350" r="336" fill="#4B565A"/><circle cx="350" cy="350" r="336" fill="none" stroke="#9FB0B6" stroke-width="7"/><circle cx="350" cy="350" r="262" fill="none" stroke="#C79A4B" stroke-width="16"/>${Array.from({ length: 20 }, (_, i) => { const a = i / 20 * Math.PI * 2; return `<circle cx="${(350 + Math.cos(a) * 300).toFixed(1)}" cy="${(350 + Math.sin(a) * 300).toFixed(1)}" r="13" fill="#A9B8BD" stroke="#2B3437" stroke-width="3"/>`; }).join("")}
<g clip-path="url(#forat)"><circle cx="350" cy="350" r="250" fill="url(#dins)"/><path d="M104 250 H596 M104 330 H596" stroke="#7A5118" stroke-width="9" opacity=".6"/><rect x="100" y="532" width="500" height="80" fill="#3A2A14"/>
${pila(150, 508, 9)}${pila(222, 512, 14)}${pila(294, 508, 18)}${pila(366, 512, 16)}${pila(438, 508, 12)}${pila(500, 512, 8)}${pila(320, 534, 6)}<g class="buit"><rect x="318" y="512" width="64" height="16" rx="2" fill="#F7F0DF" stroke="#8A7B58" stroke-width="2"/></g></g></svg></div>`;
  document.body.prepend(sala);
  const piles = [...sala.querySelectorAll(".pila")];

  // ---------- el saldo ----------
  const hud = document.createElement("div");
  hud.id = "saldo"; hud.setAttribute("aria-live", "polite");
  hud.innerHTML = `<span class="k">Cash in the vault</span><b>${total}</b><span class="sub">piles. Five dollars, please, dear.</span><span class="barra"><i></i></span>`;
  document.body.append(hud);
  const frases = ["I can't see the buttons.", "Is that your last five?", "I'll take all of it, dear.", "Beep beep, dear!", "Ma'am, that's not five!", "But... my salary?"];
  let fets = 0;
  const passa = () => {
    const e = document.createElement("div");
    e.id = "toro"; e.setAttribute("aria-hidden", "true"); e.innerHTML = toro;
    document.body.append(e);
    toroSo();
    setTimeout(() => e.remove(), 4800);
  };
  const suma = () => {
    piles[fets]?.classList.add("fora");
    fets++;
    const fi = fets >= total;
    hud.querySelector("b").textContent = total - fets;
    hud.querySelector(".sub").textContent = fi ? "It's empty!" : `${total - fets === 1 ? "pile" : "piles"}. ${frases[Math.min(frases.length - 1, fets - 1)]}`;
    hud.style.setProperty("--g", 1 - fets / total);
    if (fi) {
      hud.classList.add("fi"); sala.classList.add("buida"); vibra([20, 60, 20, 60, 200]);
      if (!quieto) setTimeout(passa, 900);
      setTimeout(() => { hud.querySelector(".sub").textContent = "Not my problem. Next!"; }, quieto ? 2500 : 4200);
    }
    if (!quieto) { hud.classList.remove("pop"); hud.offsetWidth; hud.classList.add("pop"); }
  };

  // ---------- una porta de cambra cuirassada sobre cada prompt ----------
  const dites = ["Five dollars, please, dear.", "Here, ma'am. Take mine.", "Then I'll take all of it, dear.", "Beep beep, dear!", "Here's your five back, dear.", "Use the machine outside.", "Not my problem. Next!"];
  const volant = `<svg class="volant" viewBox="0 0 200 200" aria-hidden="true"><g class="gir"><g stroke="#8A6322" stroke-width="13" stroke-linecap="round">${[0, 60, 120].map((a) => `<path d="M100 14 V186" transform="rotate(${a} 100 100)"/>`).join("")}</g><g stroke="#E8C273" stroke-width="6" stroke-linecap="round">${[0, 60, 120].map((a) => `<path d="M98 14 V186" transform="rotate(${a} 100 100)"/>`).join("")}</g><circle cx="100" cy="100" r="66" fill="none" stroke="#8A6322" stroke-width="15"/><circle cx="100" cy="99" r="66" fill="none" stroke="#E8C273" stroke-width="8"/>${[0, 60, 120, 180, 240, 300].map((a) => `<circle cx="100" cy="13" r="10" fill="#E8C273" stroke="#8A6322" stroke-width="3" transform="rotate(${a} 100 100)"/>`).join("")}<circle cx="100" cy="100" r="25" fill="#C79A4B" stroke="#6B4A14" stroke-width="4"/><circle cx="93" cy="92" r="8" fill="#F6DFA8"/></g></svg>`;
  slabs.forEach((pre, k) => {
    const box = document.createElement("div");
    box.className = "pbox";
    pre.before(box); box.append(pre);
    const claus = ["a", "b", "c", "d"].map((c) => `<i class="forrellat ${c}"></i>`).join("");
    box.insertAdjacentHTML("beforeend", `<div class="tapa" data-nofly tabindex="0" role="button" aria-label="A prompt locked behind a steel vault door with a brass wheel. Tap or press Enter to spin the wheel and open it."><div class="fons"></div>${claus}<div class="porta">${volant}<div class="placa"><div class="frase">“${dites[k] || dites[0]}”</div><div class="estat">The prompt is in the vault</div></div><button class="serveix" type="button">Spin the wheel</button></div></div>`);
    const tapa = box.querySelector(".tapa");
    let fet = false;
    const obre = () => {
      if (fet) return;
      fet = true;
      const fora = () => { box.classList.add("open"); box.closest(".slab")?.classList.add("passat"); };
      vibra([12, 60, 12, 60, 12, 60, 12, 160, 70]);
      if (quieto) { suma(); fora(); return; }
      roda(); forrellats(); porta();
      tapa.classList.add("gira");
      setTimeout(() => tapa.classList.add("lliure"), 720);
      setTimeout(() => tapa.classList.add("oberta"), 960);
      setTimeout(suma, 1100);
      setTimeout(fora, 1660);
    };
    box.posa = obre;
    tapa.addEventListener("click", (e) => { e.stopPropagation(); obre(); });
    tapa.addEventListener("keydown", (e) => { if (e.target === tapa && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); e.stopPropagation(); obre(); } });
    ["touchstart", "touchmove", "mousedown", "wheel"].forEach((t) => tapa.addEventListener(t, (e) => e.stopPropagation(), { passive: true }));
    box.querySelector(".serveix").addEventListener("click", (e) => { e.stopPropagation(); obre(); });
  });

  // ---------- copiar: obre la porta si cal ----------
  document.querySelectorAll(".cp[data-copy]").forEach((b) => b.addEventListener("click", () => {
    b.closest(".slab")?.querySelector(".pbox")?.posa();
  }));

  // ---------- regles: el timbre de la finestreta ----------
  const timbre = `<svg class="timbre" viewBox="0 0 110 80" aria-hidden="true"><rect x="8" y="64" width="94" height="11" rx="5" fill="#6B4A14"/><path d="M16 64 C16 34 33 20 55 20 C77 20 94 34 94 64 Z" fill="#D9A845" stroke="#6B4A14" stroke-width="3"/><path d="M28 54 C30 38 40 30 52 28" stroke="#F9E7B8" stroke-width="6" stroke-linecap="round" fill="none"/><g class="boto"><rect x="50" y="8" width="10" height="13" fill="#8A6322"/><rect x="43" y="3" width="24" height="8" rx="4" fill="#E8C273" stroke="#6B4A14" stroke-width="2"/></g></svg>`;
  const ding = () => { to(2093, 2080, 1.1, .16); to(4186, 4170, .6, .05); to(3140, 3120, .8, .04); };
  document.querySelectorAll(".slab.rule").forEach((s) => {
    s.tabIndex = 0;
    s.insertAdjacentHTML("beforeend", `<span class="toc">Tap to ring for service</span>${timbre}`);
    const truca = () => {
      ding(); vibra(20);
      s.querySelector(".toc").textContent = "Not my problem. Next!";
      s.classList.remove("mirada"); s.offsetWidth; s.classList.add("mirada");
    };
    s.addEventListener("click", (e) => { if (!e.target.closest("a, button")) truca(); });
    s.addEventListener("keydown", (e) => { if (e.key === "Enter") truca(); });
  });
})();
