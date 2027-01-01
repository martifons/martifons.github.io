/* MOP (T38) — cada prompt és un cacau vessat al marbre: es frega i el vestíbul brilla més. Amb els onze, les claus. */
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
  let llavor = 38;
  const atzar = () => ((llavor = (llavor * 16807) % 2147483647) - 1) / 2147483646;
  const slabs = [...document.querySelectorAll(".slab .code")], total = slabs.length, mobil = innerWidth <= 760;

  // ---------- el cacau vessat i la brillantor ----------
  const formes = [
    "M-46 -8C-44 -34 -14 -42 6 -36C30 -40 50 -20 46 2C54 22 30 40 8 34C-12 46 -44 34 -42 12C-52 6 -50 -2 -46 -8Z",
    "M-40 -20C-26 -42 10 -40 24 -28C48 -26 54 2 40 16C36 40 4 42 -10 34C-38 38 -54 14 -44 0C-50 -8 -46 -14 -40 -20Z",
    "M-50 4C-52 -20 -24 -36 -4 -30C16 -46 48 -28 44 -6C56 12 38 34 18 30C2 44 -24 40 -32 26C-46 24 -52 14 -50 4Z",
  ];
  const nuvol = (x, y, g) => `<rect x="-7" y="-6" width="14" height="12" rx="4.500" transform="translate(${x} ${y}) rotate(${g})" fill="#FFF6E6" stroke="#D9BF9C" stroke-width="1.500"/>`;
  const taca = (k) => `<path d="${formes[k % 3]}" fill="#6B3E22" stroke="#4A2712" stroke-width="2.500"/><path d="M-30 -14C-22 -28 2 -30 16 -24" fill="none" stroke="#A06B43" stroke-width="5" stroke-linecap="round"/><circle cx="60" cy="-20" r="6" fill="#6B3E22"/><circle cx="-62" cy="22" r="5" fill="#6B3E22"/><circle cx="54" cy="36" r="4" fill="#6B3E22"/>${nuvol(-16, 6, 14)}${nuvol(8, -8, -22)}${nuvol(22, 14, 38)}`;
  const estel = (x, y, r, d) => `<g transform="translate(${x} ${y})"><path style="--d:${d}s" d="M0 ${-r}Q${r * .14} ${-r * .14} ${r} 0Q${r * .14} ${r * .14} 0 ${r}Q${-r * .14} ${r * .14} ${-r} 0Q${-r * .14} ${-r * .14} 0 ${-r}Z" fill="#FFFFFF" stroke="#F2C14E" stroke-width="1.500"/></g>`;
  const brill = `<g class="brill">${estel(-22, 6, 26, .5)}${estel(20, -14, 18, .68)}${estel(26, 22, 12, .84)}</g>`;

  // ---------- el vestíbul: el terra que es va netejant ----------
  const llocs = [[300, 318, 1], [180, 150, .6], [420, 205, .74], [560, 330, 1], [660, 140, .56], [800, 240, .8], [930, 345, 1], [1010, 165, .62], [1130, 255, .84], [1260, 150, .6], [1330, 330, 1]];
  const fuga = (xb, y) => 720 + (xb - 720) * (y + 110) / 500;
  let rajoles = "";
  const files = Array.from({ length: 9 }, (_, i) => 390 * Math.pow(i / 8, 1.55));
  for (let i = 0; i < 8; i++) for (let j = -14; j < 14; j++) {
    const a = 720 + j * 170, c = a + 170, y0 = files[i], y1 = files[i + 1];
    if (fuga(c, y1) < 0 || fuga(a, y1) > 1440) continue;
    rajoles += `<path d="M${fuga(a, y0).toFixed(1)} ${y0.toFixed(1)}L${fuga(c, y0).toFixed(1)} ${y0.toFixed(1)}L${fuga(c, y1).toFixed(1)} ${y1.toFixed(1)}L${fuga(a, y1).toFixed(1)} ${y1.toFixed(1)}Z" fill="${(i + j) & 1 ? "#F4EDE2" : "#93A7BD"}"/>`;
  }
  const clau = (cls, g) => `<g class="clau ${cls}"><g transform="rotate(${g} 75 34)"><circle cx="75" cy="52" r="13" fill="none" stroke="#F2C14E" stroke-width="7"/><path d="M75 65V112M75 98H89M75 110H92" fill="none" stroke="#F2C14E" stroke-width="7" stroke-linecap="round"/></g></g>`;
  const claus = `<circle cx="75" cy="22" r="15" fill="none" stroke="#C79B4B" stroke-width="5"/>${clau("a", 22)}${clau("b", -20)}`;
  const sala = document.createElement("div"); sala.id = "sala"; sala.setAttribute("aria-hidden", "true");
  sala.innerHTML = `<div class="paret"></div><div class="finestra esq"><i></i></div><div class="finestra dre"><i></i></div>
    <div class="terra"><svg viewBox="0 0 1440 390" preserveAspectRatio="xMidYMax slice">${rajoles}
      <path class="llum" d="M130 0H330L520 390H40ZM1110 0H1310L1400 390H920Z" fill="#FFE2A3"/><path class="brut" d="M0 0H1440V390H0Z" fill="#6E5B45"/>
      ${llocs.slice(0, total).map(([x, y, s], k) => `<g transform="translate(${x} ${y}) scale(${s} ${s * .56})"><g class="fin"><g class="taca">${taca(k)}</g>${brill}</g></g>`).join("")}
    </svg></div><div class="claus"><svg viewBox="0 0 150 130"><path d="M75 -40V8" stroke="#C79B4B" stroke-width="4"/>${claus}</svg></div>`;
  document.body.prepend(sala);
  const fins = [...sala.querySelectorAll(".fin")];

  // ---------- comptador ----------
  const frases = ["Eleven spills. One mop.", "“Just one kiss.”", "“I… don't know her.”", "She smiled anyway.", "“You missed a spot.”", "Someone's running. He has keys.", "“HER school?”", "One mop. Years of floors.", "“That's my mom!”", "“Funny. I don't know her.”", "One spill left.", "“The school is yours.”"];
  const compte = document.createElement("div"); compte.id = "compte"; compte.setAttribute("aria-live", "polite");
  compte.innerHTML = `<span class="k">Spills mopped</span><b>0/${total}</b><span class="sub">${frases[0]}</span><div class="llums" aria-hidden="true">${"<i></i>".repeat(total)}</div>`;
  document.body.append(compte);
  const b = compte.querySelector("b"), sub = compte.querySelector(".sub"), llums = [...compte.querySelectorAll(".llums i")];
  let fets = 0;
  const suma = (k) => {
    fets++; fins[k]?.classList.add("on"); llums[fets - 1]?.classList.add("on"); sala.style.setProperty("--net", (fets / total).toFixed(3));
    b.textContent = `${fets}/${total}`; sub.textContent = frases[Math.min(fets, frases.length - 1)];
    compte.classList.remove("pop"); void compte.offsetWidth; compte.classList.add("pop");
    [1047, 1568, 2093].forEach((f, i) => to(f, f, .36, .045, i * .07, "triangle"));
    if (fets === total) final();
  };

  // ---------- onze de onze: les claus i una pluja de petons ----------
  function final() {
    sala.classList.add("fi"); vibra([40, 90, 40, 90, 90]);
    [523, 659, 784, 1047, 1319].forEach((f, i) => to(f, f, .7, .06, .4 + i * .13, "triangle"));
    [0, .07, .16, .24, .36].forEach((q, i) => to(3100 - i * 170, 2700 - i * 120, .22, .03, 1.2 + q, "triangle"));
    setTimeout(() => { sub.textContent = "“Today, I bought the school.”"; }, quieto ? 1600 : 3200);
    if (quieto) return;
    const c = document.createElement("canvas"); c.id = "pluja"; c.setAttribute("aria-hidden", "true"); document.body.append(c);
    const d = Math.min(devicePixelRatio || 1, 2), W = c.width = innerWidth * d, H = c.height = innerHeight * d, x = c.getContext("2d"), tons = ["#B3201F", "#D8312F", "#E8504A", "#C42A55"];
    const p = Array.from({ length: mobil ? 34 : 68 }, () => ({ x: atzar() * W, y: -atzar() * H * 1.1 - 40, v: (1.8 + atzar() * 2.4) * d, s: (13 + atzar() * 12) * d, g: (atzar() - .5) * 1.1, o: atzar() * 6.3, c: tons[Math.floor(atzar() * 4)] }));
    let f = 0;
    const pas = () => {
      x.clearRect(0, 0, W, H); x.globalAlpha = f > 230 ? Math.max(0, 1 - (f - 230) / 50) : 1;
      p.forEach((q) => {
        q.y += q.v; q.x += Math.sin(q.o + f / 26) * 1.1 * d;
        const s = q.s; x.save(); x.translate(q.x, q.y); x.rotate(q.g + Math.sin(q.o + f / 30) * .18); x.fillStyle = q.c;
        x.beginPath(); x.moveTo(-s, 0); x.bezierCurveTo(-s * .62, -s * .58, -s * .22, -s * .66, 0, -s * .36); x.bezierCurveTo(s * .22, -s * .66, s * .62, -s * .58, s, 0); x.quadraticCurveTo(0, -s * .2, -s, 0); x.fill();
        x.beginPath(); x.moveTo(-s * .92, s * .1); x.quadraticCurveTo(0, -s * .04, s * .92, s * .1); x.bezierCurveTo(s * .5, s * .74, -s * .5, s * .74, -s * .92, s * .1); x.fill(); x.restore();
      });
      if (f++ < 280) requestAnimationFrame(pas); else c.remove();
    };
    requestAnimationFrame(pas);
  }

  // ---------- cada prompt, un cacau vessat al marbre ----------
  const dites = ["Not in that uniform!", "Who's the mop lady?", "Have a good day, miss.", "You missed a spot, mop lady.", "The school is yours.", "HER school?", "I started with one mop.", "That's my mom!", "Funny. I don't know her.", "Good. Let them look.", "Yeah. My mom."];
  const got = `<g class="got" transform="translate(-104 -30) rotate(-68)"><path d="M-17 -26H17L12 26H-12Z" fill="#FFFFFF" stroke="#A9B4C2" stroke-width="2.500"/><path d="M-15.500 -10H15.500L13 12H-13Z" fill="#8EC5E8"/><ellipse cy="-26" rx="17" ry="5" fill="#6B3E22" stroke="#A9B4C2" stroke-width="2.500"/></g>`;
  const mopa = `<g class="mopa"><path d="M4 -10L46 -142" stroke="#9A6A3F" stroke-width="7" stroke-linecap="round"/><path d="M-15 -14L21 -6L17 7L-20 -2Z" fill="#B3201F"/>${[-34, -24, -14, -4, 6, 16, 26].map((x, i) => `<path d="M${-14 + i * 5} ${-2 + i}Q${x - 2} ${14 + (i % 2) * 4} ${x} ${34 - Math.abs(i - 3) * 2}" fill="none" stroke="${i % 2 ? "#FFFDF8" : "#E6DDCF"}" stroke-width="9" stroke-linecap="round"/>`).join("")}</g>`;
  slabs.forEach((pre, k) => {
    const box = document.createElement("div"); box.className = "pbox"; pre.before(box); box.append(pre);
    box.insertAdjacentHTML("beforeend", `<div class="tapa" data-nofly><div class="dalt"><span>Spill ${k + 1} of ${total}</span><q>${dites[k % dites.length]}</q></div>
      <svg class="terreny" viewBox="-160 -84 320 176" aria-hidden="true"><g class="taca">${got}<g transform="scale(1.350 1.120)">${taca(k)}</g></g>${brill}${mopa}</svg>
      <button class="net" type="button" aria-label="Mop up spill ${k + 1} and show the prompt"><span aria-live="polite">Mop it up</span></button></div>`);
    const tapa = box.querySelector(".tapa"), text = box.querySelector(".net span");
    let fet = false;
    const obre = () => {
      if (fet) return; fet = true;
      const fora = () => { box.classList.add("open"); box.closest(".slab")?.classList.add("passat"); };
      if (quieto) { suma(k); fora(); return; }
      tapa.classList.add("fregant"); text.textContent = "Mind the wet floor."; vibra([20, 120, 20, 120, 20]);
      [0, .25, .5, .76].forEach((q, i) => { soroll(.24, .2, i % 2 ? 2300 : 900, i % 2 ? 900 : 2300, q, "bandpass"); to(880 + i * 70, 1250 + i * 60, .07, .012, q + .16); });
      setTimeout(() => { text.textContent = "Spotless."; suma(k); }, 1250); setTimeout(fora, 2050);
    };
    box.posa = obre;
    tapa.addEventListener("click", (e) => { e.stopPropagation(); obre(); });
    tapa.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") e.stopPropagation(); });
    ["touchstart", "touchmove", "mousedown", "wheel"].forEach((t) => tapa.addEventListener(t, (e) => e.stopPropagation(), { passive: true }));
  });

  // ---------- copiar: frega si cal ----------
  document.querySelectorAll(".cp[data-copy]").forEach((c) => c.addEventListener("click", () => { c.closest(".slab")?.querySelector(".pbox")?.posa(); }));

  // ---------- regles: les claus ----------
  document.querySelectorAll(".slab.rule").forEach((s) => {
    s.tabIndex = 0; s.insertAdjacentHTML("beforeend", `<span class="toc">Tap the keys</span><svg class="auric" viewBox="0 0 150 130" aria-hidden="true">${claus}</svg>`);
    const pica = () => {
      [0, .06, .13, .21, .3].forEach((q, i) => to(3200 - i * 190, 2800 - i * 150, .2, .035, q, "triangle")); vibra([15, 30, 15]);
      s.querySelector(".toc").textContent = "“The school is yours.”"; s.classList.remove("mirada"); void s.offsetWidth; s.classList.add("mirada");
    };
    s.addEventListener("click", (e) => { if (!e.target.closest("a, button")) pica(); });
    s.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target === s) pica(); });
  });
})();
