'use client'

// ============================================================
// IL PASSO "QUANTO VORRESTI RICAVARE" del modulo di valutazione
// ⭐ 22/11 (Davide, mockup "quanto-vorresti", scelte A e 3): subito dopo
// il tipo di veicolo, una domanda sola, sui soldi. Due caselle fatte
// allo stesso modo:
//   · "La cifra che vorresti": ci si scrive DENTRO, su una riga blu
//     come su un modulo di carta ("scrivi qui");
//   · "Fatemi voi la vostra valutazione": per chi non ha una cifra, o
//     ce l'ha ma aspetta la nostra.
// Ne è accesa sempre una sola: la casella della cifra si accende appena
// la tocchi (e l'altra si spegne); toccando l'altra, la cifra si svuota.
//
// Le parole sono pesate (Davide): NON si chiede "vendere o demolire"
// (chi è qui ha già scelto la porta in home, e la parola "vendere" fa
// pensare "la comprano"), non si promette niente, non si dà un esempio
// di cifra (suggerirebbe un prezzo). "Fatemi voi…" è detto con la voce
// del cliente.
//
// ⭐ 25/12 (mockup "mockup-figure", Davide): due righe a pillola con la figura,
// come negli altri passi. La riga della cifra usa le classi di SceltaRiga
// (.scelta-riga in globals.css) ma è un'etichetta col campo dentro.
// ============================================================

import { useState } from 'react'
import { SceltaRiga, SpuntaRiga } from '../inizia/steps/PezziFlusso'
import { FiguraRisposta } from '../inizia/steps/FigureRisposte'

export const SCELTA_VALUTAZIONE = 'Fatemi voi la vostra valutazione'

/** "2500" → "2.500" (col punto delle migliaia anche sotto diecimila) */
export function cifraScritta(cifre: string): string {
  return cifre ? Number(cifre).toLocaleString('it-IT', { useGrouping: 'always' } as Intl.NumberFormatOptions) : ''
}

export function PassoPrezzo({ cifra, chiedeValutazione, onCifra, onChiedeValutazione }: {
  cifra: string                       // solo cifre, senza punti ("2500")
  chiedeValutazione: boolean
  onCifra: (cifre: string) => void
  onChiedeValutazione: (si: boolean) => void
}) {
  const [fuoco, setFuoco] = useState(false)
  const haCifra = !!cifra && !chiedeValutazione
  const accesa = fuoco || haCifra

  return (
    <div className="scelte-righe">
      <label className={`scelta-riga${accesa ? ' scelta-riga--presa' : ''}`}>
        <FiguraRisposta tipo="cifra" />
        <span>
          <b>La cifra che vorresti</b>
          <span className="riga-cifra">
            <input
              type="text"
              inputMode="numeric"
              value={haCifra ? cifraScritta(cifra) : ''}
              onChange={e => onCifra(e.target.value.replace(/\D/g, '').replace(/^0+/, '').slice(0, 6))}
              onFocus={() => { setFuoco(true); if (chiedeValutazione) onChiedeValutazione(false) }}
              onBlur={() => setFuoco(false)}
              placeholder="scrivi qui"
              aria-label="La cifra che vorresti, in euro"
            />
            <span>€</span>
          </span>
        </span>
        {/* la spunta solo a cifra scritta: col solo tocco la riga si accende e basta */}
        {haCifra && <SpuntaRiga />}
      </label>
      <SceltaRiga
        figura={<FiguraRisposta tipo="valutazione" />}
        nome={SCELTA_VALUTAZIONE}
        spiega="Non scrivo una cifra"
        presa={chiedeValutazione}
        onClick={() => onChiedeValutazione(!chiedeValutazione)}
      />
    </div>
  )
}
