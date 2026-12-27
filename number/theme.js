// NUMBER (T33) — Fons: la sala de ball de Cap d'Any, amb l'home gran i el número surant-li sobre el cap. Cada prompt és sota un
// vessament de xampany sobre marbre: en tocar-lo (o arrossegar-hi, o Enter, o el botó) un pal de fregar l'eixuga i el número puja.
// Amb els set, l'home somriu i esclaten els focs. A les regles, un brindis.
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
  let llavor = 33;
  const atzar = () => ((llavor = (llavor * 16807) % 2147483647) - 1) / 2147483646;
  const slabs = [...document.querySelectorAll(".slab .code")], total = slabs.length, mobil = innerWidth <= 760;

  // ---------- la sala ----------
  const neu = (n, r0, r1, op) => { let s = ""; for (let i = 0; i < n; i++) { const x = (atzar() * 1600).toFixed(0), y = atzar() * 560, r = (r0 + atzar() * (r1 - r0)).toFixed(1); for (let k = 0; k < 3; k++) s += `<circle cx="${x}" cy="${(y + k * 560).toFixed(0)}" r="${r}" opacity="${op}"/>`; } return s; };
  const finestra = (x) => `<g transform="translate(${x} 0)"><path d="M0 720 V250 Q0 110 130 110 Q260 110 260 250 V720 Z" fill="url(#cel)"/><g stroke="#E9B44C" stroke-width="7" fill="none"><path d="M0 720 V250 Q0 110 130 110 Q260 110 260 250 V720 Z"/><path d="M130 110 V720 M0 300 H260 M0 510 H260" stroke-width="5"/></g></g>`;
  const garlanda = (x0, x1, y, cau, n) => { let s = `<path d="M${x0} ${y} Q${(x0 + x1) / 2} ${y + cau * 2} ${x1} ${y}" stroke="#6B4A14" stroke-width="3" fill="none"/>`; for (let i = 1; i < n; i++) { const t = i / n, x = x0 + (x1 - x0) * t, by = y + 4 * cau * t * (1 - t); s += `<g class="bombeta"><circle cx="${x.toFixed(0)}" cy="${(by + 10).toFixed(0)}" r="20" fill="#FFC766" opacity=".22"/><circle cx="${x.toFixed(0)}" cy="${(by + 10).toFixed(0)}" r="8" fill="#FFE2A0"/></g>`; } return s; };
  const sala = document.createElement("div");
  sala.id = "sala"; sala.setAttribute("aria-hidden", "true");
  sala.innerHTML = `
  <svg class="vista" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice">
    <defs>
      <linearGradient id="paret" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3A2230"/><stop offset=".45" stop-color="#1A1D45"/><stop offset="1" stop-color="#101A44"/></linearGradient>
      <linearGradient id="cel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#16286B"/><stop offset="1" stop-color="#5C86D6"/></linearGradient>
      <linearGradient id="terra" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C9B892"/><stop offset="1" stop-color="#6E5D55"/></linearGradient>
      <radialGradient id="calid" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFC766" stop-opacity=".42"/><stop offset="1" stop-color="#FFC766" stop-opacity="0"/></radialGradient>
      <clipPath id="vidres"><path d="M180 720 V250 Q180 110 310 110 Q440 110 440 250 V720 Z M560 720 V250 Q560 110 690 110 Q820 110 820 250 V720 Z M940 720 V250 Q940 110 1070 110 Q1200 110 1200 250 V720 Z M1320 720 V250 Q1320 110 1450 110 Q1580 110 1580 250 V720 Z"/></clipPath>
    </defs>
    <rect width="1600" height="900" fill="url(#paret)"/>
    ${[180, 560, 940, 1320].map(finestra).join("")}
    <g clip-path="url(#vidres)" fill="#FFFFFF"><g class="neu">${neu(34, 2, 4.5, .9)}</g><g class="neu b">${neu(44, 1.2, 2.6, .6)}</g></g>
    ${[60, 500, 880, 1260].map((x) => `<g><rect x="${x - 22}" y="60" width="44" height="670" fill="#2A1C33"/><rect x="${x - 22}" y="60" width="10" height="670" fill="#5A3A3A"/><rect x="${x - 34}" y="48" width="68" height="26" fill="#E9B44C"/><rect x="${x - 34}" y="704" width="68" height="28" fill="#B9832F"/></g>`).join("")}
    ${garlanda(-40, 500, 40, 60, 11)}${garlanda(500, 880, 40, 54, 9)}${garlanda(880, 1260, 40, 54, 9)}${garlanda(1260, 1680, 40, 58, 10)}
    <rect y="724" width="1600" height="176" fill="url(#terra)"/>
    <g opacity=".28" fill="#FFF6E6">${[180, 560, 940, 1320].map((x) => `<path d="M${x + 10} 728 H${x + 250} L${x + 290} 900 H${x - 30} Z"/>`).join("")}</g>
    <rect y="720" width="1600" height="8" fill="#E9B44C"/>
    <circle cx="250" cy="300" r="620" fill="url(#calid)"/>
  </svg>
  <div class="senyor"><svg viewBox="0 0 640 760">
    <defs>
      <linearGradient id="pell" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FFD2A6"/><stop offset=".6" stop-color="#EBAE82"/><stop offset="1" stop-color="#B98489"/></linearGradient>
      <linearGradient id="vellut" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#A3244A"/><stop offset=".55" stop-color="#7A1730"/><stop offset="1" stop-color="#4C1433"/></linearGradient>
    </defs>
    <path d="M0 760 C6 640 60 588 176 566 L464 566 C580 588 634 640 640 760 Z" fill="url(#vellut)"/>
    <path d="M232 560 L320 700 L408 560 Z" fill="#FFF6E6"/>
    <path d="M176 566 L232 548 L306 760 H220 Z" fill="#33102A"/><path d="M464 566 L408 548 L334 760 H420 Z" fill="#26102A"/>
    <path d="M320 622 L262 592 V654 Z M320 622 L378 592 V654 Z" fill="#14172E"/><rect x="306" y="606" width="28" height="32" rx="7" fill="#23284A"/>
    <ellipse cx="186" cy="372" rx="24" ry="38" fill="#EFB389"/><ellipse cx="454" cy="372" rx="24" ry="38" fill="#B98489"/>
    <path d="M200 290 C200 216 252 192 320 192 C388 192 440 216 440 290 L448 440 C466 470 470 520 446 556 C424 588 372 598 320 598 C268 598 216 588 194 556 C170 520 174 470 192 440 Z" fill="url(#pell)"/>
    <path d="M320 548 V582" stroke="#B9785C" stroke-width="7" stroke-linecap="round"/>
    <path d="M190 336 C176 236 228 160 326 158 C424 156 470 232 450 336 C444 288 430 262 410 246 C356 262 268 262 232 244 C208 264 196 292 190 336 Z" fill="#1B1D30"/>
    <path d="M262 170 C250 196 246 220 250 250 L276 253 C270 222 276 194 292 163 Z" fill="#F2F3FA"/>
    <g class="celles" fill="#1B1D30"><path d="M222 326 Q258 300 300 320 L298 336 Q260 320 226 342 Z"/><path d="M418 326 Q382 300 340 320 L342 336 Q380 320 414 342 Z"/></g>
    <ellipse cx="264" cy="370" rx="25" ry="22" fill="#FFFFFF"/><ellipse cx="376" cy="370" rx="25" ry="22" fill="#FFFFFF"/>
    <circle cx="260" cy="366" r="12" fill="#3A2416"/><circle cx="372" cy="366" r="12" fill="#3A2416"/><circle cx="256" cy="361" r="4" fill="#FFF"/><circle cx="368" cy="361" r="4" fill="#FFF"/>
    <path d="M320 366 C308 396 292 424 306 434 Q320 442 336 434" stroke="#B9785C" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path class="boca seria" d="M262 492 Q320 470 378 492" stroke="#7A2F2A" stroke-width="9" fill="none" stroke-linecap="round"/>
    <g class="boca riu"><path d="M244 468 Q320 494 396 468 Q386 532 320 534 Q254 532 244 468 Z" fill="#7A2330"/><path d="M252 474 Q320 497 388 474 L384 490 Q320 510 256 490 Z" fill="#FFFFFF"/></g>
    <g class="galtes" fill="#F0697A" opacity=".5"><ellipse cx="224" cy="432" rx="26" ry="16"/><ellipse cx="416" cy="432" rx="26" ry="16"/></g>
    <g class="volta"><g class="bot"><text class="num" x="320" y="128" text-anchor="middle">1</text></g></g>
  </svg></div>`;
  document.body.prepend(sala);
  const num = sala.querySelector(".num"), bot = sala.querySelector(".bot");

  // ---------- el comptador ----------
  const compte = document.createElement("div");
  compte.id = "compte"; compte.setAttribute("aria-live", "polite");
  compte.innerHTML = `<span class="k">People who love him</span><b>1</b><span class="sub">He thinks it means first place</span><div class="llums">${slabs.map(() => "<i></i>").join("")}</div>`;
  document.body.append(compte);
  const frases = ["He thinks it means first place", "Somebody mopped his floor", "The little girl waved at him", "He learned the cleaner's name", "He said thank you", "He fixed someone's bow tie", "He gave the shrimp back", "Eight! He stopped counting"];
  const pop = () => { to(420, 980, .11, .2); to(1320, 1310, .5, .06, .08); to(1980, 1970, .4, .03, .1); };
  let fets = 0;
  const suma = () => {
    fets++;
    num.textContent = compte.querySelector("b").textContent = fets + 1;
    compte.querySelector(".sub").textContent = frases[Math.min(fets, frases.length - 1)];
    compte.querySelectorAll(".llums i")[fets - 1]?.classList.add("on");
    [bot, compte].forEach((x) => { x.classList.remove("pop"); void x.getBoundingClientRect(); x.classList.add("pop"); });
    pop();
    if (fets === total) { sala.classList.add("content"); focs(); }
  };

  // ---------- els focs de Cap d'Any ----------
  function focs() {
    [0, .5, 1.1, 1.6, 2.3, 2.9].forEach((q) => { to(320, 1250, .42, .035, q); soroll(.7, .26, 1500, 120, q + .42); soroll(.5, .05, 7000, 3000, q + .6, "highpass"); });
    [523, 659, 784, 1047].forEach((f, i) => to(f, f, .7, .07, .4 + i * .14, "triangle"));
    vibra([40, 60, 40, 60, 90]);
    if (quieto) return;
    const c = document.createElement("canvas"); c.id = "focs"; c.setAttribute("aria-hidden", "true"); document.body.append(c);
    const d = Math.min(devicePixelRatio || 1, 2), W = c.width = innerWidth * d, H = c.height = innerHeight * d, x = c.getContext("2d");
    const colors = ["#FFD98A", "#FF7A93", "#8FB6FF", "#FFFFFF", "#F0BC55"], p = [];
    const esclat = (cx, cy, k) => { for (let i = 0; i < 74; i++) { const a = i / 74 * 6.283, v = (3 + Math.random() * 5.5) * d; p.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, m: 55 + Math.random() * 35, c: colors[(k + (i % 3 === 0 ? 1 : 0)) % 5] }); } };
    let f = 0, k = 0; const quan = [6, 36, 70, 100, 142, 178];
    const pas = () => {
      if (f === quan[k]) { esclat(W * (.16 + .68 * ((k * .37 + .1) % 1)), H * (.16 + .2 * ((k * .61) % 1)), k); k++; }
      x.clearRect(0, 0, W, H);
      for (const q of p) { if (q.t++ > q.m) continue; q.vx *= .965; q.vy = q.vy * .965 + .055 * d; const px = q.x, py = q.y; q.x += q.vx; q.y += q.vy; x.globalAlpha = Math.max(0, 1 - q.t / q.m); x.strokeStyle = q.c; x.lineWidth = 2.6 * d; x.lineCap = "round"; x.beginPath(); x.moveTo(px - q.vx, py - q.vy); x.lineTo(q.x, q.y); x.stroke(); }
      if (f++ < 280) requestAnimationFrame(pas); else c.remove();
    };
    requestAnimationFrame(pas);
  }

  // ---------- el vessament ----------
  const pal = `<svg class="pal" viewBox="0 0 150 300" aria-hidden="true"><path d="M76 214 L128 6" stroke="#6B4A14" stroke-width="13" stroke-linecap="round"/><path d="M76 214 L128 6" stroke="#C98F45" stroke-width="7" stroke-linecap="round"/><rect x="46" y="204" width="60" height="20" rx="8" fill="#2F6FB5"/><path d="M50 222 C34 250 20 276 14 292 C32 300 118 300 138 290 C130 268 116 244 102 222 Z" fill="#F3F0E6"/><path d="M58 226 L38 292 M72 226 L64 296 M84 226 L92 296 M96 226 L118 290" stroke="#B9B4A2" stroke-width="4" fill="none"/></svg>`;
  const pinta = (cv, k) => {
    const d = Math.min(devicePixelRatio || 1, 2), w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
    cv.width = w * d; cv.height = h * d; const x = cv.getContext("2d"); x.scale(d, d); llavor = 101 + k * 977;
    const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, "#F3ECE0"); g.addColorStop(1, "#D6CBBB"); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.lineCap = "round";
    for (let i = 0; i < 9; i++) { let px = atzar() * w, py = -10; x.strokeStyle = `rgba(120,104,120,${(.1 + atzar() * .18).toFixed(2)})`; x.lineWidth = 1 + atzar() * 2.4; x.beginPath(); x.moveTo(px, py); while (py < h + 10) { px += (atzar() - .42) * 70; py += 24 + atzar() * 40; x.lineTo(px, py); } x.stroke(); }
    x.strokeStyle = "rgba(107,74,20,.28)"; x.lineWidth = 2; x.beginPath(); x.moveTo(w / 2, 0); x.lineTo(w / 2, h); x.moveTo(0, h * .52); x.lineTo(w, h * .52); x.stroke();
    // el toll
    const cx = w * .5, cy = h * .4, R = Math.min(w * .44, h * .36), n = 22, pts = [];
    for (let i = 0; i < n; i++) { const a = i / n * 6.283, r = R * (.78 + atzar() * .34); pts.push([cx + Math.cos(a) * r * Math.min(1.5, w / h * 1.1), cy + Math.sin(a) * r * .86]); }
    const toll = (dx, dy) => { x.beginPath(); for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n], m = [(p[0] + q[0]) / 2 + dx, (p[1] + q[1]) / 2 + dy]; i ? x.quadraticCurveTo(p[0] + dx, p[1] + dy, m[0], m[1]) : x.moveTo(m[0], m[1]); } const p = pts[0], q = pts[1]; x.quadraticCurveTo(p[0] + dx, p[1] + dy, (p[0] + q[0]) / 2 + dx, (p[1] + q[1]) / 2 + dy); x.closePath(); };
    toll(3, 7); x.fillStyle = "rgba(90,64,30,.35)"; x.fill();
    toll(0, 0); const y = x.createLinearGradient(0, cy - R, 0, cy + R); y.addColorStop(0, "#F6CF74"); y.addColorStop(1, "#D99B33"); x.fillStyle = y; x.fill();
    x.save(); x.clip(); x.strokeStyle = "rgba(255,246,214,.85)"; x.lineWidth = 9; toll(4, 6); x.stroke();
    for (let i = 0; i < 90; i++) { x.beginPath(); x.arc(cx + (atzar() - .5) * R * 3, cy + (atzar() - .5) * R * 1.8, 1.5 + atzar() * 5, 0, 6.3); x.fillStyle = `rgba(255,250,228,${(.35 + atzar() * .5).toFixed(2)})`; x.fill(); }
    x.restore();
    for (let i = 0; i < 26; i++) { const a = atzar() * 6.283, r = R * (1.12 + atzar() * .5); x.beginPath(); x.arc(cx + Math.cos(a) * r * 1.3, cy + Math.sin(a) * r * .8, 2 + atzar() * 6, 0, 6.3); x.fillStyle = "#E8B24C"; x.fill(); }
    // la copa tombada
    const e = Math.min(1, w / 520); x.save(); x.translate(cx + R * .62, cy + R * .18); x.rotate(-1.92); x.scale(e, e);
    x.lineWidth = 5; x.strokeStyle = "#8B7F92"; x.fillStyle = "rgba(255,255,255,.55)";
    x.beginPath(); x.moveTo(-24, -118); x.quadraticCurveTo(-30, -26, 0, -12); x.quadraticCurveTo(30, -26, 24, -118); x.closePath(); x.fill(); x.stroke();
    x.beginPath(); x.moveTo(0, -12); x.lineTo(0, 62); x.moveTo(-28, 66); x.quadraticCurveTo(0, 54, 28, 66); x.stroke(); x.restore();
  };
  const dites = ["Number one! Of course I am.", "Mop it up, last place.", "It's not a race, mister.", "I came for the shrimp.", "Nobody calls me Danny.", "Nana?", "You missed a spot, number one."];
  const xof = (q = 0) => { soroll(.2, .3, 900, 2600, q, "bandpass"); soroll(.16, .16, 420, 1500, q + .05, "bandpass"); };

  slabs.forEach((pre, k) => {
    const box = document.createElement("div"); box.className = "pbox"; pre.before(box); box.append(pre);
    box.insertAdjacentHTML("beforeend", `<div class="tapa" data-nofly tabindex="0" role="button" aria-label="Mop up the champagne to read prompt ${k + 1}"><canvas class="vessa"></canvas>${pal}<div class="placa"><div class="frase">“${dites[k % dites.length]}”</div><div class="estat">Prompt ${k + 1} is under the champagne</div></div><button class="serveix" type="button">Mop it up</button></div>`);
    const tapa = box.querySelector(".tapa"), cv = box.querySelector(".vessa"), mop = box.querySelector(".pal");
    let fet = false, ant = null, llarg = 0;
    const refes = () => { if (!fet && !llarg) pinta(cv, k); };
    refes(); if (window.ResizeObserver) new ResizeObserver(refes).observe(tapa);
    const passa = (a, b, gruix) => { const x = cv.getContext("2d"); x.globalCompositeOperation = "destination-out"; x.lineCap = x.lineJoin = "round"; x.lineWidth = gruix; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); mop.style.transform = `translate(${b[0] - 38}px, ${b[1] - 138}px) rotate(${Math.max(-16, Math.min(16, (b[0] - a[0]) * .7))}deg)`; };
    const obre = () => {
      if (fet) return; fet = true;
      const fora = () => { box.classList.add("open"); box.closest(".slab")?.classList.add("passat"); };
      vibra([12, 90, 12, 90, 12, 90, 30]);
      if (quieto) { suma(); fora(); return; }
      tapa.classList.add("frega");
      const w = cv.clientWidth, h = cv.clientHeight, files = 5, g = h / files * 1.35, cami = [];
      for (let i = 0; i < files; i++) { const y = h * (i + .5) / files; cami.push(i % 2 ? [w + 10, y - 8] : [-10, y - 8], i % 2 ? [-10, y + 8] : [w + 10, y + 8]); }
      const trams = cami.length - 1, dur = 980, t0 = performance.now(); let p = cami[0]; for (let i = 0; i < files; i++) xof(i * .2);
      const punt = (t) => { const s = Math.min(trams - 1e-6, t * trams), i = Math.floor(s), f = s - i; return [cami[i][0] + (cami[i + 1][0] - cami[i][0]) * f, cami[i][1] + (cami[i + 1][1] - cami[i][1]) * f, i]; };
      let ti = 0;
      const pas = (ara) => { const t = Math.min(1, (ara - t0) / dur); for (; ti < t; ti = Math.min(t, ti + .01)) { const q = punt(ti); passa(p, q, g); p = q; if (ti === t) break; } passa(p, punt(t), g); if (t < 1) requestAnimationFrame(pas); };
      requestAnimationFrame(pas);
      setTimeout(suma, 1020); setTimeout(fora, 1120);
    };
    box.posa = obre;
    // també es pot fregar arrossegant
    const lloc = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * cv.clientWidth / r.width, (e.clientY - r.top) * cv.clientHeight / r.height]; };
    tapa.addEventListener("pointerdown", (e) => { if (!e.target.closest("button")) ant = lloc(e); });
    tapa.addEventListener("pointermove", (e) => {
      if (fet || !ant) return; const p = lloc(e), m = Math.hypot(p[0] - ant[0], p[1] - ant[1]); if (m < 5) return;
      if (!llarg) { tapa.classList.add("frega"); tapa.setPointerCapture?.(e.pointerId); }
      passa(ant, p, 74); const abans = llarg; llarg += m; if (Math.floor(llarg / 260) !== Math.floor(abans / 260)) xof(); ant = p;
      if (llarg > 1500) obre();
    });
    ["pointerup", "pointercancel"].forEach((t) => tapa.addEventListener(t, () => { ant = null; if (llarg && !fet) obre(); }));
    tapa.addEventListener("click", (e) => { e.stopPropagation(); obre(); });
    tapa.addEventListener("keydown", (e) => { if (e.target === tapa && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); e.stopPropagation(); obre(); } });
    ["touchstart", "touchmove", "mousedown", "wheel"].forEach((t) => tapa.addEventListener(t, (e) => e.stopPropagation(), { passive: true }));
    box.querySelector(".serveix").addEventListener("click", (e) => { e.stopPropagation(); obre(); });
  });

  // ---------- copiar: frega si cal ----------
  document.querySelectorAll(".cp[data-copy]").forEach((b) => b.addEventListener("click", () => {
    b.closest(".slab")?.querySelector(".pbox")?.posa();
  }));

  // ---------- regles: un brindis ----------
  const copa = `<svg class="copa" viewBox="0 0 70 130" aria-hidden="true"><path d="M14 6 Q10 66 35 74 Q60 66 56 6 Z" fill="#FFF6E6" opacity=".25"/><path d="M13 26 Q14 62 35 70 Q56 62 57 26 Z" fill="#F4C669"/><g fill="#FFF6E6"><circle cx="28" cy="50" r="2.6"/><circle cx="38" cy="40" r="2.2"/><circle cx="33" cy="32" r="1.8"/><circle cx="44" cy="52" r="2"/></g><path d="M14 6 Q10 66 35 74 Q60 66 56 6 Z M35 74 V116 M16 122 Q35 112 54 122" fill="none" stroke="#FFF6E6" stroke-width="4" stroke-linecap="round"/></svg>`;
  const clinc = () => { to(2637, 2630, 1, .13); to(5274, 5260, .5, .05); to(3951, 3940, .7, .05, .02); };
  document.querySelectorAll(".slab.rule").forEach((s) => {
    s.tabIndex = 0;
    s.insertAdjacentHTML("beforeend", `<span class="toc">Tap to raise a glass</span>${copa}`);
    const brinda = () => { clinc(); vibra(20); s.querySelector(".toc").textContent = "Happy New Year, sweetheart."; s.classList.remove("mirada"); void s.offsetWidth; s.classList.add("mirada"); };
    s.addEventListener("click", (e) => { if (!e.target.closest("a, button")) brinda(); });
    s.addEventListener("keydown", (e) => { if (e.key === "Enter") brinda(); });
  });
})();
