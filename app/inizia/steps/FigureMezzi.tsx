// ============================================================
// LE FIGURE DEI MEZZI (⭐ 25/12, mockup "mockup-veicolo" versione B, figure a
// due toni, Davide). Una famiglia sola: tutte di lato, 48x32 A GRANDEZZA VERA,
// linee di 2 punti su coordinate intere (così restano nitide: non si
// ingrandiscono né si rimpiccioliscono), ruote alla stessa altezza.
// I colori stanno in globals.css (.figura-mezzo): c = carrozzeria, v = vetri,
// r = ruota, m = mozzo, l = linea sola.
// ============================================================

import { TipoMezzo } from '../../../types/pratica'

function Ruota({ x, y = 24, r = 4 }: { x: number; y?: number; r?: number }) {
  return <><circle className="r" cx={x} cy={y} r={r} /><circle className="m" cx={x} cy={y} r={1} /></>
}

const DISEGNI: Record<TipoMezzo, React.ReactNode> = {
  autovettura: <><path className="c" d="M3 24v-6a3 3 0 0 1 3-3h4l5-7h14l8 7h5a3 3 0 0 1 3 3v6z" /><path className="v" d="M14 15l3-4h5v4zM25 15v-4h3l5 4z" /><Ruota x={13} /><Ruota x={35} /></>,
  motoveicolo: <><path className="l" d="M38 22L31 7h-4M10 22l8-7M10 22h12" /><path className="c" d="M8 12h11l3 1 5-3h5l2 5-6 7h-9l-4-7H9z" /><Ruota x={10} y={22} r={6} /><Ruota x={38} y={22} r={6} /></>,
  ciclomotore: <><path className="l" d="M27 5h5l4 19" /><path className="c" d="M9 24v-4a7 7 0 0 1 7-7h6v7h7l2-9 3 13z" /><path className="l" d="M10 10h12" /><Ruota x={13} /><Ruota x={37} /></>,
  minicar: <><path className="c" d="M9 24v-7a2 2 0 0 1 2-2h2l3-9h12l7 9h2a3 3 0 0 1 3 3v6z" /><path className="v" d="M17 15l2-6h4v6zM26 15V9h1l4 6z" /><Ruota x={16} /><Ruota x={33} /></>,
  furgone: <><path className="c" d="M3 24V8a3 3 0 0 1 3-3h24l8 10h4a3 3 0 0 1 3 3v6z" /><path className="v" d="M29 15V9h1l5 6z" /><path className="l" d="M24 5v19" /><Ruota x={12} /><Ruota x={36} /></>,
  pullman: <><path className="c" d="M3 24V7a3 3 0 0 1 3-3h35a4 4 0 0 1 4 4v16z" /><path className="v" d="M7 8h6v6H7zM16 8h6v6h-6zM25 8h6v6h-6zM35 8h6v9h-6z" /><Ruota x={12} /><Ruota x={35} /></>,
  camion: <><path className="c" d="M28 24V10h7a3 3 0 0 1 2.6 1.5L41 17h1a3 3 0 0 1 3 3v4z" /><path className="c" d="M3 24V6a2 2 0 0 1 2-2h21a2 2 0 0 1 2 2v18z" /><path className="v" d="M32 17v-3h3l2 3z" /><Ruota x={11} /><Ruota x={37} /></>,
  imbarcazione: <><path className="c" d="M14 18v-7h12l6 7z" /><path className="v" d="M18 18v-3h6l3 3z" /><path className="c" d="M4 18h40l-6 8H10z" /><path className="l" d="M20 11V5M3 30h42" /></>,
  velivolo: <><path className="c" d="M4 6h5l5 8h21c6 0 10 2 10 5s-4 4-8 4H14c-4 0-6-2-7-6z" /><path className="c" d="M21 19h9l-8 9h-5z" /><path className="v" d="M37 17h4l2 2h-6z" /></>,
  altro: <><circle className="m" cx="14" cy="17" r="3" /><circle className="m" cx="24" cy="17" r="3" /><circle className="m" cx="34" cy="17" r="3" /></>,
}

export function FiguraMezzo({ tipo }: { tipo: TipoMezzo }) {
  return <svg className="figura-mezzo" viewBox="0 0 48 32" aria-hidden="true">{DISEGNI[tipo]}</svg>
}
