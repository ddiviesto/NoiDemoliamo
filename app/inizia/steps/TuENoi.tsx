// ============================================================
// "TU COMPILI IL MODULO, NOI FACCIAMO IL RESTO" (⭐ 25/12, mockup
// "mockup-noi" 3, Davide): al passo 1, SOLO SU PC, nella colonna di sinistra.
// Ha preso il posto del riquadro azzurro "Pensiamo a tutto noi", che
// disallineava la pagina: due righe con le figure, niente riquadro.
// Sul telefono al suo posto c'è FRASE_TU_E_NOI sotto il titolo (prop
// `sottoTelefono` di GuscioFlusso), con le stesse parole della home.
// Veste in globals.css (.tu-e-noi).
// ============================================================

export const FRASE_TU_E_NOI = 'Tu compili il modulo, *al resto pensiamo Noi*.'

const MODULO = <><rect className="c" x="9" y="5" width="26" height="34" rx="5" /><path className="l" d="M15 14h14M15 21h14" /><rect className="r" x="15" y="28" width="14" height="6" rx="3" /></>
const CARRO = <><path className="c" d="M28 15h6.5l6.5 8v8H28z" /><path className="r" d="M31.5 18.5h2.3l3 4h-5.3z" /><path className="c" d="M3 27h25v4H3z" /><path className="l" d="M28 27V11L12 22v2.5" /><circle className="r" cx="11" cy="33" r="3.8" /><circle className="r" cx="34" cy="33" r="3.8" /></>
const CARTELLINO = <><path className="c" d="M7 10a3 3 0 0 1 3-3h12.5a3 3 0 0 1 2.1.9l12 12a3 3 0 0 1 0 4.2L24.1 36.6a3 3 0 0 1-4.2 0l-12-12a3 3 0 0 1-.9-2.1z" /><circle className="r" cx="15.5" cy="15.5" r="3" /></>

export function TuENoi({ servizio }: { servizio: 'demolizione' | 'valutazione' }) {
  const righe = [
    { figura: MODULO, titolo: 'Tu compili il modulo', testo: 'Una domanda alla volta.' },
    servizio === 'demolizione'
      ? { figura: CARRO, titolo: 'Noi facciamo il resto', testo: 'Documenti, carro attrezzi e certificati.' }
      : { figura: CARTELLINO, titolo: 'Noi facciamo il resto', testo: 'Valutazione e proposta, senza impegno.' },
  ]
  return (
    <div className="tu-e-noi">
      {righe.map(r => (
        <div key={r.titolo}>
          <svg className="figura-mezzo" viewBox="0 0 44 44" aria-hidden="true">{r.figura}</svg>
          <p><b>{r.titolo}</b>{r.testo}</p>
        </div>
      ))}
    </div>
  )
}
