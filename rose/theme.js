/* ROSE (T36) — vestidor verd salvia, setí blanc i vi. Cada prompt és una taca de vi: la iaia la cus
   i es fa rosa, i la rosa apareix a la faldilla del vestit de núvia del fons. Amb les nou, el vestit sencer. */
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
  let llavor = 36;
  const atzar = () => ((llavor = (llavor * 16807) % 2147483647) - 1) / 2147483646;
  const slabs = [...document.querySelectorAll(".slab .code")], total = slabs.length, mobil = innerWidth <= 760;


  // ---------- la rosa brodada i la taca ----------
  const fulla = (g) => `<g transform="rotate(${g})"><path class="pet fu" style="--d:.95s" d="M0 -26C15 -36 17 -56 0 -72C-17 -56 -15 -36 0 -26Z" fill="#2F6B4A" stroke="#7FB08C" stroke-width="1.6" stroke-dasharray="4 3"/></g>`;
  const corona = (n, r, rx, ry, color, fil, d, gir) => Array.from({ length: n }, (_, i) => `<g transform="rotate(${gir + (i * 360) / n})"><ellipse class="pet" style="--d:${(d + i * .05).toFixed(2)}s" cy="${-r}" rx="${rx}" ry="${ry}" fill="${color}" stroke="${fil}" stroke-width="1.8" stroke-dasharray="5 3"/></g>`).join("");
  const rosa = `${fulla(38)}${fulla(158)}${fulla(276)}${corona(6, 23, 18, 17, "#9E1029", "#D9536B", .1, 0)}${corona(5, 14, 14, 13, "#C3142E", "#F08A9A", .42, 20)}${corona(3, 6, 9, 8, "#E0314A", "#FFC2CB", .7, 45)}<path class="fil" pathLength="100" d="M0 0C5 -5 9 2 3 7C-5 12 -13 4 -9 -6C-4 -17 13 -15 17 -2C20 13 4 23 -10 18" fill="none" stroke="#FFD7DD" stroke-width="2.200" stroke-linecap="round"/>`;
  const formes = [
    "M-46 -8C-44 -34 -14 -42 6 -36C30 -40 50 -20 46 2C54 22 30 40 8 34C-12 46 -44 34 -42 12C-52 6 -50 -2 -46 -8Z",
    "M-40 -20C-26 -42 10 -40 24 -28C48 -26 54 2 40 16C36 40 4 42 -10 34C-38 38 -54 14 -44 0C-50 -8 -46 -14 -40 -20Z",
    "M-50 4C-52 -20 -24 -36 -4 -30C16 -46 48 -28 44 -6C56 12 38 34 18 30C2 44 -24 40 -32 26C-46 24 -52 14 -50 4Z",
  ];
  const taca = (k) => `<path d="${formes[k % 3]}" fill="#8E1230" fill-opacity=".82" stroke="#5E0A1F" stroke-opacity=".55" stroke-width="3"/><circle cx="60" cy="-22" r="6" fill="#8E1230" fill-opacity=".8"/><circle cx="-60" cy="24" r="4.500" fill="#8E1230" fill-opacity=".75"/><circle cx="52" cy="38" r="4" fill="#8E1230" fill-opacity=".75"/><path d="M-14 30q-3 26 1 38q4 5 6 -1q0 -18 5 -36z" fill="#8E1230" fill-opacity=".78"/>`;

  // ---------- el vestidor amb el vestit al mig ----------
  const llocs = [[196, 560, .92], [352, 492, .84], [500, 566, .96], [604, 440, .74], [724, 540, .98], [842, 436, .74], [948, 562, .96], [1096, 490, .84], [1246, 558, .92]];
  const plecs = [[640, 330], [664, 480], [690, 620], [716, 720], [744, 830], [770, 960], [798, 1110]].map(([a, b]) => `<path d="M${a} 236C${a + (b - a) * .16} 360 ${b - (b - a) * .3} 480 ${b} 640" fill="none" stroke="#C9C1C4" stroke-width="5" stroke-opacity=".5"/>`).join("");
  const sala = document.createElement("div"); sala.id = "sala"; sala.setAttribute("aria-hidden", "true");
  sala.innerHTML = `<div class="paret"></div><div class="finestra"><i></i></div><div class="mirall"></div>
    <div class="vestit"><svg viewBox="0 0 1440 640"><defs>
      <linearGradient id="seti" x1="0" x2="1"><stop offset="0" stop-color="#E4DCDD"/><stop offset=".22" stop-color="#FFFDFB"/><stop offset=".42" stop-color="#EFE8E7"/><stop offset=".6" stop-color="#FFFEFC"/><stop offset=".82" stop-color="#EDE5E5"/><stop offset="1" stop-color="#DCD2D5"/></linearGradient></defs>
      <path d="M700 0h40v26h-40z" fill="#C99A3B"/><path d="M640 38C668 18 772 18 800 38C812 92 790 150 786 214H654C650 150 628 92 640 38Z" fill="url(#seti)" stroke="#CFC5C8" stroke-width="3"/>
      <path d="M646 46C680 66 760 66 794 46" fill="none" stroke="#C99A3B" stroke-width="3" stroke-dasharray="7 6"/>${[78, 104, 130, 156, 182].map((y) => `<circle cx="720" cy="${y}" r="5" fill="#C99A3B"/>`).join("")}
      <path d="M654 206H786C840 330 1130 430 1392 640H48C310 430 600 330 654 206Z" fill="url(#seti)" stroke="#CFC5C8" stroke-width="3"/>${plecs}
      <path d="M650 200H790V222H650Z" fill="#C99A3B"/>
      <path class="tija" pathLength="100" d="M160 600C240 500 300 470 380 500C450 540 520 600 604 440C660 520 760 600 842 440C900 560 980 600 1096 490C1160 470 1210 520 1290 602" fill="none" stroke="#2F6B4A" stroke-width="5" stroke-linecap="round"/>
      ${llocs.slice(0, total).map(([x, y, s], k) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="fin"><g class="taca">${taca(k)}</g><g class="rosa">${rosa}</g></g></g>`).join("")}
    </svg></div>
    <div class="taula"><svg viewBox="0 0 260 300"><ellipse cx="130" cy="236" rx="126" ry="24" fill="#F1ECE6" stroke="#C9BDAF" stroke-width="3"/><path d="M118 254h24l12 46h-48z" fill="#C99A3B"/><g class="gerro"><path d="M112 60h36v44c0 26 44 44 44 86 0 32-26 46-62 46s-62-14-62-46c0-42 44-60 44-86z" fill="#F7FBFA" fill-opacity=".72" stroke="#A9BDB4" stroke-width="4"/><path d="M75 176h110c8 42-20 54-55 54s-63-12-55-54z" fill="#8E1230"/><ellipse cx="130" cy="176" rx="55" ry="9" fill="#B5203F"/><circle cx="130" cy="42" r="19" fill="#F7FBFA" stroke="#A9BDB4" stroke-width="4"/></g></svg></div>`;
  document.body.prepend(sala);
  const fins = [...sala.querySelectorAll(".fin")];

  // ---------- comptador ----------
  const frases = ["Nine stains. One grandma.", "“Hold still, dear.”", "Two roses. Nobody is crying now.", "“Grandma! That's worse!”", "It wasn't worse.", "Halfway across the skirt.", "The doors are opening.", "Someone knows that stitch.", "One stain left.", "“Homemade, dear. It shows.”"];
  const compte = document.createElement("div"); compte.id = "compte"; compte.setAttribute("aria-live", "polite");
  compte.innerHTML = `<span class="k">Roses sewn</span><b>0/${total}</b><span class="sub">${frases[0]}</span><div class="llums" aria-hidden="true">${"<i></i>".repeat(total)}</div>`;
  document.body.append(compte);
  const b = compte.querySelector("b"), sub = compte.querySelector(".sub"), llums = [...compte.querySelectorAll(".llums i")];
  let fets = 0;
  const suma = (k) => {
    fets++; fins[k]?.classList.add("on"); llums[fets - 1]?.classList.add("on");
    b.textContent = `${fets}/${total}`; sub.textContent = frases[Math.min(fets, frases.length - 1)];
    compte.classList.remove("pop"); void compte.offsetWidth; compte.classList.add("pop");
    [784, 988, 1175].forEach((f, i) => to(f, f, .42, .06, i * .09, "triangle"));
    if (fets === total) final();
  };

  // ---------- nou roses: el vestit sencer, pètals i un últim «Oops!» ----------
  function final() {
    sala.classList.add("fi"); vibra([40, 90, 40, 90, 90]);
    [523, 659, 784, 988, 1319].forEach((f, i) => to(f, f, .7, .06, .4 + i * .13, "triangle"));
    soroll(.7, .16, 900, 260, 2.5); to(420, 160, .5, .05, 2.500);
    setTimeout(() => { sub.textContent = "“Oops!”"; }, quieto ? 1200 : 2700);
    if (quieto) return;
    const c = document.createElement("canvas"); c.id = "pluja"; c.setAttribute("aria-hidden", "true"); document.body.append(c);
    const d = Math.min(devicePixelRatio || 1, 2), W = c.width = innerWidth * d, H = c.height = innerHeight * d, x = c.getContext("2d"), tons = ["#9E1029", "#C3142E", "#E0314A", "#F08A9A"];
    const p = Array.from({ length: mobil ? 44 : 86 }, () => ({ x: atzar() * W, y: -atzar() * H * 1.1 - 40, v: (1.8 + atzar() * 2.6) * d, s: (7 + atzar() * 8) * d, g: atzar() * 6.3, w: (atzar() - .5) * .08, o: atzar() * 6.3, c: tons[Math.floor(atzar() * 4)] }));
    let f = 0;
    const pas = () => {
      x.clearRect(0, 0, W, H); x.globalAlpha = f > 230 ? Math.max(0, 1 - (f - 230) / 50) : 1;
      p.forEach((q) => {
        q.y += q.v; q.x += Math.sin(q.o + f / 24) * 1.6 * d; q.g += q.w;
        x.save(); x.translate(q.x, q.y); x.rotate(q.g); x.scale(1, .55 + .45 * Math.abs(Math.sin(q.o + f / 18))); x.fillStyle = q.c;
        x.beginPath(); x.moveTo(0, q.s); x.bezierCurveTo(-q.s * 1.2, q.s * .3, -q.s * .8, -q.s, 0, -q.s * .7); x.bezierCurveTo(q.s * .8, -q.s, q.s * 1.2, q.s * .3, 0, q.s); x.fill(); x.restore();
      });
      if (f++ < 280) requestAnimationFrame(pas); else c.remove();
    };
    requestAnimationFrame(pas);
  }

  // ---------- cada prompt, una taca al setí ----------
  const dites = ["“Oops!”", "“Fifty thousand dollars.”", "“Grandma, it's ruined!”", "“Grandma! That's worse!”", "“Every stain becomes a rose.”", "“Look at that dress!”", "“Who made this dress?”", "“You made my dress?”", "“Then make me one like hers!”"];
  const agulla = `<g class="agulla"><path d="M0 0L64 -74" stroke="#7D868C" stroke-width="5" stroke-linecap="round"/><path d="M57 -66L62 -72" stroke="#FFFDFB" stroke-width="2" stroke-linecap="round"/><path d="M61 -71C96 -96 92 -30 124 -58" fill="none" stroke="#C3142E" stroke-width="2.500" stroke-linecap="round"/></g>`;
  slabs.forEach((pre, k) => {
    const box = document.createElement("div"); box.className = "pbox"; pre.before(box); box.append(pre);
    box.insertAdjacentHTML("beforeend", `<div class="tapa" data-nofly><div class="dalt"><span>Stain ${k + 1} of ${total}</span><q>${dites[k % dites.length].replace(/[“”]/g, "")}</q></div>
      <svg class="drap" viewBox="-160 -84 320 176" aria-hidden="true"><g class="taca">${taca(k)}</g><g class="rosa" transform="scale(1.120)">${rosa}</g>${agulla}</svg>
      <button class="cus" type="button" aria-label="Sew stain ${k + 1} into a rose and show the prompt"><span aria-live="polite">Let grandma fix it</span></button></div>`);
    const tapa = box.querySelector(".tapa"), text = box.querySelector(".cus span");
    let fet = false;
    const obre = () => {
      if (fet) return; fet = true;
      const fora = () => { box.classList.add("open"); box.closest(".slab")?.classList.add("passat"); };
      if (quieto) { suma(k); fora(); return; }
      tapa.classList.add("cosint"); text.textContent = "Hold still, dear."; vibra([12, 90, 12, 90, 12, 90, 12]);
      [0, .16, .32, .48, .64, .8, .96].forEach((q, i) => { soroll(.035, .22, 5200, 2600, q, "bandpass"); to(1500 + i * 90, 1300 + i * 90, .05, .025, q + .02); });
      setTimeout(() => { text.textContent = "There. A rose."; suma(k); }, 1250); setTimeout(fora, 2050);
    };
    box.posa = obre;
    tapa.addEventListener("click", (e) => { e.stopPropagation(); obre(); });
    tapa.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") e.stopPropagation(); });
    ["touchstart", "touchmove", "mousedown", "wheel"].forEach((t) => tapa.addEventListener(t, (e) => e.stopPropagation(), { passive: true }));
  });

  // ---------- copiar: cus la taca si cal ----------
  document.querySelectorAll(".cp[data-copy]").forEach((c) => c.addEventListener("click", () => { c.closest(".slab")?.querySelector(".pbox")?.posa(); }));

  // ---------- regles: la garrafa de la sogra ----------
  const gerro = `<svg class="auric" viewBox="0 0 150 130" aria-hidden="true"><path class="raig" d="M34 50C22 66 22 92 24 122" fill="none" stroke="#B5203F" stroke-width="8" stroke-linecap="round" pathLength="100"/><g class="mango"><path d="M78 18h22v26c0 14 26 22 26 48 0 20-15 28-37 28s-37-8-37-28c0-26 26-34 26-48z" fill="#F7FBFA" fill-opacity=".28" stroke="#F1DFE2" stroke-width="3.500"/><path d="M57 84h64c4 24-10 30-32 30s-36-6-32-30z" fill="#B5203F"/><circle cx="89" cy="9" r="8" fill="#F1DFE2"/></g></svg>`;
  document.querySelectorAll(".slab.rule").forEach((s) => {
    s.tabIndex = 0; s.insertAdjacentHTML("beforeend", `<span class="toc">Tap the wine</span>${gerro}`);
    const pica = () => {
      [0, .12, .24, .36].forEach((q, i) => to(260 - i * 26, 150 - i * 14, .12, .09, q)); soroll(.6, .16, 1000, 320, .05); vibra([25, 40, 25]);
      s.querySelector(".toc").textContent = "“Oops!”"; s.classList.remove("mirada"); void s.offsetWidth; s.classList.add("mirada");
    };
    s.addEventListener("click", (e) => { if (!e.target.closest("a, button")) pica(); });
    s.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target === s) pica(); });
  });
})();
