// VALET — "Tear the ticket." El fons és l'entrada d'un hotel de luxe a la tarda d'hivern: pedra apagada pel capvespre,
// finestres que s'encenen mentre avances, fanals, envelat verd i catifa vermella. Cada prompt és dins un tiquet de valet
// (cartolina crema, número, línia perforada i matriu): dues estirades a la matriu (o "Tear the ticket", o Enter) l'arrenquen
// i el tiquet s'aixeca. Cada tiquet arrencat aparca un cotxe al comptador i deixa caure una moneda d'or a la safata; amb
// l'últim, "Keep the change." Copiar fa un dring de moneda. Les regles reben una moneda. So només després d'un gest.
(() => {
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const vibra = (p) => { try { if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return; navigator.vibrate && navigator.vibrate(p); } catch {} };
  let ac = null;
  const to = (fr, dur, fort, fi = fr, quan = 0, tipus = "sine") => {
    try {
      if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return; // cap so abans d'un gest
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === "suspended") ac.resume();
      const t = ac.currentTime + quan, o = ac.createOscillator(), g = ac.createGain();
      o.type = tipus; o.frequency.setValueAtTime(fr, t); o.frequency.exponentialRampToValueAtTime(fi, t + dur);
      g.gain.setValueAtTime(fort, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur + .02);
    } catch {}
  };
  const estira = () => to(300, .14, .05, 620, 0, "triangle");
  const esquinca = () => { to(900, .09, .04, 300, 0, "sawtooth"); to(700, .12, .035, 200, .05, "sawtooth"); to(150, .2, .05, 90, .08, "triangle"); };
  const dring = () => { to(1760, .5, .05, 1700); to(2349, .8, .045, 2300, .09); to(3520, .35, .012, 3500, .09); };
  const campaneta = () => [0, .14, .28].forEach((q, i) => to([1568, 1976, 2349][i], .9, .04, undefined, q));

  // ---------- l'entrada de l'hotel ----------
  const hotel = document.createElement("div");
  hotel.id = "hotel"; hotel.setAttribute("aria-hidden", "true");
  const NF = 12;
  let bok = "";
  if (!quieto) for (let k = 0; k < 22; k++) {
    bok += `<b style="left:${(k * 43) % 100}%;--m:${6 + (k * 5) % 9}px;--t:${12 + (k * 7) % 12}s;--d:-${(k * 2.3) % 14}s;--x:${((k * 31) % 60) - 30}px"></b>`;
  }
  hotel.innerHTML = `<div class="terra"></div><div class="faana"></div><div class="finestres">${"<i></i>".repeat(NF)}</div><div class="tendal"></div><div class="nom">Grand Hotel</div><div class="fanal a"></div><div class="fanal b"></div><div class="catifa"></div><div class="con"></div><div class="bokeh">${bok}</div><div class="fosc"></div>`;
  document.body.prepend(hotel);
  const fin = [...hotel.querySelectorAll(".finestres i")];
  const ordre = fin.map((_, i) => (i * 5) % NF); // ordre d'encesa repartit
  [2, 7, 9].forEach((i) => fin[i].classList.add("on"));
  addEventListener("flyview", (e) => {
    const { index = 0, total = 1 } = e.detail || {};
    const p = total > 1 ? index / (total - 1) : 0;
    hotel.style.setProperty("--p", p);
    const n = Math.round(p * NF);
    fin.forEach((f, i) => { if (ordre[i] < n) f.classList.add("on"); else if (![2, 7, 9].includes(i)) f.classList.remove("on"); });
  });
  // tocar el fons: "ding!"
  addEventListener("pointerup", (e) => {
    if (e.target.closest(".slab, a, button, [data-nofly]")) return;
    const b = document.createElement("span");
    b.className = "ding"; b.textContent = "ding!"; b.style.left = e.clientX - 24 + "px"; b.style.top = e.clientY - 12 + "px";
    document.body.append(b); setTimeout(() => b.remove(), 950);
    to(2093, .5, .03, 2000);
  });

  // ---------- el comptador de cotxes i la safata ----------
  const codes = [...document.querySelectorAll(".slab .code")];
  const N = codes.length;
  const cnt = document.createElement("div");
  cnt.id = "aparcats"; cnt.setAttribute("aria-live", "polite");
  cnt.innerHTML = `<span class="k">Cars parked</span><b>0 / ${N}</b><div class="places" aria-hidden="true">${"<i></i>".repeat(N)}</div><div class="safata" aria-hidden="true"></div>`;
  document.body.append(cnt);
  const places = [...cnt.querySelectorAll(".places i")], safata = cnt.querySelector(".safata");
  let fets = 0;
  const aparcat = () => {
    places[fets]?.classList.add("on");
    const m = document.createElement("u");
    m.style.left = 6 + ((fets * 37) % 78) + "%";
    safata.append(m);
    fets++;
    const fi = fets >= N;
    cnt.querySelector("b").textContent = fi ? "Keep the change." : `${fets} / ${N}`;
    if (fi) { cnt.querySelector(".k").textContent = "Every car parked."; cnt.classList.add("fi"); setTimeout(campaneta, 400); }
    else setTimeout(dring, 380);
  };

  // ---------- el tiquet sobre cada prompt ----------
  codes.forEach((pre, idx) => {
    const box = document.createElement("div");
    box.className = "tbox";
    pre.before(box); box.append(pre);
    const num = String(idx + 1).padStart(4, "0");
    const plate = ["EMR 1925", "VLT 0007", "GRN 1932", "COU 0042", "CNE 0001", "GLD 0001", "KEY 2012", "HTL 1925", "PRK 0099", "TIP 0001", "OWN 0001"][idx % 11];
    box.insertAdjacentHTML("beforeend", `<div class="tiquet" data-nofly tabindex="0" role="group" aria-label="Valet ticket number ${idx + 1}. Tear the stub twice to reveal the prompt, or press Enter."><span class="cona" aria-hidden="true"></span><div class="cap" aria-hidden="true">Valet ticket</div><div class="numt" aria-hidden="true"><small>No.</small>${num}</div><div class="matricula" aria-hidden="true">Plate <b>${plate}</b></div><div class="cons" aria-hidden="true">${idx === N - 1 ? "The last one.<br>Keep the change." : "Green coupe, emerald.<br>Keys at the desk."}</div><div class="talo" aria-hidden="true"><span class="matriu"></span><div class="tirs"><i></i><i></i></div><div class="arr">Tug the stub</div></div><button class="obre" type="button">Tear the ticket</button></div>`);
    const tiq = box.querySelector(".tiquet"), talo = box.querySelector(".talo"), tirs = box.querySelectorAll(".tirs i");
    let n = 0, fet = false;
    const obre = () => {
      if (fet) return; fet = true;
      tirs.forEach((t) => t.classList.add("on"));
      box.classList.add("estira"); esquinca(); vibra([10, 30, 20]);
      setTimeout(() => { box.classList.add("open"); box.closest(".slab")?.classList.add("passat"); aparcat(); }, quieto ? 0 : 420);
    };
    const tira = () => {
      if (fet) return;
      tirs[n]?.classList.add("on"); n++; estira(); vibra(12);
      talo.classList.add("mig");
      tiq.classList.remove("tremola"); tiq.offsetWidth; tiq.classList.add("tremola");
      if (n >= 2) obre();
    };
    box.posa = obre;
    tiq.addEventListener("click", (e) => { e.stopPropagation(); if (!e.target.closest(".obre")) tira(); });
    tiq.addEventListener("keydown", (e) => { if (e.target === tiq && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); e.stopPropagation(); obre(); } });
    ["touchstart", "touchmove", "mousedown", "wheel", "pointerdown", "pointerup"].forEach((t) => tiq.addEventListener(t, (e) => e.stopPropagation(), { passive: true }));
    box.querySelector(".obre").addEventListener("click", (e) => { e.stopPropagation(); obre(); });
  });

  // ---------- copiar: un dring de moneda ----------
  const dr = document.createElement("div");
  dr.id = "dring"; dr.setAttribute("aria-hidden", "true");
  dr.innerHTML = `<span>Copied. Cling.</span><b>Keep the change.</b>`;
  document.body.append(dr);
  document.querySelectorAll(".cp[data-copy]").forEach((b) => b.addEventListener("click", () => {
    b.closest(".slab")?.querySelector(".tbox")?.posa();
    dring();
    dr.classList.remove("on"); dr.offsetWidth; dr.classList.add("on");
    clearTimeout(dr.t); dr.t = setTimeout(() => dr.classList.remove("on"), 2600);
  }));

  // ---------- regles: una moneda a sobre ----------
  document.querySelectorAll(".slab.rule").forEach((s) => {
    s.setAttribute("tabindex", "0");
    s.insertAdjacentHTML("afterbegin", `<span class="moneda" aria-hidden="true"></span>`);
    s.insertAdjacentHTML("beforeend", `<span class="toc">Tap to tip</span>`);
    const f = () => { if (s.classList.contains("amb")) return; s.classList.add("amb"); dring(); vibra(18); s.querySelector(".toc").textContent = "Tipped. Thank you."; };
    s.addEventListener("click", f);
    s.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); f(); } });
  });
})();
