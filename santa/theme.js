// SANTA (reel104) — "Santa finally got caught." El fons és la paret de fitxes de la comissaria: línies d'alçada, llums de
// patrulla, i petjades de sutge que pugen cap a la reixeta a mesura que s'avança (a l'última parada, la reixeta s'obre).
// Tocar la paret fa una foto de fitxa d'un dels sospitosos. Cada prompt va tapat amb una multa taronja: s'arrossega cap
// a la boca del ren, que se la menja a mossegades, i el prompt queda destapat. Copiar fa sonar la maceta. Les regles es
// toquen i es segellen "ADMITTED".
(() => {
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const vibra = (p) => { try { navigator.vibrate && navigator.vibrate(p); } catch {} };

  // ---------- sons curts (només després d'un gest) ----------
  let ac = null;
  const soroll = (dur, tall, fort, tipus = "bandpass") => {
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      const n = Math.floor(ac.sampleRate * dur), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2);
      const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
      s.buffer = b; f.type = tipus; f.frequency.value = tall; g.gain.value = fort;
      s.connect(f).connect(g).connect(ac.destination); s.start();
    } catch {}
  };
  const mossega = () => soroll(.12, 2600, .35);
  const clic = () => soroll(.05, 4200, .25, "highpass");
  const maceta = () => { soroll(.16, 320, 1.1, "lowpass"); setTimeout(() => soroll(.1, 900, .3), 8); };

  // ---------- la paret ----------
  const paret = document.createElement("div");
  paret.id = "wall"; paret.setAttribute("aria-hidden", "true");
  let linies = "";
  for (let k = 0; k <= 10; k++) {
    const peus = 8 - k * .5, sencer = k % 2 === 0;
    linies += `<div class="ln${sencer ? "" : " half"}" style="top:${4 + k * 9.6}%">${sencer ? `<b>${peus}'0"</b><b>${peus}'0"</b>` : ""}</div>`;
  }
  paret.innerHTML = `<div class="lines">${linies}</div><div class="beam r"></div><div class="beam b"></div><div class="vent"><i></i></div>`;
  document.body.prepend(paret);
  const flaix = document.createElement("div"); flaix.id = "flash"; document.body.append(flaix);

  // petjades: zigzag del terra a la reixeta
  const N = 14, botes = [];
  for (let k = 0; k < N; k++) {
    const b = document.createElement("div"), u = k / (N - 1);
    b.className = "boot";
    b.style.top = 92 - u * 72 + "%";
    b.style.left = `calc(50% + ${(k % 2 ? 17 : -17) + Math.sin(u * 5) * 46 * (1 - u)}px)`;
    b.style.setProperty("--g", (k % 2 ? 9 : -9) + Math.cos(u * 5) * 14 + "deg");
    paret.append(b); botes.push(b);
  }
  addEventListener("flyview", (e) => {
    const { index = 0, total = 1 } = e.detail || {};
    const u = total > 1 ? index / (total - 1) : 0;
    botes.forEach((b, k) => b.classList.toggle("on", k < 2 + Math.round(u * (N - 2))));
    paret.classList.toggle("out", index >= total - 2);
  });

  // ---------- tocar la paret: foto de fitxa ----------
  const SOSPITOSOS = [["m1.jpg", "SANTA", "400M break-ins"], ["m2.jpg", "THE LAWYER", "3'3\" on a chair"], ["m3.jpg", "THE DRIVER", "ate the evidence"]];
  let torn = 0; const fotos = [];
  SOSPITOSOS.forEach(([s]) => { new Image().src = s; });
  // dins de #stage l'arrossegament mou la càmera: una foto només és un toc curt i quiet
  let baix = null;
  addEventListener("pointerdown", (e) => {
    baix = e.target.closest && e.target.closest(".slab.on, button, a, nav, header") ? null : { x: e.clientX, y: e.clientY, t: performance.now() };
  });
  addEventListener("pointerup", (e) => {
    if (!baix || Math.hypot(e.clientX - baix.x, e.clientY - baix.y) > 10 || performance.now() - baix.t > 450) return;
    const [img, nom, carrec] = SOSPITOSOS[torn++ % 3];
    const m = document.createElement("div");
    m.className = "mug"; m.style.left = baix.x + "px"; m.style.top = baix.y + "px";
    m.style.setProperty("--g", (Math.random() * 16 - 8).toFixed(1) + "deg");
    m.innerHTML = `<img src="${img}" alt=""><span>${nom}</span><span>${carrec}</span>`;
    paret.append(m); fotos.push(m);
    if (fotos.length > 6) fotos.shift().remove();
    if (!quieto) { flaix.classList.remove("on"); flaix.offsetWidth; flaix.classList.add("on"); }
    clic(); vibra(12);
  });

  // ---------- la multa de cada prompt ----------
  const MULTES = [
    ["Eight reindeer, one space", "Roof, unit 8", "One cookie"],
    ["Entering by chimney", "Every house", "Two cookies"],
    ["Leaving by vent", "Cell 4", "Soot on the wall"],
    ["Doing 90 in a 25", "The avenue", "One carrot"],
    ["No flight plan", "Above the avenue", "Two carrots"],
    ["Lawyer on the furniture", "Courtroom", "Off the chair"],
    ["Applause in court", "Courtroom", "None. Dismissed"],
    ["Sleigh at the kerb", "Courthouse steps", "Already eaten"],
  ];
  const BOCADES = 6;
  document.querySelectorAll(".slab .code").forEach((pre, n) => {
    const [que, on, quant] = MULTES[n % MULTES.length];
    const box = document.createElement("div");
    box.className = "fbox";
    pre.before(box); box.append(pre);
    box.insertAdjacentHTML("beforeend", `<div class="tapa" data-nofly><div class="diu">Drag the ticket into its mouth</div><div class="finestra"><div class="multa"><h4>PARKING TICKET</h4><dl><dt>For</dt><dd>${que}</dd><dt>Where</dt><dd>${on}</dd><dt>Fine</dt><dd>${quant}</dd></dl></div></div><div class="ren"></div><button class="dona" type="button">Feed it</button></div>`);
    const tapa = box.querySelector(".tapa"), multa = box.querySelector(".multa"), ren = box.querySelector(".ren"), fin = box.querySelector(".finestra"), diu = box.querySelector(".diu");
    let x = 0, fetes = 0, auto = false;
    // fins on ha d'arribar el paper perquè hagi passat sencer per la vora de la boca
    const total = () => Math.max(60, fin.clientWidth - 14);
    const posa = (v) => {
      x = Math.max(x, Math.min(total(), v)); // el ren no torna el paper
      multa.style.setProperty("--x", x + "px");
      const b = Math.floor(x / total() * BOCADES + .001);
      while (fetes < b) {
        fetes++; box.classList.add("menja"); mossega(); vibra(14);
        ren.classList.remove("chew"); ren.offsetWidth; ren.classList.add("chew");
        diu.textContent = fetes < BOCADES ? ["Chewing", "Still chewing", "It likes it", "Almost gone", "Last bite"][fetes - 1] : "Good boy";
        if (!quieto) for (let k = 0; k < 4; k++) {
          const m = document.createElement("i"); m.className = "miga";
          m.style.left = fin.clientWidth - 6 + "px"; m.style.top = tapa.clientHeight / 2 + (k - 2) * 14 + "px";
          m.style.setProperty("--dx", Math.random() * 60 - 40 + "px");
          tapa.append(m); setTimeout(() => m.remove(), 750);
        }
        if (fetes === BOCADES) { vibra([10, 40, 20]); setTimeout(() => box.classList.add("open"), quieto ? 0 : 420); }
      }
    };
    let agafa = null;
    tapa.addEventListener("pointerdown", (e) => {
      e.stopPropagation();
      if (e.target.closest("button") || auto) return;
      agafa = { x0: e.clientX, b: x };
      try { tapa.setPointerCapture(e.pointerId); } catch {}
    });
    tapa.addEventListener("pointermove", (e) => {
      if (!agafa) return;
      const r = tapa.getBoundingClientRect(), k = tapa.offsetWidth / Math.max(1, r.width); // la targeta va escalada en 3D
      posa(agafa.b + (e.clientX - agafa.x0) * k);
    });
    const deixa = () => { agafa = null; };
    tapa.addEventListener("pointerup", deixa); tapa.addEventListener("pointercancel", deixa);
    ["touchstart", "touchmove", "mousedown", "wheel", "click"].forEach((t) => tapa.addEventListener(t, (e) => e.stopPropagation(), { passive: true }));
    box.dona = () => {
      if (auto || box.classList.contains("open")) return;
      auto = true;
      if (quieto) { posa(total()); return; }
      let k = Math.floor(x / total() * BOCADES);
      const va = () => { k++; multa.style.transition = "transform .16s ease-in"; posa(total() * k / BOCADES + .5); if (k < BOCADES) setTimeout(va, 230); };
      va();
    };
    box.querySelector(".dona").addEventListener("click", (e) => { e.stopPropagation(); box.dona(); });
  });

  // copiar: si encara hi ha la multa, el ren se la menja; després, la maceta
  document.querySelectorAll(".cp[data-copy]").forEach((b) => b.addEventListener("click", () => {
    const box = b.closest(".slab")?.querySelector(".fbox");
    if (box && !box.classList.contains("open")) box.dona();
    maceta(); vibra(25);
  }));

  // regles: es segellen
  document.querySelectorAll(".slab.rule").forEach((s) => {
    s.tabIndex = 0;
    s.insertAdjacentHTML("beforeend", `<span class="segell">ADMITTED</span>`);
    const f = () => { if (!s.classList.contains("vist")) { s.classList.add("vist"); setTimeout(maceta, 120); vibra(20); } };
    s.addEventListener("click", f);
    s.addEventListener("keydown", (e) => { if (e.key === "Enter") f(); });
  });

  // l'expedient al final
  const fora = [...document.querySelectorAll(".stop")].find((s) => /outro/i.test(s.dataset.label || ""));
  const txt = fora && fora.querySelector(".slab p:not(.k)");
  if (txt) txt.insertAdjacentHTML("beforebegin", `<div class="fulla"><div class="h"><span>CASE FILE</span><span>DISMISSED</span></div><div><span>Images</span><span>8</span></div><div><span>Clips in the cut</span><span>8</span></div><div><span>Shots</span><span>18</span></div><div class="tot"><span>Running time</span><span>27.6 s</span></div></div>`);
})();
