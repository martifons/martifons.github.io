// Recorrido en 3D por las targetas: siguiente/anterior, rueda, teclado, arrastrar para mirar
// y deslizar en el móvil. Sin JS la página se ve igual, apilada.
(() => {
  // copiar prompts (también en la portada)
  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const text = document.getElementById(btn.dataset.copy).textContent;
      try { await navigator.clipboard.writeText(text); }
      catch {
        const t = document.createElement("textarea"); t.value = text; t.setAttribute("readonly", "");
        t.style.position = "fixed"; t.style.opacity = "0"; document.body.appendChild(t);
        t.select(); document.execCommand("copy"); t.remove();
      }
      const old = btn.dataset.label || btn.textContent;
      btn.dataset.label = old; btn.classList.add("done"); btn.textContent = "Copied";
      setTimeout(() => { btn.classList.remove("done"); btn.textContent = old; }, 1800);
    });
  });
  document.querySelectorAll("[data-sound]").forEach((btn) => {
    const v = document.getElementById(btn.dataset.sound);
    btn.addEventListener("click", () => {
      v.muted = !v.muted; if (!v.muted) v.play().catch(() => {});
      btn.textContent = v.muted ? "Sound on" : "Sound off";
    });
  });

  const stage = document.getElementById("stage");
  const cam = document.getElementById("cam");
  if (!cam || !cam.querySelector(".stop")) return;
  document.documentElement.classList.add("fly");
  // el escenario no se desplaza nunca: al enfocar o tocar algo cerca del borde de una targeta, el
  // navegador lo desplazaba para "enseñarlo" (mide la caja sin la transformación 3D) y la targeta subía
  stage.addEventListener("scroll", () => { if (stage.scrollTop || stage.scrollLeft) { stage.scrollTop = 0; stage.scrollLeft = 0; } });

  const P = 1300; // perspectiva, igual que en el CSS
  const stops = [...cam.querySelectorAll(".stop")];
  const rail = [...document.querySelectorAll("#rail .dot")];
  const now = document.getElementById("now");
  const count = document.getElementById("count");
  const bar = document.querySelector("#bar i");
  const prev = document.getElementById("prev");
  const next = document.getElementById("next");
  const phone = matchMedia("(max-width: 760px)");
  let views = [], i = 0, lx = 0, ly = 0;

  // trayectoria de la cámara: cada pieza puede elegir la suya en reel.json ("fly")
  //   drift — hacia la derecha y al fondo (la de por defecto)
  //   rise  — hacia arriba, como un cohete que sube
  //   sink  — hacia abajo, como una piedra que se hunde
  //   walk  — hacia delante por un camino, como quien anda
  //   wave  — a la derecha en ola, arriba y abajo, como una cortina de aurora
  //   dive  — en diagonal hacia abajo y al fondo, como quien se mete en una nube
  //   spiral — cae hacia abajo dando vueltas en espiral, como una zambullida desde las nubes
  //   meteor — cae en diagonal pronunciada, abajo y a la derecha, como un trozo de luna
  //   climb  — sube en zigzag por una pared, como un tentáculo por el casco de un barco
  //   ess    — baja trazando una S, como el chorro de trazadoras que dibuja un dólar en el cielo
  //   launch — sube cada vez más deprisa y se tumba hacia la izquierda, como un cohete en su giro
  //   sheet  — recorre una hoja de contactos: fila a fila, de izquierda a derecha y luego abajo
  //   track  — avanza en diagonal hacia arriba a la derecha, como una tormenta en el radar
  //   arc    — un cuarto de vuelta hacia la derecha alrededor de un punto, como la cámara que rodea a alguien
  //   slalom — baja haciendo eses anchas, de un lado a otro, como una tabla bajando por una ladera
  //   liftoff — la primera mitad avanza en llano hacia la derecha y la segunda sube en vertical, como un coche que despega
  //   swing — baja en arco y vuelve a subir hacia la derecha, como el asiento de un columpio de un extremo al otro
  //   bounce — avanza a la derecha botando, cada bote más bajo que el anterior, como una piedra de granizo en el asfalto
  //   loop — un rizo: sube, pasa por arriba hacia atrás y vuelve a bajar hacia la derecha, como una escoba haciendo una vuelta de campana
  //   curl — se enrosca en espiral hacia dentro, cada vuelta más cerrada, como un animal que se acurruca para dormir
  //   barrel — avanza a la derecha girando alrededor del eje del avance, como quien atraviesa el tubo de una ola
  //   tide — retrocede hacia la izquierda subiendo y bajando con el oleaje, como la marea que se retira
  //   steps — sube en escalera hacia la izquierda, un paso de lado y uno arriba, como una cabra de repisa en repisa
  //   lotus — en espiral áurea hacia fuera, cada parada 137,5° más allá y un poco más lejos, como los anillos de una gota en un lago
  //   topple — un tercio en llano hacia la derecha y el resto en un cuarto de círculo hacia abajo, como un poste que se vuelca al chocar
  //   strike — sube meciéndose de lado a lado y al final sale disparada en recto hacia la derecha, como una serpiente que ataca
  //   zzz — dibuja zetas que suben hacia la derecha, cada una más grande, como las de alguien que duerme
  //   swirl — sube en hélice y cada vuelta más estrecha, como la punta de un helado de máquina
  //   eight — dibuja un ocho tumbado que se desplaza a la derecha, como un pez que nada en una charca
  //   jaws — avanza en zigzag entre dos rectas que se abren desde una bisagra, como los dientes de una boca abierta
  //   ferry — cruza a la derecha, da la vuelta en media circunferencia y vuelve por debajo, como una barca que va y viene
  //   drop — avanza a la derecha y cae cada vez más deprisa, en parábola, como una flor que se suelta desde arriba
  //   trunk — baja en recto y al final se enrosca hacia la derecha y hacia arriba, como la punta de una trompa
  //   hoist — sube en recto y al final pasa por encima hacia la derecha y baja un poco, como una trompa que sube a alguien a la cabeza
  //   peel — baja en espiral alrededor de una esfera, de arriba abajo, como la piel de una mandarina pelada de una sola tira
  //   roll — avanza a la derecha en arcos de cicloide, como un punto de una manzana que rueda por la hierba
  //   scrub — avanza a la derecha a saltos iguales, casi recto, como un cabezal que recorre una tira de fotogramas
  //   tack — bordadas: cruza de un lado a otro mientras avanza hacia el fondo, como un velero que navega contra el viento
  //   float — sube despacio y el viento la empuja a la derecha meciéndola de lado, como un globo aerostático al amanecer
  //   chain — una espiral d'Arquímedes cap a dins, com la cadena de dòmino del reel101: cada parada una mica més a prop del centre i més avall
  //   snake — baixa fent una serp, com les boles del reel102 vistes des de dalt: cada parada desfasada de l anterior
  //   chimney — una ona quadrada, com un trineu de teulada en teulada: avança per la teulada, baixa per la xemeneia, avança i torna a pujar
  //   petal — les cinc puntes d'una flor, saltant de dues en dues (144°): cada volta de cinc baixa un pis, com els pètals de la rosella
  //   wane — la mitja lluna de l'esquerra, de dalt a baix, com una lluna que minva
  //   kindle — l arc de la perxa del fanaler que puja cap a la lluna: primer endavant i després amunt, un quart de cercle
  //   wind — una hèlix, com una clau que es cargola: un quart de volta per parada i, a cada volta sencera, un pis més avall
  //   whip — un punt per sobre de la vora, com la costurera que tanca l'esquinç: avança cap a la dreta, cada parada passa
  //     per sobre (amunt i davant) o per sota (avall i darrere) de la costura, i cada tercera puntada s'estira i s'apropa
  //   haul — estirar una xarxa mà sobre mà: cada parada puja i s'acosta, alternant mà esquerra i mà dreta, i cada tercera estirada la xarxa cedeix una mica
  //   feather — baixa com una ploma que cau, en arcs de pèndol: d'un extrem (amunt i inclinada) al fons de l'arc (avall i plana) i a l'altre extrem, cada vegada més avall
  //   valet — baixa per la rampa d'un pàrquing: cantonada a cantonada d'un rectangle, mig pis avall a cada gir
  //   braid — puja per una trena de tres caps: de banda a banda i, a cada creuament, per davant o per darrere
  //   quad — salta por las cuatro esquinas de un cuadrado (los cuatro mundos) y cada vuelta baja y se aleja, como cortes secos entre mundos
  //   orbit — un anillo: se aleja dando la vuelta y vuelve al punto de partida, como quien rodea un coche
  //   booth — llegeix com tires de fotomaton: quatre parades avall i després la columna següent a la dreta
  //   bays — com un cotxe buscant plaça: recorre una fila de quatre places, baixa a la fila següent i torna en sentit contrari
  //   chute — baixa en ziga-zaga, com una moneda que rodola pels carrils d una màquina de monedes, d un costat a l altre
  //   aisle — baixa pel passadís d un cinema cap a la pantalla: cada parada una fila més avall i més endavant, un seient a cada banda
  //   archive — s endinsa en un passadís de prestatges: sempre endavant, d una paret a l altra i d un prestatge al de sobre
  //   belt — com la cinta de la caixa: tot en una fila recta cap a la dreta, sense pujar ni baixar
  //   slide — com una copa que el cambrer fa lliscar per la barra: cap a la dreta i cap al fons, amb la corba suau del taulell
  //   split — com la pantalla partida: les parades alternen entre el carril de dalt i el de baix, sempre cap a la dreta
  const modo = document.documentElement.dataset.fly || "drift";
  // ess: la x sigue una S de arriba abajo a lo largo de todo el recorrido
  const nSueltas = stops.reduce((a, s) => a + [...s.children].filter((c) => c.classList.contains("slab")).length, 0);
  const ese = (k, n) => (n > 1 ? k / (n - 1) : 0) * 2 * Math.PI;
  // arc: un cuarto de círculo a lo largo de todo el recorrido, con el radio justo para que las paradas
  // queden a "paso" px unas de otras
  const cuarto = (k, n, paso) => { const R = Math.max(1, n - 1) * paso / (Math.PI / 2), a = (n > 1 ? k / (n - 1) : 0) * Math.PI / 2; return [R * Math.sin(a), -k * 90, R * Math.cos(a) - R]; };
  // liftoff: la mitad del recorrido por la carretera y la otra mitad hacia arriba
  const despega = (k, n, px, py) => { const h = Math.floor((n - 1) / 2); return k <= h ? [k * px, 0, -k * 150] : [h * px, -(k - h) * py, -h * 150 - (k - h) * 120]; };
  // swing: un arco en U, abajo en el centro del recorrido y arriba en los dos extremos; u va de -1 a 1
  const columpio = (k, n, px, hondo) => { const u = n > 1 ? 2 * k / (n - 1) - 1 : 0; return [k * px, hondo * (1 - u * u), -k * 160, u]; };
  // bounce: las paradas pares en lo alto de cada bote y las impares en el suelo; cada bote, un 28 % más bajo
  const bote = (k, px, alto) => [k * px, k % 2 ? 0 : -alto * Math.pow(.72, k / 2), 0];
  // loop: un tramo recto, un rizo completo que avanza un poco a la derecha y otro tramo recto; las paradas
  // se reparten a la misma distancia a lo largo del camino (en unidades del radio del rizo, escaladas a px)
  const rizo = (k, n, esc) => {
    const a = 1.2, d = 1.2, N = 480, pts = [[0, 0, 0]];
    const punto = (t) => {
      if (t < .2) return [a * t / .2, 0];
      if (t > .8) return [a + d + a * (t - .8) / .2, 0];
      const u = (t - .2) / .6, th = -Math.PI / 2 + u * 2 * Math.PI;
      return [a + Math.cos(th) + d * u, 1 + Math.sin(th)];
    };
    let L = 0, prev = punto(0);
    for (let i = 1; i <= N; i++) { const q = punto(i / N); L += Math.hypot(q[0] - prev[0], q[1] - prev[1]); pts.push([q[0], q[1], L]); prev = q; }
    const meta = (n > 1 ? k / (n - 1) : 0) * L;
    let i = 1; while (i < N && pts[i][2] < meta) i++;
    const p0 = pts[i - 1], p1 = pts[i], f = p1[2] > p0[2] ? (meta - p0[2]) / (p1[2] - p0[2]) : 0;
    const x = p0[0] + (p1[0] - p0[0]) * f, y = p0[1] + (p1[1] - p0[1]) * f;
    return [x * esc, -y * esc, Math.atan2(p1[1] - p0[1], p1[0] - p0[0])];
  };
  // curl: una espiral que se cierra hacia dentro (de radio 1 a 0,5 en vuelta y media); las paradas a la
  // misma distancia a lo largo de la espiral, escalada a px
  const enrosca = (k, n, esc) => {
    const tope = 1.5 * 2 * Math.PI, N = 600, pts = [[1, 0, 0]];
    const punto = (t) => { const th = t * tope, r = 1 - .5 * t; return [r * Math.cos(th), r * Math.sin(th) * .7]; };
    let L = 0, prev = punto(0);
    for (let i = 1; i <= N; i++) { const q = punto(i / N); L += Math.hypot(q[0] - prev[0], q[1] - prev[1]); pts.push([q[0], q[1], L]); prev = q; }
    const meta = (n > 1 ? k / (n - 1) : 0) * L;
    let i = 1; while (i < N && pts[i][2] < meta) i++;
    const p0 = pts[i - 1], p1 = pts[i], f = p1[2] > p0[2] ? (meta - p0[2]) / (p1[2] - p0[2]) : 0;
    return [(p0[0] + (p1[0] - p0[0]) * f - 1) * esc, (p0[1] + (p1[1] - p0[1]) * f) * esc, Math.atan2(p1[1] - p0[1], p1[0] - p0[0])];
  };
  // barrel: un sacacorchos horizontal; el ángulo avanza 1,1 rad por parada y la profundidad nunca vuelve hacia la cámara
  const tubo = (k, px, r) => { const a = k * 1.1; return [k * px, -r * Math.sin(a), -r * (1 - Math.cos(a)) - k * 200, a]; };
  // steps: las paradas pares avanzan hacia la izquierda y las impares suben, como peldaños
  const peldano = (k, px, py) => [-Math.ceil(k / 2) * px, -Math.floor(k / 2) * py];
  // lotus: el ángulo áureo (2,4 rad) y un radio que crece con la raíz del índice; achatado en vertical
  const loto = (k, c) => { const r = c * Math.sqrt(k), a = k * 2.39996; return [r * Math.cos(a), r * Math.sin(a) * .6, a]; };
  // topple: el primer tercio de las paradas en línea recta y las demás por un cuarto de círculo que baja hacia la
  // derecha, con el radio justo para que sigan a "paso" px unas de otras; devuelve también el ángulo de caída
  const vuelca = (k, n, paso) => {
    const h = Math.max(1, Math.round((n - 1) / 3)), m = Math.max(1, n - 1 - h), R = paso * m / (Math.PI / 2);
    if (k <= h) return [k * paso, 0, 0];
    const a = (k - h) / m * Math.PI / 2;
    return [h * paso + R * Math.sin(a), R * (1 - Math.cos(a)), a];
  };
  // strike: el 60 % de las paradas sube en S (la cabeza que se mece) y el resto avanza en recto hacia la derecha a
  // zancadas más largas (el ataque); devuelve también la inclinación en grados para las targetas sueltas
  const golpe = (k, n, sx, sy, px) => {
    const h = Math.max(1, Math.round((n - 1) * .6));
    if (k <= h) return [Math.sin(k * 1.7) * sx, -k * sy, Math.cos(k * 1.7) * 5];
    return [Math.sin(h * 1.7) * sx + (k - h) * px, -h * sy, -3];
  };
  // zzz: cuatro paradas por zeta (arriba-izquierda, arriba-derecha, abajo-izquierda, abajo-derecha); la siguiente zeta
  // empieza más arriba y más a la derecha y es un poco más grande; devuelve también la inclinación para las sueltas
  const zeta = (k, s0, crece) => {
    const j = Math.floor(k / 4), c = k % 4;
    let ox = 0, oy = 0, s = s0;
    for (let i = 0; i < j; i++) { ox += 1.6 * s; oy -= 2.2 * s; s *= crece; }
    const p = [[0, 0], [s, 0], [0, s], [s, s]][c];
    return [ox + p[0], oy + p[1], c === 2 ? 5 : -3];
  };
  // swirl: una hélice que sube; el radio se estrecha de R a r0 a lo largo del recorrido y el ángulo avanza 1,4 rad por
  // parada; la profundidad sigue al giro para que se lea como un remolino; devuelve también el ángulo
  const cucurucho = (k, n, R, r0, dy) => {
    const t = n > 1 ? k / (n - 1) : 0, r = R + (r0 - R) * t, a = k * 1.4;
    return [Math.cos(a) * r - R, -k * dy, Math.sin(a) * r * .15, a];
  };
  // eight: una lemniscata (ocho tumbado) que deriva a la derecha para que los dos pasos por el cruce no coincidan;
  // las paradas a la misma distancia a lo largo del camino y sin volver al punto de partida
  const ocho = (k, n, A) => {
    const N = 720, punto = (t) => { const s = Math.sin(t), c = Math.cos(t), d = 1 + s * s; return [A * c / d + t / (2 * Math.PI) * A * .9, A * s * c / d * 1.2]; };
    const pts = [[...punto(0), 0]];
    let L = 0, prev = punto(0);
    for (let i = 1; i <= N; i++) { const q = punto(i / N * 2 * Math.PI); L += Math.hypot(q[0] - prev[0], q[1] - prev[1]); pts.push([q[0], q[1], L]); prev = q; }
    const meta = (n > 1 ? k / n : 0) * L;
    let i = 1; while (i < N && pts[i][2] < meta) i++;
    const p0 = pts[i - 1], p1 = pts[i], f = p1[2] > p0[2] ? (meta - p0[2]) / (p1[2] - p0[2]) : 0;
    return [p0[0] + (p1[0] - p0[0]) * f - A, p0[1] + (p1[1] - p0[1]) * f, Math.atan2(p1[1] - p0[1], p1[0] - p0[0])];
  };
  // jaws: las paradas pares en la mandíbula de arriba y las impares en la de abajo; las dos rectas se separan a
  // medida que avanzan, como una boca abierta vista de lado
  const boca = (k, px, base, abre) => [k * px, (k % 2 ? 1 : -1) * (base + k * abre), k % 2 ? 4 : -4];
  // ferry: una horquilla tumbada: recta de ida (0,0)→(L,0), media vuelta de radio R y recta de vuelta hasta (0,2R);
  // las paradas a la misma distancia a lo largo de todo el camino; devuelve también la inclinación
  const barca = (k, n, L, R) => {
    const total = 2 * L + Math.PI * R, s = (n > 1 ? k / (n - 1) : 0) * total;
    if (s <= L) return [s, 0, -2];
    if (s <= L + Math.PI * R) { const a = (s - L) / R - Math.PI / 2; return [L + R * Math.cos(a), R + R * Math.sin(a), a * 180 / Math.PI / 12]; }
    return [L - (s - L - Math.PI * R), 2 * R, 2];
  };
  // drop: x constante por parada y la caída crece con el cuadrado, como algo que se suelta; inclinación según la pendiente
  const caida = (k, px, g) => [k * px, k * k * g, Math.min(9, Math.atan2(2 * k * g, px) * 180 / Math.PI / 8)];
  // trunk: una recta que baja 2,2 unidades y luego tres cuartos de vuelta hacia la derecha y arriba, con el radio
  // cerrándose de 0,9 a 0,6; las paradas a la misma distancia a lo largo del camino, escalado a px
  const trompa = (k, n, esc) => {
    const N = 600, punto = (t) => {
      if (t < .5) return [0, t / .5 * 2.2];
      const u = (t - .5) / .5, a = Math.PI - u * 1.5 * Math.PI, r = .9 - .3 * u;
      return [.9 + r * Math.cos(a), 2.2 + r * Math.sin(a)];
    };
    const pts = [[0, 0, 0]];
    let L = 0, prev = punto(0);
    for (let i = 1; i <= N; i++) { const q = punto(i / N); L += Math.hypot(q[0] - prev[0], q[1] - prev[1]); pts.push([q[0], q[1], L]); prev = q; }
    const meta = (n > 1 ? k / (n - 1) : 0) * L;
    let i = 1; while (i < N && pts[i][2] < meta) i++;
    const p0 = pts[i - 1], p1 = pts[i], f = p1[2] > p0[2] ? (meta - p0[2]) / (p1[2] - p0[2]) : 0;
    return [(p0[0] + (p1[0] - p0[0]) * f) * esc, (p0[1] + (p1[1] - p0[1]) * f) * esc, Math.atan2(p1[1] - p0[1], p1[0] - p0[0])];
  };
  // hoist: una recta que sube 2,2 unidades y luego un arco de radio 0,8 que pasa por encima hacia la derecha y baja
  // un poco más allá (cinco octavos de vuelta); las paradas a la misma distancia a lo largo del camino, escalado a px
  const iza = (k, n, esc) => {
    const N = 600, punto = (t) => {
      if (t < .55) return [0, -t / .55 * 2.2];
      const u = (t - .55) / .45, a = Math.PI + u * 1.25 * Math.PI;
      return [.8 + .8 * Math.cos(a), -2.2 + .8 * Math.sin(a)];
    };
    const pts = [[0, 0, 0]];
    let L = 0, prev = punto(0);
    for (let i = 1; i <= N; i++) { const q = punto(i / N); L += Math.hypot(q[0] - prev[0], q[1] - prev[1]); pts.push([q[0], q[1], L]); prev = q; }
    const meta = (n > 1 ? k / (n - 1) : 0) * L;
    let i = 1; while (i < N && pts[i][2] < meta) i++;
    const p0 = pts[i - 1], p1 = pts[i], f = p1[2] > p0[2] ? (meta - p0[2]) / (p1[2] - p0[2]) : 0;
    return [(p0[0] + (p1[0] - p0[0]) * f) * esc, (p0[1] + (p1[1] - p0[1]) * f) * esc, Math.atan2(p1[1] - p0[1], p1[0] - p0[0])];
  };
  // peel: el ángulo polar va de 0,08π a 0,92π (de arriba abajo de la esfera) mientras se dan "vueltas" vueltas; empieza en
  // (0, 0, 0), baja además "dy" px por parada para que las primeras, cerca del polo, no se monten; devuelve también el ángulo
  const pela = (k, n, R, vueltas, dy) => {
    const t = n > 1 ? k / (n - 1) : 0, f = (.08 + .84 * t) * Math.PI, a = t * vueltas * 2 * Math.PI, f0 = .08 * Math.PI;
    return [R * Math.sin(f) * Math.cos(a) - R * Math.sin(f0), R * (Math.cos(f0) - Math.cos(f)) + k * dy, R * Math.sin(f) * Math.sin(a) * .15, a];
  };
  // roll: la cicloide de radio R, con el ángulo avanzando "paso" rad por parada; los arcos quedan por encima del suelo
  // y las cúspides en él; devuelve también el ángulo
  // quad: las cuatro esquinas de un cuadrado de lado "lado"; cada vuelta de cuatro baja "baja" px y avanza a la derecha
  const esquina = (k, lado, baja) => { const j = Math.floor(k / 4), c = [[0, 0], [1, 0], [1, 1], [0, 1]][k % 4]; return [c[0] * lado + j * lado * .35, c[1] * lado * .78 + j * baja, [-3, 3, -2, 2][k % 4]]; };
  // petal: punta k de la flor de radi R, saltant 144°; cada volta de cinc baixa "baixa" px
  const petal = (k, R, baixa) => { const a = k * .8 * Math.PI; return [R * Math.sin(a), R * (1 - Math.cos(a)) + Math.floor(k / 5) * baixa, Math.sin(a) * 4]; };
  // wane: semicercle esquerre de dalt a baix amb n parades
  const minva = (k, n, R) => { const t = n > 1 ? k / (n - 1) : 0; return [-R * Math.sin(Math.PI * t), R * (1 - Math.cos(Math.PI * t)), Math.cos(Math.PI * t) * -3]; };
  const corda = (k, R, pis) => { const a = k * Math.PI / 2; return [R * Math.sin(a), R * (1 - Math.cos(a)) + k * pis, [-4, 4, -4, 4][((k % 4) + 4) % 4]]; };
  // feather: ploma que cau; parells als extrems de l'arc (costat alternat, inclinada), senars al fons de l'arc
  const ploma = (k, X, baixa, fons) => { const j = Math.floor(k / 2), s = j % 2 ? 1 : -1; return k % 2 ? [0, (j + .5) * baixa + fons, 0] : [s * X, j * baixa, s * 6]; };
  // haul: mà sobre mà; x alterna de banda, y puja "puja" per parada i cada tercera cedeix un terç enrere
  // whip: puntada k; x avança, y i z alternen per sobre i per sota de la vora, i cada tercera s'estira (s'apropa)
  const puntada = (k, X, Y, Z) => [k * X, k % 2 ? Y : -Y, (k % 2 ? -Z : Z) + (k % 3 === 2 ? Z * .6 : 0), k % 2 ? 5 : -5];
  const estira = (k, X, puja) => [k % 2 ? X : -X, -k * puja + (k % 3 === 2 ? puja / 3 : 0), k % 2 ? 4 : -4];
  const perxa = (k, n, R) => { const t = n > 1 ? k / (n - 1) : 0, a = t * Math.PI / 2; return [R * Math.sin(a), -R * (1 - Math.cos(a)), 2 - 4 * t]; };
  // valet: rampa de pàrquing rectangular; cada parada una cantonada, i cada cantonada mig pis més avall
  const rampa = (k, X, Z, baixa) => { const c = [[0, 0], [1, 0], [1, 1], [0, 1]][k % 4]; return [c[0] * X, k * baixa, -c[1] * Z, [-3, -1, 3, 1][k % 4]]; };
  // braid: un cap de trena, vuit tombat vist des de dalt que va pujant
  const trena = (k, R, puja) => { const a = k * 2.094; return [R * Math.sin(a), -k * puja, R * .45 * Math.sin(2 * a), Math.sin(a) * 3]; };
  // chimney: de cada quatre passos, teulada, baixar, terra i pujar
  const xemeneia = (k, px, py) => { const j = Math.floor(k / 4), c = [[0, 0], [1, 0], [1, 1], [2, 1]][k % 4]; return [(j * 2 + c[0]) * px, c[1] * py, [0, -2, 2, 0][k % 4]]; };
  // chain: espiral d'Arquímedes que es tanca; "R" el radi de la primera, "tanca" el que perd per parada, "pas" l'angle per parada
  const cadena = (k, R, tanca, pas, baixa) => { const a = k * pas, r = Math.max(R * .25, R - k * tanca); return [r * Math.sin(a), k * baixa, r * Math.cos(a) - R, Math.sin(a) * 4]; };
  const rueda = (k, R, paso) => { const a = k * paso; return [R * (a - Math.sin(a)), -R * (1 - Math.cos(a)), a]; };
  // tether: un estel lligat a una estaca; cada parada puja i el fil el fa oscil·lar a banda i banda de l'ancoratge
  const estel = (k, L, puja) => { const a = Math.sin(k * 1.1) * .55; return [L * Math.sin(a), -k * puja - L * (1 - Math.cos(a)), Math.sin(a) * 5]; };
  // coat: el corró al cel; cada parada és mitja W (amunt i avall) que avança cap a la dreta i el cel puja una mica
  const capa = (k, px, alt) => [k * px, (k % 2 ? -alt : 0) - k * 70, k % 2 ? -3 : 3];
  // lift: un ascensor que puja pis a pis; cada parada un pis més amunt, a una banda i l'altra del replà
  const pis = (k, X, alt) => [k % 2 ? X : -X, -k * alt, k % 2 ? -2 : 2];
  const parada = (si) => modo === "scrub"
    ? [si * 1450, si % 2 ? -46 : 46, -si * 120]
    : modo === "tack"
    ? [si % 2 ? 980 : -980, -si * 240, -si * 760]
    : modo === "roll"
    ? ((v) => [v[0], v[1], -si * 220])(rueda(si, 800, 1.3))
    : modo === "peel"
    ? ((v) => [v[0], v[1], v[2] - si * 200])(pela(si, stops.length, 1800, 1.5, 700))
    : modo === "hoist"
    ? ((v) => [v[0], v[1], -si * 200])(iza(si, stops.length, 1400))
    : modo === "trunk"
    ? ((v) => [v[0], v[1], -si * 200])(trompa(si, stops.length, 1500))
    : modo === "drop"
    ? ((v) => [v[0], v[1], -si * 220])(caida(si, 1250, 220))
    : modo === "ferry"
    ? ((v) => [v[0], v[1], -si * 200])(barca(si, stops.length, 3000, 700))
    : modo === "jaws"
    ? ((v) => [v[0], v[1], -si * 220])(boca(si, 1200, 250, 120))
    : modo === "eight"
    ? ((v) => [v[0], v[1], -si * 240])(ocho(si, stops.length, 1250))
    : modo === "swirl"
    ? ((v) => [v[0], v[1], v[2] - si * 200])(cucurucho(si, stops.length, 900, 200, 950))
    : modo === "zzz"
    ? ((v) => [v[0], v[1], -si * 200])(zeta(si, 1300, 1.2))
    : modo === "strike"
    ? ((v) => [v[0], v[1], -si * 220])(golpe(si, stops.length, 700, 1000, 1700))
    : modo === "topple"
    ? ((v) => [v[0], v[1], -si * 220])(vuelca(si, stops.length, 1400))
    : modo === "lotus"
    ? ((p) => [p[0], p[1], -si * 200])(loto(si, 900))
    : modo === "steps"
    ? ((p) => [p[0], p[1], -si * 240])(peldano(si, 1300, 1150))
    : modo === "tide"
    ? [-si * 1250, Math.sin(si * 1.3) * 320, -si * 260]
    : modo === "barrel"
    ? tubo(si, 1150, 650).slice(0, 3)
    : modo === "curl"
    ? ((r) => [r[0], r[1], -si * 200])(enrosca(si, stops.length, 1500))
    : modo === "loop"
    ? ((r) => [r[0], r[1], -si * 220])(rizo(si, stops.length, 900))
    : modo === "bounce"
    ? ((b) => [b[0], b[1], -si * 300])(bote(si, 1250, 900))
    : modo === "swing"
    ? columpio(si, stops.length, 1350, 1300).slice(0, 3)
    : modo === "liftoff"
    ? despega(si, stops.length, 1400, 1150)
    : modo === "slalom"
    ? [si % 2 ? 560 : -560, si * 820, -si * 260]
    : modo === "arc"
    ? cuarto(si, stops.length, 1500)
    : modo === "track"
    ? [si * 1250, -si * 620 + Math.sin(si * 1.7) * 160, -si * 340]
    : modo === "sheet"
    ? [(si % 3) * 1450, Math.floor(si / 3) * 1150, -(si % 3) * 60]
    : modo === "launch"
    ? [-si * si * 160, -(si * 1000 + si * si * 120), -si * 220]
    : modo === "ess"
    ? [-Math.sin(ese(si, stops.length)) * 900, si * 1050, -si * 300]
    : modo === "rise"
    ? [si % 2 ? 160 : -160, -si * 1150, -si * 260]
    : modo === "midas" // un dit d'or que s'enfonsa fent ziga-zaga lenta, del llac al búnquer
    ? [Math.sin(si * 1.3) * 260, si * 1100, -si * 280]
    : modo === "sink"
    ? [si % 2 ? -140 : 140, si * 1150, -si * 240]
    : modo === "walk"
    ? [si % 2 ? 90 : -90, si % 2 ? -30 : 30, -si * 1500]
    : modo === "wave"
    ? [si * 1350, si % 2 ? -380 : 380, -si * 420]
    : modo === "dive"
    ? [si % 2 ? -70 : 70, si * 950, -si * 900]
    : modo === "spiral"
    ? [Math.sin(si * 1.3) * 420, si * 1300, -si * 260 - Math.cos(si * 1.3) * 200]
    : modo === "meteor"
    ? [si * 760, si * 1150, -si * 480]
    : modo === "chain"
    ? ((v) => [v[0], v[1], v[2] - si * 200])(cadena(si, 2600, 200, 1.05, 260))
    : modo === "snake"
    ? [Math.sin(si * 1.15) * 900, si * 1100, -si * 240]
    : modo === "petal"
    ? ((v) => [v[0], v[1], -si * 240])(petal(si, 1300, 4200))
    : modo === "wind"
    ? ((v) => [v[0], v[1], -si * 220])(corda(si, 1050, 380))
    : modo === "whip"
    ? ((v) => [v[0], v[1], v[2] - si * 200])(puntada(si, 1250, 480, 260))
    : modo === "haul"
    ? ((v) => [v[0], v[1], -si * 240])(estira(si, 640, 1150))
    : modo === "coat"
    ? ((v) => [v[0], v[1], -si * 200])(capa(si, 1250, 820))
    : modo === "lift"
    ? ((v) => [v[0], v[1], -si * 200])(pis(si, 520, 1250))
    : modo === "tether"
    ? ((v) => [v[0], v[1], -si * 220])(estel(si, 1300, 900))
    : modo === "feather"
    ? ((v) => [v[0], v[1], -si * 220])(ploma(si, 1000, 520, 420))
    : modo === "kindle"
    ? ((v) => [v[0], v[1], -si * 200])(perxa(si, stops.length, Math.max(2600, 1200 * (stops.length - 1) / (Math.PI / 2))))
    : modo === "wane"
    ? ((v) => [v[0], v[1], -si * 200])(minva(si, stops.length, 1780))
    : modo === "chimney"
    ? ((v) => [v[0], v[1], -si * 200])(xemeneia(si, 1450, 1150))
    : modo === "valet"
    ? ((v) => [v[0], v[1], v[2] - si * 160])(rampa(si, 1500, 900, 620))
    : modo === "braid"
    ? ((v) => [v[0], v[1], v[2] - si * 220])(trena(si, 1150, 1050))
    : modo === "quad"
    ? ((v) => [v[0], v[1], -si * 240])(esquina(si, 1500, 2300))
    : modo === "pore"
    ? [Math.sin(si * 1.3) * 700, Math.cos(si * 1.3) * 380, -si * 1400]
    : modo === "booth"
    ? [Math.floor(si / 4) * 1500 + (si % 2 ? 40 : -40), (si % 4) * 1000, -si * 200]
    : modo === "chute"
    ? [si % 2 ? 620 : -620, si * 950, -si * 260]
    : modo === "aisle"
    ? [si % 2 ? 520 : -520, si * 420, -si * 1150]
    : modo === "archive"
    ? [[-480, 480, 480, -480][si % 4], [0, 0, -620, -620][si % 4], -si * 1000]
    : modo === "belt"
    ? [si * 1500, 0, -si * 200]
    : modo === "slide"
    ? [si * 1400, Math.sin(si * .7) * 140, -si * 420]
    : modo === "split"
    ? [si * 1100, si % 2 ? 560 : -560, -si * 260]
    : modo === "bays"
    ? [(Math.floor(si / 4) % 2 ? 3 - si % 4 : si % 4) * 1400, Math.floor(si / 4) * 1100, -si * 200]
    : modo === "float"
    ? [Math.sin(si * .9) * 520 + si * 260, -si * 1100, -si * 240]
    : modo === "climb"
    ? [si % 2 ? -420 : 420, -si * 880, -si * 90]
    : [si * 1500, si % 2 ? -150 : 130, -si * 640];
  const suelta = (g) => modo === "scrub"
    ? [g * 700, g % 2 ? -28 : 28, -g * 70, g % 2 ? 2 : -2]
    : modo === "tack"
    ? [g % 2 ? 380 : -380, -g * 620, -g * 280, g % 2 ? 5 : -5]
    : modo === "roll"
    ? ((v) => [v[0], v[1], -g * 140, Math.cos(v[2]) * 5])(rueda(g, 1000, 1.3))
    : modo === "peel"
    ? ((v) => [v[0], v[1], v[2] - g * 140, Math.cos(v[3]) * 5])(pela(g, nSueltas, 900, 1.5, 480))
    : modo === "hoist"
    ? ((v) => [v[0], v[1], -g * 140, Math.cos(v[2]) * 5])(iza(g, nSueltas, 850))
    : modo === "trunk"
    ? ((v) => [v[0], v[1], -g * 140, Math.cos(v[2]) * 5])(trompa(g, nSueltas, 900))
    : modo === "drop"
    ? ((v) => [v[0], v[1], -g * 140, v[2]])(caida(g, 560, 70))
    : modo === "ferry"
    ? ((v) => [v[0], v[1], -g * 140, v[2]])(barca(g, nSueltas, 2400, 500))
    : modo === "jaws"
    ? ((v) => [v[0], v[1], -g * 150, v[2]])(boca(g, 560, 200, 90))
    : modo === "eight"
    ? ((v) => [v[0], v[1], -g * 150, Math.sin(v[2]) * 5])(ocho(g, nSueltas, 1700))
    : modo === "swirl"
    ? ((v) => [v[0], v[1], v[2] - g * 140, Math.cos(v[3]) * 5])(cucurucho(g, nSueltas, 380, 90, 820))
    : modo === "zzz"
    ? ((v) => [v[0], v[1], -g * 140, v[2]])(zeta(g, 620, 1.15))
    : modo === "strike"
    ? ((v) => [v[0], v[1], -g * 150, v[2]])(golpe(g, nSueltas, 260, 880, 680))
    : modo === "topple"
    ? ((v) => [v[0], v[1], -g * 150, v[2] * 4])(vuelca(g, nSueltas, 800))
    : modo === "lotus"
    ? ((p) => [p[0], p[1], -g * 140, Math.sin(p[2]) * 4])(loto(g, 520))
    : modo === "steps"
    ? ((p) => [p[0], p[1], -g * 160, g % 2 ? -3 : 3])(peldano(g, 540, 860))
    : modo === "tide"
    ? [-g * 530, Math.sin(g * 1.3) * 170, -g * 170, Math.cos(g * 1.3) * 4]
    : modo === "barrel"
    ? ((t) => [t[0], t[1], t[2], Math.sin(t[3]) * 7])(tubo(g, 520, 300))
    : modo === "curl"
    ? ((r) => [r[0], r[1], -g * 150, Math.cos(r[2]) * 5])(enrosca(g, nSueltas, 900))
    : modo === "loop"
    ? ((r) => [r[0], r[1], -g * 160, Math.sin(r[2]) * 6])(rizo(g, nSueltas, 640))
    : modo === "bounce"
    ? ((b) => [b[0], b[1], -g * 180, g % 2 ? 3 : -3])(bote(g, 520, 420))
    : modo === "swing"
    ? ((c) => [c[0], c[1], c[2], -c[3] * 6])(columpio(g, nSueltas, 540, 900))
    : modo === "liftoff"
    ? [...despega(g, nSueltas, 560, 820), 0]
    : modo === "slalom"
    ? [g % 2 ? 230 : -230, g * 700, -g * 200, g % 2 ? -6 : 6]
    : modo === "arc"
    ? [...cuarto(g, nSueltas, 560), -3]
    : modo === "track"
    ? [g * 520, -g * 420 + Math.sin(g * 1.7) * 90, -g * 220, g % 2 ? 4 : -4]
    : modo === "sheet"
    ? [(g % 3) * 560, Math.floor(g / 3) * 940, 0, 0]
    : modo === "launch"
    ? [-g * g * 26, -(g * 720 + g * g * 30), -g * 160, g % 2 ? 3 : -3]
    : modo === "ess"
    ? [-Math.sin(ese(g, nSueltas)) * 380, g * 820, -g * 240, -Math.cos(ese(g, nSueltas)) * 5]
    : modo === "rise"
    ? [g % 2 ? 70 : -70, -g * 950, -g * 220, g % 2 ? 4 : -4]
    : modo === "midas"
    ? [Math.sin(g * 1.3) * 120, g * 880, -g * 200, Math.sin(g * 1.3) * 4]
    : modo === "sink"
    ? [g % 2 ? -60 : 60, g * 950, -g * 200, g % 2 ? -3 : 3]
    : modo === "walk"
    ? [g % 2 ? 40 : -40, g % 2 ? -20 : 20, -g * 1300, 0]
    : modo === "wave"
    ? [g * 760, g % 2 ? -260 : 260, -g * 380, g % 2 ? 7 : -7]
    : modo === "dive"
    ? [g % 2 ? -40 : 40, g * 820, -g * 700, g % 2 ? 3 : -3]
    : modo === "spiral"
    ? [Math.sin(g * 1.1) * 220, g * 1000, -g * 200, Math.sin(g * 1.1) * 6]
    : modo === "meteor"
    ? [g * 460, g * 820, -g * 320, 4]
    : modo === "chain"
    ? ((v) => [v[0], v[1], v[2] - g * 120, v[3]])(cadena(g, 1500, 70, 1.1, 300))
    : modo === "snake"
    ? [Math.sin(g * 1.15) * 380, g * 820, -g * 200, Math.cos(g * 1.15) * 5]
    : modo === "petal"
    ? ((v) => [v[0], v[1], -g * 150, v[2]])(petal(g, 800, 2400))
    : modo === "wind"
    ? ((v) => [v[0], v[1], -g * 150, v[2]])(corda(g, 620, 260))
    : modo === "whip"
    ? ((v) => [v[0], v[1], v[2] - g * 150, v[3]])(puntada(g, 760, 300, 160))
    : modo === "haul"
    ? ((v) => [v[0], v[1], -g * 160, v[2]])(estira(g, 400, 820))
    : modo === "coat"
    ? ((v) => [v[0], v[1], -g * 150, v[2]])(capa(g, 700, 460))
    : modo === "lift"
    ? ((v) => [v[0], v[1], -g * 150, v[2]])(pis(g, 380, 780))
    : modo === "tether"
    ? ((v) => [v[0], v[1], -g * 150, v[2]])(estel(g, 700, 600))
    : modo === "feather"
    ? ((v) => [v[0], v[1], -g * 150, v[2]])(ploma(g, 700, 420, 320))
    : modo === "kindle"
    ? ((v) => [v[0], v[1], -g * 150, v[2]])(perxa(g, nSueltas, Math.max(900, 820 * (nSueltas - 1) / (Math.PI / 2))))
    : modo === "wane"
    ? ((v) => [v[0], v[1], -g * 150, v[2]])(minva(g, nSueltas, Math.max(760, 780 * (nSueltas - 1) / Math.PI)))
    : modo === "chimney"
    ? ((v) => [v[0], v[1], -g * 140, v[2]])(xemeneia(g, 760, 980))
    : modo === "valet"
    ? ((v) => [v[0], v[1], v[2] - g * 120, v[3]])(rampa(g, 720, 420, 520))
    : modo === "braid"
    ? ((v) => [v[0], v[1], v[2] - g * 150, v[3]])(trena(g, 420, 860))
    : modo === "quad"
    ? ((v) => [v[0], v[1], -g * 150, v[2]])(esquina(g, 780, 1500))
    : modo === "pore"
    ? [Math.sin(g * 1.3) * 360, Math.cos(g * 1.3) * 220, -g * 900, Math.sin(g) * 3]
    : modo === "booth"
    ? [Math.floor(g / 4) * 700, (g % 4) * 820, -g * 150, g % 2 ? 2 : -2]
    : modo === "chute"
    ? [g % 2 ? 320 : -320, g * 760, -g * 180, g % 2 ? 4 : -4]
    : modo === "aisle"
    ? [g % 2 ? 300 : -300, g * 260, -g * 780, g % 2 ? -2 : 2]
    : modo === "archive"
    ? [[-280, 280, 280, -280][g % 4], [0, 0, -380, -380][g % 4], -g * 700, [-1.5, 1.5, -1, 1][g % 4]]
    : modo === "belt"
    ? [g * 720, g % 2 ? -40 : 40, -g * 150, g % 2 ? 2 : -2]
    : modo === "slide"
    ? [g * 700, Math.sin(g * .7) * 70 + (g % 2 ? -30 : 30), -g * 300, g % 2 ? 1.5 : -1.5]
    : modo === "split"
    ? [g * 640, g % 2 ? 340 : -340, -g * 200, g % 2 ? -2 : 2]
    : modo === "bays"
    ? [(Math.floor(g / 4) % 2 ? 3 - g % 4 : g % 4) * 680, Math.floor(g / 4) * 760, -g * 150, g % 2 ? 2 : -2]
    : modo === "float"
    ? [Math.sin(g * .8) * 240 + g * 120, -g * 900, -g * 200, Math.sin(g * .8) * 3]
    : modo === "climb"
    ? [g % 2 ? -60 : 60, -g * 760, -g * 80, g % 2 ? 4 : -4]
    : [g * 900, g % 2 ? -110 : 110, -g * 480, g % 2 ? 6 : -6];

  // orbit: las paradas en un anillo visto desde arriba; la cámara solo se traslada (girarla junto con
  // traslaciones grandes se dibuja mal en Chrome con un devicePixelRatio no entero)
  const orbita = modo === "orbit";
  const anillo = (k, n, R) => { const a = k / n * 2 * Math.PI; return [R * Math.sin(a), Math.sin(a * 2) * 60, R * Math.cos(a) - R]; };

  // la cámara no se traslada: se trasladan las paradas (escritorio) o las targetas (móvil), y la que
  // está delante queda siempre cerca del origen. Con la cámara a miles de px en Z, Chrome dibuja bien
  // pero calcula mal los toques y los botones de las targetas de más adelante dejan de responder.
  let movers = [];

  function layout() {
    views = []; movers = [];
    const W = innerWidth;
    let g = 0;
    const sueltas = stops.reduce((a, s) => a + [...s.children].filter((c) => c.classList.contains("slab")).length, 0);
    stops.forEach((s, si) => {
      const slabs = [...s.children].filter((c) => c.classList.contains("slab"));
      if (!phone.matches) {
        const [sx, sy, sz] = orbita ? anillo(si, stops.length, 1700) : parada(si);
        s._b = [sx, sy, sz]; s._ry = undefined; movers.push(s);
        slabs.forEach((el) => { el._z = sz; });
        const gap = 44;
        const widths = slabs.map((el) => el.offsetWidth);
        const total = widths.reduce((a, b) => a + b, 0) + gap * (slabs.length - 1);
        let x = -total / 2;
        const mid = (slabs.length - 1) / 2;
        slabs.forEach((el, k) => {
          const cx = x + widths[k] / 2; x += widths[k] + gap;
          const ry = (mid - k) * 8, z = 0, y = k % 2 ? 22 : 0;
          el.style.transform = `translate(-50%, -50%) translate3d(${cx}px, ${y}px, ${z}px) rotateY(${ry}deg)`;
        });
        // si la fila no cabe, la cámara se aleja lo justo
        const scale = Math.min(1, (W - 300) / total); // deja sitio al rail de la derecha
        const back = P / scale - P;
        views.push({ x: sx, y: sy, z: sz + back, stop: si, els: slabs });
      } else {
        s.style.transform = "none";
        slabs.forEach((el) => {
          const [x, y, z, ry] = orbita ? [...anillo(g, sueltas, Math.max(1100, sueltas * 110)), 0] : suelta(g);
          el._b = [x, y, z]; el._ry = ry; movers.push(el);
          el._z = z;
          views.push({ x, y, z, stop: si, els: [el] });
          g++;
        });
      }
    });
    rail.forEach((d, k) => { d.onclick = () => go(views.findIndex((v) => v.stop === k)); });
    go(Math.min(i, views.length - 1), true);
  }

  // mirar alrededor (arrastrar con el ratón): solo gira la cámara
  function mira(instant) {
    if (instant) cam.style.transition = "none";
    cam.style.transform = `rotateX(${ly}deg) rotateY(${lx}deg)`;
    if (instant) { cam.offsetWidth; cam.style.transition = ""; }
  }

  function aim(instant) {
    const v = views[i];
    if (instant) movers.forEach((el) => { el.style.transition = "none"; });
    mira(instant);
    for (const el of movers) {
      const [x, y, z] = el._b;
      el.style.transform = el._ry === undefined
        ? `translate3d(${x - v.x}px, ${y - v.y}px, ${z - v.z}px)`
        : `translate(-50%, -50%) translate3d(${x - v.x}px, ${y - v.y}px, ${z - v.z}px) rotateY(${el._ry}deg)`;
    }
    if (instant) { cam.offsetWidth; movers.forEach((el) => { el.style.transition = ""; }); }
  }

  function go(n, instant) {
    i = Math.max(0, Math.min(views.length - 1, n));
    const v = views[i];
    aim(instant);
    cam.querySelectorAll(".slab").forEach((el) => {
      const on = v.els.includes(el);
      el.classList.toggle("on", on);
      el.inert = !on;
      // en el anillo, lo que queda a la espalda de la cámara no se pinta: Chrome lo proyecta del revés y se come los toques
      if (orbita) el.style.visibility = (el._z ?? 0) - v.z > P * .8 ? "hidden" : "";
    });
    rail.forEach((d, k) => d.classList.toggle("on", k === v.stop));
    now.textContent = stops[v.stop].dataset.label || "";
    count.textContent = `${i + 1} / ${views.length}`;
    bar.style.width = `${((i + 1) / views.length) * 100}%`;
    prev.disabled = i === 0;
    next.disabled = i === views.length - 1;
    cam.querySelectorAll("video").forEach((vid) => {
      if (v.els.some((el) => el.contains(vid))) vid.play().catch(() => {}); else vid.pause();
    });
    history.replaceState(null, "", `#${i + 1}`);
    // cada pieza puede reaccionar al vuelo en su theme.js
    dispatchEvent(new CustomEvent("flyview", { detail: { index: i, total: views.length, els: v.els, dir: Math.sign(i - (go.last ?? i)) } }));
    go.last = i;
  }

  prev.addEventListener("click", () => go(i - 1));
  next.addEventListener("click", () => go(i + 1));

  addEventListener("keydown", (e) => {
    if (e.target.closest("input, textarea")) return;
    const k = e.key;
    if (["ArrowRight", "ArrowDown", "PageDown"].includes(k) || (k === " " && !e.target.closest("button"))) { e.preventDefault(); go(i + 1); }
    else if (["ArrowLeft", "ArrowUp", "PageUp"].includes(k)) { e.preventDefault(); go(i - 1); }
    else if (k === "Home") go(0);
    else if (k === "End") go(views.length - 1);
  });

  // rueda: vuela, salvo encima de algo que todavía puede hacer scroll en esa dirección
  const canScroll = (el, dy) => {
    for (; el && el !== stage; el = el.parentElement) {
      if (el.scrollHeight > el.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(el).overflowY)) {
        if (dy > 0 && el.scrollTop + el.clientHeight < el.scrollHeight - 1) return true;
        if (dy < 0 && el.scrollTop > 0) return true;
      }
    }
    return false;
  };
  let lock = 0, acc = 0;
  addEventListener("wheel", (e) => {
    if (canScroll(e.target, e.deltaY)) return;
    e.preventDefault();
    const t = Date.now();
    if (t < lock) return;
    acc += e.deltaY;
    if (Math.abs(acc) > 40) { go(i + Math.sign(acc)); acc = 0; lock = t + 950; }
  }, { passive: false });

  // arrastrar para mirar (ratón) y deslizar o tocar para volar (dedo)
  let start = null;
  stage.addEventListener("pointerdown", (e) => {
    if (e.target.closest("button, a, .code, video, [data-nofly]")) return;
    start = { x: e.clientX, y: e.clientY, t: Date.now(), touch: e.pointerType !== "mouse", inSlab: !!e.target.closest(".slab") };
    if (!start.touch && !start.inSlab) { stage.classList.add("dragging"); stage.setPointerCapture(e.pointerId); }
  });
  stage.addEventListener("pointermove", (e) => {
    if (!start || start.touch || start.inSlab) return;
    lx = Math.max(-12, Math.min(12, (e.clientX - start.x) / 18));
    ly = Math.max(-7, Math.min(7, -(e.clientY - start.y) / 26));
    mira(true);
  });
  const end = (e) => {
    if (!start) return;
    const dx = e.clientX - start.x, dy = e.clientY - start.y;
    if (start.touch) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) > 45) go(i + ((Math.abs(dx) > Math.abs(dy) ? dx : dy) < 0 ? 1 : -1));
      else if (!start.inSlab && Date.now() - start.t < 400) go(i + 1);
    } else if (!start.inSlab) {
      lx = 0; ly = 0; mira(false);
    }
    stage.classList.remove("dragging");
    start = null;
  };
  stage.addEventListener("pointerup", end);
  stage.addEventListener("pointercancel", end);

  let rt;
  addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(layout, 150); });
  const fromHash = parseInt(location.hash.slice(1), 10);
  if (fromHash > 0) i = fromHash - 1;
  // esperar a las fuentes: el ancho de las targetas depende de ellas
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(layout);
  // en el siguiente frame: así el theme.js de la pieza ya escucha el primer "flyview"
  requestAnimationFrame(() => layout());
})();
