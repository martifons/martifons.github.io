// GLOBE — el fons és l'interior d'una bola de neu de nit: una plaça de poble amb cases de fusta i un fanal al fons, la neu que
// puja lentament i el vidre corb de la cúpula com un arc reflectit a les vores. Agitar (arrossegar de pressa, o sacsejar el
// mòbil un cop fet un gest) aixeca la neu en un remolí que s'assenta i torna a pujar. A l'última vista, i de tant en tant,
// darrere del vidre s'obre una llum càlida enorme i desenfocada amb dos ulls que parpellegen (abstracte, sense cara).
// Cada prompt comença entelat: es neteja passant-hi el dit o tocant-lo. En copiar, esclaten flocs. Càmera "orbit".
(() => {
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const zum = (p) => { try { if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return; navigator.vibrate && navigator.vibrate(p); } catch {} };
  const stage = document.getElementById("stage");

  // ---------- l'escena ----------
  const cv = document.createElement("canvas");
  cv.id = "globe"; cv.setAttribute("aria-hidden", "true");
  document.body.prepend(cv);
  const cx = cv.getContext("2d");
  let W, H, dpr, mobil, fons, vidre, neu = [], llum = null;
  const tam = () => {
    dpr = Math.min(2, devicePixelRatio || 1); // mai més de 2: la neu no necessita més resolució
    W = cv.width = Math.round(innerWidth * dpr); H = cv.height = Math.round(innerHeight * dpr);
    cv.style.width = innerWidth + "px"; cv.style.height = innerHeight + "px";
    mobil = innerWidth < 700;
    const u = dpr * (mobil ? .72 : 1), terra = H * (mobil ? .93 : .88);
    // el cel, el terra nevat i el poble, pintats un sol cop
    fons = document.createElement("canvas"); fons.width = W; fons.height = H;
    const c = fons.getContext("2d");
    let g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#050914"); g.addColorStop(.6, "#0E1A38"); g.addColorStop(1, "#1B2D52");
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    // cases de fusta: cos, teulat a dues aigües i bigues clares
    let x = -30 * u;
    const cases = [];
    while (x < W + 30 * u) {
      const w = rnd(110, 190) * u, h = rnd(70, 130) * u, ta = rnd(40, 66) * u, y = terra - h;
      c.fillStyle = "#0A1124"; c.fillRect(x, y, w, h + 4 * u);
      c.beginPath(); c.moveTo(x - 10 * u, y); c.lineTo(x + w / 2, y - ta); c.lineTo(x + w + 10 * u, y); c.closePath(); c.fill();
      c.strokeStyle = "rgba(120,92,60,.35)"; c.lineWidth = 1.4 * u;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + h); c.moveTo(x + w, y); c.lineTo(x + w, y + h); c.moveTo(x, y + h * .5); c.lineTo(x + w, y + h * .5); c.stroke();
      c.strokeStyle = "rgba(225,235,255,.5)"; c.lineWidth = 2.2 * u; // neu sobre el teulat
      c.beginPath(); c.moveTo(x - 10 * u, y - 1 * u); c.lineTo(x + w / 2, y - ta - 1 * u); c.lineTo(x + w + 10 * u, y - 1 * u); c.stroke();
      const nf = Math.max(1, Math.floor(w / (50 * u)));
      for (let k = 0; k < nf; k++) {
        const fw = 12 * u, fh = 17 * u, px = x + (k + .5) * w / nf - fw / 2, py = y + h * .22;
        const on = Math.random() < .45;
        if (on) {
          const gl = c.createRadialGradient(px + fw / 2, py + fh / 2, 0, px + fw / 2, py + fh / 2, fw * 2.6);
          gl.addColorStop(0, "rgba(255,190,100,.3)"); gl.addColorStop(1, "rgba(255,190,100,0)");
          c.fillStyle = gl; c.fillRect(px - fw * 2.5, py - fw * 2, fw * 6, fh + fw * 4);
        }
        c.fillStyle = on ? "#FFC878" : "#142038"; c.fillRect(px, py, fw, fh);
        c.fillStyle = "rgba(10,17,36,.9)"; c.fillRect(px + fw / 2 - .6 * u, py, 1.2 * u, fh);
      }
      cases.push({ x, w });
      x += w + rnd(8, 30) * u;
    }
    // el terra: un turó suau de neu
    g = c.createLinearGradient(0, terra - 20 * u, 0, H);
    g.addColorStop(0, "#C9D6EE"); g.addColorStop(1, "#7F93BA");
    c.fillStyle = g; c.beginPath(); c.moveTo(0, H);
    for (let i = 0; i <= 40; i++) { const px = W * i / 40; c.lineTo(px, terra - 10 * u + Math.sin(i * .5) * 7 * u - Math.sin(Math.PI * i / 40) * 12 * u); }
    c.lineTo(W, H); c.closePath(); c.fill();
    // el fanal de la plaça
    const lx = W * (mobil ? .22 : .3), lt = terra - 150 * u;
    c.fillStyle = "#05080F"; c.fillRect(lx - 2.5 * u, lt, 5 * u, 150 * u);
    c.fillRect(lx - 9 * u, lt - 16 * u, 18 * u, 18 * u);
    c.beginPath(); c.moveTo(lx - 12 * u, lt - 16 * u); c.lineTo(lx, lt - 26 * u); c.lineTo(lx + 12 * u, lt - 16 * u); c.fill();
    llum = { x: lx, y: lt - 7 * u, r: 150 * u };
    // el vidre: vora fosca amb reflex blau, i un arc brillant a dalt a l'esquerra (la cúpula)
    vidre = document.createElement("canvas"); vidre.width = W; vidre.height = H;
    const v = vidre.getContext("2d");
    g = v.createRadialGradient(W / 2, H * .48, Math.min(W, H) * .42, W / 2, H * .48, Math.hypot(W, H) * .56);
    g.addColorStop(0, "rgba(150,190,255,0)"); g.addColorStop(1, "rgba(150,190,255,.2)");
    v.fillStyle = g; v.fillRect(0, 0, W, H);
    const rx = W * .5 - 14 * dpr, ry = H * .5 - 14 * dpr;
    v.lineCap = "round";
    for (const [a0, a1, al, lw] of [[3.5, 4.5, .5, 3], [3.2, 3.55, .25, 2], [4.6, 5.0, .22, 2], [.1, .45, .16, 2]]) {
      v.strokeStyle = `rgba(235,245,255,${al})`; v.lineWidth = lw * dpr;
      v.beginPath(); v.ellipse(W / 2, H / 2, rx, ry, 0, a0, a1); v.stroke();
    }
    // la neu: floc a floc, tots pugen
    neu = [];
    const n = mobil ? 90 : 170;
    for (let i = 0; i < n; i++) neu.push({ x: Math.random() * W, y: Math.random() * H, r: rnd(.8, 2.6) * dpr, vy: rnd(10, 28) * dpr, f: rnd(0, 6.3), a: rnd(.4, .95), ex: 0, ey: 0 });
  };
  tam();
  addEventListener("resize", () => { tam(); if (quieto) pinta(0); });

  // ---------- l'energia de l'agitació (0..1) i la llum de darrere del vidre ----------
  let e = 0, ultim = 0, ullP = 0, ullObj = 0, ullFins = 0, parp = -1e9, parpProx = 2500, ullProx = 30000;
  const agita = (q) => { e = Math.min(1, e + q); };

  const ulls = (t) => {
    if (ullP < .01) return;
    // una llum càlida, enorme i fora de focus, a dalt, darrere del vidre
    const cxg = W / 2, cyg = H * .2, R = Math.max(W, H) * .6;
    let g = cx.createRadialGradient(cxg, cyg, 0, cxg, cyg, R);
    g.addColorStop(0, `rgba(255,190,110,${(.3 * ullP).toFixed(3)})`); g.addColorStop(.5, `rgba(255,160,90,${(.1 * ullP).toFixed(3)})`); g.addColorStop(1, "rgba(255,150,80,0)");
    cx.fillStyle = g; cx.fillRect(0, 0, W, H);
    // dos ulls tous que parpellegen: llum fosca difusa, no una cara
    const b = Math.min(1, Math.abs((t - parp) / 280 - 1)), alt = (.25 + .75 * (quieto ? 1 : b));
    const sep = W * (mobil ? .22 : .12), ew = Math.min(W, H) * .1, eh = ew * 1.3 * alt;
    for (const sx of [-1, 1]) {
      const px = cxg + sx * sep;
      g = cx.createRadialGradient(px, cyg, 0, px, cyg, ew * 1.5);
      g.addColorStop(0, `rgba(60,30,20,${(.42 * ullP).toFixed(3)})`); g.addColorStop(1, "rgba(60,30,20,0)");
      cx.save(); cx.translate(px, cyg); cx.scale(1, eh / ew); cx.translate(-px, -cyg);
      cx.fillStyle = g; cx.beginPath(); cx.arc(px, cyg, ew * 1.5, 0, 6.283); cx.fill(); cx.restore();
    }
  };

  const pinta = (t) => {
    const dt = Math.min(50, t - (ultim || t)); ultim = t;
    const s = dt / 1000;
    e *= Math.exp(-dt / 1700);
    ullP += (ullObj - ullP) * (quieto ? 1 : Math.min(1, dt / 1400));
    if (!quieto) {
      if (t > parp + parpProx) { parp = t; parpProx = rnd(2200, 4500); }
      if (t > ullProx && ullObj === 0 && !ullFins) { ullObj = 1; ullFins = t + 6500; }
      if (ullFins && t > ullFins) { ullObj = 0; ullFins = 0; ullProx = t + rnd(35000, 60000); }
    }
    cx.drawImage(fons, 0, 0);
    ulls(t);
    // la neu pujant; l'agitació hi afegeix un remolí al voltant del centre i empentes, que es dissolen
    const mx = W / 2, my = H * .55;
    for (const p of neu) {
      if (e > .02) {
        const dx = p.x - mx, dy = p.y - my, d = Math.hypot(dx, dy) + 40;
        p.ex += (-dy / d * 900 + rnd(-300, 300)) * e * s * dpr;
        p.ey += (dx / d * 500 + rnd(-500, 300)) * e * s * dpr;
      }
      p.ex *= Math.exp(-dt / 900); p.ey *= Math.exp(-dt / 900);
      p.f += s * 1.3;
      p.x += (Math.sin(p.f) * 9 * dpr) * s + p.ex * s;
      p.y -= p.vy * s - p.ey * s;
      if (p.y < -6 * dpr) { p.y = H + 6 * dpr; p.x = Math.random() * W; }
      else if (p.y > H + 40 * dpr) p.y = -4 * dpr;
      if (p.x < -10) p.x = W + 8; else if (p.x > W + 10) p.x = -8;
      cx.fillStyle = `rgba(255,255,255,${p.a.toFixed(2)})`;
      cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 6.283); cx.fill();
    }
    // el fanal, amb un halo que tremola una mica
    const f = 1 + .05 * Math.sin(t / 130) + .03 * Math.sin(t / 53);
    const g = cx.createRadialGradient(llum.x, llum.y, 0, llum.x, llum.y, llum.r * f);
    g.addColorStop(0, "rgba(255,214,150,.5)"); g.addColorStop(.25, "rgba(255,190,110,.18)"); g.addColorStop(1, "rgba(255,180,100,0)");
    cx.fillStyle = g; cx.fillRect(llum.x - llum.r, llum.y - llum.r, llum.r * 2, llum.r * 2);
    cx.drawImage(vidre, 0, 0);
  };
  let vist = true;
  const bucle = (t) => { requestAnimationFrame(bucle); if (!vist) return; pinta(t); };
  if (quieto) pinta(0); else requestAnimationFrame(bucle);
  document.addEventListener("visibilitychange", () => { vist = !document.hidden; ultim = 0; }); // pausa amb la pestanya amagada

  // ---------- agitar: arrossegar de pressa o sacsejar el mòbil ----------
  let lx = 0, ly = 0, lt = 0, pausa = false;
  addEventListener("pointermove", (ev) => {
    if (quieto) return;
    const t = ev.timeStamp, dt = t - lt;
    if (lt && dt > 0 && dt < 80 && !ev.target.closest?.(".fog")) {
      const v = Math.hypot(ev.clientX - lx, ev.clientY - ly) / dt; // px per ms
      if (v > 1.6) agita(Math.min(.25, (v - 1.6) * .05));
    }
    lx = ev.clientX; ly = ev.clientY; lt = t;
  }, { passive: true });
  const movement = (ev) => {
    const a = ev.accelerationIncludingGravity || ev.acceleration;
    if (!a) return;
    const m = Math.hypot(a.x || 0, a.y || 0, a.z || 0);
    if (m > 16 && !quieto) { agita(Math.min(.4, (m - 16) * .03)); zum(8); }
  };
  // el sensor de moviment, només després d'un gest de l'usuari (a iOS demana permís)
  if (matchMedia("(pointer: coarse)").matches && "DeviceMotionEvent" in window) {
    const demana = () => {
      removeEventListener("pointerup", demana);
      try {
        if (typeof DeviceMotionEvent.requestPermission === "function") {
          DeviceMotionEvent.requestPermission().then((r) => { if (r === "granted") addEventListener("devicemotion", movement); }).catch(() => {});
        } else addEventListener("devicemotion", movement);
      } catch {}
    };
    addEventListener("pointerup", demana);
  }

  // l'última vista obre els ulls; la resta, només de tant en tant
  addEventListener("flyview", (ev) => {
    const { index, total } = ev.detail;
    const ara = total > 1 && index === total - 1;
    ullObj = ara ? 1 : 0; ullFins = 0;
    if (!ara) ullProx = performance.now() + rnd(20000, 40000);
    if (ara) { agita(.5); zum([10, 60, 6]); }
    if (quieto) pinta(0);
  });
  // tocar el fons també l'agita
  stage.addEventListener("click", (ev) => { if (ev.target.closest(".slab, button, a")) return; agita(.45); zum([8, 30, 8]); });

  // ---------- cada prompt, entelat com el vidre amb l'alè ----------
  const aclara = (caixa) => { if (caixa.classList.contains("clear")) return; caixa.classList.add("clear"); setTimeout(() => caixa.querySelector(".fog")?.remove(), 800); };
  document.querySelectorAll(".code").forEach((code) => {
    const caixa = document.createElement("div");
    caixa.className = "fogbox";
    code.replaceWith(caixa); caixa.appendChild(code);
    if (quieto) { caixa.classList.add("clear"); return; }
    caixa.insertAdjacentHTML("beforeend", `<div class="fog" data-nofly role="button" tabindex="0" aria-label="Clear the fogged prompt: wipe it with your finger, or tap"><canvas></canvas><p class="cue">Wipe the glass</p><p class="cue sub">or tap to clear it</p></div>`);
    const fog = caixa.querySelector(".fog"), cn = fog.querySelector("canvas");
    let c2 = null, w = 0, h = 0, cel = new Set(), cols = 0, files = 0, premut = false, mx = 0, my = 0, tocat = false;
    const prepara = () => {
      const b = fog.getBoundingClientRect(); if (!b.width) return;
      if (c2 && Math.abs(b.width - w) < 2 && Math.abs(b.height - h) < 2) return;
      w = b.width; h = b.height; const d = Math.min(2, devicePixelRatio || 1);
      cn.width = Math.round(w * d); cn.height = Math.round(h * d);
      c2 = cn.getContext("2d"); c2.scale(d, d);
      const g = c2.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, "rgba(208,222,242,.97)"); g.addColorStop(1, "rgba(184,202,230,.97)");
      c2.fillStyle = g; c2.fillRect(0, 0, w, h);
      for (let i = 0; i < 40; i++) { c2.fillStyle = `rgba(255,255,255,${rnd(.05, .16).toFixed(2)})`; c2.beginPath(); c2.arc(rnd(0, w), rnd(0, h), rnd(8, 40), 0, 6.283); c2.fill(); }
      cols = Math.max(4, Math.round(w / 26)); files = Math.max(2, Math.round(h / 26)); cel = new Set();
      c2.globalCompositeOperation = "destination-out";
    };
    const frega = (x, y) => {
      prepara(); if (!c2) return;
      c2.lineCap = "round"; c2.lineWidth = 34; c2.strokeStyle = "#000";
      c2.beginPath(); c2.moveTo(mx, my); c2.lineTo(x, y); c2.stroke();
      mx = x; my = y;
      cel.add(Math.floor(x / w * cols) + "," + Math.floor(y / h * files));
      caixa.classList.add("wiped");
      if (cel.size >= cols * files * .5) { aclara(caixa); zum([8, 30, 8]); }
    };
    const lloc = (ev) => { const b = fog.getBoundingClientRect(); return [ev.clientX - b.left, ev.clientY - b.top]; };
    fog.addEventListener("pointerenter", prepara);
    fog.addEventListener("pointerdown", (ev) => {
      ev.preventDefault(); prepara(); premut = true; tocat = true;
      try { fog.setPointerCapture(ev.pointerId); } catch {}
      [mx, my] = lloc(ev); frega(mx + .1, my);
    });
    fog.addEventListener("pointermove", (ev) => {
      const [x, y] = lloc(ev);
      if (ev.pointerType === "mouse" && !premut) { if (!tocat) { [mx, my] = [x, y]; tocat = true; } frega(x, y); return; } // amb ratolí, passar-hi per sobre ja neteja
      if (premut) frega(x, y);
    });
    fog.addEventListener("pointerleave", () => { tocat = false; });
    const deixa = (ev) => {
      premut = false;
      // un toc sense arrossegar, també l'aclareix tot
      if (ev && ev.type === "pointerup" && cel.size < 4) aclara(caixa);
    };
    fog.addEventListener("pointerup", deixa); fog.addEventListener("pointercancel", () => deixa());
    fog.addEventListener("keydown", (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); aclara(caixa); } });
    // el botó de copiar sempre copia, i de pas neteja el vidre
    caixa.parentElement.querySelector(".cp")?.addEventListener("click", () => aclara(caixa));
  });

  // ---------- en copiar: un esclat de flocs del botó ----------
  document.querySelectorAll(".cp[data-copy]").forEach((b) => b.addEventListener("click", () => {
    if (quieto) return;
    const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + 4;
    for (let i = 0; i < 16; i++) {
      const s = document.createElement("i"), a = rnd(-2.9, -.25), d = rnd(40, 110);
      s.className = "flake"; s.setAttribute("aria-hidden", "true");
      s.style.left = (x + rnd(-r.width / 3, r.width / 3)) + "px"; s.style.top = y + "px";
      s.style.setProperty("--dx", (Math.cos(a) * d).toFixed(0) + "px"); s.style.setProperty("--dy", (Math.sin(a) * d - 20).toFixed(0) + "px");
      s.style.animationDelay = (i * 20) + "ms";
      document.body.appendChild(s); setTimeout(() => s.remove(), 1500);
    }
    zum([6, 50, 4]);
  }));

  // ---------- regles: petites bases de bola de neu; tocar-ne una sacseja la bola ----------
  const regles = [...document.querySelectorAll(".slab.rule")];
  regles.forEach((s) => {
    s.insertAdjacentHTML("beforeend", `<i class="snowbase" aria-hidden="true"><b></b></i>`);
    if (quieto) s.classList.add("shaken");
    s.setAttribute("role", "button"); s.tabIndex = 0;
    s._sacseja = () => { if (quieto) return; s.classList.remove("shaken"); void s.offsetWidth; s.classList.add("shaken"); agita(.7); zum([6, 40, 6]); };
    s.addEventListener("click", s._sacseja);
    s.addEventListener("keydown", (ev) => { if (ev.key === "Enter") { ev.preventDefault(); s._sacseja(); } });
  });
  addEventListener("flyview", (ev) => {
    regles.filter((s) => ev.detail.els.includes(s) && !s._vista)
      .forEach((s, n) => { s._vista = true; setTimeout(() => { s.classList.add("shaken"); zum([6, 40, 6]); }, (quieto ? 0 : 500) + n * 420); });
  });
})();
