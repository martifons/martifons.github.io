// FACE (reel13) — "do you think I'm real?". El fondo es piel: una textura hecha por código (poros, rojeces,
// pecas, vello con la luz de la ventana) que se acerca a cada parada, como el móvil que se pega a la mejilla.
// Al pulsar en cualquier sitio la piel se hunde bajo el dedo y vuelve con un muelle, el beat del clip 2.
// Arriba, un chip "Filter: off". Al copiar, el botón sella "Not a filter".
(() => {
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cv = document.createElement("canvas");
  cv.id = "skin"; cv.setAttribute("aria-hidden", "true");
  document.body.prepend(cv);
  const cx = cv.getContext("2d");

  // ---------- la textura, una vez ----------
  const T = 900;
  const tex = document.createElement("canvas");
  tex.width = tex.height = T;
  const t = tex.getContext("2d");
  let semilla = 13;
  const rnd = () => ((semilla = (semilla * 16807) % 2147483647) / 2147483647);
  const g0 = t.createLinearGradient(0, 0, T, T);
  g0.addColorStop(0, "#E3C4AC"); g0.addColorStop(.55, "#C9A88E"); g0.addColorStop(1, "#B98C74");
  t.fillStyle = g0; t.fillRect(0, 0, T, T);
  for (let i = 0; i < 26; i++) { // rojeces
    const x = rnd() * T, y = rnd() * T, r = 40 + rnd() * 130;
    const g = t.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(176, 92, 78, ${.08 + rnd() * .12})`); g.addColorStop(1, "rgba(176, 92, 78, 0)");
    t.fillStyle = g; t.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  for (let i = 0; i < 70; i++) { // pecas
    t.fillStyle = `rgba(140, 90, 62, ${.15 + rnd() * .25})`;
    t.beginPath(); t.ellipse(rnd() * T, rnd() * T, 1.5 + rnd() * 3, 1.2 + rnd() * 2.6, rnd() * 3, 0, 7); t.fill();
  }
  for (let i = 0; i < 5200; i++) { // poros: hoyo oscuro con su borde de luz
    const x = rnd() * T, y = rnd() * T, r = .6 + rnd() * 1.5;
    t.fillStyle = "rgba(255, 236, 220, .16)"; t.beginPath(); t.arc(x - .7, y - .7, r + .5, 0, 7); t.fill();
    t.fillStyle = `rgba(92, 56, 42, ${.22 + rnd() * .3})`; t.beginPath(); t.arc(x, y, r, 0, 7); t.fill();
  }
  t.lineCap = "round";
  for (let i = 0; i < 420; i++) { // vello, cogiendo la luz de un lado
    const x = rnd() * T, y = rnd() * T, l = 4 + rnd() * 9, a = -.9 + rnd() * .5;
    t.strokeStyle = `rgba(250, 232, 210, ${.12 + rnd() * .18})`; t.lineWidth = .6;
    t.beginPath(); t.moveTo(x, y); t.quadraticCurveTo(x + l * .5, y - 2, x + Math.cos(a) * l, y + Math.sin(a) * l); t.stroke();
  }

  // ---------- estado ----------
  let W = 0, H = 0, dpr = 1;
  let zoom = 1, zoomMeta = 1, idx = 0;
  const hoyos = []; // {x, y, t0}
  const medir = () => {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    pinta(performance.now());
  };

  const pinta = (ahora) => {
    cx.clearRect(0, 0, W, H);
    // la piel, en mosaico, escalada por el zoom de la parada
    const lado = Math.max(W, H) * .62 * zoom;
    const desX = (W / 2) - lado * (.5 + idx * .17 % 1), desY = (H / 2) - lado * (.5 + idx * .11 % 1);
    const x0 = ((desX % lado) + lado) % lado - lado, y0 = ((desY % lado) + lado) % lado - lado;
    for (let x = x0; x < W; x += lado) for (let y = y0; y < H; y += lado) cx.drawImage(tex, x, y, lado, lado);
    // la ventana: luz fría de un lado, sombra suave al otro
    const luz = cx.createLinearGradient(0, 0, W, 0);
    luz.addColorStop(0, "rgba(220, 232, 240, .20)"); luz.addColorStop(.5, "rgba(0, 0, 0, .18)"); luz.addColorStop(1, "rgba(18, 12, 10, .62)");
    cx.fillStyle = luz; cx.fillRect(0, 0, W, H);
    // los hoyos del dedo: se hunden y vuelven con muelle
    for (let i = hoyos.length - 1; i >= 0; i--) {
      const h = hoyos[i], s = (ahora - h.t0) / 1000;
      if (s > 1.6) { hoyos.splice(i, 1); continue; }
      const prof = Math.min(1, s / .12) * Math.exp(-s * 3.2) * Math.cos(Math.max(0, s - .12) * 9);
      const r = 70 + 30 * Math.abs(prof);
      const g = cx.createRadialGradient(h.x + 8, h.y + 10, 2, h.x, h.y, r);
      if (prof > 0) { // hundido: centro oscuro, borde con luz
        g.addColorStop(0, `rgba(60, 30, 22, ${.42 * prof})`);
        g.addColorStop(.6, `rgba(150, 70, 58, ${.18 * prof})`);
        g.addColorStop(.85, `rgba(255, 232, 214, ${.22 * prof})`);
      } else { // rebote: la piel sale un poco
        g.addColorStop(0, `rgba(255, 236, 222, ${.28 * -prof})`);
        g.addColorStop(.8, `rgba(80, 40, 30, ${.12 * -prof})`);
      }
      g.addColorStop(1, "rgba(0, 0, 0, 0)");
      cx.fillStyle = g; cx.beginPath(); cx.arc(h.x, h.y, r, 0, 7); cx.fill();
    }
  };

  let corriendo = false;
  const bucle = (ahora) => {
    zoom += (zoomMeta - zoom) * (quieto ? 1 : .06);
    pinta(ahora);
    if (hoyos.length || Math.abs(zoomMeta - zoom) > .002) requestAnimationFrame(bucle);
    else corriendo = false;
  };
  const arranca = () => { if (!corriendo) { corriendo = true; requestAnimationFrame(bucle); } };

  addEventListener("resize", medir);
  addEventListener("flyview", (e) => {
    idx = e.detail.index || 0;
    zoomMeta = 1 + idx * .22;
    arranca();
  });
  addEventListener("pointerdown", (e) => {
    if (quieto || e.target.closest("button, a, pre, code, video, .cp")) return;
    hoyos.push({ x: e.clientX, y: e.clientY, t0: performance.now() });
    if (hoyos.length > 6) hoyos.shift();
    arranca();
  }, { passive: true });
  medir();

  // ---------- chip "Filter: off" ----------
  const chip = document.createElement("div");
  chip.id = "filter"; chip.className = "hud";
  chip.innerHTML = `<i></i>Filter <b>off</b>`;
  document.body.append(chip);

  // ---------- al copiar: "Not a filter" ----------
  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const s = document.createElement("span");
      s.className = "nf"; s.textContent = "Not a filter";
      btn.append(s);
      chip.classList.remove("ping"); void chip.offsetWidth; chip.classList.add("ping");
      setTimeout(() => s.remove(), 1600);
    });
  });
})();
