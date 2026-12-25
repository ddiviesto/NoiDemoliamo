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
// La casella della cifra ha la STESSA VESTE di RuoloButton (PezziFlusso):
// se cambia quella, va cambiata anche qui.
// ============================================================

import { useState } from 'react'
import { RuoloButton } from '../inizia/steps/PezziFlusso'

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
    <div className="flex flex-col gap-2">
      <label className={`scelta${accesa ? ' scelta--presa' : ''} w-full flex items-center gap-3 p-3.5 rounded-[13px] text-left transition-all ${accesa ? 'bg-[#EFF6FF]' : 'bg-white'}`} style={{ border: accesa ? '2px solid #1D4ED8' : '2px solid #D7DCE5', boxShadow: accesa ? '0 2px 8px rgba(37,99,235,0.12)' : undefined, cursor: 'text' }}>
        <div className={`w-[42px] h-[42px] rounded-xl flex items-center justify-center flex-shrink-0 ${accesa ? 'bg-blue-600 text-white' : 'bg-[#DBEAFE] text-blue-600'}`} style={{ fontSize: 20, fontWeight: 700 }} aria-hidden>€</div>
        <div className="flex-1 min-w-0">
          <div className="font-bold text-[15px] leading-snug" style={{ color: '#0F172A' }}>La cifra che vorresti</div>
          <div className="flex items-baseline gap-2" style={{ marginTop: 5, maxWidth: 200, borderBottom: `2px solid ${accesa ? '#2563EB' : '#93A9D1'}`, paddingBottom: 3 }}>
            <input
              type="text"
              inputMode="numeric"
              value={haCifra ? cifraScritta(cifra) : ''}
              onChange={e => onCifra(e.target.value.replace(/\D/g, '').replace(/^0+/, '').slice(0, 6))}
              onFocus={() => { setFuoco(true); if (chiedeValutazione) onChiedeValutazione(false) }}
              onBlur={() => setFuoco(false)}
              placeholder="scrivi qui"
              aria-label="La cifra che vorresti, in euro"
              className="outline-none bg-transparent placeholder:text-[#8795AB] placeholder:font-medium placeholder:text-[14px]"
              style={{ flex: 1, minWidth: 0, fontSize: 18, fontWeight: 700, color: '#0F172A', padding: 0 }}
            />
            <span style={{ fontSize: 16, fontWeight: 700, color: '#55637A' }}>€</span>
          </div>
        </div>
        <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all ${haCifra ? 'border-blue-600 bg-blue-600' : 'border-gray-300 bg-white'}`}>
          {haCifra && (
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          )}
        </div>
      </label>
      <RuoloButton
        iconSvg={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>}
        label={SCELTA_VALUTAZIONE}
        sub="Non scrivo una cifra"
        selected={chiedeValutazione}
        onClick={() => onChiedeValutazione(!chiedeValutazione)}
      />
    </div>
  )
}
