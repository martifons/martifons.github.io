// DAD (reel114) — "Untangle the lights." El fons és una sala fosca amb un arbre de Nadal apagat.
// Cada prompt és dins un nus de llums: tres tocs (o "Untangle it", o Enter) el desfan, el fil queda recte, les bombetes
// s'encenen i el prompt s'obre. Cada nus desfet encén una branca de l'arbre i una bombeta del comptador; amb l'últim,
// l'arbre s'encén sencer i surt "Dad?". Copiar penja una etiqueta "One more time". Les regles són bombetes que s'encenen.
// So només després d'un gest.
(() => {
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const vibra = (p) => { try { navigator.vibrate && navigator.vibrate(p); } catch {} };
  let ac = null;
  const to = (fr, dur, fort, fi = fr, quan = 0, tipus = "sine") => {
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      const t = ac.currentTime + quan, o = ac.createOscillator(), g = ac.createGain();
      o.type = tipus; o.frequency.setValueAtTime(fr, t); o.frequency.exponentialRampToValueAtTime(fi, t + dur);
      g.gain.setValueAtTime(fort, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur + .02);
    } catch {}
  };
  const clic = () => { to(1800, .05, .05, 1500); to(240, .05, .06, 160); };
  const campana = () => [0, .12, .24, .36].forEach((q, i) => to([1318, 1568, 1976, 2637][i], .9, .045, undefined, q));
  const BOMB = ["#FFD27A", "#FF9F5A", "#FFE9B0", "#FFC15E", "#FFB070"];

  // ---------- la sala i l'arbre ----------
  const sala = document.createElement("div");
  sala.id = "sala"; sala.setAttribute("aria-hidden", "true");
  let llums = "";
  const files = 6;
  for (let f = 0; f < files; f++) {
    const y = 16 + f * 13, ample = 8 + f * 5.2, n = 4 + f * 2;
    for (let k = 0; k < n; k++) {
      const x = 50 - ample + (2 * ample * (k + .5)) / n + (f % 2 ? 1.5 : -1.5);
      llums += `<i data-f="${f}" style="left:${x}%;top:${y + Math.sin(k * 1.7) * 2.2}%;--c:${BOMB[(k + f) % BOMB.length]};--d:${(k * .37 + f * .21) % 2.4}s"></i>`;
    }
  }
  sala.innerHTML = `<div class="finestra"></div><div class="arbre"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M50 4 L88 92 L12 92 Z" fill="#0F2419"/><path d="M50 4 L70 50 L30 50 Z" fill="#132C1F"/></svg>${llums}<span class="estrella"></span></div><div class="terra"></div>`;
  document.body.prepend(sala);

  addEventListener("flyview", (e) => {
    const { index = 0, total = 1 } = e.detail || {};
    sala.style.setProperty("--p", total > 1 ? index / (total - 1) : 0);
  });
  // tocar el fons: una bombeta parpelleja on toques
  addEventListener("pointerup", (e) => {
    if (e.target.closest(".slab, a, button, [data-nofly]")) return;
    const b = document.createElement("span");
    b.className = "guspira"; b.style.left = e.clientX + "px"; b.style.top = e.clientY + "px";
    b.style.setProperty("--c", BOMB[Math.floor(Math.random() * BOMB.length)]);
    document.body.append(b); setTimeout(() => b.remove(), 1200);
  });

  // ---------- comptador ----------
  const slabs = [...document.querySelectorAll(".slab .code")];
  const cnt = document.createElement("div");
  cnt.id = "fils"; cnt.setAttribute("aria-live", "polite");
  cnt.innerHTML = `<span class="k">Strings untangled</span><b>0 / ${slabs.length}</b><span class="f">${slabs.map(() => "<i></i>").join("")}</span>`;
  document.body.append(cnt);
  let fets = 0;
  const encen = () => {
    cnt.querySelectorAll(".f i")[fets]?.classList.add("on");
    fets++;
    const fi = fets >= slabs.length;
    const files_on = Math.ceil((fets / slabs.length) * files);
    sala.querySelectorAll(".arbre i").forEach((i) => { if (+i.dataset.f >= files - files_on) i.classList.add("on"); });
    cnt.querySelector("b").textContent = fi ? "Dad?" : `${fets} / ${slabs.length}`;
    if (fi) { cnt.querySelector(".k").textContent = "Every string. One word."; cnt.classList.add("fi"); sala.classList.add("tot"); setTimeout(campana, 400); }
  };

  // ---------- el nus sobre cada prompt ----------
  const nus = (seed, solt) => {
    // fil de llums: amb solt=0 és un cabdell; amb solt=1, una línia recta
    let d = "", pts = [];
    const N = 46;
    for (let k = 0; k <= N; k++) {
      const t = k / N, a = t * Math.PI * 7 + seed;
      const r = 26 + 16 * Math.sin(t * 9 + seed);
      const cx = 100 + Math.cos(a) * r + Math.sin(t * 23 + seed) * 6, cy = 60 + Math.sin(a * 1.13) * r * .8;
      const lx = 8 + t * 184, ly = 60 + Math.sin(t * Math.PI * 4) * 6;
      const x = cx + (lx - cx) * solt, y = cy + (ly - cy) * solt;
      pts.push([x, y]); d += (k ? " L" : "M") + x.toFixed(1) + " " + y.toFixed(1);
    }
    return { d, pts };
  };
  const pintaNus = (svg, seed, solt) => {
    const { d, pts } = nus(seed, solt);
    svg.querySelector("path").setAttribute("d", d);
    svg.querySelectorAll("circle").forEach((c, i) => { const p = pts[i * 3 + 1] || pts[pts.length - 1]; c.setAttribute("cx", p[0]); c.setAttribute("cy", p[1]); });
  };

  slabs.forEach((pre, n) => {
    const box = document.createElement("div");
    box.className = "nbox";
    pre.before(box); box.append(pre);
    const seed = n * 1.9 + .7;
    let bombs = "";
    for (let k = 0; k < 15; k++) bombs += `<circle r="4.2" style="--c:${BOMB[k % BOMB.length]};--d:${(k * .23) % 1.6}s"/>`;
    box.insertAdjacentHTML("beforeend", `<div class="tapa" data-nofly tabindex="0" role="group" aria-label="A knot of Christmas lights. Tap it three times to untangle it, or press Enter."><div class="diu">It's all tangled up.<br>Tap the knot three times.</div><svg class="cabdell" viewBox="0 0 200 120" aria-hidden="true"><path fill="none" stroke="#3A2A1C" stroke-width="2.2" stroke-linejoin="round"/>${bombs}</svg><div class="punts"><i></i><i></i><i></i></div><button class="desfes" type="button">Untangle it</button></div>`);
    const tapa = box.querySelector(".tapa"), svg = box.querySelector(".cabdell"), punts = box.querySelectorAll(".punts i");
    let toc = 0, fet = false, solt = 0, anim = null;
    pintaNus(svg, seed, 0);
    const cap = (obj) => {
      cancelAnimationFrame(anim);
      const ini = solt, t0 = performance.now(), dur = quieto ? 1 : 520;
      const pas = (t) => {
        const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
        solt = ini + (obj - ini) * e; pintaNus(svg, seed, solt);
        if (k < 1) anim = requestAnimationFrame(pas);
      };
      anim = requestAnimationFrame(pas);
    };
    const obre = () => {
      if (fet) return; fet = true;
      punts.forEach((p) => p.classList.add("on"));
      cap(1); svg.classList.add("on"); campana(); vibra([10, 30, 10, 30, 40]); encen();
      setTimeout(() => { box.classList.add("open"); box.closest(".slab")?.classList.add("passat"); }, quieto ? 0 : 900);
    };
    const estira = () => {
      if (fet) return;
      punts[toc]?.classList.add("on"); toc++; clic(); vibra(12);
      tapa.classList.remove("sacseja"); tapa.offsetWidth; tapa.classList.add("sacseja");
      if (toc >= 3) obre(); else cap(toc * .3);
    };
    box.posa = obre;
    svg.addEventListener("click", (e) => { e.stopPropagation(); estira(); });
    tapa.addEventListener("keydown", (e) => { if (e.target === tapa && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); e.stopPropagation(); obre(); } });
    ["touchstart", "touchmove", "mousedown", "wheel", "pointerdown", "pointerup"].forEach((t) => tapa.addEventListener(t, (e) => e.stopPropagation(), { passive: true }));
    box.querySelector(".desfes").addEventListener("click", (e) => { e.stopPropagation(); obre(); });
  });

  // ---------- copiar: etiqueta "One more time" ----------
  const et = document.createElement("div");
  et.id = "etiqueta"; et.setAttribute("aria-hidden", "true");
  et.innerHTML = `<span>Copied.</span><b>One more time?</b>`;
  document.body.append(et);
  document.querySelectorAll(".cp[data-copy]").forEach((b) => b.addEventListener("click", () => {
    b.closest(".slab")?.querySelector(".nbox")?.posa();
    et.classList.remove("on"); et.offsetWidth; et.classList.add("on");
    clearTimeout(et.t); et.t = setTimeout(() => et.classList.remove("on"), 2600);
  }));

  // ---------- regles: bombetes que s'encenen ----------
  document.querySelectorAll(".slab.rule").forEach((s) => {
    s.setAttribute("tabindex", "0");
    s.insertAdjacentHTML("afterbegin", `<span class="bombeta" aria-hidden="true"></span><span class="toc">Tap to switch on</span>`);
    const f = () => { if (s.classList.contains("encesa")) return; s.classList.add("encesa"); to(660, .5, .06, 990); vibra(20); s.querySelector(".toc").textContent = "On"; };
    s.addEventListener("click", f);
    s.addEventListener("keydown", (e) => { if (e.key === "Enter") f(); });
  });
})();
