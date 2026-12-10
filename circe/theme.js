// CIRCE (reel110) — "He ordered the special." El fons és la barra d'un bar de còctels de nit: rajoles verdes, prestatge
// d'ampolles que brillen, una barra de noguera amb barana de llautó i una fila de tamborets vermells. A cada parada del
// vol un tamboret més té un porc assegut. Tocar el fons hi deixa caure un glaçó que dringa. Cada prompt és al fons d'una
// copa de beguda vermella: es remena amb la cullera (arrossegar endavant i enrere) fins que la beguda s'aclareix.
// Copiar obre el compte de la barra. Les regles són de la casa: les toques i et diuen "thank you".
(() => {
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const vibra = (p) => { try { navigator.vibrate && navigator.vibrate(p); } catch {} };

  // ---------- sons curts (només després d'un gest) ----------
  let ac = null;
  const ctx = () => (ac = ac || new (window.AudioContext || window.webkitAudioContext)());
  const soroll = (dur, tall, fort, tipus = "bandpass") => {
    try {
      const a = ctx(), n = Math.floor(a.sampleRate * dur), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2);
      const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
      s.buffer = b; f.type = tipus; f.frequency.value = tall; g.gain.value = fort;
      s.connect(f).connect(g).connect(a.destination); s.start();
    } catch {}
  };
  const vidre = (fr = 3200, fort = .08) => { // un glaçó contra el vidre: tres parcials que s'apaguen ràpid
    try {
      const a = ctx(), t = a.currentTime;
      [fr, fr * 1.51, fr * 2.33].forEach((h, k) => {
        const o = a.createOscillator(), g = a.createGain();
        o.frequency.value = h; g.gain.setValueAtTime(fort / (k + 1), t); g.gain.exponentialRampToValueAtTime(.0001, t + .35);
        o.connect(g).connect(a.destination); o.start(t); o.stop(t + .4);
      });
    } catch {}
  };
  const remena = () => soroll(.08, 2600, .12);
  const grunyit = () => { // un porc content: to baix que baixa, amb soroll
    try {
      const a = ctx(), t = a.currentTime, o = a.createOscillator(), g = a.createGain(), f = a.createBiquadFilter();
      o.type = "sawtooth"; o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(80, t + .22);
      f.type = "lowpass"; f.frequency.value = 700; g.gain.setValueAtTime(.09, t); g.gain.exponentialRampToValueAtTime(.0001, t + .26);
      o.connect(f).connect(g).connect(a.destination); o.start(t); o.stop(t + .28);
    } catch {}
  };
  const impressora = () => { for (let k = 0; k < 5; k++) setTimeout(() => soroll(.03, 4200, .14, "highpass"), k * 60); };

  // ---------- la barra: rajoles, ampolles, barra i tamborets ----------
  const bar = document.createElement("div");
  bar.id = "bar"; bar.setAttribute("aria-hidden", "true");
  const AMPOLLES = ["a", "v", "c", "a", "v", "a", "c", "v", "a", "c", "v", "a"];
  const N = 7;
  bar.innerHTML = `<div class="llum"></div><div class="prest">${AMPOLLES.map((c) => `<i class="amp ${c}"></i>`).join("")}</div>`
    + `<div class="taulell"><div class="llauto"></div></div>`
    + `<div class="tambs">${Array.from({ length: N }, () => `<span class="tamb"><b class="porc"><em></em></b><i class="seient"></i><i class="pota"></i></span>`).join("")}</div>`;
  document.body.prepend(bar);
  const tambs = [...bar.querySelectorAll(".tamb")];
  let ple = 0;
  addEventListener("flyview", (e) => {
    const { index = 0, total = 1 } = e.detail || {};
    const u = total > 1 ? index / (total - 1) : 0, n = Math.round(u * tambs.length);
    tambs.forEach((t, k) => t.classList.toggle("ple", k < n));
    if (n > ple && ac) grunyit();
    ple = n;
  });

  // ---------- tocar el fons: un glaçó ----------
  let baix = null;
  addEventListener("pointerdown", (e) => {
    baix = e.target.closest && e.target.closest(".slab.on, button, a, nav, header") ? null : { x: e.clientX, y: e.clientY, t: performance.now() };
  });
  addEventListener("pointerup", (e) => {
    if (!baix || Math.hypot(e.clientX - baix.x, e.clientY - baix.y) > 10 || performance.now() - baix.t > 450) return;
    vidre(2800 + Math.random() * 900); vibra(8);
    if (quieto) return;
    const g = document.createElement("i");
    g.className = "glac"; g.style.left = baix.x + "px"; g.style.top = baix.y + "px";
    bar.append(g); setTimeout(() => g.remove(), 1100);
  });

  // ---------- la copa sobre cada prompt: remenar fins que s'aclareix ----------
  const COPA = `<svg class="copa" viewBox="0 0 200 220"><path class="vidre" d="M18 40 Q100 52 182 40 Q172 118 108 128 L106 196 Q140 200 150 212 L50 212 Q60 200 94 196 L92 128 Q28 118 18 40 Z"/><path class="beguda" d="M26 52 Q100 62 174 52 Q164 112 100 120 Q36 112 26 52 Z"/><path class="brill" d="M40 58 Q48 92 78 108"/></svg>`;
  const CULLERA = `<svg class="cull" viewBox="0 0 40 200"><rect x="17" y="0" width="6" height="170" rx="3"/><ellipse cx="20" cy="182" rx="12" ry="16"/></svg>`;
  const CAL = 2600; // px de remenar per aclarir-la
  document.querySelectorAll(".slab .code").forEach((pre) => {
    const box = document.createElement("div");
    box.className = "gbox";
    pre.before(box); box.append(pre);
    box.insertAdjacentHTML("beforeend", `<div class="tapa" data-nofly><div class="diu">The special is at the bottom.<br>Stir it till it clears.</div><div class="vas">${COPA}<div class="mà">${CULLERA}</div></div><div class="fil"><i></i></div><button class="serveix" type="button">Stir it for me</button></div>`);
    const tapa = box.querySelector(".tapa"), ma = box.querySelector(".mà"), fil = box.querySelector(".fil i");
    let agafa = null, fet = 0, auto = false, ultim = 0;
    const pinta = () => {
      const u = Math.min(1, fet / CAL);
      box.style.setProperty("--u", u.toFixed(3));
      fil.style.width = (u * 100).toFixed(1) + "%";
    };
    const net = () => {
      if (box.classList.contains("open")) return;
      box.style.setProperty("--u", "1"); fil.style.width = "100%";
      box.classList.add("open");
      box.closest(".slab")?.classList.add("servit");
      vidre(2600, .1); setTimeout(() => vidre(3400, .08), 110); vibra([10, 40, 20]);
    };
    tapa.addEventListener("pointerdown", (e) => {
      e.stopPropagation();
      if (e.target.closest("button") || auto || box.classList.contains("open")) return;
      agafa = { x: e.clientX };
      ma.style.transition = "none";
      try { tapa.setPointerCapture(e.pointerId); } catch {}
    });
    tapa.addEventListener("pointermove", (e) => {
      if (!agafa) return;
      const r = tapa.getBoundingClientRect(), k = tapa.offsetWidth / Math.max(1, r.width); // la targeta va escalada en 3D
      const dx = (e.clientX - agafa.x) * k;
      agafa.x = e.clientX;
      fet += Math.abs(dx);
      const pos = Math.max(-60, Math.min(60, (parseFloat(ma.style.getPropertyValue("--x")) || 0) + dx));
      ma.style.setProperty("--x", pos + "px");
      const ara = performance.now();
      if (ara - ultim > 140 && Math.abs(dx) > 2) { remena(); ultim = ara; }
      pinta();
      if (fet >= CAL) { agafa = null; net(); }
    });
    const deixa = () => { if (!agafa) return; agafa = null; ma.style.transition = ""; };
    tapa.addEventListener("pointerup", deixa); tapa.addEventListener("pointercancel", deixa);
    ["touchstart", "touchmove", "mousedown", "wheel", "click"].forEach((t) => tapa.addEventListener(t, (e) => e.stopPropagation(), { passive: true }));
    box.serveix = () => {
      if (auto || box.classList.contains("open")) return;
      auto = true;
      if (quieto) { net(); return; }
      ma.classList.add("sola");
      let k = 0;
      const pas = () => { fet = Math.min(CAL, fet + CAL / 8); pinta(); remena(); if (++k < 8) setTimeout(pas, 90); else setTimeout(net, 120); };
      pas();
    };
    box.querySelector(".serveix").addEventListener("click", (e) => { e.stopPropagation(); box.serveix(); });
  });

  // ---------- copiar: el compte de la barra ----------
  const compte = document.createElement("div"); compte.id = "tab"; compte.setAttribute("aria-hidden", "true"); document.body.append(compte);
  let num = 0;
  document.querySelectorAll(".cp[data-copy]").forEach((b) => b.addEventListener("click", () => {
    const box = b.closest(".slab")?.querySelector(".gbox");
    if (box && !box.classList.contains("open")) box.serveix();
    const ara = new Date(), hh = String(ara.getHours()).padStart(2, "0"), mm = String(ara.getMinutes()).padStart(2, "0");
    num++;
    compte.innerHTML = `<b>YOUR TAB</b><div><span>The special x${num}</span><span>on the house</span></div><div><span>Water</span><span>free</span></div><div class="tot"><span>TOTAL</span><span>0.00</span></div>${hh}:${mm} · Copied to clipboard<br>Say thank you on the way out`;
    if (!quieto) { compte.classList.remove("on"); compte.offsetWidth; compte.classList.add("on"); }
    vidre(3000, .07); setTimeout(impressora, 120); vibra(25);
  }));

  // ---------- regles de la casa: les toques i et donen les gràcies ----------
  document.querySelectorAll(".slab.rule").forEach((s) => {
    s.tabIndex = 0;
    s.insertAdjacentHTML("beforeend", `<span class="toc">Say please</span>`);
    const f = () => { if (!s.classList.contains("servit")) { s.classList.add("servit"); vidre(2400, .09); vibra(20); s.querySelector(".toc").textContent = "Thank you"; } };
    s.addEventListener("click", f);
    s.addEventListener("keydown", (e) => { if (e.key === "Enter") f(); });
  });

  // ---------- el compte final ----------
  const fi = [...document.querySelectorAll(".stop")].find((s) => /outro/i.test(s.dataset.label || ""));
  const txt = fi && fi.querySelector(".slab p:not(.k)");
  if (txt) txt.insertAdjacentHTML("beforebegin", `<div class="compte2"><div class="h"><span>LAST ORDERS</span><span>TABLE 0</span></div><div><span>Images</span><span>11</span></div><div><span>Clips in the cut</span><span>5</span></div><div><span>Pigs at the bar</span><span>2</span></div><div class="tot"><span>Running time</span><span>25.5 s</span></div></div>`);
})();
