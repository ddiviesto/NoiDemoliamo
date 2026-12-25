// ============================================================
// LE FIGURE DELLE RISPOSTE (⭐ 25/12, mockup "mockup-figure", Davide): eredi,
// società, fermo, consegna, libretto, certificato di proprietà e prezzo.
// Le usano /inizia, /vendi-auto e "Completa la pratica".
// Stessa famiglia di FigureMezzi.tsx: 48x32 a grandezza vera, linee di 2
// punti, due toni. I colori stanno in globals.css (.figura-mezzo).
// ⚠️ Risposte uguali hanno la stessa figura in tutti i passi: "nonSo" vale
// per fermo e certificato, "denuncia" per libretto e certificato.
// ============================================================

const PERSONA = <><circle className="c" cx="14" cy="9" r="5.5" /><path className="c" d="M3 29v-2a8 8 0 0 1 8-8h6a8 8 0 0 1 8 8v2z" /></>
const PALAZZO = <><path className="c" d="M6 29V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v24z" /><path className="v" d="M10 8h4v4h-4zM16 8h4v4h-4zM10 15h4v4h-4zM16 15h4v4h-4z" /><path className="l" d="M2 29h26M15 29v-5" /></>

const DISEGNI = {
  erediAccettano: <>{PERSONA}<path className="l" d="M31 17l4.5 4.5L45 11" /></>,
  erediRinuncia: <>{PERSONA}<path className="l" d="M32 11l11 11M43 11L32 22" /></>,
  societaAttiva: <>{PALAZZO}<path className="l" d="M32 17l4.5 4.5L45 12" /></>,
  societaFallita: <><path className="l" d="M24 3v25M16 29h16M10 8h28M10 8L4.5 18M10 8l5.5 10M38 8l-5.5 10M38 8l5.5 10" /><path className="c" d="M3.5 18h13a6.5 6.5 0 0 1-13 0zM31.5 18h13a6.5 6.5 0 0 1-13 0z" /></>,
  fermoSi: <><path className="l" d="M17 14v-4a7 7 0 0 1 14 0v4" /><rect className="c" x="12" y="14" width="24" height="15" rx="3" /><circle className="m" cx="24" cy="20" r="2" /><path className="l" d="M24 21v3" /></>,
  fermoNo: <><path className="l" d="M29 14v-4a7 7 0 0 1 14 0v2" /><rect className="c" x="8" y="14" width="24" height="15" rx="3" /><circle className="m" cx="20" cy="20" r="2" /><path className="l" d="M20 21v3" /></>,
  nonSo: <><circle className="c" cx="21" cy="14" r="11" /><path className="l" d="M29 22l8 8M17.8 11.2a3.3 3.3 0 1 1 5 2.8c-1.2.8-1.8 1.4-1.8 2.5" /><circle className="m" cx="21" cy="19.8" r="1.3" /></>,
  consegnaIo: <>{PERSONA}<circle className="c" cx="36" cy="9" r="5" /><path className="l" d="M36 14v15M36 22h5M36 28h5" /></>,
  consegnaDelegato: <>{PERSONA}<path className="c" d="M30 29V9a2 2 0 0 1 2-2h7l6 6v14a2 2 0 0 1-2 2z" /><path className="l" d="M34 16h5M34 24c1.3-3.5 2.6-3.5 3 0 1 1 2.5 0 4-1.5" /></>,
  libretto: <><path className="c" d="M24 8c-4-3-10-4-18-4v21c8 0 14 1 18 4z" /><path className="c" d="M24 8c4-3 10-4 18-4v21c-8 0-14 1-18 4z" /><path className="l" d="M11 11c3 .1 5.5.6 8 1.5M11 17c3 .1 5.5.6 8 1.5M37 11c-3 .1-5.5.6-8 1.5M37 17c-3 .1-5.5.6-8 1.5" /></>,
  denuncia: <><path className="c" d="M7 29V5a2 2 0 0 1 2-2h12l6 6v18a2 2 0 0 1-2 2z" /><path className="l" d="M12 11h7M12 17h7M12 23h5" /><path className="c" d="M35 11l8 3v6c0 5-3.5 8-8 10-4.5-2-8-5-8-10v-6z" /><path className="l" d="M31.5 20.5l2.5 2.5 4.5-5" /></>,
  nessunFoglio: <><path className="l t" d="M13 29V5a2 2 0 0 1 2-2h12l8 8v16a2 2 0 0 1-2 2z" /><path className="l" d="M20.8 13.2a3.3 3.3 0 1 1 5 2.8c-1.2.8-1.8 1.4-1.8 2.7" /><circle className="m" cx="24" cy="23" r="1.3" /></>,
  digitale: <><rect className="c" x="9" y="3" width="30" height="20" rx="3" /><path className="l" d="M4 28.5h40M18 13l4 4 8-8" /></>,
  cartaceo: <><path className="c" d="M9 29V5a2 2 0 0 1 2-2h13l7 7v17a2 2 0 0 1-2 2z" /><path className="l" d="M14 11h7M14 17h9M14 23h6" /><path className="c" d="M31 23v7l3.5-2.3L38 30v-7z" /><circle className="c" cx="34.5" cy="19" r="5.5" /></>,
  cifra: <><circle className="c" cx="24" cy="16" r="13" /><path className="l" d="M29 11.5a6.5 6.5 0 1 0 0 9M15.5 14.5h9M15.5 18h8" /></>,
  valutazione: <><path className="c" d="M9 3h30a3 3 0 0 1 3 3v15a3 3 0 0 1-3 3H22l-8 6v-6H9a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3z" /><path className="l" d="M27.5 10a4.7 4.7 0 1 0 0 7M18 12.5h6.5M18 15h6" /></>,
}

export function FiguraRisposta({ tipo }: { tipo: keyof typeof DISEGNI }) {
  return <svg className="figura-mezzo" viewBox="0 0 48 32" aria-hidden="true">{DISEGNI[tipo]}</svg>
}
