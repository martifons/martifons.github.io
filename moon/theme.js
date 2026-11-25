// MOON — el fons és una finestra oberta de nit i un lavabo rodó a baix, amb la lluna al cel i el seu reflex a l'aigua. En
// avançar, l'aigua gira i baixa i la lluna s'apaga al mateix ritme; a l'última vista només queden les estrelles i el lavabo
// buit. Tocar el cel apaga l'estrella més propera. Cada prompt és sota l'aigua: cal remenar en cercles al voltant del desguàs
// (si pares, es calma i torna a omplir-se). En copiar baixa una cadeneta i el botó s'apaga i s'encén. Les regles surten d'un
// eclipsi. Càmera "wane".
(() => {
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const zum = (p) => { try { if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return; navigator.vibrate && navigator.vibrate(p); } catch {} };
  const stage = document.getElementById("stage");

  // la lluna: disc amb cràters, el mateix per al cel i per a l'aigua
  const lluna = document.createElement("canvas"); lluna.width = lluna.height = 240;
  {
    const c = lluna.getContext("2d");
    let g = c.createRadialGradient(105, 100, 10, 120, 120, 112);
    g.addColorStop(0, "#FFFFFF"); g.addColorStop(.7, "#E9EDF3"); g.addColorStop(1, "#B9C2D2");
    c.fillStyle = g; c.beginPath(); c.arc(120, 120, 110, 0, 6.283); c.fill();
    c.globalCompositeOperation = "source-atop";
    for (const [x, y, r, a] of [[82, 84, 34, .3], [132, 70, 24, .24], [150, 118, 30, .26], [96, 140, 22, .2], [140, 172, 18, .18], [66, 128, 14, .22], [176, 150, 12, .2], [112, 104, 12, .2], [120, 196, 10, .2]]) {
      g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(92,104,128,${a})`); g.addColorStop(.75, `rgba(92,104,128,${a})`); g.addColorStop(1, "rgba(92,104,128,0)");
      c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 6.283); c.fill();
    }
  }
  // espiral de reflex: n braços enrotllats
  const braços = (c, x, y, R, aplana, gir, enrotlla, alfa) => {
    c.lineCap = "round";
    for (let k = 0; k < 6; k++) {
      for (let j = 0; j < 14; j++) {
        const f0 = .1 + .9 * j / 14, f1 = .1 + .9 * (j + 1) / 14, a0 = gir + k * 1.047 + enrotlla * (1 - f0), a1 = gir + k * 1.047 + enrotlla * (1 - f1);
        c.strokeStyle = `rgba(236,243,255,${(alfa * (.85 - .6 * f0) * (k % 2 ? .6 : 1)).toFixed(3)})`; c.lineWidth = Math.max(1, R * .055 * (1.2 - f0 * .7));
        c.beginPath(); c.moveTo(x + Math.cos(a0) * R * f0, y + Math.sin(a0) * R * f0 * aplana); c.lineTo(x + Math.cos(a1) * R * f1, y + Math.sin(a1) * R * f1 * aplana); c.stroke();
      }
    }
  };

  // ---------- la nit ----------
  const cv = document.createElement("canvas");
  cv.id = "night"; cv.setAttribute("aria-hidden", "true");
  document.body.prepend(cv);
  const cx = cv.getContext("2d");
  let W, H, dpr, fons, mar = 0, pica;
  let estels = [];
  const tam = () => {
    dpr = Math.min(2, devicePixelRatio || 1);
    W = cv.width = Math.round(innerWidth * dpr); H = cv.height = Math.round(innerHeight * dpr);
    cv.style.width = innerWidth + "px"; cv.style.height = innerHeight + "px";
    const mobil = innerWidth < 700;
    mar = W * (mobil ? .045 : .07);
    pica = { x: W / 2, y: H * (mobil ? 1.0 : .95), rx: Math.min(W * .56, 520 * dpr), ap: mobil ? .24 : .2 };
    estels = Array.from({ length: mobil ? 46 : 90 }, () => ({ x: rnd(mar, W - mar), y: rnd(0, H * .62), r: rnd(.5, 1.7) * dpr, f: rnd(0, 6.283), off: -1e9 }));
    fons = document.createElement("canvas"); fons.width = W; fons.height = H;
    const c = fons.getContext("2d");
    let g = c.createLinearGradient(0, 0, 0, H * .72);
    g.addColorStop(0, "#0B1734"); g.addColorStop(1, "#22407A");
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    // turons
    c.fillStyle = "#0A1122"; c.beginPath(); c.moveTo(0, H * .66);
    for (let k = 0; k <= 12; k++) c.lineTo(W * k / 12, H * (.64 + .025 * Math.sin(k * 1.7) + .02 * Math.sin(k * .6 + 1)));
    c.lineTo(W, H); c.lineTo(0, H); c.closePath(); c.fill();
    // ampit i paret
    g = c.createLinearGradient(0, H * .76, 0, H);
    g.addColorStop(0, "#39414F"); g.addColorStop(.06, "#1B2029"); g.addColorStop(1, "#0B0E14");
    c.fillStyle = g; c.fillRect(0, H * .76, W, H * .24);
    // marcs de la finestra oberta
    for (const s of [0, 1]) {
      const x = s ? W - mar : 0;
      g = c.createLinearGradient(x, 0, x + mar, 0);
      g.addColorStop(s ? 0 : 1, "#5B6676"); g.addColorStop(s ? .5 : .5, "#2B323E"); g.addColorStop(s ? 1 : 0, "#171B23");
      c.fillStyle = g; c.fillRect(x, 0, mar, H * .76);
      c.fillStyle = "rgba(0,0,0,.35)"; for (const y of [.18, .37, .56]) c.fillRect(x, H * y, mar, 3 * dpr);
    }
  };
  tam();
  addEventListener("resize", tam);

  let p = 0, objP = 0, ultim = 0, gir = 0, girV = 0;
  const pinta = (t) => {
    const dt = Math.min(50, t - (ultim || t)); ultim = t;
    const abans = p;
    p += (objP - p) * (quieto ? 1 : Math.min(1, dt / 1100));
    girV += ((p - abans) / Math.max(1, dt) * 9000 + (p > .04 && p < .97 ? .5 : 0) - girV) * Math.min(1, dt / 400);
    gir += girV * dt / 1000;
    const llum = 1 - p;
    cx.drawImage(fons, 0, 0);
    cx.fillStyle = `rgba(4,7,14,${(.5 * p).toFixed(3)})`; cx.fillRect(0, 0, W, H);
    // estrelles
    for (const s of estels) {
      const e = (t - s.off) / 9000, a = e < 1 ? Math.max(0, (e - .8) * 5) : 1;
      if (a <= 0) continue;
      cx.fillStyle = `rgba(230,238,255,${(a * (.45 + .3 * Math.sin(t / 900 + s.f) + .25 * p)).toFixed(3)})`;
      cx.beginPath(); cx.arc(s.x, s.y, s.r, 0, 6.283); cx.fill();
      if (e < .05 && e > 0) { cx.strokeStyle = `rgba(230,238,255,${(1 - e * 20).toFixed(2)})`; cx.lineWidth = dpr; cx.beginPath(); cx.arc(s.x, s.y, e * 500 * dpr, 0, 6.283); cx.stroke(); }
    }
    for (const s of estels) { const e = (t - s.off) / 420; if (e >= 0 && e < 1) { cx.strokeStyle = `rgba(230,238,255,${(.8 * (1 - e)).toFixed(2)})`; cx.lineWidth = 1.4 * dpr; cx.beginPath(); cx.arc(s.x, s.y, (2 + e * 22) * dpr, 0, 6.283); cx.stroke(); } }
    // la lluna del cel, que s'apaga
    const mobil = innerWidth < 700, mx = W * (mobil ? .5 : .868), my = H * (mobil ? .085 : .22), mr = (mobil ? 30 : 74) * dpr;
    if (llum > .01) {
      const g = cx.createRadialGradient(mx, my, mr * .6, mx, my, mr * 3.2);
      g.addColorStop(0, `rgba(210,225,255,${(.42 * llum).toFixed(3)})`); g.addColorStop(1, "rgba(210,225,255,0)");
      cx.fillStyle = g; cx.fillRect(mx - mr * 3.2, my - mr * 3.2, mr * 6.4, mr * 6.4);
      cx.globalAlpha = Math.min(1, llum * 1.05); cx.drawImage(lluna, mx - mr, my - mr, mr * 2, mr * 2); cx.globalAlpha = 1;
    }
    // el lavabo
    const { x, y, rx, ap } = pica, ry = rx * ap, blanc = 1 - .45 * p;
    let g = cx.createLinearGradient(0, y - ry, 0, y + ry);
    const to = (v) => `rgb(${Math.round(v * blanc)},${Math.round((v + 4) * blanc)},${Math.round((v + 14) * (1 - .32 * p))})`;
    g.addColorStop(0, to(150)); g.addColorStop(1, to(226));
    cx.fillStyle = g; cx.beginPath(); cx.ellipse(x, y, rx, ry, 0, 0, 6.283); cx.fill();
    g = cx.createRadialGradient(x, y, 0, x, y, rx);
    g.addColorStop(0, to(120)); g.addColorStop(1, to(205));
    cx.fillStyle = g; cx.beginPath(); cx.ellipse(x, y, rx * .9, ry * .86, 0, 0, 6.283); cx.fill();
    // desguàs
    cx.fillStyle = "#0B0E14"; cx.beginPath(); cx.ellipse(x, y + ry * .2, rx * .05, ry * .07, 0, 0, 6.283); cx.fill();
    const gl = cx.createRadialGradient(x, y + ry * .2, 0, x, y + ry * .2, rx * .08);
    gl.addColorStop(0, `rgba(240,246,255,${(.75 * p).toFixed(2)})`); gl.addColorStop(1, "rgba(240,246,255,0)");
    cx.fillStyle = gl; cx.beginPath(); cx.ellipse(x, y + ry * .2, rx * .08, ry * .12, 0, 0, 6.283); cx.fill();
    // l'aigua
    const n = 1 - p;
    if (n > .02) {
      const wx = rx * .84 * n, wy = ry * .8 * n, yy = y + ry * .2 * p;
      cx.save(); cx.beginPath(); cx.ellipse(x, yy, wx, wy, 0, 0, 6.283);
      g = cx.createRadialGradient(x, yy, 0, x, yy, wx); g.addColorStop(0, "#0A1428"); g.addColorStop(1, "#1C3766");
      cx.fillStyle = g; cx.globalAlpha = .92; cx.fill(); cx.globalAlpha = 1; cx.clip();
      const barreja = Math.min(1, p * 4), R = wx * .42;
      if (barreja < 1) { cx.globalAlpha = 1 - barreja; cx.drawImage(lluna, x - R, yy - R * ap * 1.1, R * 2, R * 2 * ap * 1.1); cx.globalAlpha = 1; }
      if (barreja > 0) braços(cx, x, yy, wx * .9, wy / wx, gir, 2.5 + p * 3, barreja * .8);
      cx.restore();
      cx.strokeStyle = "rgba(220,234,255,.35)"; cx.lineWidth = 1.5 * dpr; cx.beginPath(); cx.ellipse(x, yy, wx, wy, 0, 0, 6.283); cx.stroke();
    }
    cx.strokeStyle = `rgba(255,255,255,${(.75 * blanc).toFixed(2)})`; cx.lineWidth = 2 * dpr; cx.beginPath(); cx.ellipse(x, y, rx * .985, ry * .97, 0, 3.3, 6.1); cx.stroke();
  };
  const bucle = (t) => { requestAnimationFrame(bucle); pinta(t); };
  if (quieto) pinta(0); else requestAnimationFrame(bucle);
  addEventListener("resize", () => { if (quieto) pinta(0); });

  addEventListener("flyview", (e) => {
    const { index, total, dir } = e.detail;
    objP = total > 1 ? index / (total - 1) : 0;
    if (dir) zum(dir > 0 ? [6, 30, 10, 30, 14] : 6);
    if (quieto) pinta(0);
  });

  // tocar el cel: s'apaga l'estrella més propera
  stage.addEventListener("click", (e) => {
    if (e.target.closest(".slab, button, a")) return;
    const x = e.clientX * dpr, y = e.clientY * dpr, t = performance.now();
    const viva = estels.filter((s) => t - s.off > 9000).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0];
    if (!viva) return;
    viva.off = t; zum(10);
    if (quieto) pinta(t);
  });

  // ---------- cada prompt, sota l'aigua: remena en cercles ----------
  document.querySelectorAll(".code").forEach((code) => {
    const caja = document.createElement("div");
    caja.className = "bowl on";
    code.replaceWith(caja); caja.appendChild(code);
    caja.insertAdjacentHTML("beforeend", `<div class="basin" data-nofly role="button" tabindex="0" aria-label="Stir the water in circles around the drain until it runs out and reveals the prompt"><canvas aria-hidden="true"></canvas><p class="count">Drained <b>0</b>%</p><p class="cue">Stir in circles</p><div class="meter"><i></i></div></div>`);
    const box = caja.querySelector(".basin"), c0 = box.querySelector("canvas"), c = c0.getContext("2d");
    const num = box.querySelector(".count b"), avis = box.querySelector(".cue"), barra = box.querySelector(".meter i");
    let w = 0, h = 0, d = 1, m = 0, fet = false, antes = 0, v = 0, ang = 0, enr = 0, agafat = false, ua = 0, ut = 0, tocat = false, vist = "";
    const di = (s) => { if (s !== vist) { vist = s; avis.textContent = s; } };
    const dibuixa = (t) => {
      if (!w) return;
      c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h);
      const x = w / 2, y = h * .52, R0 = Math.hypot(w / 2, h * .54) * 1.04, R = R0 * Math.max(0, 1 - Math.min(1, m));
      if (R > 2) {
        const ona = (k) => R + Math.sin(k * 5 + ang * 1.3) * Math.min(7, R * .05) * Math.min(1, Math.abs(v) / 4);
        c.save(); c.beginPath();
        for (let k = 0; k <= 60; k++) { const a = k / 60 * 6.283, r = ona(a); k ? c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r) : c.moveTo(x + r, y); }
        c.closePath();
        const g = c.createRadialGradient(x, y, 0, x, y, R);
        g.addColorStop(0, "#050A16"); g.addColorStop(.35, "#0D1E3F"); g.addColorStop(1, "#23457E");
        c.fillStyle = g; c.fill();
        c.save(); c.clip();
        const s = Math.min(1, enr / 3), rm = Math.min(w, h) * .23 * Math.min(1, R / (Math.min(w, h) * .4));
        if (s < 1) { c.save(); c.globalAlpha = 1 - s; c.translate(x, y); c.rotate(ang * .25); c.drawImage(lluna, -rm * 1.1, -rm * 1.1, rm * 2.2, rm * 2.2); c.restore(); }
        if (s > 0) braços(c, x, y, Math.min(R * .94, Math.min(w, h) * (.28 + .3 * s)), 1, ang, Math.sign(v || 1) * Math.min(6.5, enr), s);
        // ull del remolí
        const ull = 5 + Math.min(26, Math.abs(v) * 2.4);
        const gu = c.createRadialGradient(x, y, 0, x, y, ull * 1.8); gu.addColorStop(0, "rgba(0,0,0,.95)"); gu.addColorStop(.55, "rgba(2,5,12,.7)"); gu.addColorStop(1, "rgba(2,5,12,0)");
        c.fillStyle = gu; c.beginPath(); c.arc(x, y, ull * 1.8, 0, 6.283); c.fill();
        c.restore();
        c.strokeStyle = "rgba(222,236,255,.8)"; c.lineWidth = 2.5; c.stroke(); c.restore();
        if (!tocat) {
          // fletxa circular d'ajuda
          const r = Math.min(w, h) * .34; c.strokeStyle = "rgba(255,233,176,.95)"; c.lineWidth = 3; c.lineCap = "round"; c.setLineDash([2, 9]);
          const a0 = -2.4 + (quieto ? 0 : Math.sin(t / 700) * .25); c.beginPath(); c.arc(x, y, r, a0, a0 + 4.2); c.stroke(); c.setLineDash([]);
          const a1 = a0 + 4.2, px = x + Math.cos(a1) * r, py = y + Math.sin(a1) * r; c.fillStyle = "#FFE9B0"; c.save(); c.translate(px, py); c.rotate(a1 + Math.PI / 2); c.beginPath(); c.moveTo(12, 0); c.lineTo(-5, -8); c.lineTo(-5, 8); c.closePath(); c.fill(); c.restore();
        }
      }
      num.textContent = Math.round(Math.min(1, m) * 100); barra.style.width = (Math.min(1, m) * 100).toFixed(1) + "%";
      caja.style.setProperty("--m", Math.min(1, m).toFixed(2));
    };
    const obre = () => {
      if (fet) return; fet = true; m = 1; dibuixa(0); di("Gone");
      zum([8, 25, 12, 25, 18, 25, 30]);
      caja.style.removeProperty("--m"); caja.classList.remove("on"); caja.classList.add("off"); box.tabIndex = -1; box.setAttribute("aria-hidden", "true");
    };
    const munta = () => {
      w = box.clientWidth; h = box.clientHeight; if (!w || !h) return;
      d = Math.min(2, devicePixelRatio || 1); c0.width = Math.round(w * d); c0.height = Math.round(h * d);
      dibuixa(performance.now());
    };
    const volta = (t) => {
      if (fet) return;
      requestAnimationFrame(volta);
      const dt = Math.min(50, t - (antes || t)); antes = t;
      if (agafat && performance.now() - ut > 120) v *= Math.exp(-dt / 250); // el dit quiet frena
      else if (!agafat) v *= Math.exp(-dt / 900);
      ang += v * dt / 1000;
      const b = Math.abs(v);
      enr += ((b > .8 ? Math.min(7, 1 + b * .7) : 0) - enr) * Math.min(1, dt / 700);
      if (b > 1.6) {
        m += Math.min(b, 9) / 9 * dt / 1900; di(b < 4 ? "Faster. Keep it turning." : "Down it goes.");
        if (m >= 1) return obre();
      } else if (tocat) {
        const hi = m > .02; m = Math.max(0, m - dt / 6000); di(hi ? "It's calming down. Keep stirring." : "Stir in circles");
      }
      dibuixa(t);
    };
    const angle = (e) => { const r = box.getBoundingClientRect(); return [e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height * .52]; };
    box.addEventListener("pointerdown", (e) => {
      if (fet) return;
      tocat = true;
      if (quieto) { m += .5; dibuixa(0); if (m >= 1) obre(); return; }
      agafat = true; const [x, y] = angle(e); ua = Math.atan2(y, x); ut = performance.now(); zum(6);
      try { box.setPointerCapture(e.pointerId); } catch {}
    });
    box.addEventListener("pointermove", (e) => {
      if (!agafat || fet) return;
      const [x, y] = angle(e), ara = performance.now(); if (Math.hypot(x, y) < 14) return;
      const a = Math.atan2(y, x); let da = a - ua; if (da > Math.PI) da -= 6.2832; if (da < -Math.PI) da += 6.2832;
      const dt = Math.max(6, ara - ut); ua = a; ut = ara;
      const obj = Math.max(-14, Math.min(14, da / dt * 1000));
      v += (obj - v) * Math.min(.5, dt / 60);
    });
    const deixa = () => { agafat = false; };
    box.addEventListener("pointerup", deixa); box.addEventListener("pointercancel", deixa);
    box.addEventListener("keydown", (e) => {
      if (fet || (e.key !== "Enter" && e.key !== " ")) return;
      e.preventDefault(); tocat = true; if (quieto) return obre();
      v = Math.min(12, v + 4); // amb teclat: cada premuda és una remenada
    });
    caja.parentElement.querySelector(".cp")?.addEventListener("click", obre);
    munta(); addEventListener("resize", munta);
    if (!w) requestAnimationFrame(munta);
    if (!quieto) requestAnimationFrame(volta);
  });

  // en copiar: la cadeneta baixa, s'estira, i el llum del botó s'apaga i s'encén
  document.querySelectorAll(".cp[data-copy]").forEach((b) => b.addEventListener("click", () => {
    if (quieto) return;
    const r = b.getBoundingClientRect(), k = document.createElement("i");
    k.className = "beads"; k.setAttribute("aria-hidden", "true");
    k.style.left = (r.left + r.width * .82) + "px"; k.style.top = (r.top + r.height / 2 - 92) + "px";
    document.body.appendChild(k); k.addEventListener("animationend", () => k.remove());
    setTimeout(() => { b.classList.add("lampoff"); zum(14); }, 600);
    setTimeout(() => { b.classList.remove("lampoff"); zum(8); }, 980);
  }));

  // ---------- regles: surten d'un eclipsi ----------
  const regles = [...document.querySelectorAll(".slab.rule")];
  regles.forEach((s) => {
    s.insertAdjacentHTML("beforeend", `<i class="shade" aria-hidden="true"></i>`);
    if (!quieto) s.classList.add("fosca");
    s.setAttribute("role", "button"); s.tabIndex = 0;
    s._eclipsi = () => { if (quieto) return; s.classList.add("fosca"); void s.offsetWidth; setTimeout(() => s.classList.remove("fosca"), 380); zum([6, 40, 6]); };
    s.addEventListener("click", s._eclipsi);
    s.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); s._eclipsi(); } });
  });
  addEventListener("flyview", (e) => {
    regles.filter((s) => e.detail.els.includes(s) && !s._vista)
      .forEach((s, n) => { s._vista = true; setTimeout(() => { s.classList.remove("fosca"); zum([6, 40, 6]); }, (quieto ? 0 : 500) + n * 420); });
  });
})();
