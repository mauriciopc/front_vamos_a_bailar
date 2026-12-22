import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import axios from 'axios';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import Bailadores from './Bailadores.jsx';
import FondoCdmx from './FondoCdmx.jsx';
import './App.css'

gsap.registerPlugin(ScrollTrigger);

const API_EVENTOS = 'https://v53e853z8a.execute-api.us-east-2.amazonaws.com/eventos';
const SIN_MOVIMIENTO = '(prefers-reduced-motion: reduce)';

// Cada letra se ensancha en un tiempo del compás: 1-2-3, pausa, 5-6-7, pausa.
const PASOS = [
  ['B', 1], ['A', 2], ['I', 3], ['L', 5], ['A', 6], ['R', 7],
];

const convertirFecha = (fechaStr) => {
  const [dia, mes, anio] = (fechaStr || '').split('/').map(Number);
  const fecha = new Date(anio, mes - 1, dia);
  return Number.isNaN(fecha.getTime()) ? null : fecha;
};

const formato = (fecha, opciones) => fecha.toLocaleDateString('es-MX', opciones);

// "Domingo, 3 de octubre de 2027 de 18:00 a 23:00 CST" -> "18:00 a 23:00"
const obtenerHorario = (texto = '') => {
  const horas = texto.match(/\b\d{1,2}:\d{2}\b/g);
  if (!horas || horas.length > 2) return null;
  return horas.length === 2 ? `${horas[0]} a ${horas[1]}` : `Desde las ${horas[0]}`;
};

const cuandoEs = (fecha) => {
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  const dias = Math.round((fecha - hoy) / 86400000);
  if (dias < 0 || dias > 30) return null;
  if (dias === 0) return 'Hoy';
  if (dias === 1) return 'Mañana';
  return `Faltan ${dias} días`;
};

const agruparPorMes = (eventos) => {
  const grupos = [];
  eventos.forEach((evento) => {
    const { fechaObj: fecha } = evento;
    const clave = fecha ? `${fecha.getFullYear()}-${fecha.getMonth()}` : 'sin-fecha';
    let grupo = grupos.find((g) => g.clave === clave);
    if (!grupo) {
      grupo = {
        clave,
        mes: fecha ? formato(fecha, { month: 'long' }) : 'Por confirmar',
        anio: fecha ? fecha.getFullYear() : null,
        eventos: [],
      };
      grupos.push(grupo);
    }
    grupo.eventos.push(evento);
  });
  return grupos;
};

function Flyer({ evento, onListo }) {
  const [fallo, setFallo] = useState(false);

  if (!evento.img || fallo) {
    return <div className="flyer-sin-imagen">{evento.titulo}</div>;
  }
  return (
    <img
      src={evento.img}
      alt={`Flyer de ${evento.titulo}`}
      onLoad={onListo}
      onError={() => setFallo(true)}
    />
  );
}

function Evento({ evento, onListo }) {
  const { fechaObj: fecha } = evento;
  const horario = obtenerHorario(evento.fecha);
  const cuando = fecha && cuandoEs(fecha);

  return (
    <article className="evento" id={evento.id}>
      <a className="evento-flyer" href={evento.link} target="_blank" rel="noreferrer" tabIndex={-1} aria-hidden="true">
        <Flyer evento={evento} onListo={onListo} />
      </a>
      <div className="evento-info">
        {fecha && (
          <p className="evento-fecha">
            <span className="evento-dia">{fecha.getDate()}</span>
            <span className="evento-semana">
              {formato(fecha, { weekday: 'long' })}
              {cuando && <small>{cuando}</small>}
            </span>
          </p>
        )}
        <h3>{evento.titulo}</h3>
        <p className="evento-datos">
          {horario && fecha ? horario : evento.fecha}
          {evento.domicilio && <><br />{evento.domicilio}</>}
        </p>
        <a className="boton" href={evento.link} target="_blank" rel="noreferrer">
          Ver evento<span className="solo-lector">: {evento.titulo}</span>
        </a>
      </div>
    </article>
  );
}

function Eventos() {
  const [eventos, setEventos] = useState([]);
  const [estado, setEstado] = useState('cargando');
  const raiz = useRef(null);
  const refresco = useRef(null);

  const obtenerDatos = useCallback(async () => {
    try {
      const res = await axios.get(API_EVENTOS);
      const lista = (res.data || [])
        .flatMap((pagina) => pagina.eventos || [])
        .map((evento) => ({ ...evento, fechaObj: convertirFecha(evento.fecha_f) }))
        .sort((a, b) => (a.fechaObj?.getTime() ?? Number.MAX_VALUE) - (b.fechaObj?.getTime() ?? Number.MAX_VALUE))
        .map((evento, i) => ({ ...evento, id: `evento-${i + 1}` }));
      setEventos(lista);
      setEstado('listo');
    } catch (err) {
      console.error('Error al obtener los datos', err);
      setEstado('error');
    }
  }, []);

  useEffect(() => {
    obtenerDatos();
  }, [obtenerDatos]);

  // Los flyers cambian el alto de la página al cargar: hay que recalcular los disparadores.
  const alCargarFlyer = useCallback(() => {
    clearTimeout(refresco.current);
    refresco.current = setTimeout(() => ScrollTrigger.refresh(), 120);
  }, []);

  useEffect(() => () => clearTimeout(refresco.current), []);

  // Scroll suave
  useEffect(() => {
    if (window.matchMedia(SIN_MOVIMIENTO).matches) return undefined;
    const lenis = new Lenis({ lerp: 0.09, anchors: true });
    const avanzar = (tiempo) => lenis.raf(tiempo * 1000);
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(avanzar);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(avanzar);
      lenis.destroy();
    };
  }, []);

  // Parallax de la portada: cada capa se aleja a su propia velocidad
  useLayoutEffect(() => {
    const mm = gsap.matchMedia(raiz);
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: '.portada',
          start: 'top top',
          end: 'bottom top',
          scrub: true,
          toggleClass: { targets: '.portada', className: 'bailando' },
        },
      })
        .to('.cdmx-rayos', { rotate: 50, duration: 1 }, 0)
        .to('.cdmx-sol', { yPercent: -10, scale: 1.18, duration: 1 }, 0)
        .to('.cdmx-fumarola', { scale: 1.5, duration: 1 }, 0)
        .to('.cdmx-volcanes', { scale: 1.04, duration: 1 }, 0)
        .to('.cdmx-monumentos', { scale: 1.12, duration: 1 }, 0)
        .fromTo('.cdmx-camion', { x: 0 }, { x: () => window.innerWidth * 1.7, duration: 1 }, 0)
        .fromTo('.cdmx-taxi', { x: 0 }, { x: () => window.innerWidth * -1.5, duration: 1 }, 0)
        .to('.portada-titulo', { yPercent: -14, duration: 1 }, 0);

      gsap.from('.cierre-pareja', {
        yPercent: 22, rotate: 8, ease: 'none',
        scrollTrigger: { trigger: '.cierre', start: 'top bottom', end: 'bottom bottom', scrub: true },
      });
    });
    return () => mm.revert();
  }, []);

  // Cada flyer entra dando una vuelta, como en la pista
  useLayoutEffect(() => {
    if (!eventos.length) return undefined;
    const mm = gsap.matchMedia(raiz);
    mm.add({
      movimiento: '(prefers-reduced-motion: no-preference)',
      ancho: '(min-width: 821px)',
    }, ({ conditions }) => {
      if (!conditions.movimiento) return;

      gsap.utils.toArray('.evento').forEach((fila, i) => {
        const lado = i % 2 ? 1 : -1;
        gsap.fromTo(fila.querySelector('.evento-flyer'),
          { rotateY: lado * 82, rotateZ: lado * 5, scale: 0.8 },
          {
            rotateY: 0, rotateZ: lado * 1.2, scale: 1, ease: 'power2.out',
            scrollTrigger: { trigger: fila, start: 'top 95%', end: 'top 35%', scrub: 0.6 },
          });
        if (conditions.ancho) {
          gsap.fromTo(fila.querySelector('.evento-info'), { y: 110 }, {
            y: -70, ease: 'none',
            scrollTrigger: { trigger: fila, start: 'top bottom', end: 'bottom top', scrub: true },
          });
        }
      });

      gsap.utils.toArray('.mes-nombre').forEach((nombre) => {
        gsap.fromTo(nombre, { xPercent: 14 }, {
          xPercent: -12, ease: 'none',
          scrollTrigger: { trigger: nombre.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
        });
      });
    });
    ScrollTrigger.refresh();
    return () => mm.revert();
  }, [eventos]);

  const meses = useMemo(() => agruparPorMes(eventos), [eventos]);
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  const proximo = eventos.find((e) => e.fechaObj && e.fechaObj >= hoy);

  return (
    <div className="vab" ref={raiz}>
      <header className="portada bailando">
        <div className="portada-escena">
          <FondoCdmx />
          <h1 className="portada-titulo" aria-label="¡Vamos a bailar!">
            <span className="portada-vamos" aria-hidden="true">Vamos a</span>
            <span className="portada-bailar" aria-hidden="true">
              {PASOS.map(([letra, tiempo]) => (
                <b className={`paso paso-${tiempo}`} key={tiempo}>{letra}</b>
              ))}
            </span>
          </h1>
          <Bailadores />
          <div className="portada-pie">
            <p>Tus eventos favoritos de baile en un solo lugar</p>
            {proximo && (
              <a href={`#${proximo.id}`}>
                <span>Próximo baile: {formato(proximo.fechaObj, { weekday: 'long', day: 'numeric', month: 'long' })}</span>
                <strong>{proximo.titulo}</strong>
              </a>
            )}
          </div>
        </div>
      </header>

      <main className="cartelera" aria-busy={estado === 'cargando'}>
        <h2 className="solo-lector">Próximos eventos</h2>

        {estado === 'cargando' && <p className="aviso" role="status">Cargando eventos…</p>}

        {estado === 'error' && (
          <div className="aviso" role="alert">
            <p>No se pudieron cargar los eventos. Revisa tu conexión y vuelve a intentar.</p>
            <button className="boton" type="button" onClick={() => { setEstado('cargando'); obtenerDatos(); }}>
              Volver a intentar
            </button>
          </div>
        )}

        {estado === 'listo' && !eventos.length && (
          <p className="aviso">Aún no hay eventos publicados. Mientras tanto, busca clases y sociales en Dance Spot, aquí abajo.</p>
        )}

        {meses.map((grupo) => (
          <section className="mes" key={grupo.clave}>
            <h2 className="mes-nombre">
              {grupo.mes}
              {grupo.anio && grupo.anio !== hoy.getFullYear() && <span> {grupo.anio}</span>}
            </h2>
            {grupo.eventos.map((evento) => (
              <Evento key={evento.id} evento={evento} onListo={alCargarFlyer} />
            ))}
          </section>
        ))}
      </main>

      <footer className="cierre">
        <img className="cierre-pareja" src="/dance_spot.png" alt="" width="500" height="500" loading="lazy" />
        <div>
          <p>Encuentra más eventos y clases de baile en</p>
          <h2>Dance Spot</h2>
          <a href="https://play.google.com/store/apps/details?id=com.jorssmx.dancespot" target="_blank" rel="noreferrer">
            <img src="/google_play.svg" alt="Descargar Dance Spot en Google Play" width="220" />
          </a>
        </div>
      </footer>
    </div>
  )
}

export default Eventos
