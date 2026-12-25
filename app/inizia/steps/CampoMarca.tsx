'use client'

// ============================================================
// IL CAMPO MARCA CON I SUGGERIMENTI (⭐ 25/12, mockup "spunti-modulo",
// punto 8, scelto da Davide). Sta dentro StepIdentificaVeicolo, quindi vale
// per demolizione e valutazione. L'elenco delle marche è in lib/marche.ts.
// L'elenco si apre SOPRA la pagina, non spinge giù i campi: niente sobbalzi.
// ============================================================

import { useId, useState } from 'react'
import { TipoMezzo } from '../../../types/pratica'
import { marcaOrdinata, suggerisciMarche } from '@/lib/marche'
import { classeCampo } from './PezziFlusso'

export function CampoMarca({ tipo, valore, errore, onCambia }: {
  tipo: TipoMezzo | null
  valore: string
  errore: boolean
  onCambia: (v: string) => void
}) {
  const id = useId()
  const [aperto, setAperto] = useState(false)
  const [evidenziata, setEvidenziata] = useState(-1)
  const voci = aperto ? suggerisciMarche(tipo, valore) : []

  function scegli(marca: string) {
    onCambia(marca)
    setAperto(false)
    setEvidenziata(-1)
  }

  function tasto(e: React.KeyboardEvent) {
    if (voci.length === 0) return
    if (e.key === 'ArrowDown') { e.preventDefault(); setEvidenziata(i => (i + 1) % voci.length) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setEvidenziata(i => (i <= 0 ? voci.length : i) - 1) }
    else if (e.key === 'Enter' && voci[evidenziata]) { e.preventDefault(); scegli(voci[evidenziata]) }
    else if (e.key === 'Escape') setAperto(false)
  }

  return (
    <div className="relative">
      <input
        type="text"
        role="combobox"
        aria-label="Marca"
        aria-autocomplete="list"
        aria-expanded={voci.length > 0}
        aria-controls={id}
        aria-activedescendant={voci[evidenziata] ? `${id}-${evidenziata}` : undefined}
        autoComplete="off"
        value={valore}
        onChange={e => { onCambia(e.target.value); setAperto(true); setEvidenziata(-1) }}
        onKeyDown={tasto}
        onBlur={() => {
          setAperto(false)
          const ordinata = marcaOrdinata(tipo, valore)
          if (ordinata !== valore) onCambia(ordinata)
        }}
        placeholder="Es. Fiat"
        className={classeCampo(errore)}
      />
      {voci.length > 0 && (
        <ul id={id} role="listbox" aria-label="Marche suggerite" className="marche-elenco">
          {voci.map((m, i) => (
            <li
              key={m}
              id={`${id}-${i}`}
              role="option"
              aria-selected={i === evidenziata}
              // il campo non deve perdere il fuoco prima del tocco
              onMouseDown={e => e.preventDefault()}
              onClick={() => scegli(m)}
            >
              {m}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
