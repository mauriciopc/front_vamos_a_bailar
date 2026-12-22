import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const TIEMPO = 0.6; // segundos por tiempo; el mismo compás que las letras de BAILAR
const TIEMPOS_SCROLL = 24; // tiempos extra que avanza el baile al recorrer la portada

/* ---------- Dibujo: todo son trazos, para poder redibujarlos en cada cuadro ---------- */

const p = ([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`;
const ovalo = ([x, y], rx, ry = rx) => `M${p([x - rx, y])}a${rx} ${ry} 0 1 0 ${rx * 2} 0a${rx} ${ry} 0 1 0 ${-rx * 2} 0Z`;

// Codo o rodilla: punto medio de una extremidad de dos tramos iguales
const doblez = ([ax, ay], [bx, by], tramo, lado) => {
  const d = Math.hypot(bx - ax, by - ay) || 1;
  const h = Math.sqrt(Math.max(0, tramo * tramo - (d * d) / 4)) * lado;
  return [(ax + bx) / 2 - ((by - ay) / d) * h, (ay + by) / 2 + ((bx - ax) / d) * h];
};

const relleno = (fill, d) => ({ fill, d });
const linea = (stroke, w, d) => ({ fill: 'none', stroke, strokeWidth: w, d });

const pierna = (cadera, pie, mira, color, ancho) => {
  const rodilla = doblez(cadera, [pie[0], pie[1] - 5], 47, -mira);
  return linea(color, ancho, `M${p(cadera)}L${p(rodilla)}L${p([pie[0], pie[1] - 5])}`);
};

const brazo = (hombro, mano, lado, manga, piel, ancho) => {
  const codo = doblez(hombro, mano, 33, lado);
  return [
    linea(piel, ancho - 3, `M${p(hombro)}L${p(codo)}L${p(mano)}`),
    linea(manga, ancho, `M${p(hombro)}L${p(codo)}`),
    relleno(piel, ovalo(mano, 5.5)),
  ];
};

const zapato = ([x, y], mira, color) => relleno(color, `M${p([x - 6 * mira, y])}V${(y - 9).toFixed(1)}H${(x + 5 * mira).toFixed(1)}Q${p([x + 17 * mira, y - 6])} ${p([x + 18 * mira, y])}Z`);
const tacon = ([x, y], mira, color) => relleno(color, `M${p([x - 6 * mira, y])}L${p([x - 7 * mira, y - 11])}L${p([x + 4 * mira, y - 9])}L${p([x + 16 * mira, y])}H${(x + 6 * mira).toFixed(1)}L${p([x - 3 * mira, y - 5])}Z`);

const cabeza = (x, y, mira, piel) => [
  linea(piel, 10, `M${p([x - 2 * mira, y + 24])}L${p([x, y + 6])}`),
  relleno(piel, ovalo([x, y], 12, 14.5)),
  relleno(piel, ovalo([x + 11.5 * mira, y + 2], 3, 2.6)),
];

/* Él: cadera en x; mira = 1 derecha, -1 izquierda. Devuelve capas para intercalar brazos */
const el = ({ x, sube = 0, mira, pies, ropa }) => {
  const cadera = -94 + sube;
  const hombro = -152 + sube;
  const cab = [x + 3 * mira, -180 + sube];
  return {
    hombro: [x + mira, hombro + 4],
    capas: [
      pierna([x - 5 * mira, cadera], pies[0], mira, ropa.sombra, 17),
      zapato(pies[0], mira, ropa.zapato),
      pierna([x + 4 * mira, cadera], pies[1], mira, ropa.pantalon, 18),
      zapato(pies[1], mira, ropa.zapato),
      ...cabeza(cab[0], cab[1], mira, ropa.piel),
      relleno(ropa.camisa, `M${p([x - 19, hombro + 3])}Q${p([x, hombro - 7])} ${p([x + 19, hombro + 3])}L${p([x + 14, cadera + 3])}H${(x - 14).toFixed(1)}Z`),
      relleno(ropa.zapato, `M${p([x - 14.5, cadera - 2])}H${(x + 14.5).toFixed(1)}V${(cadera + 4).toFixed(1)}H${(x - 14.5).toFixed(1)}Z`),
      relleno(ropa.pelo, `M${p([cab[0] + 11 * mira, cab[1] - 6])}Q${p([cab[0] + 8 * mira, cab[1] - 18])} ${p([cab[0] - 4 * mira, cab[1] - 16])}Q${p([cab[0] - 17 * mira, cab[1] - 12])} ${p([cab[0] - 13 * mira, cab[1] + 6])}L${p([cab[0] - 5 * mira, cab[1] + 3])}L${p([cab[0] - 3 * mira, cab[1] - 6])}Z`),
      ...(ropa.sombrero ? [
        relleno(ropa.sombrero, `M${p([cab[0] - 21, cab[1] - 9])}Q${p([cab[0], cab[1] - 14])} ${p([cab[0] + 21, cab[1] - 9])}Q${p([cab[0], cab[1] - 4])} ${p([cab[0] - 21, cab[1] - 9])}ZM${p([cab[0] - 12, cab[1] - 10])}L${p([cab[0] - 10, cab[1] - 25])}Q${p([cab[0], cab[1] - 21])} ${p([cab[0] + 10, cab[1] - 25])}L${p([cab[0] + 12, cab[1] - 10])}Z`),
      ] : []),
    ],
  };
};

/* Ella: "abre" es el medio ancho de la falda, "vuela" su vaivén, "ancho" el giro (1 de frente) */
const ella = ({ x, sube = 0, mira, pies, ropa, abre = 27, vuela = 0, ancho = 1, punta = null }) => {
  const talle = -106 + sube;
  const hombro = -146 + sube;
  const cab = [x + 3 * mira, -172 + sube];
  const bajo = -50 + sube;
  const a = [x - abre + vuela, bajo - Math.max(0, -vuela) * 0.5];
  const b = [x + abre + vuela, bajo - Math.max(0, vuela) * 0.5];
  const onda = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const cola = [cab[0] - 20 * mira - vuela * 0.7, cab[1] + 36 - Math.abs(vuela) * 0.5];
  return {
    hombro: [x, hombro + 5],
    capas: [
      relleno(ropa.pelo, `M${p([cab[0] + 6 * mira, cab[1] - 16])}Q${p([cab[0] - 20 * mira, cab[1] - 20])} ${p([cab[0] - 17 * mira, cab[1] + 6])}Q${p([cab[0] - 22 * mira, cab[1] + 22])} ${p(cola)}Q${p([cab[0] - 4 * mira, cab[1] + 34])} ${p([cab[0] - 2 * mira, cab[1] + 12])}Z`),
      pierna([x - 4 * mira, talle + 16], pies[0], mira, ropa.piel, 10),
      tacon(pies[0], mira, ropa.zapato),
      pierna([x + 4 * mira, talle + 16], pies[1], mira, ropa.piel, 10),
      tacon(pies[1], mira, ropa.zapato),
      ...cabeza(cab[0], cab[1], mira, ropa.piel),
      ...(punta ? [relleno(ropa.sombra, `M${p([x, talle])}L${p(punta)}Q${p([(punta[0] + x) / 2, bajo + 6])} ${p([x, bajo + 4])}Z`)] : []),
      relleno(ropa.vestido, `M${p([x - 9 * ancho, talle - 3])}Q${p([x - 15, talle + 14])} ${p(a)}Q${p([onda(0.125)[0], onda(0.125)[1] + 11])} ${p(onda(0.25))}T${p(onda(0.5))}T${p(onda(0.75))}T${p(b)}Q${p([x + 15, talle + 14])} ${p([x + 9 * ancho, talle - 3])}Z`),
      linea(ropa.sombra, 3, `M${p([x - 2, talle + 8])}Q${p([x - 6, talle + 30])} ${p([onda(0.3)[0], onda(0.3)[1] - 6])}M${p([x + 3, talle + 8])}Q${p([x + 8, talle + 30])} ${p([onda(0.7)[0], onda(0.7)[1] - 6])}`),
      relleno(ropa.vestido, `M${p([x - 14 * ancho, hombro + 2])}Q${p([x, hombro + 10])} ${p([x + 14 * ancho, hombro + 2])}L${p([x + 9.5 * ancho, talle])}H${(x - 9.5 * ancho).toFixed(1)}Z`),
      relleno(ropa.pelo, `M${p([cab[0] + 11 * mira, cab[1] - 7])}Q${p([cab[0] + 6 * mira, cab[1] - 19])} ${p([cab[0] - 5 * mira, cab[1] - 16])}Q${p([cab[0] - 18 * mira, cab[1] - 10])} ${p([cab[0] - 13 * mira, cab[1] + 12])}Q${p([cab[0] - 4 * mira, cab[1] + 4])} ${p([cab[0] + 1 * mira, cab[1] - 8])}Z`),
      ...(ropa.flor ? [relleno(ropa.flor, ovalo([cab[0] - 9 * mira, cab[1] - 9], 5.5))] : []),
    ],
  };
};

// Pies alternados: el que avanza se levanta
const pisar = (x, s, abierto = 12, zancada = 7) => [
  [x - abierto + s * zancada, -Math.max(0, s) * 9],
  [x + abierto + s * zancada, -Math.max(0, -s) * 9],
];

/* ---------- Bailes: cada uno devuelve sus trazos para un momento (en tiempos) ---------- */

const BAILES = {
  // Abrazo cerrado, cadera marcada
  bachata: (t, h, m) => {
    const s = Math.sin(t * Math.PI);
    const v = Math.sin((t * Math.PI) / 4) * 9;
    const sube = -Math.abs(s) * 3;
    const a = el({ x: -20 + v - s * 3, sube, mira: 1, pies: pisar(-22 + v, s), ropa: h });
    const b = ella({ x: 21 + v + s * 4, sube, mira: -1, pies: pisar(24 + v, -s), ropa: m, vuela: s * 9 });
    return [
      ...brazo(b.hombro, [-26 + v, -150 + sube], -1, m.piel, m.piel, 10),
      ...a.capas,
      ...b.capas,
      ...brazo(a.hombro, [30 + v + s * 4, -114 + sube], 1, h.camisa, h.piel, 13),
      ...brazo([b.hombro[0] - 4, b.hombro[1]], [-28 + v, -140 + sube], -1, m.piel, m.piel, 10),
    ];
  },
  // De frente, tomados de las manos
  salsa: (t, h, m) => {
    const s = Math.sin(t * Math.PI);
    const c = Math.sin((t * Math.PI) / 2);
    const lejos = 37 + c * 5;
    const sube = -Math.abs(s) * 4;
    const a = el({ x: -lejos, sube, mira: 1, pies: pisar(-lejos - 2, s, 13, 9), ropa: h });
    const b = ella({ x: lejos, sube, mira: -1, pies: pisar(lejos + 2, -s, 12, 9), ropa: m, vuela: c * 15, abre: 30 });
    const alta = [-2 + s * 6, -138 - c * 14];
    const baja = [2 - s * 6, -112 + c * 10];
    return [
      ...brazo(a.hombro, alta, 1, h.camisa, h.piel, 13),
      ...brazo(b.hombro, alta, -1, m.piel, m.piel, 10),
      ...a.capas,
      ...b.capas,
      ...brazo(a.hombro, baja, 1, h.camisa, h.piel, 13),
      ...brazo(b.hombro, baja, -1, m.piel, m.piel, 10),
    ];
  },
  // Él levanta el brazo y ella gira debajo
  vuelta: (t, h, m) => {
    const s = Math.sin(t * Math.PI);
    const g = Math.cos((t * Math.PI) / 2);
    const sube = -Math.abs(s) * 4;
    const mira = g >= 0 ? -1 : 1;
    const a = el({ x: -40, sube, mira: 1, pies: pisar(-42, s, 14, 6), ropa: h });
    const b = ella({ x: 24, sube, mira, pies: pisar(24, -s, 7, 4), ropa: m, abre: 40 + Math.abs(g) * 6, vuela: Math.sin((t * Math.PI) / 2) * 12, ancho: 0.72 + Math.abs(g) * 0.28 });
    const arriba = [8 + s * 3, -204 + sube];
    return [
      ...brazo(a.hombro, [-88 + s * 5, -122 - s * 8], -1, h.camisa, h.piel, 13),
      ...a.capas,
      ...brazo(b.hombro, arriba, 1, m.piel, m.piel, 10),
      ...b.capas,
      ...brazo(b.hombro, [24 - mira * -1 * 40 * Math.max(0.35, Math.abs(g)), -118 - Math.abs(g) * 10], mira, m.piel, m.piel, 10),
      ...brazo(a.hombro, arriba, 1, h.camisa, h.piel, 13),
    ];
  },
  // Ella luce la falda; él la ronda con el brazo en alto
  cumbia: (t, h, m) => {
    const s = Math.sin(t * Math.PI);
    const c = Math.sin((t * Math.PI) / 2);
    const sube = -Math.abs(s) * 4;
    const a = el({ x: -42 + c * 5, sube, mira: 1, pies: pisar(-44 + c * 5, s, 14, 8), ropa: h });
    const mano = [36 + 50 + c * 5, -104 - c * 24];
    const b = ella({ x: 36 + c * 5, sube, mira: -1, pies: pisar(36 + c * 5, -s, 10, 6), ropa: m, abre: 40, vuela: c * 13, punta: mano });
    return [
      ...brazo(a.hombro, [-80 + c * 5, -196 - s * 6], 1, h.camisa, h.piel, 13),
      ...brazo(b.hombro, [2 + c * 4, -168 + s * 8], 1, m.piel, m.piel, 10),
      ...a.capas,
      ...b.capas,
      ...brazo(b.hombro, mano, 1, m.piel, m.piel, 10),
      ...brazo(a.hombro, [-14 + c * 5, -104 + s * 6], 1, h.camisa, h.piel, 13),
    ];
  },
};

const PIEL = ['#f0b183', '#c98256', '#9a5a36', '#dd9a68'];
const NEGRO = '#1c0a3f';

// clase = lugar en la pista; desfase = para que no pisen todos igual
const PAREJAS = [
  { clase: 'lejos-1', baile: 'salsa', desfase: 0.4,
    h: { camisa: '#e9dfff', pantalon: '#7f63bd', sombra: '#5f459c', piel: PIEL[1], pelo: NEGRO, zapato: NEGRO },
    m: { vestido: '#14a89f', sombra: '#0b6f74', piel: PIEL[0], pelo: '#4a1d10', zapato: '#e9dfff' } },
  { clase: 'lejos-2', baile: 'bachata', desfase: 1.1,
    h: { camisa: '#ffb21e', pantalon: '#e9dfff', sombra: '#b9a4e6', piel: PIEL[2], pelo: NEGRO, zapato: '#8f0d12' },
    m: { vestido: '#e0207c', sombra: '#9c1257', piel: PIEL[1], pelo: NEGRO, zapato: '#ffb21e' } },
  { clase: 'lejos-3', baile: 'vuelta', desfase: 2.3,
    h: { camisa: '#14a89f', pantalon: '#fff0d2', sombra: '#d9c49a', piel: PIEL[3], pelo: '#4a1d10', zapato: '#6b2f14' },
    m: { vestido: '#ffb21e', sombra: '#d9821b', piel: PIEL[2], pelo: NEGRO, zapato: '#e3261b' } },
  { clase: 'medio-1', baile: 'vuelta', desfase: 0,
    h: { camisa: '#fff0d2', pantalon: '#a8502a', sombra: '#7a3518', piel: PIEL[1], pelo: NEGRO, zapato: '#fff0d2', sombrero: '#fff0d2' },
    m: { vestido: '#e3261b', sombra: '#8f0d12', piel: PIEL[3], pelo: NEGRO, zapato: '#e3261b', flor: '#ffb21e' } },
  { clase: 'medio-2', baile: 'cumbia', desfase: 0.7,
    h: { camisa: '#e0207c', pantalon: '#e9dfff', sombra: '#b9a4e6', piel: PIEL[2], pelo: NEGRO, zapato: '#6b2f14' },
    m: { vestido: '#fff0d2', sombra: '#ffb21e', piel: PIEL[1], pelo: NEGRO, zapato: '#e3261b', flor: '#e3261b' } },
  { clase: 'cerca-1', baile: 'bachata', desfase: 0.2,
    h: { camisa: '#14a89f', pantalon: '#d9c8ff', sombra: '#a78bdc', piel: PIEL[3], pelo: NEGRO, zapato: '#6b2f14' },
    m: { vestido: '#ffb21e', sombra: '#d9821b', piel: PIEL[1], pelo: '#4a1d10', zapato: '#e3261b', flor: '#e0207c' } },
  { clase: 'cerca-2', baile: 'salsa', desfase: 1.4,
    h: { camisa: '#e3261b', pantalon: '#fff0d2', sombra: '#d9c49a', piel: PIEL[1], pelo: NEGRO, zapato: '#fff0d2', sombrero: '#ffb21e' },
    m: { vestido: '#9a5fe0', sombra: '#6a35b0', piel: PIEL[2], pelo: NEGRO, zapato: '#ffb21e', flor: '#fff0d2' } },
];

const trazos = ({ baile, desfase, h, m }, tiempo) => BAILES[baile](tiempo + desfase, h, m);

function Bailadores() {
  const raiz = useRef(null);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const portada = raiz.current.closest('.portada');
      const nodos = PAREJAS.map(({ clase }) => [...raiz.current.querySelectorAll(`.${clase} .figura path`)]);

      const estado = { avance: 0 };
      const recorrido = gsap.to(estado, {
        avance: 1,
        ease: 'none',
        scrollTrigger: { trigger: portada, start: 'top top', end: 'bottom top', scrub: 0.5 },
      });

      // Bailan siempre; el scroll les acelera el paso
      const bailar = (segundos) => {
        if (!recorrido.scrollTrigger.isActive && window.scrollY > 0) return;
        const tiempo = segundos / TIEMPO + estado.avance * TIEMPOS_SCROLL;
        PAREJAS.forEach((pareja, i) => {
          if (!nodos[i][0].getClientRects().length) return; // oculta en esta pantalla
          trazos(pareja, tiempo).forEach(({ d }, j) => nodos[i][j].setAttribute('d', d));
        });
      };
      gsap.ticker.add(bailar);

      // Se arma el baile: las parejas de enfrente entran a la pista y todas se acercan
      const buscar = (selector) => raiz.current.querySelectorAll(selector);
      gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: portada, start: 'top top', end: 'bottom top', scrub: 0.5 },
      })
        .from(buscar('.cerca-1'), { x: () => window.innerWidth * -0.85, duration: 0.3, ease: 'power2.out' }, 0)
        .from(buscar('.cerca-2'), { x: () => window.innerWidth * 0.6, duration: 0.3, ease: 'power2.out' }, 0.05)
        .to(buscar('[class*="cerca"] svg'), { scale: 1.16, duration: 1 }, 0)
        .to(buscar('[class*="medio"] svg'), { scale: 1.1, duration: 1 }, 0)
        .to(buscar('[class*="lejos"] svg'), { scale: 1.05, duration: 1 }, 0);

      return () => gsap.ticker.remove(bailar);
    });
    return () => mm.revert();
  }, []);

  return (
    <div className="pista" ref={raiz} role="img" aria-label="Parejas bailando salsa, bachata y cumbia en la calle">
      {PAREJAS.map((pareja) => (
        <div className={`pareja ${pareja.clase}`} key={pareja.clase}>
          <svg viewBox="-110 -220 220 230">
            <ellipse className="luz" cx="0" cy="0" rx="98" ry="11" />
            <g className="figura" strokeLinecap="round" strokeLinejoin="round">
              {trazos(pareja, 0).map((trazo, i) => <path key={i} {...trazo} />)}
            </g>
          </svg>
        </div>
      ))}
    </div>
  );
}

export default Bailadores
