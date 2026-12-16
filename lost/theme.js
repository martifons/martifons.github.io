// LOST — el fons és l'oficina d'objectes perduts: un passadís de prestatges que no s'acaba mai, ple de maletes, paraigües,
// ossets i rellotges amb la seva etiqueta, i la càmera hi entra una mica més a cada parada. Cada prompt és dins un calaix
// de fusta amb portaetiquetes de llautó que s'obre amb un toc. En copiar, cau un segell «CLAIMED». Les regles són
// etiquetes de cartró penjades d'un cordill. A l'última targeta, una etiqueta amb la data de demà. Càmera "archive".
(() => {
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const zum = (p) => { try { if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return; navigator.vibrate && navigator.vibrate(p); } catch {} };
  // soroll determinista: el mateix prestatge té sempre els mateixos objectes
  const h = (a, b, c) => { const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return s - Math.floor(s); };

  // ---------- l'escena ----------
  const cv = document.createElement("canvas");
  cv.id = "archive"; cv.setAttribute("aria-hidden", "true");
  document.body.prepend(cv);
  const cx = cv.getContext("2d");
  let W, H, dpr, pos = 0, posObj = 0, mobil = false;
  const PAS = 1, FONS = 17, FILES = 7;

  // objectes dibuixats dins una caixa de 1x1, recolzats a baix (y = 1)
  const FUSTES = ["#6B3F22", "#4E3A2A", "#7A4A26", "#3F4A46", "#5B2E2A", "#59503A"];
  const obj = {
    maleta: (c, k) => {
      c.fillStyle = FUSTES[(k * 97 | 0) % 6]; c.beginPath(); c.roundRect(.06, .34, .88, .66, .07); c.fill();
      c.strokeStyle = "rgba(0,0,0,.4)"; c.lineWidth = .05; c.beginPath(); c.moveTo(.26, .34); c.lineTo(.26, 1); c.moveTo(.74, .34); c.lineTo(.74, 1); c.stroke();
      c.strokeStyle = "#C79A4B"; c.lineWidth = .05; c.beginPath(); c.arc(.5, .34, .13, Math.PI, 0); c.stroke();
    },
    paraigua: (c, k) => {
      c.strokeStyle = "#8A5A2C"; c.lineWidth = .07; c.beginPath(); c.moveTo(.5, 1); c.lineTo(.5, .16); c.arc(.62, .16, .12, Math.PI, 0); c.stroke();
      c.fillStyle = k > .5 ? "#26313A" : "#3A2230"; c.beginPath(); c.moveTo(.5, .96); c.lineTo(.36, .36); c.lineTo(.64, .36); c.closePath(); c.fill();
    },
    osset: (c) => {
      c.fillStyle = "#9A6B3C"; const b = (x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, 6.283); c.fill(); };
      b(.5, .78, .24); b(.5, .44, .2); b(.34, .28, .08); b(.66, .28, .08); b(.27, .74, .09); b(.73, .74, .09); b(.34, .95, .09); b(.66, .95, .09);
      c.fillStyle = "#D8B184"; b(.5, .5, .08); c.fillStyle = "#1A0F08"; b(.43, .41, .025); b(.57, .41, .025); b(.5, .47, .03);
    },
    rellotge: (c, k) => {
      c.fillStyle = "#B8893A"; c.beginPath(); c.arc(.5, .66, .33, 0, 6.283); c.fill();
      c.fillStyle = "#E8DDC0"; c.beginPath(); c.arc(.5, .66, .26, 0, 6.283); c.fill();
      c.strokeStyle = "#241A10"; c.lineWidth = .035; const a = k * 6.283; c.beginPath(); c.moveTo(.5, .66); c.lineTo(.5 + Math.cos(a) * .2, .66 + Math.sin(a) * .2); c.moveTo(.5, .66); c.lineTo(.5 + Math.cos(a * 3) * .13, .66 + Math.sin(a * 3) * .13); c.stroke();
    },
    bota: (c, k) => {
      c.fillStyle = k > .5 ? "#3B2A1E" : "#5B3A22"; c.beginPath(); c.moveTo(.26, .36); c.lineTo(.56, .36); c.lineTo(.58, .74); c.quadraticCurveTo(.9, .78, .9, 1); c.lineTo(.26, 1); c.closePath(); c.fill();
    },
    barret: (c) => {
      c.fillStyle = "#2B2622"; c.beginPath(); c.ellipse(.5, .93, .42, .07, 0, 0, 6.283); c.fill(); c.beginPath(); c.roundRect(.27, .5, .46, .44, .08); c.fill();
      c.fillStyle = "#7C2A22"; c.fillRect(.27, .78, .46, .08);
    },
    manyopla: (c) => {
      c.fillStyle = "#B3202A"; c.beginPath(); c.roundRect(.34, .36, .34, .48, .16); c.fill(); c.beginPath(); c.ellipse(.3, .62, .07, .14, -.5, 0, 6.283); c.fill();
      c.fillStyle = "#8C141D"; c.beginPath(); c.roundRect(.36, .82, .3, .18, .04); c.fill();
    },
    llibres: (c, k) => { [.1, .27, .42, .6, .76].forEach((x, i) => { c.fillStyle = FUSTES[(i + (k * 50 | 0)) % 6]; const a = .42 + .4 * h(i, k * 91, 2); c.fillRect(x, 1 - a, .14, a); }); },
  };
  const NOMS = ["maleta", "llibres", "osset", "rellotge", "paraigua", "bota", "barret", "maleta", "rellotge", "llibres"];

  const tam = () => {
    dpr = Math.min(1.75, devicePixelRatio || 1);
    W = cv.width = Math.round(innerWidth * dpr); H = cv.height = Math.round(innerHeight * dpr);
    cv.style.width = innerWidth + "px"; cv.style.height = innerHeight + "px";
    mobil = innerWidth < 700;
  };
  tam();

  // perspectiva d'un punt de fuga: x en amplades de passadís (±1 = paret), y en alçades de prestatge, z endavant
  const P = (x, y, z) => {
    const e = 1 / z, a = Math.min(W * .95, H * .78);
    return [W / 2 + x * a * e, H * .46 + y * a * .62 * e, e];
  };

  const prestatge = (banda, n, z, off) => {
    // un mòdul de prestatge: de z a z + PAS
    const z0 = Math.max(.34, z), z1 = z + PAS;
    if (z1 <= .36) return;
    const llum = Math.max(0, 1 - z / FONS), ombra = Math.pow(llum, 1.6);
    const x = banda, dalt = -3.2, baix = 1.5, alt = (baix - dalt) / FILES;
    const a = P(x, dalt, z0), b = P(x, dalt, z1), c = P(x, baix, z1), d = P(x, baix, z0);
    cx.fillStyle = `rgb(${18 + 22 * ombra | 0},${11 + 12 * ombra | 0},${7 + 7 * ombra | 0})`;
    cx.beginPath(); cx.moveTo(a[0], a[1]); cx.lineTo(b[0], b[1]); cx.lineTo(c[0], c[1]); cx.lineTo(d[0], d[1]); cx.closePath(); cx.fill();
    for (let f = 1; f <= FILES; f++) {
      const y = dalt + f * alt, p0 = P(x, y, z0), p1 = P(x, y, z1);
      if (Math.max(p0[1], p1[1]) < -40 || Math.min(p0[1], p1[1] - 200) > H + 60) continue;
      // objectes: dos per mòdul i prestatge, aplanats segons la paret
      if (z > .25) for (let i = 0; i < 2; i++) {
        const k = h(n + off * 0, f + (banda > 0 ? 40 : 0), i), nom = k > .965 ? "manyopla" : NOMS[(k * 1000 | 0) % NOMS.length];
        const za = z + PAS * (.1 + i * .46), zb = za + PAS * .36, q0 = P(x * .985, y, za), q1 = P(x * .985, y, zb);
        const w = q1[0] - q0[0], alt0 = alt * .74 * Math.min(W * .95, H * .78) * .62 * q0[2], inc = q1[1] - q0[1], alt1 = alt0 * q1[2] / q0[2];
        if (Math.abs(w) < 2.5 || alt0 < 5) continue;
        cx.save(); cx.globalAlpha = Math.min(1, .18 + .95 * ombra) * Math.min(1, (z - .25) * 2.4);
        // cisallament aproximat: la base segueix el prestatge
        cx.transform(w, inc, 0, (alt0 + alt1) / 2, q0[0], q0[1] - (alt0 + alt1) / 2);
        obj[nom](cx, h(n, f, i + 7));
        // l'etiqueta de paper en blanc
        if (alt0 > 16) { cx.fillStyle = "#E9DDBE"; cx.fillRect(.6, .72, .17, .2); }
        cx.restore();
      }
      cx.strokeStyle = `rgba(${104 + 70 * ombra | 0},${66 + 46 * ombra | 0},${34 + 26 * ombra | 0},${(.2 + .8 * ombra).toFixed(3)})`;
      cx.lineWidth = Math.max(1, 5 * dpr * Math.min(2.4, p0[2]));
      cx.beginPath(); cx.moveTo(p0[0], p0[1]); cx.lineTo(p1[0], p1[1]); cx.stroke();
    }
    const m0 = P(x, dalt, z1), m1 = P(x, baix, z1);
    cx.strokeStyle = `rgba(${92 + 50 * ombra | 0},${56 + 34 * ombra | 0},30,${(.2 + .7 * ombra).toFixed(3)})`; cx.lineWidth = Math.max(1, 7 * dpr * Math.min(2, m0[2]));
    cx.beginPath(); cx.moveTo(m0[0], m0[1]); cx.lineTo(m1[0], m1[1]); cx.stroke();
  };

  const pinta = (t) => {
    pos += (posObj - pos) * (quieto ? 1 : .045);
    const deriva = quieto ? 0 : t / 26000, cam = pos * 12 + deriva, base = Math.floor(cam), frac = cam - base;
    let g = cx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#0A0604"); g.addColorStop(.46, "#130B06"); g.addColorStop(1, "#070403");
    cx.fillStyle = g; cx.fillRect(0, 0, W, H);
    // el terra: taulons que fugen i reflexos càlids
    for (let i = -5; i <= 5; i++) { const a = P(i / 5, 1.5, .4), b = P(i / 5, 1.5, FONS); cx.strokeStyle = "rgba(150,98,48,.16)"; cx.lineWidth = dpr; cx.beginPath(); cx.moveTo(a[0], a[1]); cx.lineTo(b[0], b[1]); cx.stroke(); }
    // la llum del fons, que no s'acosta mai
    const fu = P(0, 0, FONS);
    g = cx.createRadialGradient(W / 2, fu[1], 0, W / 2, fu[1], Math.min(W, H) * .34);
    g.addColorStop(0, "rgba(255,206,132,.5)"); g.addColorStop(.25, "rgba(214,140,66,.2)"); g.addColorStop(1, "rgba(120,66,26,0)");
    cx.fillStyle = g; cx.fillRect(0, 0, W, H);
    for (let i = FONS; i >= 0; i--) {
      const z = i - frac + .02, n = base + i;
      prestatge(-1, n, z, 0); prestatge(1, n, z, 1);
      // un llum penjat cada dos mòduls
      if (n % 2 === 0 && z > .7) {
        const l = P(0, -1.32, z), r = Math.min(150, 15 * l[2] * 4) * dpr * .5, k = Math.max(0, 1 - z / FONS) * Math.min(1, (z - .7) * 1.6);
        const osc = quieto ? 0 : Math.sin(t / 1500 + n) * r * .05;
        cx.strokeStyle = `rgba(20,12,8,${k})`; cx.lineWidth = dpr; cx.beginPath(); cx.moveTo(l[0], -10); cx.lineTo(l[0] + osc, l[1]); cx.stroke();
        cx.save(); cx.globalCompositeOperation = "lighter";
        g = cx.createRadialGradient(l[0] + osc, l[1], 0, l[0] + osc, l[1], r * 3); g.addColorStop(0, `rgba(255,214,150,${(.62 * k).toFixed(3)})`); g.addColorStop(.2, `rgba(240,160,80,${(.2 * k).toFixed(3)})`); g.addColorStop(1, "rgba(200,110,40,0)");
        cx.fillStyle = g; cx.beginPath(); cx.arc(l[0] + osc, l[1], r * 3, 0, 6.283); cx.fill(); cx.restore();
      }
    }
    // un globus vermell que s'ha escapat fins al sostre
    const zb = ((7.5 - cam * .55) % 8 + 8) % 8 + 1.1, gl = P(-.42, -1.02 + (quieto ? 0 : Math.sin(t / 1900) * .04), zb), gr = 48 * dpr * gl[2], ga = Math.min(1, (zb - 1.1) * 2) * Math.min(1, (9.1 - zb));
    cx.save(); cx.globalAlpha = Math.max(0, ga);
    g = cx.createRadialGradient(gl[0] - gr * .3, gl[1] - gr * .4, gr * .1, gl[0], gl[1], gr * 1.2); g.addColorStop(0, "#E8525A"); g.addColorStop(.5, "#B3202A"); g.addColorStop(1, "#5E0C13");
    cx.fillStyle = g; cx.beginPath(); cx.ellipse(gl[0], gl[1], gr * .84, gr, 0, 0, 6.283); cx.fill();
    cx.strokeStyle = "rgba(233,221,190,.6)"; cx.lineWidth = dpr; cx.beginPath(); cx.moveTo(gl[0], gl[1] + gr); cx.quadraticCurveTo(gl[0] + gr * .3, gl[1] + gr * 2, gl[0], gl[1] + gr * 3); cx.stroke(); cx.restore();
    // el taulell i el llum de llautó amb pantalla verda, en primer pla
    const ty = H * (mobil ? .955 : .93);
    g = cx.createLinearGradient(0, ty, 0, H); g.addColorStop(0, "#5A3418"); g.addColorStop(.12, "#3A200F"); g.addColorStop(1, "#1A0D06");
    cx.fillStyle = g; cx.fillRect(0, ty, W, H - ty);
    if (!mobil) {
      const s = dpr * Math.min(1.1, innerWidth / 1300), lx = 92 * s, ly = ty;
      cx.save(); cx.globalCompositeOperation = "lighter"; g = cx.createRadialGradient(lx + 24 * s, ly - 118 * s, 0, lx + 24 * s, ly - 90 * s, 230 * s); g.addColorStop(0, "rgba(255,214,140,.5)"); g.addColorStop(1, "rgba(200,120,50,0)"); cx.fillStyle = g; cx.fillRect(0, ly - 340 * s, 360 * s, 360 * s); cx.restore();
      g = cx.createLinearGradient(lx - 34 * s, 0, lx + 34 * s, 0); g.addColorStop(0, "#6E4A17"); g.addColorStop(.45, "#E3BC6A"); g.addColorStop(1, "#6E4A17"); cx.fillStyle = g;
      cx.beginPath(); cx.ellipse(lx, ly + 4 * s, 40 * s, 10 * s, 0, 0, 6.283); cx.fill(); cx.fillRect(lx - 5 * s, ly - 130 * s, 10 * s, 134 * s);
      g = cx.createLinearGradient(0, ly - 176 * s, 0, ly - 122 * s); g.addColorStop(0, "#0E4A2B"); g.addColorStop(.5, "#1F8A4E"); g.addColorStop(1, "#0B3A22"); cx.fillStyle = g;
      cx.beginPath(); cx.moveTo(lx - 66 * s, ly - 122 * s); cx.quadraticCurveTo(lx - 60 * s, ly - 178 * s, lx + 24 * s, ly - 178 * s); cx.quadraticCurveTo(lx + 108 * s, ly - 178 * s, lx + 114 * s, ly - 122 * s); cx.closePath(); cx.fill();
      cx.fillStyle = "#FFE6AE"; cx.fillRect(lx - 60 * s, ly - 122 * s, 168 * s, 5 * s);
    }
  };
  let vist = true;
  const bucle = (t) => { if (vist) pinta(t); requestAnimationFrame(bucle); };
  if (quieto) pinta(0); else requestAnimationFrame(bucle);
  addEventListener("resize", () => { tam(); if (quieto) pinta(0); });
  document.addEventListener("visibilitychange", () => { vist = !document.hidden; });
  addEventListener("flyview", (ev) => {
    const { index, total } = ev.detail;
    posObj = total > 1 ? index / (total - 1) : 0;
    if (quieto) pinta(0);
  });

  // ---------- cada prompt, dins un calaix ----------
  const obre = (caixa) => {
    if (caixa.classList.contains("open")) return;
    caixa.classList.add("open"); zum([6, 40, 14]);
    setTimeout(() => caixa.querySelector(".front")?.remove(), quieto ? 0 : 1300);
  };
  document.querySelectorAll(".code").forEach((code, i) => {
    const caixa = document.createElement("div");
    caixa.className = "drawer";
    code.replaceWith(caixa); caixa.appendChild(code);
    if (quieto) { caixa.classList.add("open"); return; }
    caixa.insertAdjacentHTML("beforeend", `<div class="front" data-nofly role="button" tabindex="0" aria-label="Open the drawer to read the prompt"><p class="holder"><b>Claim item No. ${String(i + 1).padStart(2, "0")}</b><span>tap to open</span></p><i class="pull"></i></div>`);
    const v = caixa.querySelector(".front");
    v.addEventListener("click", () => obre(caixa));
    v.addEventListener("keydown", (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); obre(caixa); } });
    caixa.parentElement.querySelector(".cp")?.addEventListener("click", () => obre(caixa));
  });

  // ---------- en copiar: el segell ----------
  document.querySelectorAll(".cp[data-copy]").forEach((b) => b.addEventListener("click", () => {
    const caixa = b.closest(".slab")?.querySelector(".drawer");
    if (!caixa) return;
    caixa.querySelector(".claimed")?.remove();
    const s = document.createElement("i");
    s.className = "claimed"; s.setAttribute("aria-hidden", "true"); s.textContent = "Claimed";
    caixa.appendChild(s); setTimeout(() => s.remove(), 2300);
    setTimeout(() => zum(34), quieto ? 0 : 160);
  }));

  // ---------- regles: etiquetes de cartró penjades ----------
  const regles = [...document.querySelectorAll(".slab.rule")];
  regles.forEach((s) => s.insertAdjacentHTML("afterbegin", `<i class="hole" aria-hidden="true"></i>`));
  addEventListener("flyview", (ev) => {
    if (quieto) return;
    regles.filter((s) => ev.detail.els.includes(s) && !s._vista)
      .forEach((s, n) => { s._vista = true; setTimeout(() => s.classList.add("swing"), 350 + n * 260); });
  });

  // ---------- l'última targeta: una etiqueta amb la data de demà ----------
  const ultima = [...document.querySelectorAll(".slab")].filter((s) => s.closest('[data-label="Outro"]') || s.dataset.label === "Outro")[0];
  if (ultima) {
    const dema = new Date(Date.now() + 864e5).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
    const tag = document.createElement("p");
    tag.className = "yours"; tag.innerHTML = `<i aria-hidden="true"></i><b>Owner</b><span>You</span><b>Date lost</b><span>${dema}</span>`;
    const anc = ultima.querySelector("h2"); anc ? anc.after(tag) : ultima.appendChild(tag);
  }
})();
