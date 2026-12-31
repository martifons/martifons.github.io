/* BEEP (T37) — prat al capvespre amb set joguines oblidades. Cada prompt el guarda una bestiola de píxels:
   se li dona sopar amb el botó del mig i s'obre. Amb les set, el prat s'omple de les que encara esperen. */
(() => {
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const vibra = (p) => { try { navigator.userActivation && navigator.userActivation.hasBeenActive && navigator.vibrate && navigator.vibrate(p); } catch {} };
  let ac = null;
  const to = (fr, dur, fort, quan = 0) => {
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      const t = ac.currentTime + quan, o = ac.createOscillator(), g = ac.createGain();
      o.type = "square"; o.frequency.setValueAtTime(fr, t);
      g.gain.setValueAtTime(fort, t); g.gain.setValueAtTime(fort, t + dur * .8); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur + .02);
    } catch {}
  };
  const beep = (quan = 0, fr = 2093) => { to(fr, .07, .028, quan); to(fr, .07, .028, quan + .11); };
  let llavor = 37;
  const atzar = () => ((llavor = (llavor * 16807) % 2147483647) - 1) / 2147483646;
  const slabs = [...document.querySelectorAll(".slab .code")], total = slabs.length, mobil = innerWidth <= 760;

  // ---------- la bestiola, píxel a píxel (16 × 14) ----------
  const dalt = ["..##........##..", ".#..#......#..#.", ".#...######...#.", "..#..........#..", ".#............#."];
  const baix = [".#............#.", "..#..........#..", "...##########...", "...##......##..."];
  const cares = {
    espera: ["#...##....##...#", "#...##....##...#", "#..............#", "#.oo...##...oo.#", "#.oo..#..#..oo.#"],
    dorm: ["#..............#", "#..###....###..#", "#..............#", "#.oo...##...oo.#", "#.oo..#..#..oo.#"],
    obre: ["#...##....##...#", "#...##....##...#", "#.....####.....#", "#.oo..#..#..oo.#", "#.oo..####..oo.#"],
    content: ["#....#....#....#", "#...#.#..#.#...#", "#..............#", "#.oo..#..#..oo.#", "#.oo...##...oo.#"],
  };
  const bols = {
    buit: ["...........", "#.........#", ".#.......#.", "..#######.."],
    ple: ["...ooooo...", "#ooooooooo#", ".#ooooooo#.", "..#######.."],
    mig: ["...........", "#..ooooo..#", ".#ooooooo#.", "..#######.."],
  };
  const COR = [".#.#.", "#####", "#####", ".###.", "..#.."];
  const punts = (files, x0 = 0, y0 = 0) => files.map((f, y) => [...f.matchAll(/#+|o+/g)].map((m) =>
    `<rect x="${x0 + m.index}" y="${y0 + y}" width="${m[0].length + .04}" height="1.04"${m[0][0] === "o" ? ' class="mig"' : ""}/>`).join("")).join("");
  const cara = (nom) => punts([...dalt, ...cares[nom], ...baix]);
  const quadres = () => Object.keys(cares).map((n) => `<g class="cara ${n}">${cara(n)}</g>`).join("");

  // ---------- el prat ----------
  const COLORS = ["#A9D3BC", "#F2D27A", "#EBA9B4", "#9CC7E4", "#F1EBDD", "#E08A72", "#BFB0E0"];
  const joguina = (c) => `<path d="M50 4C76 4 94 40 94 76C94 108 76 126 50 126C24 126 6 108 6 76C6 40 24 4 50 4Z" fill="${c}" stroke="#4A2B34" stroke-width="3"/><path d="M20 40C28 20 40 12 50 12" fill="none" stroke="#FFFFFF" stroke-opacity=".6" stroke-width="5" stroke-linecap="round"/>
    <path d="M50 4V-6" stroke="#8D8D93" stroke-width="5" stroke-dasharray="3 3"/><rect class="lcd" x="26" y="34" width="48" height="46" rx="5" stroke="#4A2B34" stroke-width="3"/><g class="mini" transform="translate(34 42) scale(2)">${cara("espera")}</g><g class="mini feliç" transform="translate(34 42) scale(2)">${cara("content")}</g>
    ${[32, 50, 68].map((x) => `<circle cx="${x}" cy="98" r="6" fill="#FFF3DC" stroke="#4A2B34" stroke-width="2"/>`).join("")}`;
  const llocs = [[4, 25, .9], [17, 34, .62], [29, 22, 1.02], [45, 37, .54], [62, 23, 1], [77, 35, .6], [89, 24, .92]];
  const prat = document.createElement("div"); prat.id = "prat"; prat.setAttribute("aria-hidden", "true");
  const herba = (n, h, c, s) => { let d = `M0 ${h}`; llavor = s; for (let i = 0; i < n; i++) { const x = (i / n) * 1440; d += `L${x.toFixed(0)} ${(h - 6).toFixed(0)}L${(x + 5 + atzar() * 10).toFixed(0)} ${(atzar() * h * .55).toFixed(0)}L${(x + 1440 / n).toFixed(0)} ${(h - 6).toFixed(0)}`; } return `<svg class="herba" viewBox="0 0 1440 ${h}" preserveAspectRatio="none"><path d="${d}L1440 ${h}Z" fill="${c}"/></svg>`; };
  prat.innerHTML = `<div class="cel"></div><div class="sol"></div><div class="terra"></div><canvas id="munio"></canvas>
    ${llocs.slice(0, total).map(([x, y, s], k) => `<div class="jog" style="left:${x}%;bottom:${y}%;--s:${s};z-index:${100 - y}"><svg viewBox="-4 -12 108 142">${joguina(COLORS[k % 7])}</svg></div>`).join("")}
    <div class="davant">${herba(150, 90, "#7A4420", 11)}${herba(120, 90, "#4E2A1C", 23)}</div>`;
  document.body.prepend(prat);
  const jogs = [...prat.querySelectorAll(".jog")];

  // ---------- comptador ----------
  const frases = ["Seven pets. Seven empty bowls.", "One down. It's still chewing.", "Slow down... there's more.", "Three are fed. Four are staring.", "You've got time now.", "Two bowls left.", "One left. It's been very patient.", "“They're all still waiting?”"];
  const compte = document.createElement("div"); compte.id = "compte"; compte.setAttribute("aria-live", "polite");
  compte.innerHTML = `<span class="k">Pets fed</span><b>0/${total}</b><span class="sub">${frases[0]}</span><div class="llums" aria-hidden="true">${`<svg viewBox="0 0 5 5">${punts(COR)}</svg>`.repeat(total)}</div>`;
  document.body.append(compte);
  const b = compte.querySelector("b"), sub = compte.querySelector(".sub"), llums = [...compte.querySelectorAll(".llums svg")];
  let fets = 0;
  const suma = (k) => {
    fets++; jogs[k]?.classList.add("on"); llums[fets - 1]?.classList.add("on");
    b.textContent = `${fets}/${total}`; sub.textContent = frases[Math.min(fets, frases.length - 1)];
    compte.classList.remove("pop"); void compte.offsetWidth; compte.classList.add("pop");
    [1047, 1319, 1568].forEach((f, i) => to(f, .09, .03, i * .1));
    if (fets === total) final();
  };

  // ---------- les set: el prat s'omple de les que encara esperen ----------
  function final() {
    prat.classList.add("fi"); vibra([40, 90, 40, 90, 90]);
    const c = prat.querySelector("#munio"), d = Math.min(devicePixelRatio || 1, 2), W = c.width = innerWidth * d, H = c.height = innerHeight * d, x = c.getContext("2d");
    const mapa = [...dalt, ...cares.espera, ...baix]; llavor = 370;
    const files = mobil ? 11 : 13, tots = [];
    for (let f = 0; f < files; f++) {
      const q = f / (files - 1), y = H * (.535 + .36 * q * q + .02 * q), px = Math.max(1, Math.round((.8 + 2.3 * q) * d * (mobil ? .62 : 1))), pas = px * 26;
      for (let i = 0; i * pas < W + pas; i++) tots.push({ x: i * pas - (f % 2) * pas * .5 + (atzar() - .5) * pas * .3, y, px, c: COLORS[Math.floor(atzar() * 7)], t: f * 7 + atzar() * 14 });
    }
    const pinta = (o) => {
      const { px } = o, X = Math.round(o.x), Y = Math.round(o.y);
      x.fillStyle = "rgba(60,26,30,.35)"; x.fillRect(X - px, Y + 14 * px, 18 * px, px);
      x.fillStyle = o.c; x.fillRect(X - 2 * px, Y - 2 * px, 20 * px, 16 * px);
      x.fillStyle = "#D9EDC4"; x.fillRect(X - px, Y - px, 18 * px, 15 * px); x.fillStyle = "#22301F";
      mapa.forEach((fila, r) => { for (let i = 0; i < 16; i++) if (fila[i] === "#") x.fillRect(X + i * px, Y + r * px, px, px); });
    };
    if (quieto) { tots.forEach(pinta); return; }
    let f = 0, i = 0; tots.sort((p, q) => p.t - q.t);
    const pas = () => { while (i < tots.length && tots[i].t <= f) pinta(tots[i++]); if (f % 13 === 0) beep(0, 1568 + (f % 39) * 14); f++; if (i < tots.length) requestAnimationFrame(pas); };
    setTimeout(() => requestAnimationFrame(pas), 700);
  }

  // ---------- cada prompt, una bestiola que té gana ----------
  const dites = ["Hey... little guy.", "Still waiting for dinner?", "I said I'd be right back.", "You don't have to beep anymore.", "Go on. It's yours.", "I've got time now.", "They're all still waiting?"];
  const respostes = ["Beep.", "Beep beep.", "...beep?", "BEEP."];
  slabs.forEach((pre, k) => {
    const box = document.createElement("div"); box.className = "pbox"; box.style.setProperty("--c", COLORS[k % 7]); pre.before(box); box.append(pre);
    box.insertAdjacentHTML("beforeend", `<div class="tapa espera" data-nofly><div class="dalt"><span>Pet ${k + 1} of ${total}</span><q>${dites[k % dites.length]}</q></div>
      <div class="vidre"><svg viewBox="0 0 48 22" aria-hidden="true"><g class="pet" ><g transform="translate(9 4)">${quadres()}</g></g><g transform="translate(29 14)">${Object.keys(bols).map((n) => `<g class="bol ${n}">${punts(bols[n])}</g>`).join("")}</g><g class="cor" transform="translate(32 3)">${punts(COR)}</g></svg><span class="diu" aria-live="polite">Beep.</span></div>
      <div class="botons"><button class="bt juga" type="button">Play</button><button class="bt menja" type="button" aria-label="Feed pet ${k + 1} and show the prompt">Feed it</button><button class="bt parla" type="button">Talk</button></div></div>`);
    const tapa = box.querySelector(".tapa"), diu = box.querySelector(".diu");
    let fet = false, n = 0;
    const estat = (s) => { tapa.className = `tapa ${s}`; };
    const obre = () => {
      if (fet) return; fet = true;
      const fora = () => { box.classList.add("open"); box.closest(".slab")?.classList.add("passat"); };
      if (quieto) { suma(k); fora(); return; }
      vibra([12, 90, 12, 90, 12]);
      const passos = [["obre ple", "Dinner?!"], ["espera mig", "Nom."], ["obre mig", "Nom nom."], ["content buit fi", "♥"]];
      passos.forEach(([s, t], i) => setTimeout(() => { estat(s); diu.textContent = t; to(i === 3 ? 1568 : 700 + i * 120, .06, .03); }, i * 330));
      setTimeout(() => suma(k), 1150); setTimeout(fora, 1950);
    };
    box.posa = obre;
    const anima = (cl) => { tapa.classList.remove("salta", "tomba"); void tapa.offsetWidth; tapa.classList.add(cl); };
    box.querySelector(".juga").addEventListener("click", (e) => { e.stopPropagation(); if (fet) return; anima("salta"); diu.textContent = "Too hungry to play."; beep(); });
    box.querySelector(".parla").addEventListener("click", (e) => { e.stopPropagation(); if (fet) return; anima("tomba"); diu.textContent = respostes[n++ % respostes.length]; beep(0, 1865 + n * 60); });
    box.querySelector(".menja").addEventListener("click", (e) => { e.stopPropagation(); obre(); });
    box.querySelector(".vidre").addEventListener("click", (e) => { e.stopPropagation(); obre(); });
    tapa.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") e.stopPropagation(); });
    ["touchstart", "touchmove", "mousedown", "wheel"].forEach((t) => tapa.addEventListener(t, (e) => e.stopPropagation(), { passive: true }));
  });

  // ---------- copiar: dona de menjar si cal ----------
  document.querySelectorAll(".cp[data-copy]").forEach((c) => c.addEventListener("click", () => { c.closest(".slab")?.querySelector(".pbox")?.posa(); }));

  // ---------- regles: la joguina respon ----------
  document.querySelectorAll(".slab.rule").forEach((s, k) => {
    s.tabIndex = 0; s.insertAdjacentHTML("beforeend", `<span class="toc">Press the toy</span><svg class="jogR" viewBox="-4 -12 108 142" aria-hidden="true">${joguina(COLORS[(k * 2) % 7])}</svg>`);
    const pica = () => { beep(); vibra([25, 40, 25]); s.querySelector(".toc").textContent = "Beep beep."; s.classList.remove("mirada"); void s.offsetWidth; s.classList.add("mirada"); };
    s.addEventListener("click", (e) => { if (!e.target.closest("a, button")) pica(); });
    s.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target === s) pica(); });
  });
})();
