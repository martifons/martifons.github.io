// PLANE (T31) — Fons: el llac al capvespre amb l'hidroavió taronja amarrat. Cada prompt és sota unes estovalles blanques de terrassa,
// amb la tassa i el feix a sobre: en tocar-les (o Enter, o el botó) l'hèlix bufa, les estovalles se'n van volant amb els bitllets i a
// sota hi ha el prompt. Cada taula destapada dona una mica més de gas a l'avió. Amb l'última, l'avió s'enlaira i deixa la pantalla
// xopa, com la parella del final. A les regles, el barret de palla surt volant.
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
  // el motor: cops greus cada cop més junts; amb més gas, més ràpid i més agut
  const motor = (gas) => { let q = 0; for (let i = 0; i < 9 + gas; i++) { to(62 + gas * 7, 44 + gas * 5, .09, .16, q, "triangle"); soroll(.07, .1, 700 + gas * 120, 200, q); q += Math.max(.035, .13 - i * .009 - gas * .006); } };
  const bufa = () => soroll(.8, .22, 500, 2600, .18, "bandpass");
  const tassa = () => { to(1900, 1840, .3, .035, .3); to(2650, 2600, .2, .02, .32); };
  const enlaira = () => { for (let i = 0; i < 34; i++) to(100 + i * 3, 74 + i * 2, .07, .13, i * .05, "triangle"); soroll(1.5, .34, 900, 3200, .9, "bandpass"); soroll(1.1, .3, 3000, 300, 1.9); };

  let llavor = 31;
  const atzar = () => { llavor = (llavor * 16807) % 2147483647; return llavor / 2147483647; };

  // bitllet i feix, sense cap xifra
  const bitllet = `<svg viewBox="0 0 100 50" aria-hidden="true"><rect x="1" y="1" width="98" height="48" rx="3" fill="#A9CDB0" stroke="#33553F" stroke-width="1.6"/><rect x="6" y="6" width="88" height="38" rx="2" fill="none" stroke="#5E8C6C" stroke-width="1.4"/><ellipse cx="50" cy="25" rx="13" ry="15" fill="#E3F0DF" stroke="#5E8C6C" stroke-width="1.4"/></svg>`;
  const feix = `<svg class="feix" viewBox="0 0 220 130" aria-hidden="true"><path d="M6 22 L206 10 L214 108 L14 122 Z" fill="rgba(58,42,28,.2)"/><g transform="rotate(-4 110 60)"><rect x="8" y="22" width="200" height="92" rx="4" fill="#5E8C6C"/><rect x="8" y="17" width="200" height="92" rx="4" fill="#7DB08A" stroke="#33553F" stroke-width="1.5"/><rect x="8" y="10" width="200" height="92" rx="4" fill="#A9CDB0" stroke="#33553F" stroke-width="2"/><rect x="18" y="19" width="180" height="74" rx="3" fill="none" stroke="#5E8C6C" stroke-width="2"/><ellipse cx="56" cy="56" rx="22" ry="27" fill="#E3F0DF" stroke="#5E8C6C" stroke-width="2"/><rect x="104" y="9" width="42" height="105" fill="#FFFDF5" stroke="#CFC8B4" stroke-width="1.5"/></g></svg>`;
  const cafe = `<svg class="cafe" viewBox="0 0 160 140" aria-hidden="true"><ellipse cx="74" cy="78" rx="66" ry="60" fill="rgba(58,42,28,.18)"/><circle cx="70" cy="70" r="62" fill="#FFFFFF" stroke="#D9CFBC" stroke-width="2"/><circle cx="70" cy="70" r="48" fill="none" stroke="#E6DDCB" stroke-width="2"/><path d="M104 56 C132 44 146 62 134 76 C126 86 112 84 104 80" fill="none" stroke="#FFFFFF" stroke-width="11" stroke-linecap="round"/><path d="M104 56 C132 44 146 62 134 76 C126 86 112 84 104 80" fill="none" stroke="#D9CFBC" stroke-width="1.5"/><circle cx="70" cy="70" r="37" fill="#FFFFFF" stroke="#D9CFBC" stroke-width="2"/><circle cx="70" cy="70" r="30" fill="#4A2A15"/><path d="M50 62 A24 24 0 0 1 72 48" fill="none" stroke="#9A6A3E" stroke-width="4" stroke-linecap="round"/></svg>`;

  // ---------- l'hidroavió ----------
  const avio = `<svg viewBox="0 0 640 330" aria-hidden="true">
<g stroke="#8A5A2A" stroke-width="9" stroke-linecap="round"><path d="M250 190 L226 268"/><path d="M330 198 L352 268"/><path d="M430 196 L408 268"/></g>
<path d="M120 262 C200 252 420 252 500 260 C524 263 532 274 520 284 C500 300 180 302 140 292 C112 284 98 268 120 262 Z" fill="#C9CDC8" stroke="#7D8884" stroke-width="2.5"/><path d="M122 270 C220 278 420 278 524 272" stroke="#8D9793" stroke-width="2.5" fill="none"/><path d="M500 261 C524 263 532 274 520 284 C512 290 502 291 500 291 Z" fill="#2E3B3C"/>
<path d="M58 60 C40 56 30 76 36 126 L112 124 C104 96 84 66 58 60 Z" fill="#D9622B" stroke="#8E3A12" stroke-width="2.5"/><path d="M20 128 L128 120 L132 134 L24 140 Z" fill="#E8813F" stroke="#8E3A12" stroke-width="2.5"/>
<path d="M506 104 C430 92 250 98 150 114 L56 124 C44 128 46 142 60 146 L168 176 C270 206 430 208 506 198 Z" fill="#E0692E" stroke="#8E3A12" stroke-width="2.5"/><path d="M60 142 L168 172 C270 202 430 204 506 194 L506 176 C420 184 260 180 150 150 Z" fill="#F5E6CC"/>
<g class="avia"><path class="bufanda" d="M262 78 C230 66 214 90 184 76 C168 70 156 82 140 78 L144 92 C162 98 172 86 188 92 C214 102 236 84 264 94 Z" fill="#FFF8E8" stroke="#CFC3A8" stroke-width="1.5"/><circle cx="278" cy="66" r="25" fill="#F0BE9A"/><path d="M252 70 C244 38 276 28 292 40 C274 44 262 54 262 80 Z" fill="#D8DADC"/><circle cx="262" cy="42" r="11" fill="#E4E6E8"/><circle cx="250" cy="58" r="10" fill="#D8DADC"/><rect x="268" y="54" width="40" height="17" rx="8" fill="#3A2A1C"/><circle cx="293" cy="62" r="7" fill="#9ED9D6"/><path d="M286 79 C292 84 298 83 301 79" stroke="#8A3E22" stroke-width="2.5" fill="none" stroke-linecap="round"/></g>
<path d="M238 102 C256 88 306 86 328 98 Z" fill="#3A2A1C"/><path d="M322 98 L336 74 L344 97 Z" fill="#BFE6E2" stroke="#3A2A1C" stroke-width="2"/>
<g stroke="#8A5A2A" stroke-width="7" stroke-linecap="round"><path d="M362 46 L346 190"/><path d="M452 46 L436 190"/></g><path d="M362 50 L436 188 M452 50 L346 188" stroke="#5E5146" stroke-width="1.6"/>
<rect x="332" y="34" width="150" height="17" rx="8.5" fill="#EE8A49" stroke="#8E3A12" stroke-width="2.5"/><rect x="312" y="182" width="152" height="17" rx="8.5" fill="#EE8A49" stroke="#8E3A12" stroke-width="2.5"/>
<path d="M500 98 C530 98 548 112 550 150 C548 190 530 204 500 204 C492 180 492 122 500 98 Z" fill="#C4521F" stroke="#8E3A12" stroke-width="2.5"/><path d="M540 118 C550 134 550 168 540 184" stroke="#2E2A28" stroke-width="9" fill="none"/>
<ellipse class="disc" cx="570" cy="151" rx="11" ry="92" fill="#5E5146"/><g class="pala"><path d="M564 151 C560 110 562 74 570 62 C578 74 580 110 576 151 C580 192 578 228 570 240 C562 228 560 192 564 151 Z" fill="#8A5A2A" stroke="#4A2A15" stroke-width="2"/></g><path d="M550 138 C566 138 584 144 588 151 C584 158 566 164 550 164 Z" fill="#B98A4E" stroke="#4A2A15" stroke-width="2"/></svg>`;

  const slabs = [...document.querySelectorAll(".slab .code")];
  const total = slabs.length;
  const mobil = innerWidth <= 760;
  const ones = (n, y0, y1, o) => { let g = ""; for (let i = 0; i < n; i++) { const y = y0 + (y1 - y0) * (i / n), w = 40 + atzar() * 130 * (.5 + i / n); g += `<path d="M${Math.round(atzar() * 1500)} ${Math.round(y)} q${(w / 2).toFixed(0)} ${(3 + i / n * 5).toFixed(1)} ${w.toFixed(0)} 0" stroke="#FFF6DA" stroke-width="${(1.4 + i / n * 2.4).toFixed(1)}" fill="none" opacity="${o}" stroke-linecap="round"/>`; } return g; };
  const sala = document.createElement("div");
  sala.id = "llac"; sala.setAttribute("aria-hidden", "true");
  sala.innerHTML = `<svg class="vista" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice"><defs><linearGradient id="cel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#BFE0D6"/><stop offset=".55" stop-color="#F3E4B8"/><stop offset="1" stop-color="#F9CF8C"/></linearGradient><linearGradient id="aigua" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9FD6C4"/><stop offset=".35" stop-color="#3FA79F"/><stop offset="1" stop-color="#12696D"/></linearGradient></defs>
<rect width="1600" height="560" fill="url(#cel)"/><circle cx="1290" cy="330" r="66" fill="#FFF3CC"/><path d="M0 420 L150 300 L300 390 L470 230 L650 400 L820 280 L1000 410 L1180 300 L1360 400 L1600 270 L1600 560 L0 560 Z" fill="#9DBFA8"/><path d="M0 480 L190 360 L380 470 L560 350 L760 490 L980 380 L1190 490 L1400 370 L1600 460 L1600 570 L0 570 Z" fill="#6B9E84"/><path d="M0 540 L240 450 L460 530 L700 470 L930 540 L1180 480 L1420 535 L1600 490 L1600 580 L0 580 Z" fill="#3F7A66"/>
<rect y="556" width="1600" height="344" fill="url(#aigua)"/>${ones(34, 572, 880, .5)}</svg>`
    + `<div class="avio">${avio}<svg class="escuma" viewBox="0 0 640 40"><path d="M60 22 C140 6 210 26 300 16 C400 6 470 26 590 14 C560 34 470 36 320 36 C180 38 90 36 60 22 Z" fill="#E9F7F0"/></svg></div><div class="moll"></div>`;
  document.body.prepend(sala);
  const pl = sala.querySelector(".avio");

  // ---------- el comandament de gas ----------
  const hud = document.createElement("div");
  hud.id = "gas"; hud.setAttribute("aria-live", "polite");
  hud.innerHTML = `<span class="k">Throttle</span><b>0</b><span class="sub">of ${total}. I'm still drinking my coffee.</span><span class="barra"><i></i></span>`;
  document.body.append(hud);
  const frases = ["Babe! My plane photo!", "Now I'm finished, dear.", "This is for you, dear.", "Make it look like it's ours.", "Wait... that's her!"];
  let fets = 0;
  const mulla = () => {
    const e = document.createElement("div");
    e.id = "esquitx"; e.setAttribute("aria-hidden", "true");
    e.innerHTML = Array.from({ length: mobil ? 34 : 64 }, () => { const m = 10 + atzar() * atzar() * 58; return `<i style="left:${(atzar() * 98).toFixed(1)}%;top:${(atzar() * 88).toFixed(1)}%;width:${m.toFixed(0)}px;height:${(m * (1 + atzar() * .35)).toFixed(0)}px;--d:${(atzar() * .35).toFixed(2)}s;--c:${(60 + atzar() * 260).toFixed(0)}px"></i>`; }).join("");
    document.body.append(e);
    setTimeout(() => e.remove(), 6200);
  };
  const suma = () => {
    fets++;
    const fi = fets >= total;
    hud.querySelector("b").textContent = fets;
    hud.querySelector(".sub").textContent = fi ? "The plane is mine. Now move." : `of ${total}. ${frases[Math.min(frases.length - 1, fets - 1)]}`;
    hud.style.setProperty("--g", fets / total);
    pl.style.setProperty("--v", `${(1.1 - .92 * fets / total).toFixed(2)}s`);
    pl.style.setProperty("--disc", (fets / total * .42).toFixed(2));
    pl.style.setProperty("--pala", (1 - fets / total * .75).toFixed(2));
    pl.classList.add("ences");
    if (fets >= total - 1) pl.classList.add("ambavia");
    if (fi) {
      hud.classList.add("fi"); vibra([20, 60, 20, 60, 200]);
      if (!quieto) {
        setTimeout(() => { pl.classList.add("vola"); enlaira(); }, 1500);
        setTimeout(mulla, 3500);
      }
      setTimeout(() => { hud.querySelector(".sub").textContent = "Did you get the photo?"; }, quieto ? 2500 : 5200);
    }
    if (!quieto) { hud.classList.remove("pop"); hud.offsetWidth; hud.classList.add("pop"); }
  };

  // ---------- les estovalles sobre cada prompt ----------
  slabs.forEach((pre, k) => {
    const box = document.createElement("div");
    box.className = "pbox";
    pre.before(box); box.append(pre);
    const vol = Array.from({ length: 11 }, () => `<span style="left:${(24 + atzar() * 44).toFixed(0)}%;top:${(28 + atzar() * 30).toFixed(0)}%;--x:${Math.round(120 + atzar() * 620)}px;--y:${-Math.round(80 + atzar() * 420)}px;--r:${Math.round((atzar() - .3) * 900)}deg;--d:${(atzar() * .24).toFixed(2)}s">${bitllet}</span>`).join("");
    box.insertAdjacentHTML("beforeend", `<div class="tapa" data-nofly tabindex="0" role="button" aria-label="A prompt under a white tablecloth, with a coffee and a bundle of money on it. Tap or press Enter to start the propeller and blow it away."><div class="drap"><i class="plec a"></i><i class="plec b"></i></div>${cafe}${feix}<div class="vol">${vol}</div><div class="frase">“${["Two hundred bucks.", "Fine! A thousand.", "This is for you, dear.", "Make it look like it's ours.", "You paid for the table, dear.", "Did you get the photo?"][k % 6]}”</div><div class="estat">The prompt is under the tablecloth.</div><button class="serveix" type="button">Start the propeller</button></div>`);
    const tapa = box.querySelector(".tapa");
    let fet = false;
    const obre = () => {
      if (fet) return;
      fet = true;
      const fora = () => { box.classList.add("open"); box.closest(".slab")?.classList.add("passat"); };
      motor(fets); vibra([15, 40, 15, 30, 25]);
      if (quieto) { suma(); fora(); return; }
      bufa(); tassa();
      tapa.classList.add("tremola");
      setTimeout(() => tapa.classList.add("bufada"), 480);
      setTimeout(suma, 700);
      setTimeout(fora, 1320);
    };
    box.posa = obre;
    tapa.addEventListener("click", (e) => { e.stopPropagation(); obre(); });
    tapa.addEventListener("keydown", (e) => { if (e.target === tapa && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); e.stopPropagation(); obre(); } });
    ["touchstart", "touchmove", "mousedown", "wheel"].forEach((t) => tapa.addEventListener(t, (e) => e.stopPropagation(), { passive: true }));
    box.querySelector(".serveix").addEventListener("click", (e) => { e.stopPropagation(); obre(); });
  });

  // ---------- copiar: destapa la taula si cal ----------
  document.querySelectorAll(".cp[data-copy]").forEach((b) => b.addEventListener("click", () => {
    b.closest(".slab")?.querySelector(".pbox")?.posa();
  }));

  // ---------- regles: el barret surt volant ----------
  const barret = `<svg class="barret" viewBox="0 0 120 70" aria-hidden="true"><ellipse cx="60" cy="50" rx="57" ry="16" fill="#D9AE5F"/><ellipse cx="60" cy="47" rx="57" ry="15" fill="#F0CD84"/><path d="M32 46 C30 16 42 8 60 8 C78 8 90 16 88 46 C78 54 42 54 32 46 Z" fill="#EBC273"/><path d="M31 38 C44 47 76 47 89 38 L88 47 C76 55 44 55 32 47 Z" fill="#17614F"/></svg>`;
  document.querySelectorAll(".slab.rule").forEach((s) => {
    s.tabIndex = 0;
    s.insertAdjacentHTML("beforeend", `<span class="toc">Tap to lose the hat</span>${barret}`);
    const mira = () => {
      if (s.classList.contains("mirada")) return;
      s.classList.add("mirada"); s.querySelector(".toc").textContent = "Did you get the photo?"; bufa(); vibra(20);
    };
    s.addEventListener("click", (e) => { if (!e.target.closest("a, button")) mira(); });
    s.addEventListener("keydown", (e) => { if (e.key === "Enter") mira(); });
  });
})();
