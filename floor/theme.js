// FLOOR — el fons és el pis 13: cel de nit estrellat, una lluna plena baixa a l'horitzó, un mar de núvols i una catifa
// vermella amb vora daurada que hi va de dret, entre dues fileres de portes soltes amb un llum de llautó. A dalt, el dial
// de pis d'un ascensor antic: a cada parada endavant l'agulla puja un pis i s'encén una parella de llums més; l'1-12 hi
// són escrits, el 13 no, i a l'última parada l'agulla passa del 12 i el 13 s'encén en vermell. Tocar el cel hi fa brillar
// una estrella. Cada prompt és darrere d'unes portes d'ascensor de llautó: es prem el botó, l'indicador compta fins al 13
// (on no hi ha número) i les portes s'obren. Enter també. En copiar, una de les portes de la catifa s'obre i fa llum.
// Les regles, quan es veuen, reben una clau de llautó amb borla vermella que es gronxa.
(() => {
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const zum = (p) => { try { if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return; navigator.vibrate && navigator.vibrate(p); } catch {} };
  const stage = document.getElementById("stage");
  const N = 7; // parelles de portes al llarg de la catifa
  let semilla = 13;
  const rnd = () => ((semilla = (semilla * 16807) % 2147483647) / 2147483647);

  // ---------- el cel, la lluna, els núvols, la catifa i les portes ----------
  const cv = document.createElement("canvas");
  cv.id = "floorsky"; cv.setAttribute("aria-hidden", "true");
  document.body.prepend(cv);
  const cx = cv.getContext("2d");
  let W = 0, H = 0, dpr = 1, hor = 0, fons = null;
  const portes = []; // {x, y, w, h, banda, i, llum, llumObj, obre, t0}
  const brills = []; // estrelles tocades: {x, y, t0}
  let pis = 0, pisObj = 0; // 0 = pis 1 ... 1 = pis 13

  const capa = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
  const tam = () => {
    dpr = Math.min(devicePixelRatio || 1, 1.5);
    W = innerWidth; H = innerHeight; hor = H * .6;
    cv.width = W * dpr; cv.height = H * dpr;
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    semilla = 13;
    fons = capa(Math.ceil(W * dpr), Math.ceil(H * dpr));
    const g = fons.getContext("2d");
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    // cel
    const cel = g.createLinearGradient(0, 0, 0, hor);
    cel.addColorStop(0, "#070C1C"); cel.addColorStop(.7, "#14203E"); cel.addColorStop(1, "#2A3A60");
    g.fillStyle = cel; g.fillRect(0, 0, W, hor + 2);
    for (let i = 0; i < W * hor / 2600; i++) {
      const x = rnd() * W, y = rnd() * hor * .92, r = rnd() < .9 ? .5 + rnd() * .7 : 1.2 + rnd() * .6;
      g.fillStyle = `rgba(232, 238, 255, ${.35 + rnd() * .55})`;
      g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    }
    // lluna plena, baixa sobre l'horitzó, al final de la catifa
    const R = Math.min(W, H) * .075, mx = W / 2, my = hor - R * .55;
    const halo = g.createRadialGradient(mx, my, R * .8, mx, my, R * 4.5);
    halo.addColorStop(0, "rgba(220, 228, 255, .32)"); halo.addColorStop(1, "rgba(220, 228, 255, 0)");
    g.fillStyle = halo; g.fillRect(0, 0, W, hor + 2);
    const disc = g.createRadialGradient(mx - R * .3, my - R * .3, R * .1, mx, my, R);
    disc.addColorStop(0, "#FBF8EE"); disc.addColorStop(1, "#D9DCE6");
    g.fillStyle = disc; g.beginPath(); g.arc(mx, my, R, 0, 7); g.fill();
    g.fillStyle = "rgba(160, 166, 186, .18)";
    [[-.3, -.1, .22], [.25, .2, .16], [.05, -.38, .1], [-.1, .35, .12]].forEach(([a, b, c]) => { g.beginPath(); g.arc(mx + a * R, my + b * R, c * R, 0, 7); g.fill(); });
    // mar de núvols: de la llum de lluna a l'horitzó a un blau fosc a baix
    const mar = g.createLinearGradient(0, hor, 0, H);
    mar.addColorStop(0, "#C7D0E4"); mar.addColorStop(.35, "#8E9ABA"); mar.addColorStop(1, "#4B5878");
    g.fillStyle = mar; g.fillRect(0, hor, W, H - hor);
    for (let f = 0; f < 26; f++) {
      const t = f / 25, y = hor + (H - hor) * Math.pow(t, 1.5), rr = 6 + t * t * 90;
      for (let k = 0; k < 6 + (1 - t) * 18; k++) {
        const x = rnd() * W, ry = rr * (.35 + rnd() * .2);
        const p = g.createRadialGradient(x, y - ry * .3, 0, x, y, rr);
        p.addColorStop(0, `rgba(240, 244, 255, ${.28 - t * .12})`); p.addColorStop(1, "rgba(240, 244, 255, 0)");
        g.fillStyle = p; g.beginPath(); g.ellipse(x, y, rr, ry, 0, 0, 7); g.fill();
      }
    }
    // catifa vermella amb vora daurada, de baix al centre fins a la lluna
    const ab = W * .21, ad = 1.5;
    const vora = (k) => { g.beginPath(); g.moveTo(W / 2 - ab * k, H); g.lineTo(W / 2 - ad * k, hor); g.lineTo(W / 2 + ad * k, hor); g.lineTo(W / 2 + ab * k, H); g.closePath(); };
    const cat = g.createLinearGradient(0, hor, 0, H);
    cat.addColorStop(0, "#3A0A12"); cat.addColorStop(1, "#8C1A26");
    vora(1); g.fillStyle = "#B8913E"; g.fill();
    vora(.92); g.fillStyle = cat; g.fill();
    g.strokeStyle = "rgba(255, 220, 160, .08)"; g.lineWidth = 1;
    for (let k = 0; k < 18; k++) { const t = Math.pow(k / 18, 2), y = hor + (H - hor) * t, w = (ad + (ab - ad) * t) * .92; g.beginPath(); g.moveTo(W / 2 - w, y); g.lineTo(W / 2 + w, y); g.stroke(); }
    // portes soltes a banda i banda: de prop (i = 0) a lluny
    portes.length = 0;
    for (let i = 0; i < N; i++) {
      const s = 1 / (1 + i * .62), y = hor + (H * .97 - hor) * s, ample = ab + (ad - ab) * (1 - s);
      const w = W * .085 * s, h = w * 2.15;
      [-1, 1].forEach((b) => portes.push({ i, banda: b, w, h, y, x: W / 2 + b * (ample + w * .35 + 4 * s) - (b < 0 ? w : 0), s, llum: 0, llumObj: 0, obre: 0, t0: 0 }));
    }
  };

  const dibuixaPorta = (p, t) => {
    const { x, y, w, h, s, banda } = p;
    // obrir-se: la fulla gira cap a la frontissa i darrere hi ha llum càlida
    if (p.t0) p.obre = Math.min(1, (t - p.t0) / 900);
    const o = quieto && p.t0 ? 1 : p.obre;
    cx.fillStyle = "#1C130E"; cx.fillRect(x - 2 * s, y - h - 2 * s, w + 4 * s, h + 2 * s); // marc
    if (o > 0) {
      const ll = cx.createLinearGradient(x, y - h, x, y);
      ll.addColorStop(0, "#FFE6B0"); ll.addColorStop(1, "#FFB65C");
      cx.fillStyle = ll; cx.fillRect(x, y - h, w, h);
      const hl = cx.createRadialGradient(x + w / 2, y - h / 2, 0, x + w / 2, y - h / 2, h * 1.1);
      hl.addColorStop(0, `rgba(255, 200, 120, ${.35 * o})`); hl.addColorStop(1, "rgba(255, 200, 120, 0)");
      cx.fillStyle = hl; cx.fillRect(x - h, y - h * 2, w + h * 2, h * 2.4);
    }
    const fw = w * (1 - o * .82), fx = banda < 0 ? x : x + w - fw; // la frontissa, cap a fora de la catifa
    cx.fillStyle = "#3A2418"; cx.fillRect(fx, y - h, fw, h);
    cx.fillStyle = "rgba(255, 230, 190, .07)"; cx.fillRect(fx + fw * .14, y - h * .92, fw * .72, h * .38); cx.fillRect(fx + fw * .14, y - h * .48, fw * .72, h * .4);
    cx.fillStyle = "#C9A14E"; cx.beginPath(); cx.arc(banda < 0 ? fx + fw * .82 : fx + fw * .18, y - h * .48, Math.max(.8, 1.6 * s), 0, 7); cx.fill();
    // el llum de llautó, al costat de la porta que dona a la catifa
    const lx = banda < 0 ? x + w + 5 * s : x - 5 * s, ly = y - h * .62, r = Math.max(1.2, 3.2 * s);
    cx.strokeStyle = "#6B5530"; cx.lineWidth = Math.max(.6, 1.2 * s); cx.beginPath(); cx.moveTo(lx, y); cx.lineTo(lx, ly); cx.stroke();
    if (!quieto) p.llum += (p.llumObj - p.llum) * .08; else p.llum = p.llumObj;
    if (p.llum > .02) {
      const gl = cx.createRadialGradient(lx, ly, 0, lx, ly, r * 9);
      gl.addColorStop(0, `rgba(255, 196, 110, ${.55 * p.llum})`); gl.addColorStop(1, "rgba(255, 196, 110, 0)");
      cx.fillStyle = gl; cx.beginPath(); cx.arc(lx, ly, r * 9, 0, 7); cx.fill();
    }
    cx.fillStyle = p.llum > .5 ? "#FFD889" : "#7A6236"; cx.beginPath(); cx.arc(lx, ly, r, 0, 7); cx.fill();
  };

  // el dial de pis d'un ascensor antic, a dalt al centre: 1-12 escrits, el 13 només quan s'hi arriba
  const dial = (t) => {
    const R = Math.min(W * .13, 58), x = W / 2, y = 46 + R * 1.1;
    cx.save();
    const pl = cx.createLinearGradient(x - R, y - R, x + R, y);
    pl.addColorStop(0, "#7A5A26"); pl.addColorStop(.45, "#D9B66A"); pl.addColorStop(1, "#8C6A2F");
    cx.fillStyle = pl; cx.beginPath(); cx.arc(x, y, R * 1.12, Math.PI, 0); cx.lineTo(x + R * 1.12, y + R * .14); cx.lineTo(x - R * 1.12, y + R * .14); cx.closePath(); cx.fill();
    cx.fillStyle = "#17110A"; cx.beginPath(); cx.arc(x, y, R * .98, Math.PI, 0); cx.closePath(); cx.fill();
    const ang = (n) => Math.PI + (n - 1) / 12 * Math.PI; // 1 a l'esquerra, 13 a la dreta
    cx.textAlign = "center"; cx.textBaseline = "middle";
    cx.font = `700 ${Math.round(R * .15)}px ui-monospace, Menlo, monospace`;
    for (let n = 1; n <= 12; n++) {
      const a = ang(n), aq = Math.abs(n - (1 + pis * 12)) < .5;
      cx.fillStyle = aq ? "#FFD27A" : "rgba(230, 200, 140, .55)";
      cx.fillText(String(n), x + Math.cos(a) * R * .78, y + Math.sin(a) * R * .78);
    }
    if (pis > .96) {
      const k = Math.min(1, (pis - .96) / .04), a = ang(13);
      cx.shadowColor = "#FF3B2E"; cx.shadowBlur = 12 * k;
      cx.fillStyle = `rgba(255, 74, 58, ${k})`; cx.fillText("13", x + Math.cos(a) * R * .78 - R * .04, y + Math.sin(a) * R * .78 - R * .08);
      cx.shadowBlur = 0;
    }
    const a = ang(1 + pis * 12);
    cx.strokeStyle = "#F2D08A"; cx.lineWidth = Math.max(1.5, R * .035); cx.lineCap = "round";
    cx.beginPath(); cx.moveTo(x, y); cx.lineTo(x + Math.cos(a) * R * .62, y + Math.sin(a) * R * .62); cx.stroke();
    cx.fillStyle = "#D9B66A"; cx.beginPath(); cx.arc(x, y, R * .08, 0, 7); cx.fill();
    cx.restore();
  };

  const pinta = (t) => {
    cx.setTransform(1, 0, 0, 1, 0, 0);
    cx.drawImage(fons, 0, 0);
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!quieto) pis += (pisObj - pis) * .06; else pis = pisObj;
    for (let k = portes.length - 1; k >= 0; k--) dibuixaPorta(portes[k], t); // les de lluny primer
    for (let k = brills.length - 1; k >= 0; k--) {
      const b = brills[k], e = quieto ? .5 : (t - b.t0) / 1200;
      if (e >= 1) { brills.splice(k, 1); continue; }
      const al = Math.sin(e * Math.PI), r = 3 + 9 * al;
      cx.strokeStyle = `rgba(240, 244, 255, ${al})`; cx.lineWidth = 1.2;
      cx.beginPath(); cx.moveTo(b.x - r, b.y); cx.lineTo(b.x + r, b.y); cx.moveTo(b.x, b.y - r); cx.lineTo(b.x, b.y + r); cx.stroke();
      cx.fillStyle = `rgba(255, 255, 255, ${al})`; cx.beginPath(); cx.arc(b.x, b.y, 1.8, 0, 7); cx.fill();
    }
    dial(t);
  };
  tam();
  const bucle = (t) => { requestAnimationFrame(bucle); pinta(t); };
  if (quieto) pinta(0); else requestAnimationFrame(bucle);
  addEventListener("resize", () => {
    const vells = portes.map((p) => [p.llumObj, p.t0]);
    tam(); portes.forEach((p, k) => { if (vells[k]) { p.llumObj = p.llum = vells[k][0]; p.t0 = vells[k][1]; } });
    if (quieto) pinta(0);
  });
  addEventListener("flyview", (e) => {
    const { index, total, dir } = e.detail;
    const k = total > 1 ? index / (total - 1) : 1, n = 1 + Math.round(k * (N - 1));
    pisObj = k >= 1 ? 1 : Math.min(11 / 12, Math.floor(k * 12) / 12); // de l'1 al 12, i el 13 només al final
    portes.forEach((p) => { p.llumObj = p.i < n ? 1 : 0; });
    if (quieto) pinta(0);
    if (dir > 0) zum(k >= 1 ? [10, 60, 10, 60, 10] : [8, 30, 8]);
  });
  // tocar el cel: hi brilla una estrella
  stage.addEventListener("click", (e) => {
    if (e.target.closest(".slab, button, a, [data-nofly]")) return;
    if (e.clientY < hor) { brills.push({ x: e.clientX, y: e.clientY, t0: performance.now() }); if (brills.length > 30) brills.shift(); zum(10); if (quieto) pinta(0); }
  });
  // en copiar, una de les portes de la catifa s'obre i fa llum
  const obrePorta = () => {
    const tancades = portes.filter((p) => !p.t0);
    if (!tancades.length) return;
    const p = tancades[Math.floor(Math.random() * tancades.length)];
    p.t0 = performance.now(); p.llumObj = 1;
    if (quieto) pinta(0);
  };

  // ---------- cada prompt, darrere d'unes portes d'ascensor de llautó ----------
  const numeros = Array.from({ length: 13 }, (_, k) => `<b${k === 12 ? ' class="x"' : ""}>${k === 12 ? "13" : k + 1}</b>`).join("");
  const obre = (caixa) => {
    if (caixa.classList.contains("sec")) return;
    caixa.classList.add("obre");
    setTimeout(() => { caixa.classList.add("sec"); }, quieto ? 0 : 850);
    setTimeout(() => caixa.querySelector(".doors")?.remove(), quieto ? 0 : 1300);
  };
  const crida = (caixa) => {
    if (caixa._crida || caixa.classList.contains("sec")) return;
    caixa._crida = true;
    caixa.classList.add("crida");
    const bs = [...caixa.querySelectorAll(".ind b")];
    if (quieto) { bs.forEach((b) => b.classList.add("on")); obre(caixa); return; }
    let k = 0;
    const pas = () => {
      bs.forEach((b, j) => b.classList.toggle("on", j === k));
      zum(4);
      if (k === 12) { caixa.classList.add("ding"); zum([10, 60, 10]); setTimeout(() => obre(caixa), 380); return; }
      k++; setTimeout(pas, 70 + k * 4);
    };
    pas();
  };
  document.querySelectorAll(".code").forEach((code) => {
    const caixa = document.createElement("div");
    caixa.className = "lift";
    code.replaceWith(caixa); caixa.appendChild(code);
    document.querySelector(`.cp[data-copy="${code.id}"]`)?.addEventListener("click", () => { obre(caixa); obrePorta(); zum(14); });
    if (quieto) { caixa.classList.add("obre", "sec"); return; }
    caixa.insertAdjacentHTML("beforeend", `<div class="doors" data-nofly role="button" tabindex="0" aria-label="Call the lift to open the doors and read the prompt"><i class="hoja l" aria-hidden="true"></i><i class="hoja r" aria-hidden="true"></i><div class="ind" aria-hidden="true">${numeros}</div><p class="cue" aria-hidden="true">Call the lift</p><p class="cue sub" aria-hidden="true">The prompt is on 13</p><span class="call" aria-hidden="true"><i></i></span></div>`);
    const d = caixa.querySelector(".doors");
    d.addEventListener("click", (e) => { e.preventDefault(); crida(caixa); });
    d.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      e.preventDefault(); crida(caixa);
    });
  });

  // ---------- regles: quan es veuen, hi penja una clau amb borla vermella ----------
  const regles = [...document.querySelectorAll(".slab.rule")];
  regles.forEach((r) => {
    r.insertAdjacentHTML("afterbegin", `<i class="clau" aria-hidden="true"><i class="fob"></i><i class="borla"></i></i>`);
    if (quieto) r.classList.add("lit");
    r.setAttribute("role", "button"); r.tabIndex = 0;
    r._torna = () => { if (quieto) return; r.classList.remove("lit"); void r.offsetWidth; setTimeout(() => r.classList.add("lit"), 80); zum([6, 40, 6]); };
    r.addEventListener("click", r._torna);
    r.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); r._torna(); } });
  });
  addEventListener("flyview", (e) => {
    regles.filter((r) => e.detail.els.includes(r) && !r._vista)
      .forEach((r, n) => { r._vista = true; setTimeout(() => { r.classList.add("lit"); zum([6, 40, 6]); }, (quieto ? 0 : 500) + n * 420); });
  });
})();
