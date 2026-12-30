/* CALL (T35) — nit de Cap d'Any. Cada prompt és una trucada entrant: es contesta, sona la frase
   i s'encén una finestra de la casa gran. Amb les deu, arriba la limusina. */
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
  let llavor = 35;
  const atzar = () => ((llavor = (llavor * 16807) % 2147483647) - 1) / 2147483646;
  const slabs = [...document.querySelectorAll(".slab .code")], total = slabs.length, mobil = innerWidth <= 760;

  // ---------- la casa gran, a les fosques ----------
  const on = [[118, 262], [278, 262], [118, 404], [278, 404], [504, 236, 176], [934, 236, 176], [1158, 262], [1318, 262], [1158, 404], [1318, 404]];
  const finestra = ([x, y, h = 104]) => `<g class="fin"><ellipse class="halo" cx="${x + 32}" cy="${y + h / 2}" rx="86" ry="${h * .95}" fill="url(#hal)"/><path d="M${x - 7} ${y + h + 6} V${y + 26} Q${x - 7} ${y - 8} ${x + 32} ${y - 8} Q${x + 71} ${y - 8} ${x + 71} ${y + 26} V${y + h + 6}Z" fill="#C9C3BE"/><path class="vidre" d="M${x} ${y + h} V${y + 28} Q${x} ${y} ${x + 32} ${y} Q${x + 64} ${y} ${x + 64} ${y + 28} V${y + h}Z"/><path d="M${x + 32} ${y} V${y + h} M${x} ${y + h * .36} H${x + 64} M${x} ${y + h * .68} H${x + 64}" stroke="#8F8A88" stroke-width="4"/><path d="M${x - 12} ${y + h + 4} h88 v9 h-88Z" fill="#F4F8FF"/></g>`;
  const avet = (x, k) => `<g transform="translate(${x} 540) scale(${k})"><rect x="-9" y="-26" width="18" height="28" fill="#3B2A22"/>${[[0, 86, 92], [58, 72, 84], [112, 54, 76]].map(([y, w, h]) => `<path d="M${-w} ${-22 - y} L0 ${-22 - y - h} L${w} ${-22 - y}Z" fill="#17382F"/><path d="M${-w * .5} ${-22 - y - h * .5} L0 ${-22 - y - h} L${w * .5} ${-22 - y - h * .5} Q${w * .25} ${-14 - y - h * .5} 0 ${-24 - y - h * .5} Q${-w * .25} ${-10 - y - h * .5} ${-w * .5} ${-22 - y - h * .5}Z" fill="#EAF1FF"/>`).join("")}</g>`;
  const ala = (x) => `<path d="M${x} 232 H${x + 420} V540 H${x}Z" fill="url(#paret)"/><path d="M${x - 22} 236 L${x + 52} 128 H${x + 368} L${x + 442} 236Z" fill="#2B3352"/>`;
  const neu = (x) => `<path class="neu" d="M${x - 24} 232 L${x + 50} 122 H${x + 370} L${x + 444} 232 Q${x + 380} 206 ${x + 330} 222 T${x + 210} 214 T${x + 90} 220 T${x - 24} 232Z" fill="#F4F8FF"/>`;
  const casa = `<svg viewBox="0 0 1500 570" aria-hidden="true"><defs><linearGradient id="paret" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7F7C95"/><stop offset="1" stop-color="#55557A"/></linearGradient><linearGradient id="calid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE9AE"/><stop offset="1" stop-color="#FFB547"/></linearGradient><radialGradient id="hal"><stop offset="0" stop-color="#FFD27A" stop-opacity=".62"/><stop offset="1" stop-color="#FFD27A" stop-opacity="0"/></radialGradient></defs>
    ${[196, 1240].map((x) => `<path d="M${x} 134 v-66 h54 v66Z" fill="#4A4A6C"/><path d="M${x - 6} 74 v-14 q33 -12 66 0 v14Z" fill="#F4F8FF"/>`).join("")}
    ${ala(24)}${ala(1056)}<path d="M430 172 H1070 V540 H430Z" fill="url(#paret)"/><path d="M406 178 L496 46 H1004 L1094 178Z" fill="#2B3352"/>${neu(24)}${neu(1056)}
    <path class="neu" d="M404 174 L494 40 H1006 L1096 174 Q1040 146 980 162 T840 152 T700 162 T560 150 T404 174Z" fill="#F4F8FF"/>
    <path d="M610 182 L750 92 L890 182Z" fill="#A6A2B4"/><path d="M640 174 L750 104 L860 174Z" fill="#6A6888"/><rect x="604" y="180" width="292" height="16" fill="#C9C3BE"/>
    ${[622, 686, 792, 856].map((x) => `<rect x="${x}" y="196" width="24" height="330" fill="#D4CFCB"/><rect x="${x + 15}" y="196" width="9" height="330" fill="#A9A5B0"/><rect x="${x - 6}" y="518" width="36" height="22" fill="#D4CFCB"/>`).join("")}
    <path d="M722 540 V390 Q722 356 750 356 Q778 356 778 390 V540Z" fill="#7A2231"/><circle cx="750" cy="420" r="19" fill="none" stroke="#2E7A4E" stroke-width="9"/><circle cx="750" cy="439" r="5" fill="#E8483C"/><circle cx="770" cy="470" r="3.5" fill="#FFD27A"/>
    ${on.map(finestra).join("")}${avet(20, 1)}${avet(468, .62)}${avet(1034, .62)}${avet(1482, 1.08)}<path d="M-40 548 Q400 526 750 540 T1540 546 V580 H-40Z" fill="#DCE7FF"/></svg>`;
  const cotxe = `<svg viewBox="0 0 660 190" aria-hidden="true"><defs><linearGradient id="far" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#FFE9AE" stop-opacity=".85"/><stop offset="1" stop-color="#FFE9AE" stop-opacity="0"/></linearGradient></defs><path d="M96 104 L-60 74 V186 L96 122Z" fill="url(#far)"/><ellipse cx="370" cy="176" rx="280" ry="10" fill="rgba(5,10,35,.4)"/>
    <path d="M92 142 Q86 100 118 94 L226 84 L262 36 Q268 28 282 28 H560 Q590 28 598 52 L612 92 Q640 100 638 142Z" fill="#12131C"/><path d="M122 96 L226 86 M262 38 H584" stroke="#4A4D63" stroke-width="4" stroke-linecap="round"/>
    ${[[250, 84, 276, 42, 332], [342, 84, 342, 42, 424], [434, 84, 434, 42, 516]].map(([a, b, c, d, e]) => `<path d="M${a} ${b} L${c} ${d} H${e} V${b}Z" fill="#FFD27A"/>`).join("")}<path d="M526 84 V42 H562 Q580 42 586 58 L594 84Z" fill="#FFD27A"/><path d="M476 84 V66 Q476 52 490 52 Q504 52 504 66 V84Z" fill="#8A5A2B"/><circle cx="490" cy="50" r="7" fill="#F4F2EE"/>
    <path d="M92 118 H638" stroke="#C9A24A" stroke-width="3"/><circle cx="104" cy="112" r="13" fill="#FFF3CF" stroke="#C9A24A" stroke-width="4"/><path d="M82 142 h14 v8 h-14Z M634 136 h16 v10 h-16Z" fill="#8F93A8"/>
    ${[186, 556].map((x) => `<circle cx="${x}" cy="146" r="32" fill="#0A0A10"/><circle cx="${x}" cy="146" r="19" fill="#F4F2EE"/><circle cx="${x}" cy="146" r="8" fill="#8F93A8"/>`).join("")}</svg>`;
  const sala = document.createElement("div"); sala.id = "sala"; sala.setAttribute("aria-hidden", "true");
  sala.innerHTML = `<div class="lluna"></div><div class="neva a"></div><div class="casa">${casa}</div><div class="cotxe">${cotxe}</div><div class="neva b"></div>`;
  document.body.prepend(sala);
  const fins = [...sala.querySelectorAll(".fin")];

  // ---------- qui truca ----------
  const ulls = (c, y = 62, d = 11) => [60 - d, 60 + d].map((x) => `<ellipse cx="${x}" cy="${y}" rx="7" ry="8.5" fill="#fff"/><circle cx="${x + 1}" cy="${y + 1}" r="4.6" fill="${c}"/><circle cx="${x + 2.6}" cy="${y - 1}" r="1.5" fill="#fff"/>`).join("");
  const nas = (c, y = 73) => `<ellipse cx="60" cy="${y}" rx="5" ry="4" fill="${c}"/>`;
  const boca = (y = 83, c = "#8E3B34") => `<path d="M51 ${y} Q60 ${y + 7} 69 ${y}" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round"/>`;
  const cares = {
    emma: `<path d="M27 62 Q22 14 60 14 Q98 14 93 62 L90 96 H30Z" fill="#4A2A18"/><path d="M18 122 Q24 98 60 98 Q96 98 102 122Z" fill="#2E6B45"/><path d="M44 98 Q60 110 76 98 L72 92 H48Z" fill="#fff"/><ellipse cx="60" cy="64" rx="27" ry="31" fill="#F3C4A0"/><path d="M32 58 Q36 28 60 30 Q50 44 32 58Z M60 30 Q84 28 88 58 Q70 46 60 30Z" fill="#5A351F"/>${[70, 82, 94, 106].map((y, i) => `<ellipse cx="${92 + (i % 2) * 3}" cy="${y}" rx="9" ry="8" fill="${i % 2 ? "#4A2A18" : "#5A351F"}"/>`).join("")}${ulls("#5A351F")}${nas("#E5A681")}${boca()}`,
    iaia: `<circle cx="60" cy="15" r="14" fill="#F3F1EC"/><path d="M28 66 Q24 24 60 24 Q96 24 92 66Z" fill="#F3F1EC"/><path d="M14 122 Q22 98 60 98 Q98 98 106 122Z" fill="#B27A35"/><path d="M34 100 Q60 116 86 100 L82 90 H38Z" fill="#6F8FB0"/><ellipse cx="60" cy="68" rx="29" ry="29" fill="#F1BF9E"/><path d="M33 56 Q44 34 60 38 Q76 34 87 56 Q74 46 60 47 Q46 46 33 56Z" fill="#F3F1EC"/>${ulls("#4D6E93", 64, 13)}<g fill="none" stroke="#5B3420" stroke-width="3.6"><circle cx="47" cy="64" r="12"/><circle cx="73" cy="64" r="12"/><path d="M59 64 h2"/></g>${nas("#E09A7C", 77)}${boca(86)}`,
    victoria: `<ellipse cx="60" cy="14" rx="20" ry="17" fill="#E4E0E4"/><path d="M34 56 Q30 22 60 22 Q90 22 86 56Z" fill="#E4E0E4"/><path d="M20 122 Q28 100 60 100 Q92 100 100 122Z" fill="#8E1730"/><rect x="51" y="86" width="18" height="20" fill="#EBC3AC"/><path d="M42 104 Q60 118 78 104" fill="none" stroke="#DCE7FF" stroke-width="6" stroke-dasharray="3 3"/><path d="M36 58 Q36 34 60 34 Q84 34 84 58 Q82 84 60 96 Q38 84 36 58Z" fill="#F1CDB7"/>${ulls("#4B6E8A", 58)}<path d="M40 47 L54 50 M80 47 L66 50" stroke="#8B7F86" stroke-width="3" stroke-linecap="round"/>${nas("#E0AE95", 70)}<path d="M52 80 Q56 76 60 78 Q64 76 68 80 Q60 88 52 80Z" fill="#B3121F"/><circle cx="33" cy="72" r="3" fill="#DCE7FF"/><circle cx="87" cy="72" r="3" fill="#DCE7FF"/>`,
    daniel: `<path d="M16 122 Q24 98 60 98 Q96 98 104 122Z" fill="#18233F"/><path d="M48 98 L60 122 L72 98Z" fill="#fff"/><path d="M60 104 L48 98 V111Z M60 104 L72 98 V111Z" fill="#10172C"/><ellipse cx="32" cy="66" rx="6" ry="9" fill="#EDB996"/><ellipse cx="88" cy="66" rx="6" ry="9" fill="#EDB996"/><ellipse cx="60" cy="64" rx="27" ry="31" fill="#F3C4A0"/><path d="M32 56 Q26 18 62 18 Q96 16 88 56 Q84 40 66 40 Q44 42 32 56Z" fill="#B98448"/>${ulls("#3E6B5A")}<path d="M41 50 L53 47 M79 50 L67 47" stroke="#8A5E2F" stroke-width="3.4" stroke-linecap="round"/>${nas("#E5A681")}<path d="M52 86 Q60 80 68 86" fill="none" stroke="#8E3B34" stroke-width="3" stroke-linecap="round"/>`,
    richard: `<path d="M8 122 Q18 94 60 94 Q102 94 112 122Z" fill="#14151D"/><path d="M42 94 L60 122 L78 94Z" fill="#fff"/><path d="M60 102 L45 95 V110Z M60 102 L75 95 V110Z" fill="#8E1730"/><ellipse cx="25" cy="64" rx="7" ry="10" fill="#E8A889"/><ellipse cx="95" cy="64" rx="7" ry="10" fill="#E8A889"/><path d="M27 58 Q26 26 60 26 Q94 26 93 58 Q96 96 60 96 Q24 96 27 58Z" fill="#F1B797"/><path d="M27 60 Q23 44 33 38 L34 58Z M93 60 Q97 44 87 38 L86 58Z" fill="#8F8A88"/>${ulls("#4A3A2C", 58)}<path d="M40 47 L53 45 M80 47 L67 45" stroke="#6B6664" stroke-width="4" stroke-linecap="round"/>${nas("#E08E73", 71)}<path d="M60 76 Q48 72 38 84 Q50 88 60 81 Q70 88 82 84 Q72 72 60 76Z" fill="#6B6664"/>`,
    xofer: `<path d="M14 122 Q22 98 60 98 Q98 98 106 122Z" fill="#30333F"/><path d="M50 98 L60 116 L70 98Z" fill="#fff"/><ellipse cx="60" cy="68" rx="26" ry="30" fill="#F0BE9D"/><path d="M34 58 Q32 74 37 80 L38 58Z M86 58 Q88 74 83 80 L82 58Z" fill="#B9B6B4"/><path d="M26 34 Q60 6 94 34 L90 50 H30Z" fill="#3A3E4D"/><path d="M28 48 H92 Q96 58 84 58 Q60 50 36 58 Q24 58 28 48Z" fill="#171922"/><circle cx="60" cy="38" r="6" fill="#C9A24A"/>${ulls("#4D6E93", 67)}${nas("#E09A7C", 78)}<path d="M60 82 Q50 79 42 88 Q52 92 60 87 Q68 92 78 88 Q70 79 60 82Z" fill="#B9B6B4"/>`,
  };
  const gent = { emma: ["Emma", "#2F7D55"], iaia: ["Grandma", "#4377B4"], victoria: ["Victoria", "#A3243B"], daniel: ["Daniel", "#3B55A8"], richard: ["Richard", "#8A3B2A"], xofer: ["The chauffeur", "#5B6477"] };
  const trucades = [
    ["emma", "from the hallway", "“Whatever I ask you, say no.”"], ["iaia", "kitchen phone", "“Whatever you ask, I say no. Got it, dear.”"],
    ["victoria", "head of the table", "“Sign it over, or there's no wedding.”"], ["emma", "on speaker", "“Grandma, can I give them your house?”"],
    ["richard", "still laughing", "“By bus!”"], ["xofer", "car phone", "“The big one, madam.”"], ["richard", "not laughing", "“Victoria... that's our landlady.”"],
    ["iaia", "in the big one", "“Keys, please.”"], ["victoria", "bus stop", "“Seven?”"], ["daniel", "running after the car", "“Emma, wait! Marry me!”"],
  ];

  // ---------- el comptador de finestres ----------
  const compte = document.createElement("div");
  compte.id = "compte"; compte.setAttribute("aria-live", "polite");
  compte.innerHTML = `<span class="k">Windows lit</span><b>0/${total}</b><span class="sub">The big house is dark</span><div class="llums">${slabs.map(() => "<i></i>").join("")}</div>`;
  document.body.append(compte);
  const frases = ["The big house is dark", "Someone is whispering", "Grandma is on the line", "There's a paper on the table", "You're on speaker, dear", "They're laughing at the bus", "Is that a limousine?", "He spilled his champagne", "The keys changed hands", "The bus comes at seven", "Every window is hers, dear"];
  let fets = 0;
  const suma = (k) => {
    fets++; fins[k]?.classList.add("on");
    compte.querySelector("b").textContent = `${fets}/${total}`;
    compte.querySelector(".sub").textContent = fets === total ? frases[frases.length - 1] : frases[Math.min(fets, frases.length - 2)];
    compte.querySelectorAll(".llums i")[fets - 1]?.classList.add("on");
    compte.classList.remove("pop"); void compte.offsetWidth; compte.classList.add("pop");
    [1047, 1319, 1568].forEach((f, i) => to(f, f, .3, .045, i * .06, "triangle"));
    if (fets === total) final();
  };

  // ---------- final: s'encén tot, cau la neu de la teulada i arriba la limusina ----------
  function final() {
    sala.classList.add("fi"); vibra([40, 90, 40, 90, 90]);
    soroll(1.5, .16, 90, 260); soroll(.5, .2, 700, 120, 1.1); to(392, 392, .5, .05, 1.7, "square"); to(494, 494, .5, .04, 1.7, "square");
    [523, 659, 784, 1047, 1319].forEach((f, i) => to(f, f, .6, .06, 2.3 + i * .12, "triangle"));
    if (quieto) return;
    const c = document.createElement("canvas"); c.id = "pluja"; c.setAttribute("aria-hidden", "true"); document.body.append(c);
    const d = Math.min(devicePixelRatio || 1, 2), W = c.width = innerWidth * d, H = c.height = innerHeight * d, x = c.getContext("2d");
    const p = Array.from({ length: mobil ? 46 : 90 }, (_, i) => ({ clau: i % 3 === 0, x: atzar() * W, y: -atzar() * H * 1.1 - 40, v: (2 + atzar() * 3) * d, s: (i % 3 ? 3 + atzar() * 5 : 11 + atzar() * 8) * d, g: atzar() * 6.3, w: (atzar() - .5) * .12, o: atzar() * 6.3 }));
    let f = 0;
    const pas = () => {
      x.clearRect(0, 0, W, H); x.globalAlpha = f > 230 ? Math.max(0, 1 - (f - 230) / 50) : 1;
      p.forEach((q) => {
        q.y += q.v * (q.clau ? 1.5 : 1); q.x += Math.sin(q.o + f / 26) * 1.1 * d; q.g += q.w;
        x.save(); x.translate(q.x, q.y); x.rotate(q.g);
        if (q.clau) { x.strokeStyle = x.fillStyle = "#FFD27A"; x.lineWidth = q.s * .24; x.beginPath(); x.arc(0, -q.s * .6, q.s * .46, 0, 6.3); x.stroke(); x.fillRect(-q.s * .12, -q.s * .16, q.s * .24, q.s * 1.4); x.fillRect(0, q.s * .8, q.s * .46, q.s * .18); x.fillRect(0, q.s * .44, q.s * .36, q.s * .18); }
        else { x.fillStyle = "#FFFFFF"; x.beginPath(); x.arc(0, 0, q.s, 0, 6.3); x.fill(); }
        x.restore();
      });
      if (f++ < 280) requestAnimationFrame(pas); else c.remove();
    };
    requestAnimationFrame(pas);
  }

  // ---------- cada prompt, una trucada entrant ----------
  const tel = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 2.8 9.4 3l1.3 4.4-2.2 1.9a13 13 0 0 0 6.2 6.2l1.9-2.2 4.4 1.3.2 2.8c0 2-1.8 3.8-3.9 3.6A16.4 16.4 0 0 1 3 6.7C2.800 4.600 4.600 2.800 6.600 2.800Z" fill="currentColor"/></svg>`;
  slabs.forEach((pre, k) => {
    const [qui, on2, frase] = trucades[k % trucades.length], [nom, color] = gent[qui];
    const box = document.createElement("div"); box.className = "pbox"; pre.before(box); box.append(pre);
    box.insertAdjacentHTML("beforeend", `<div class="tapa" data-nofly style="--c:${color}"><div class="dalt"><span>Call ${k + 1} of ${total}</span><i></i></div>
      <div class="qui"><div class="foto"><div class="cara"><svg viewBox="0 0 120 120" aria-hidden="true">${cares[qui]}</svg></div></div><div class="text"><b class="nom">${nom}</b><span class="estat" aria-live="polite">incoming call · ${on2}</span><span class="frase" hidden>${frase}</span></div></div>
      <div class="baix"><div class="llisca"><button class="bola" type="button" aria-label="Answer the call from ${nom}">${tel}</button><span>slide to answer</span></div><button class="penja" type="button">${tel}<span>Decline</span></button><div class="ona" aria-hidden="true">${Array.from({ length: 22 }, (_, i) => `<i style="--n:${i}"></i>`).join("")}</div></div></div>`);
    const tapa = box.querySelector(".tapa"), bola = box.querySelector(".bola"), llisca = box.querySelector(".llisca"), estat = box.querySelector(".estat"), dita = box.querySelector(".frase");
    let fet = false, de = null, x = 0, mogut = false, no = 0;
    const posa = (v) => { x = Math.max(0, Math.min(llisca.clientWidth - bola.offsetWidth - 10, v)); bola.style.transform = `translateX(${x}px)`; };
    const obre = () => {
      if (fet) return; fet = true; clearTimeout(no); tapa.classList.remove("no", "tira");
      const fora = () => { box.classList.add("open"); box.closest(".slab")?.classList.add("passat"); };
      if (quieto) { suma(k); fora(); return; }
      posa(9999); soroll(.05, .3, 2600, 900, 0, "bandpass"); to(620, 620, .09, .05, .05); to(880, 880, .13, .05, .15); vibra([20, 40, 20]);
      setTimeout(() => { tapa.classList.add("parla"); estat.textContent = "0:01 · speaker on"; dita.hidden = false; }, 180);
      setTimeout(() => { estat.textContent = "0:02 · speaker on"; }, 1080);
      setTimeout(() => suma(k), 1250); setTimeout(fora, 1950);
    };
    box.posa = obre;
    // penjar no serveix de res: la iaia no hi està d'acord
    const penja = () => {
      if (fet) return; clearTimeout(no); tapa.classList.remove("no"); void tapa.offsetWidth; tapa.classList.add("no");
      estat.textContent = "“Absolutely not. Get your coat.”"; to(300, 190, .22, .08, 0, "square"); to(240, 150, .3, .08, .2, "square"); vibra(60);
      no = setTimeout(() => { tapa.classList.remove("no"); estat.textContent = `still calling · ${on2}`; }, 1900);
    };
    bola.addEventListener("pointerdown", (e) => { if (!fet) { de = e.clientX - x; mogut = false; bola.setPointerCapture?.(e.pointerId); tapa.classList.add("tira"); } });
    bola.addEventListener("pointermove", (e) => { if (de === null || fet) return; if (Math.abs(e.clientX - de - x) > 3) mogut = true; posa(e.clientX - de); if (x >= llisca.clientWidth - bola.offsetWidth - 12) { de = null; obre(); } });
    ["pointerup", "pointercancel"].forEach((t) => bola.addEventListener(t, () => { if (de !== null && mogut && !fet) obre(); de = null; tapa.classList.remove("tira"); }));
    tapa.addEventListener("click", (e) => { e.stopPropagation(); if (e.target.closest(".penja")) penja(); else obre(); });
    tapa.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") e.stopPropagation(); });
    ["touchstart", "touchmove", "mousedown", "wheel"].forEach((t) => tapa.addEventListener(t, (e) => e.stopPropagation(), { passive: true }));
  });

  // ---------- copiar: contesta si cal ----------
  document.querySelectorAll(".cp[data-copy]").forEach((b) => b.addEventListener("click", () => { b.closest(".slab")?.querySelector(".pbox")?.posa(); }));

  // ---------- regles: el telèfon de paret de la iaia ----------
  const auric = `<svg class="auric" viewBox="0 0 120 110" aria-hidden="true"><path d="M22 104 Q18 60 42 54 H78 Q102 60 98 104Z" fill="#E9DFC8"/><circle cx="60" cy="80" r="16" fill="#F7F1E2" stroke="#8A6A3B" stroke-width="3"/>${[0, 1, 2, 3, 4, 5, 6].map((i) => `<circle cx="${60 + 10 * Math.cos(i * .9 - .6)}" cy="${80 + 10 * Math.sin(i * .9 - .6)}" r="2.3" fill="#8A6A3B"/>`).join("")}<g class="mango"><path d="M10 46 Q8 22 60 20 Q112 22 110 46 Q110 56 96 56 Q82 56 82 46 Q82 40 60 40 Q38 40 38 46 Q38 56 24 56 Q10 56 10 46Z" fill="#F3EAD6" stroke="#8A6A3B" stroke-width="3"/></g></svg>`;
  document.querySelectorAll(".slab.rule").forEach((s) => {
    s.tabIndex = 0;
    s.insertAdjacentHTML("beforeend", `<span class="toc">Tap to call grandma</span>${auric}`);
    const pica = () => {
      [0, .09, .18, .27].forEach((q) => { to(1150, 1150, .08, .05, q, "triangle"); to(1430, 1430, .08, .04, q + .04, "triangle"); }); vibra([25, 40, 25]);
      s.querySelector(".toc").textContent = "“Absolutely not.”"; s.classList.remove("mirada"); void s.offsetWidth; s.classList.add("mirada");
    };
    s.addEventListener("click", (e) => { if (!e.target.closest("a, button")) pica(); });
    s.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target === s) pica(); });
  });
})();
