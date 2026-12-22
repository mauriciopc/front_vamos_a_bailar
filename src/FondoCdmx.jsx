// Ventanas encendidas en cuadrícula, salteadas
const ventanas = (x, y, columnas, filas, dx = 20, dy = 26) => {
  let d = '';
  for (let f = 0; f < filas; f += 1) {
    for (let c = 0; c < columnas; c += 1) {
      if ((f * 3 + c * 5 + x) % 4 < 2) d += `M${x + c * dx} ${y + f * dy}h9v13h-9Z`;
    }
  }
  return d;
};

/* Tinaco sobre la azotea; (x, y) es el punto donde se apoya */
const Tinaco = ({ x, y }) => (
  <path d={`M${x} ${y}V${y - 6}H${x + 2}V${y - 22}Q${x + 11} ${y - 32} ${x + 20} ${y - 22}V${y - 6}H${x + 22}V${y}Z`} />
);

const Jacaranda = ({ x, s = 1 }) => (
  <g transform={`translate(${x} 400) scale(${s})`}>
    <path d="M-4 0L-3 -34L-16 -50M3 0L3 -34L17 -52" stroke="#1c0a3f" strokeWidth="7" fill="none" />
    <path d="M-42 -50C-54 -72 -34 -92 -20 -88C-12 -108 20 -108 26 -90C44 -92 56 -70 42 -52C30 -36 -26 -36 -42 -50Z" fill="#9a5fe0" />
    <path d="M-30 -66C-28 -80 -14 -84 -6 -78C2 -92 20 -90 22 -78C10 -70 -14 -62 -30 -66Z" fill="#c39bf5" />
  </g>
);

function Volcanes() {
  return (
    <svg className="cdmx-paisaje cdmx-volcanes" viewBox="0 0 1600 400">
      <g className="cdmx-fumarola" fill="#8f6bc9">
        <circle cx="862" cy="190" r="7" />
        <circle cx="874" cy="182" r="10" />
        <circle cx="892" cy="177" r="12" />
        <circle cx="912" cy="175" r="8" />
      </g>
      {/* Iztaccíhuatl, la mujer dormida, y Popocatépetl */}
      <path fill="#4a1a7c" d="M0 400V340L180 300L330 262L430 214L462 196L488 212L520 206L560 176L604 168L640 194L700 204L742 192L772 232L800 246L826 214L846 198H870L894 214L950 264L1060 318L1240 340L1600 356V400Z" />
      <path fill="#d9c8ff" d="M430 214L462 196L488 212L520 206L560 176L604 168L640 194L700 204L742 192L762 208L738 206L716 220L690 214L660 222L632 208L606 216L584 198L556 216L530 218L506 230L484 222L460 218Z" />
      <path fill="#d9c8ff" d="M808 236L826 214L846 198H870L894 214L912 230L890 226L878 244L862 222L848 246L830 226L816 240Z" />
    </svg>
  );
}

function Monumentos() {
  return (
    <svg className="cdmx-paisaje cdmx-monumentos" viewBox="0 0 1600 400">
      {/* casas y azoteas */}
      <g fill="#1c0a3f">
        <path d="M0 400V286H70V250H160V300H236V276H310V400ZM726 400V318H800V290H880V336H956V400ZM1104 400V310H1200V400ZM1288 400V270H1370V306H1450V256H1530V296H1600V400Z" />
        <Tinaco x={90} y={250} /><Tinaco x={26} y={286} /><Tinaco x={262} y={276} />
        <Tinaco x={824} y={290} /><Tinaco x={1130} y={310} /><Tinaco x={1318} y={270} />
        <Tinaco x={1476} y={256} /><Tinaco x={1552} y={296} />
        <path d="M136 250V222M126 230H146M130 238H142M866 290V262M856 270H876M1506 256V226M1496 234H1516" stroke="#1c0a3f" strokeWidth="3" />
      </g>
      <path fill="#ffb21e" d={ventanas(12, 304, 3, 3) + ventanas(82, 270, 4, 4) + ventanas(174, 318, 3, 3) + ventanas(246, 296, 3, 3) + ventanas(738, 338, 3, 2) + ventanas(812, 310, 3, 3) + ventanas(1116, 330, 4, 2) + ventanas(1302, 290, 3, 4) + ventanas(1382, 326, 3, 2) + ventanas(1462, 276, 3, 4) + ventanas(1542, 316, 3, 3)} />

      {/* Palacio de Bellas Artes */}
      <path fill="#d9821b" d="M530 276C530 214 566 186 600 182C634 186 670 214 670 276Z" />
      <path fill="#ffb21e" d="M546 276C548 220 574 194 600 182C588 206 580 240 580 276ZM620 276C620 240 612 206 600 182C626 194 652 220 654 276Z" />
      <path fill="#d9821b" d="M480 316C480 288 496 278 508 276C520 278 536 288 536 316ZM664 316C664 288 680 278 692 276C704 278 720 288 720 316Z" />
      <path fill="#1c0a3f" d="M588 184V166H594V152H606V166H612V184ZM464 400V316H544V276H656V316H736V400Z" />
      <path fill="#e9dfff" d="M464 312H544V318H464ZM656 312H736V318H656ZM540 272H660V279H540ZM478 330h7v58h-7ZM500 330h7v58h-7ZM522 330h7v58h-7ZM671 330h7v58h-7ZM693 330h7v58h-7ZM715 330h7v58h-7Z" />
      <path fill="#ffb21e" d="M566 400V330A34 34 0 0 1 634 330V400ZM595 152L600 138L605 152Z" />
      <path stroke="#1c0a3f" strokeWidth="5" d="M583 306V400M600 298V400M617 306V400M566 346H634" />

      {/* Monumento a la Revolución */}
      <path fill="#a8502a" d="M968 262C968 214 1000 194 1030 190C1060 194 1092 214 1092 262Z" />
      <path fill="#d9743c" d="M984 262C986 220 1008 200 1030 190C1018 210 1012 236 1012 262Z" />
      <path fill="#1c0a3f" d="M1018 194V174H1024V162H1036V174H1042V194ZM952 262H1108V400H952Z" />
      <path fill="#a01450" d="M992 400V330A38 38 0 0 1 1068 330V400Z" />
      <path fill="#e9dfff" d="M946 256H1114V264H946ZM964 276H1096V280H964Z" />

      {/* Torre Latinoamericana */}
      <path fill="#1c0a3f" d="M1186 400V296H1198V186H1210V112H1222V92H1232V74H1241V14H1247V74H1256V92H1266V112H1278V186H1290V296H1302V400Z" />
      <path fill="#1c0a3f" d="M1234 34h20v4h-20ZM1231 48h26v4h-26ZM1228 62h32v4h-32Z" />
      <path fill="#e3261b" d="M1240 6h8v14h-8Z" />
      <path fill="#7f63bd" d="M1198 294H1290V299H1198ZM1210 184H1278V189H1210ZM1222 110H1266V115H1222Z" />
      <path fill="#ffb21e" d={ventanas(1218, 124, 3, 2, 18, 27) + ventanas(1207, 200, 4, 4, 20, 24) + ventanas(1197, 310, 5, 3, 21, 27)} />

      <Jacaranda x={452} s={0.8} /><Jacaranda x={770} /><Jacaranda x={888} s={0.85} />
      <Jacaranda x={1150} s={0.9} /><Jacaranda x={284} s={0.9} />

      {/* Ángel de la Independencia */}
      <path fill="#e9dfff" d="M308 400V384H436V400ZM326 384V366H418V384ZM342 366V318H402V366ZM336 318V311H408V318ZM361 311L364 140H380L383 311ZM354 140L358 124H386L390 140ZM364 124V108H380V124Z" />
      <path fill="#a78bdc" d="M376 311L375 140H380L383 311ZM380 366V318H402V366ZM384 384V366H418V384Z" />
      <g fill="#ffb21e">
        <path d="M361 110L368 76Q372 70 376 76L384 110Z" />
        <circle cx="372" cy="66" r="6" />
        <path d="M368 84C352 78 334 58 322 34C346 40 364 58 370 76ZM376 84C392 78 410 58 422 34C398 40 380 58 374 76Z" />
        <path d="M374 78L386 50" stroke="#ffb21e" strokeWidth="4" strokeLinecap="round" />
        <circle cx="388" cy="43" r="6" fill="none" stroke="#ffb21e" strokeWidth="3" />
      </g>
    </svg>
  );
}

const Llanta = ({ x }) => (
  <g>
    <circle cx={x} cy="82" r="13" fill="#12052e" />
    <circle cx={x} cy="82" r="5.5" fill="#e9dfff" />
  </g>
);

/* Camión articulado rojo; avanza hacia la derecha */
const Camion = () => (
  <svg className="cdmx-auto cdmx-camion" viewBox="0 0 400 96">
    <path fill="#e3261b" d="M10 6H186V82H4V14Q4 6 10 6ZM212 6H382Q394 8 396 30V82H212Z" />
    <path fill="#8f0d12" d="M186 12H212V78H186ZM4 62H186V70H4ZM212 62H396V70H212Z" />
    <path stroke="#1c0a3f" strokeWidth="3" d="M192 12V78M199 12V78M206 12V78" />
    <path fill="#ffe3a0" d="M16 18h32v28h-32ZM54 18h32v28h-32ZM132 18h42v28h-42ZM222 18h32v28h-32ZM260 18h32v28h-32ZM338 18h30v28h-30Z" />
    <path fill="#e9dfff" d="M94 16h30v62h-30ZM300 16h30v62h-30ZM376 18H384Q389 24 390 46H376Z" />
    <path fill="#fff" d="M388 56h8v8h-8Z" />
    <Llanta x={56} /><Llanta x={158} /><Llanta x={246} /><Llanta x={356} />
  </svg>
);

/* Taxi rosa y blanco; avanza hacia la izquierda */
const Taxi = () => (
  <svg className="cdmx-auto cdmx-taxi" viewBox="0 0 190 96">
    <path fill="#fff" d="M84 14h26v10h-26Z" />
    <path fill="#e0207c" d="M46 50L66 26Q68 24 72 24H126Q130 24 133 27L156 50Z" />
    <path fill="#e9dfff" d="M58 50L74 31H94V50ZM100 31H124L143 50H100Z" />
    <path fill="#e0207c" d="M6 62Q8 52 22 50H172Q184 52 184 64H6Z" />
    <path fill="#fff" d="M6 64H184V78Q184 82 180 82H10Q6 82 6 78Z" />
    <path fill="#ffb21e" d="M6 60h10v8h-10Z" />
    <Llanta x={44} /><Llanta x={146} />
  </svg>
);

/* Fondo ilustrado de la portada: de atrás hacia adelante */
function FondoCdmx() {
  return (
    <div className="cdmx" aria-hidden="true">
      <div className="cdmx-rayos" />
      <div className="cdmx-sol" />
      <Volcanes />
      <Monumentos />
      <div className="cdmx-calle" />
      <Camion />
      <Taxi />
    </div>
  );
}

export default FondoCdmx
