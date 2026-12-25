// ============================================================
// LE FIGURE DI "A CHI È INTESTATO" (⭐ 25/12, mockup "mockup-intestazione" A,
// Davide). Stessa famiglia di FigureMezzi.tsx: 48x32 a grandezza vera, linee
// di 2 punti, due toni. I colori stanno in globals.css (.figura-mezzo).
// ============================================================

import { Intestazione } from '../../../types/pratica'

const DISEGNI: Record<Intestazione, React.ReactNode> = {
  me: <><circle className="c" cx="24" cy="9" r="6" /><path className="c" d="M11 29v-1a9 9 0 0 1 9-9h8a9 9 0 0 1 9 9v1z" /></>,
  societa: <><path className="c" d="M26 29V13h12a2 2 0 0 1 2 2v14z" /><path className="c" d="M8 29V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v24z" /><path className="v" d="M12 8h4v4h-4zM18 8h4v4h-4zM12 15h4v4h-4zM18 15h4v4h-4zM30 18h6v4h-6z" /><path className="l" d="M3 29h42M17 29v-5" /></>,
  deceduto: <path className="c" d="M24 28L12.5 16.5a7 7 0 0 1 9.9-9.9L24 8.2l1.6-1.6a7 7 0 0 1 9.9 9.9z" />,
  associazione: <><circle className="c" cx="11" cy="12" r="4" /><circle className="c" cx="37" cy="12" r="4" /><path className="c" d="M3 29v-2a6 6 0 0 1 6-6h7v8zM45 29v-2a6 6 0 0 0-6-6h-7v8z" /><circle className="c" cx="24" cy="8" r="5" /><path className="c" d="M14 29v-3a8 8 0 0 1 8-8h4a8 8 0 0 1 8 8v3z" /></>,
  // il foglio con la freccia interrotta: il passaggio non è arrivato in fondo
  altra_persona: <><path className="c" d="M5 29V5a2 2 0 0 1 2-2h11l6 6v18a2 2 0 0 1-2 2z" /><path className="l" d="M10 15h9M10 21h6M29 16h2M35 16h2M40 11l5 5-5 5" /></>,
  targhe_straniere: <><rect className="c" x="3" y="8" width="42" height="17" rx="3" /><path className="m" d="M6 8h5v17H6a3 3 0 0 1-3-3V11a3 3 0 0 1 3-3z" /><path className="l" d="M17 20l3-7 3 7M30 13h6l-6 7h6" /></>,
}

export function FiguraIntestazione({ tipo }: { tipo: Intestazione }) {
  return <svg className="figura-mezzo" viewBox="0 0 48 32" aria-hidden="true">{DISEGNI[tipo]}</svg>
}
