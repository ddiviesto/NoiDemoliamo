// ============================================================
// LE FIGURE DI CAMBIO E ALIMENTAZIONE (⭐ 25/12, mockup
// "mockup-informazioni", Davide): pomello con le marce per il manuale, la A
// per l'automatico. Stesse linee e stessi due toni di FigureMezzi.tsx, ma
// quadrate (32x32) perché stanno dentro l'elenco di CampoElenco.
// I colori stanno in globals.css (.figura-mezzo).
// ============================================================

import { Alimentazione, TipoCambio } from '../../../types/pratica'

type Voce = Exclude<TipoCambio, 'non_so'> | Alimentazione

const DISEGNI: Record<Voce, React.ReactNode> = {
  manuale: <><circle className="c" cx="16" cy="16" r="13" /><path className="l" d="M10.5 11v10M16 11v10M21.5 11v10M10.5 16h11" /></>,
  automatico: <><circle className="c" cx="16" cy="16" r="13" /><path className="l" d="M11.5 21.5L16 10l4.5 11.5M13.3 17.5h5.4" /></>,
  benzina: <><rect className="c" x="5" y="4" width="14" height="24" rx="2" /><rect className="v" x="8.5" y="8" width="7" height="6" /><path className="l" d="M3 28h18M19 15h2a2 2 0 0 1 2 2v5a2.5 2.5 0 0 0 5 0V12l-4-4" /></>,
  diesel: <><path className="c" d="M16 3c5 6 9 10.5 9 15.5a9 9 0 0 1-18 0C7 13.5 11 9 16 3z" /><path className="l" d="M12 19a4 4 0 0 0 4 4" /></>,
  gpl: <><path className="l" d="M12 9V5h8v4" /><rect className="c" x="8" y="9" width="16" height="19" rx="5" /><path className="l" d="M8 18.5h16" /></>,
  metano: <><path className="c" d="M17 3c0 6 8 8.5 8 16a9 9 0 0 1-18 0c0-4 2-6.5 4-8.5.300 2.5 1 4 2.5 4.5C16 12 14.5 7 17 3z" /></>,
  ibrida: <><path className="c" d="M8 23C4.5 12 13 5 27 5c1 13-6 22-17 20z" /><path className="l" d="M5 28c3-6 7-10 13-14" /></>,
  elettrica: <><path className="c" d="M18 3L6 18h8l-2 11 13-16h-8.5z" /></>,
}

export function FiguraSceltaAuto({ tipo }: { tipo: Voce }) {
  return <svg className="figura-mezzo figura-mezzo--quadrata" viewBox="0 0 32 32" aria-hidden="true">{DISEGNI[tipo]}</svg>
}
