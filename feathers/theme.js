// JUST THE FEATHERS — "Five minutes". Fons: terrassa sobre el mar al capvespre; al fons, la silueta d'una cua de paó
// apagada que s'omple de color a cada prompt pintat. Cada prompt és sota una cua de seda blanca amb dues petjades verdes:
// arrossegar-hi el dit hi pinta plomes (o «Paint the feathers», o Enter) fins que la seda cau. El primer gest engega
// un rellotge de 5:00 («You have five.»); amb tots pintats, el paó obre la cua i el rellotge diu en quant s'ha fet.
// Copiar = una ploma que vola. So només després d'un gest.
(() => {
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const actiu = () => !navigator.userActivation || navigator.userActivation.hasBeenActive;
  const vibra = (p) => { try { if (actiu() && navigator.vibrate) navigator.vibrate(p); } catch {} };
  let ac = null;
  const ctx = () => { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === "suspended") ac.resume(); return ac; };
  const to = (fr, dur, fort, quan = 0, tipus = "sine") => {
    try {
      if (!actiu()) return;
      const a = ctx(), t = a.currentTime + quan, o = a.createOscillator(), g = a.createGain();
      o.type = tipus; o.frequency.setValueAtTime(fr, t);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(fort, t + .01);
      g.gain.exponentialRampToValueAtTime(.0001, t + dur);
      o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + .02);
    } catch {}
  };
  const pinzell = () => to(520 + Math.random() * 260, .08, .012, 0, "triangle");
  const cau = () => { [659, 784, 988].forEach((f, k) => to(f, .4, .03, k * .07)); };
  const obre = () => { [523, 659, 784, 1047, 1319].forEach((f, k) => to(f, .6, .03, k * .09)); };
  const COLORS = ["#0F8A6B", "#1FB5A8", "#1E4FBF", "#D9A441", "#27C08A"];
  const codes = [...document.querySelectorAll(".slab .code")];
  const N = codes.length;

  // ---------- el fons: terrassa, mar i la cua apagada ----------
  const fons = document.createElement("div");
  fons.id = "terrassa"; fons.setAttribute("aria-hidden", "true");
  let cua = "";
  const P = 21;
  for (let k = 0; k < P; k++) cua += `<i style="--a:${-80 + (160 / (P - 1)) * k}deg;--k:${k}"></i>`;
  fons.innerHTML = `<div class="cel"></div><div class="mar"></div><div class="cua">${cua}<b></b></div>`;
  document.body.prepend(fons);
  const plomes = [...fons.querySelectorAll(".cua i")];
  addEventListener("flyview", (e) => {
    const { index = 0, total = 1 } = e.detail || {};
    fons.style.setProperty("--p", total > 1 ? index / (total - 1) : 0);
  });

  // ---------- el rellotge de cinc minuts ----------
  const rel = document.createElement("div");
  rel.id = "cinc"; rel.setAttribute("aria-live", "off");
  rel.innerHTML = `<b>5:00</b><span>You have five.</span>`;
  document.body.append(rel);
  let t0 = 0, tic = 0;
  const mm = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  const engega = () => {
    if (t0) return; t0 = Date.now(); rel.classList.add("va");
    tic = setInterval(() => {
      const r = Math.max(0, 300 - (Date.now() - t0) / 1000);
      rel.querySelector("b").textContent = mm(r);
      if (r <= 0) { clearInterval(tic); rel.querySelector("span").textContent = "Take ten. Nobody's counting."; }
    }, 250);
  };
  let fets = 0;
  const avança = () => {
    fets++;
    const n = Math.round((fets / N) * P);
    plomes.forEach((p, k) => { if (Math.abs(k - (P - 1) / 2) < n / 2 + .01) p.classList.add("on"); });
    rel.querySelector("span").textContent = `${fets}/${N} painted`;
    if (fets >= N) {
      clearInterval(tic);
      const s = t0 ? (Date.now() - t0) / 1000 : 0;
      rel.querySelector("b").textContent = mm(s);
      rel.querySelector("span").textContent = s < 300 ? "Just the feathers." : "Worth the wait.";
      rel.classList.add("fi"); fons.classList.add("oberta"); plomes.forEach((p) => p.classList.add("on"));
      obre(); vibra([20, 60, 30]);
    }
  };

  // ---------- la cua de seda sobre cada prompt ----------
  const petjada = `<svg viewBox="0 0 40 64"><ellipse cx="20" cy="40" rx="12" ry="20"/><circle cx="9" cy="12" r="4.2"/><circle cx="16.5" cy="7" r="4.4"/><circle cx="24.5" cy="7.5" r="4"/><circle cx="31" cy="12.5" r="3.6"/></svg>`;
  codes.forEach((pre, idx) => {
    const box = document.createElement("div");
    box.className = "seda";
    pre.before(box); box.append(pre);
    box.insertAdjacentHTML("beforeend", `<div class="tela" data-nofly tabindex="0" role="group" aria-label="Prompt ${idx + 1} is under the bride's white train. Press Enter, or use the button, to paint the feathers.">
      <div class="llenç" aria-hidden="true"></div>
      <div class="peus" aria-hidden="true"><span class="e">${petjada}</span><span class="d">${petjada}</span></div>
      <div class="info">
        <span class="n">Feather ${String(idx + 1).padStart(2, "0")} of ${String(N).padStart(2, "0")}</span>
        <button class="pinta" type="button">Paint the feathers</button>
        <span class="ajuda">or drag your finger across the silk</span>
      </div>
    </div>`);
    const tela = box.querySelector(".tela"), llenç = box.querySelector(".llenç");
    let fet = false, pintant = false, recorregut = 0, last = null, ultimSo = 0;
    const ploma = (x, y, gran = 1) => {
      const f = document.createElement("i");
      const a = Math.random() * 360;
      f.style.cssText = `left:${x}px;top:${y}px;--r:${a}deg;--c:${COLORS[Math.floor(Math.random() * COLORS.length)]};--s:${(.7 + Math.random() * .6) * gran}`;
      llenç.append(f);
    };
    const acaba = (mut = false) => {
      if (fet) return; fet = true;
      engega();
      const r = tela.getBoundingClientRect();
      if (!quieto) for (let k = 0; k < 26; k++) ploma(r.width * (.5 + .42 * Math.cos(k / 26 * Math.PI * 2)), r.height * (.5 + .42 * Math.sin(k / 26 * Math.PI * 2)), 1.3);
      tela.classList.add("cau");
      const fi = () => {
        box.classList.add("open"); box.closest(".slab")?.classList.add("obert");
        if (document.activeElement && tela.contains(document.activeElement)) { pre.setAttribute("tabindex", "-1"); pre.focus({ preventScroll: true }); }
        avança();
      };
      if (!mut) { cau(); vibra([10, 30, 16]); }
      if (quieto || mut) fi(); else setTimeout(fi, 700);
    };
    const mou = (e) => {
      if (!pintant || fet) return;
      const r = tela.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      if (last) recorregut += Math.hypot(x - last[0], y - last[1]);
      if (!last || Math.hypot(x - last[0], y - last[1]) > 18) { ploma(x, y); last = [x, y]; if (Date.now() - ultimSo > 90) { pinzell(); ultimSo = Date.now(); } }
      if (recorregut > (r.width + r.height) * 1.1) { pintant = false; acaba(); }
    };
    tela.addEventListener("pointerdown", (e) => {
      if (fet || e.target.closest(".pinta")) return;
      engega(); pintant = true; last = null; tela.setPointerCapture?.(e.pointerId); tela.classList.add("tocant"); mou(e);
    });
    tela.addEventListener("pointermove", mou);
    ["pointerup", "pointercancel"].forEach((t) => tela.addEventListener(t, () => { pintant = false; last = null; tela.classList.remove("tocant"); }));
    tela.addEventListener("keydown", (e) => { if (e.target === tela && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); e.stopPropagation(); acaba(); } });
    ["touchstart", "touchmove", "mousedown", "wheel", "pointerdown", "pointerup", "click"].forEach((t) => tela.addEventListener(t, (e) => e.stopPropagation(), { passive: true }));
    box.querySelector(".pinta").addEventListener("click", (e) => { e.stopPropagation(); acaba(); });
    box.acaba = acaba;
  });

  // ---------- copiar: una ploma que vola ----------
  document.querySelectorAll(".cp[data-copy]").forEach((b) => b.addEventListener("click", () => {
    b.closest(".slab")?.querySelector(".seda")?.acaba(true);
    cau(); vibra(25);
    const r = b.getBoundingClientRect(), s = document.createElement("div");
    s.className = "vola"; s.setAttribute("aria-hidden", "true");
    s.style.left = r.left + r.width / 2 + "px"; s.style.top = r.top + "px";
    s.style.setProperty("--c", COLORS[Math.floor(Math.random() * COLORS.length)]);
    if (quieto) s.style.animation = "none";
    document.body.append(s); setTimeout(() => s.remove(), 1400);
  }));

  // ---------- regles: una petjada verda ----------
  document.querySelectorAll(".slab.rule").forEach((s) => {
    s.setAttribute("tabindex", "0");
    s.insertAdjacentHTML("beforeend", `<span class="toc">Tap to step on it</span>`);
    const f = () => { if (s.classList.contains("feta")) return; s.classList.add("feta"); pinzell(); vibra(14); s.querySelector(".toc").textContent = "Other foot."; };
    s.addEventListener("click", f);
    s.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); f(); } });
  });
})();
