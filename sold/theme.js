// SOLD (T34) — Fons: la sala de subhastes, amb la iaia al costat del seu drap emmarcat. Cada prompt és un lot: s'aixeca la pala
// (tocant, arrossegant-la amunt, amb Enter o amb el botó), cau el martell i el saldo de la iaia puja. Amb tots venuts, es guarda el drap.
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
  let llavor = 34;
  const atzar = () => ((llavor = (llavor * 16807) % 2147483647) - 1) / 2147483646;
  const slabs = [...document.querySelectorAll(".slab .code")], total = slabs.length, mobil = innerWidth <= 760;

  // ---------- la sala de subhastes ----------
  const finestra = (x) => `<g transform="translate(${x} 0)"><path d="M0 560 V210 Q0 90 95 90 Q190 90 190 210 V560 Z" fill="#3B2413"/><path d="M14 548 V212 Q14 106 95 106 Q176 106 176 212 V548 Z" fill="url(#llumf)"/><path d="M95 106 V548 M14 250 H176 M14 400 H176" stroke="#3B2413" stroke-width="8"/></g>`;
  const cap = (x, k) => `<g class="cap" transform="translate(${x} 0)"><g class="pala2"><rect x="33" y="700" width="9" height="150" rx="4" fill="#7A4E1E"/><circle cx="37" cy="690" r="34" fill="#E7B54C" stroke="#7A5412" stroke-width="5"/></g><ellipse cx="0" cy="905" rx="66" ry="62" fill="${["#0B1512", "#101E19", "#0D1915"][k % 3]}"/><circle cx="0" cy="826" r="${36 + (k * 7) % 9}" fill="${["#0B1512", "#101E19", "#0D1915"][k % 3]}"/></g>`;
  const drap = `<g class="drap"><path d="M392 118 Q470 108 548 118 L552 300 Q470 312 388 300 Z" fill="url(#arc)"/><g fill="none" stroke-linecap="round" stroke-width="17" opacity=".55"><path d="M404 150 Q440 132 470 158 T536 146" stroke="#F0483A"/><path d="M402 196 Q440 176 480 204 T540 190" stroke="#F7B733"/><path d="M400 244 Q446 224 486 250 T542 238" stroke="#2FA8A0"/><path d="M400 282 Q446 268 486 288 T544 280" stroke="#2C5FB8"/></g><path d="M388 300 Q470 312 552 300" stroke="#F6EEDC" stroke-width="9" stroke-dasharray="4 7" fill="none"/><path d="M392 118 Q470 108 548 118" stroke="#F6EEDC" stroke-width="7" fill="none"/></g>`;
  const iaia = `<svg viewBox="0 0 640 640" aria-hidden="true"><defs><linearGradient id="arc" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#D8392C"/><stop offset=".35" stop-color="#F2A93B"/><stop offset=".65" stop-color="#3FA98F"/><stop offset="1" stop-color="#2A4FA3"/></linearGradient><linearGradient id="or" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F9DD8C"/><stop offset=".5" stop-color="#C8902B"/><stop offset="1" stop-color="#F0C766"/></linearGradient></defs>
    <path d="M400 420 L352 636 M540 420 L588 636 M470 410 V620" stroke="#5A3517" stroke-width="16" stroke-linecap="round"/><rect x="334" y="64" width="272" height="312" rx="6" fill="url(#or)" stroke="#7A5412" stroke-width="4"/><rect x="360" y="90" width="220" height="260" fill="#FBF7EE" stroke="#9A6F20" stroke-width="3"/><rect x="330" y="384" width="280" height="18" rx="5" fill="#6B3F1B"/>
    <ellipse cx="178" cy="630" rx="122" ry="12" fill="rgba(0,0,0,.35)"/><path d="M132 600 h40 v24 h-52 q-4-16 12-24Z M190 600 h40 q16 8 12 24 h-52Z" fill="#4A2E1C"/>
    <path d="M92 604 Q84 440 126 388 H232 Q272 440 264 604 Z" fill="#B27A35"/><path d="M112 606 Q106 460 138 404 H220 Q250 460 246 606 Z" fill="#5B86B8"/><path d="M142 486 h74 v58 q-37 16 -74 0Z" fill="#4A729F" stroke="#3C5F87" stroke-width="3"/><g class="butxaca"><path d="M156 488 q22-20 46 0" stroke="url(#arc)" stroke-width="16" fill="none" stroke-linecap="round"/></g>
    <path d="M120 420 Q64 470 92 520" stroke="#B27A35" stroke-width="34" stroke-linecap="round" fill="none"/><path d="M84 498 Q82 540 104 548" stroke="#F4CB2E" stroke-width="32" stroke-linecap="round" fill="none"/>
    <g class="brac"><path d="M236 420 Q300 430 318 372" stroke="#B27A35" stroke-width="34" stroke-linecap="round" fill="none"/><path d="M312 392 Q326 350 338 322" stroke="#F4CB2E" stroke-width="32" stroke-linecap="round" fill="none"/></g>
    <path d="M112 392 Q178 428 246 392 Q252 364 232 356 H128 Q106 366 112 392Z" fill="#6F8FB0"/>
    <g class="capiaia"><circle cx="178" cy="176" r="34" fill="#F3F1EC" stroke="#D5D0C6" stroke-width="3"/><path d="M96 292 Q84 190 178 190 Q272 190 260 292 Q258 330 236 340 H120 Q98 330 96 292Z" fill="#F3F1EC"/><path d="M114 296 Q112 236 178 232 Q244 236 242 296 Q240 366 178 370 Q116 366 114 296Z" fill="#F3BFA0"/><circle cx="132" cy="322" r="15" fill="#E88F7C" opacity=".6"/><circle cx="224" cy="322" r="15" fill="#E88F7C" opacity=".6"/><circle cx="150" cy="290" r="25" fill="#FFF" stroke="#6A4125" stroke-width="7"/><circle cx="208" cy="290" r="25" fill="#FFF" stroke="#6A4125" stroke-width="7"/><path d="M175 288 h8" stroke="#6A4125" stroke-width="7"/><g class="ulls"><circle cx="154" cy="291" r="8" fill="#33211A"/><circle cx="212" cy="291" r="8" fill="#33211A"/></g><path d="M132 256 q16-10 32-3 M194 253 q16-7 32 3" stroke="#D5D0C6" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M174 306 q6 12 14 2" stroke="#D08C6E" stroke-width="5" fill="none" stroke-linecap="round"/><path class="boca" d="M158 336 Q180 352 202 334" stroke="#8C3B33" stroke-width="6" fill="none" stroke-linecap="round"/></g>${drap}</svg>`;
  const sala = document.createElement("div"); sala.id = "sala"; sala.setAttribute("aria-hidden", "true");
  sala.innerHTML = `<svg class="vista" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice"><defs><linearGradient id="llumf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE7A6"/><stop offset="1" stop-color="#D98A33"/></linearGradient><linearGradient id="mur" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0D2A20"/><stop offset="1" stop-color="#17402F"/></linearGradient><linearGradient id="terra" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7A4520"/><stop offset="1" stop-color="#2E170A"/></linearGradient></defs>
    <rect width="1600" height="900" fill="url(#mur)"/>${[70, 330, 590].map(finestra).join("")}<rect y="600" width="1600" height="300" fill="url(#terra)"/><rect y="586" width="1600" height="16" fill="#C8902B"/><path d="M0 660 H1600 M0 730 H1600" stroke="rgba(0,0,0,.22)" stroke-width="4"/>
    <g class="raig"><path d="M80 600 L330 600 L620 900 L200 900Z" fill="#FFD98A" opacity=".13"/><path d="M600 600 L770 600 L1080 900 L760 900Z" fill="#FFD98A" opacity=".13"/></g></svg>
    <div class="senyora">${iaia}</div><svg class="public" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice">${slabs.map((_, k) => cap(90 + k * (1420 / Math.max(1, total - 1)), k)).join("")}</svg>`;
  document.body.prepend(sala);
  const caps = [...sala.querySelectorAll(".cap")];

  // ---------- el saldo de la iaia: deu dos milions, i cada lot venut li'n torna mig ----------
  const diners = (n) => (n < 0 ? "−$" : "$") + Math.abs(Math.round(n)).toLocaleString("en-US");
  const curt = (n) => (n < 0 ? "−$" : "$") + (Math.abs(n) / 1e6).toLocaleString("en-US", { maximumFractionDigits: 1 }) + "M";
  const compte = document.createElement("div");
  compte.id = "compte"; compte.setAttribute("aria-live", "polite");
  compte.innerHTML = `<span class="k">Grandma's balance</span><b>${curt(-2e6)}</b><span class="sub">She only cleaned one painting</span><div class="llums">${slabs.map(() => "<i></i>").join("")}</div>`;
  document.body.append(compte);
  const frases = ["She only cleaned one painting", "Somebody scratched his nose. Sold!", "The man in the back wants two", "Nobody asked what it was", "Debt free, dear", "She could buy a new scarf", "Or a whole new mop", "Or the building", "She keeps the change in a tin", "Three million, and the rag back"];
  const preu = (k) => (k === total - 1 ? 1e6 : 5e5);
  let fets = 0, saldo = -2e6;
  const suma = (k) => {
    fets++; saldo += preu(k);
    const b = compte.querySelector("b"); b.textContent = curt(saldo); compte.classList.toggle("ric", saldo >= 0);
    compte.querySelector(".sub").textContent = fets === total ? frases[frases.length - 1] : frases[Math.min(fets, frases.length - 2)];
    compte.querySelectorAll(".llums i")[fets - 1]?.classList.add("on");
    compte.classList.remove("pop"); void compte.offsetWidth; compte.classList.add("pop");
    caps[k]?.classList.add("alta");
    [1047, 1319, 1568].forEach((f, i) => to(f, f, .3, .05, i * .06, "triangle"));
    if (fets === total) final();
  };

  // ---------- final: la iaia despenja el drap i se'l guarda ----------
  const cop = (q = 0) => { to(190, 70, .16, .5, q); soroll(.09, .5, 2600, 300, q); soroll(.35, .06, 900, 200, q + .03); };
  function final() {
    sala.classList.add("fi"); [.1, .38, .66].forEach(cop); vibra([40, 90, 40, 90, 90]);
    [523, 659, 784, 1047, 1319].forEach((f, i) => to(f, f, .6, .06, .9 + i * .12, "triangle"));
    if (quieto) return;
    const c = document.createElement("canvas"); c.id = "pluja"; c.setAttribute("aria-hidden", "true"); document.body.append(c);
    const d = Math.min(devicePixelRatio || 1, 2), W = c.width = innerWidth * d, H = c.height = innerHeight * d, x = c.getContext("2d");
    const p = Array.from({ length: mobil ? 46 : 90 }, (_, i) => ({ x: Math.random() * W, y: -Math.random() * H * .9 - 40 * d, v: (3 + Math.random() * 3.4) * d, a: Math.random() * 6.3, g: (Math.random() - .5) * .09, s: (.7 + Math.random() * .6) * d, r: i % 4 === 0 }));
    let f = 0;
    const pas = () => {
      x.clearRect(0, 0, W, H); x.globalAlpha = f > 230 ? Math.max(0, 1 - (f - 230) / 50) : 1;
      for (const q of p) {
        q.y += q.v; q.x += Math.sin(q.a) * 1.3 * d; q.a += q.g;
        x.save(); x.translate(q.x, q.y); x.rotate(q.a); x.scale(q.s, q.s * (.35 + .65 * Math.abs(Math.cos(q.a * 1.7))));
        if (q.r) { x.beginPath(); x.arc(0, 0, 11, 0, 6.3); x.fillStyle = "#E3342B"; x.fill(); }
        else { x.fillStyle = "#79B07E"; x.fillRect(-27, -13, 54, 26); x.strokeStyle = "#2F6B42"; x.lineWidth = 2.4; x.strokeRect(-23, -9, 46, 18); x.beginPath(); x.arc(0, 0, 6, 0, 6.3); x.stroke(); }
        x.restore();
      }
      if (f++ < 280) requestAnimationFrame(pas); else c.remove();
    };
    requestAnimationFrame(pas);
  }

  // ---------- cada prompt és un lot ----------
  const tons = [["#C93A2B", "#F2A93B", "#2F7FA8"], ["#1F6B52", "#E7C24C", "#C2472F"], ["#3B4FA3", "#E88F3C", "#F1E3C0"], ["#D8392C", "#F2C53B", "#2A4FA3"], ["#8C2F5E", "#F2A93B", "#2FA8A0"], ["#2A6FB8", "#E3582F", "#F3D06A"], ["#1E7A6A", "#D8392C", "#F6E3B0"], ["#E0672C", "#2C5FB8", "#F7C948"], ["#5B3A8C", "#F2A93B", "#3FA98F"]];
  const pinta = (cv, k) => {
    const d = Math.min(devicePixelRatio || 1, 2), w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
    cv.width = w * d; cv.height = h * d; const x = cv.getContext("2d"); x.scale(d, d); llavor = 101 + k * 977;
    // paret de vellut verd amb focus de llum
    x.fillStyle = "#123528"; x.fillRect(0, 0, w, h);
    for (let i = 0; i < w; i += 26) { x.fillStyle = `rgba(0,0,0,${(.05 + atzar() * .09).toFixed(2)})`; x.fillRect(i, 0, 13, h); }
    const cx = w * .5, fw = Math.min(w * .7, h * .84, 470), fh = Math.min(fw * .72, h * .56), fx = cx - fw / 2, fy = Math.max(20, h * .07);
    const g = x.createRadialGradient(cx, fy + fh * .4, 10, cx, fy + fh * .4, w * .7); g.addColorStop(0, "rgba(255,226,150,.42)"); g.addColorStop(1, "rgba(0,0,0,.35)"); x.fillStyle = g; x.fillRect(0, 0, w, h);
    // marc
    x.shadowColor = "rgba(0,0,0,.55)"; x.shadowBlur = 26; x.shadowOffsetY = 12;
    const o = x.createLinearGradient(fx, fy, fx + fw, fy + fh); o.addColorStop(0, "#F9DD8C"); o.addColorStop(.5, "#B97F22"); o.addColorStop(1, "#F0C766"); x.fillStyle = o; x.fillRect(fx, fy, fw, fh);
    x.shadowColor = "transparent"; x.strokeStyle = "#7A5412"; x.lineWidth = 2; x.strokeRect(fx + 9, fy + 9, fw - 18, fh - 18);
    const m = 22, tx = fx + m, ty = fy + m, tw = fw - 2 * m, th = fh - 2 * m; x.save(); x.beginPath(); x.rect(tx, ty, tw, th); x.clip(); x.fillStyle = "#FBF5E6"; x.fillRect(tx, ty, tw, th);
    // taques de drap
    const c = tons[k % tons.length]; x.lineCap = "round";
    for (let i = 0; i < 46; i++) { x.globalAlpha = .28 + atzar() * .5; x.strokeStyle = c[Math.floor(atzar() * 3)]; x.lineWidth = 8 + atzar() * 30; let px = tx + atzar() * tw, py = ty + atzar() * th; x.beginPath(); x.moveTo(px, py); for (let j = 0; j < 3; j++) x.quadraticCurveTo(px + (atzar() - .5) * 130, py + (atzar() - .5) * 90, px += (atzar() - .5) * 170, py += (atzar() - .4) * 80); x.stroke(); }
    for (let i = 0; i < 34; i++) { x.globalAlpha = .8; x.fillStyle = c[i % 3]; x.beginPath(); x.arc(tx + atzar() * tw, ty + atzar() * th, 1.5 + atzar() * 6, 0, 6.3); x.fill(); }
    x.restore(); x.globalAlpha = 1; x.strokeStyle = "rgba(60,36,8,.6)"; x.lineWidth = 2; x.strokeRect(tx, ty, tw, th);
    cv.parentElement.style.setProperty("--peu", `${fy + fh}px`);
  };
  const palaSvg = (n) => `<svg viewBox="0 0 110 230" aria-hidden="true"><rect x="47" y="96" width="16" height="128" rx="7" fill="#8A5320" stroke="#4A2A0D" stroke-width="3"/><circle cx="55" cy="56" r="50" fill="#F2C14E" stroke="#7A5412" stroke-width="5"/><circle cx="55" cy="56" r="39" fill="none" stroke="#7A5412" stroke-width="2.5"/><text x="55" y="75" text-anchor="middle">${n}</text></svg>`;
  const martell = `<svg class="martell" viewBox="0 0 240 150" aria-hidden="true"><rect x="92" y="60" width="142" height="17" rx="8" fill="#8A5320" stroke="#3E220A" stroke-width="3"/><rect x="26" y="8" width="66" height="120" rx="12" fill="#6B3514" stroke="#3E220A" stroke-width="4"/><path d="M26 30 h66 M26 106 h66" stroke="#E7B54C" stroke-width="7"/></svg>`;
  const dites = ["It was filthy, dear.", "Who let the cleaning lady in?", "On my pension, dear?", "Nobody pays for a rag!", "I'll just let it dry.", "Who gives me five?", "Five million dollars!", "That's my dirty rag, dear.", "This one's filthy too."];

  slabs.forEach((pre, k) => {
    const box = document.createElement("div"); box.className = "pbox"; pre.before(box); box.append(pre);
    box.insertAdjacentHTML("beforeend", `<div class="tapa" data-nofly tabindex="0" role="button" aria-label="Raise the paddle to buy lot ${k + 1} and read the prompt"><canvas class="quadre"></canvas><div class="preu"><small>Lot ${k + 1}</small><span>$0</span></div><div class="pala">${palaSvg(k + 1)}</div>${martell}<div class="venut">SOLD</div><div class="placa"><div class="frase">“${dites[k % dites.length]}”</div><div class="estat">Prompt ${k + 1} is behind this painting</div></div><button class="serveix" type="button">Raise the paddle</button></div>`);
    const tapa = box.querySelector(".tapa"), cv = box.querySelector(".quadre"), pala = box.querySelector(".pala"), et = box.querySelector(".preu span");
    let fet = false, p = 0, de = null, pas0 = 0;
    const refes = () => { if (!fet) pinta(cv, k); };
    refes(); if (window.ResizeObserver) new ResizeObserver(refes).observe(tapa);
    const puja = (q) => {
      p = Math.max(0, Math.min(1, q)); pala.style.setProperty("--p", p); et.textContent = diners(preu(k) * Math.round(p * 10) / 10);
      const s = Math.round(p * 10); if (s > pas0) { to(500 + s * 70, 520 + s * 70, .07, .09); vibra(6); } pas0 = s;
    };
    const obre = () => {
      if (fet) return; fet = true;
      const fora = () => { box.classList.add("open"); box.closest(".slab")?.classList.add("passat"); };
      if (quieto) { puja(1); suma(k); fora(); return; }
      tapa.classList.add("licita");
      const p0 = p, t0 = performance.now(), dur = 520 * (1 - p0) + 40;
      const anima = (ara) => { const t = Math.min(1, (ara - t0) / dur); puja(p0 + (1 - p0) * t); if (t < 1) requestAnimationFrame(anima); };
      requestAnimationFrame(anima);
      setTimeout(() => tapa.classList.add("cop"), dur);
      setTimeout(() => { puja(1); tapa.classList.add("fet"); cop(); vibra([30, 40, 60]); }, dur + 190);
      setTimeout(() => suma(k), dur + 420); setTimeout(fora, dur + 920);
    };
    box.posa = obre;
    // la pala també es pot aixecar arrossegant-la cap amunt
    tapa.addEventListener("pointerdown", (e) => { if (!fet && !e.target.closest("button") && (e.pointerType === "mouse" || e.target.closest(".pala"))) de = [e.clientY, p]; });
    tapa.addEventListener("pointermove", (e) => {
      if (fet || !de) return; const m = de[0] - e.clientY; if (Math.abs(m) < 5 && !p) return;
      tapa.setPointerCapture?.(e.pointerId); tapa.classList.add("licita"); puja(de[1] + m / 150); if (p >= 1) { de = null; obre(); }
    });
    ["pointerup", "pointercancel"].forEach((t) => tapa.addEventListener(t, () => { if (de && p > 0 && !fet) obre(); de = null; }));
    tapa.addEventListener("click", (e) => { e.stopPropagation(); obre(); });
    tapa.addEventListener("keydown", (e) => { if (e.target === tapa && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); e.stopPropagation(); obre(); } });
    ["touchstart", "touchmove", "mousedown", "wheel"].forEach((t) => tapa.addEventListener(t, (e) => e.stopPropagation(), { passive: true }));
    box.querySelector(".serveix").addEventListener("click", (e) => { e.stopPropagation(); obre(); });
  });

  // ---------- copiar: compra el lot si cal ----------
  document.querySelectorAll(".cp[data-copy]").forEach((b) => b.addEventListener("click", () => { b.closest(".slab")?.querySelector(".pbox")?.posa(); }));

  // ---------- regles: un cop de martell ----------
  document.querySelectorAll(".slab.rule").forEach((s) => {
    s.tabIndex = 0;
    s.insertAdjacentHTML("beforeend", `<span class="toc">Tap to bang the gavel</span>${martell}`);
    const pica = () => { cop(.16); vibra(25); s.querySelector(".toc").textContent = "Sold, to the paddle in the front row."; s.classList.remove("mirada"); void s.offsetWidth; s.classList.add("mirada"); };
    s.addEventListener("click", (e) => { if (!e.target.closest("a, button")) pica(); });
    s.addEventListener("keydown", (e) => { if (e.key === "Enter") pica(); });
  });
})();
