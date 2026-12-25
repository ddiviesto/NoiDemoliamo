'use client'

// ============================================================
// PASSO 1: CHE TIPO DI VEICOLO È (⭐ 25/12, mockup "mockup-veicolo" B, Davide)
// Dieci pillole tutte in vista, figura a sinistra e nome a destra: non c'è più
// un "Altro" da aprire. Solo "Altro mezzo" fa comparire il campo per scrivere;
// ripremendolo la scelta si toglie e il campo svanisce in modo morbido.
// Condiviso dai due flussi.
// ============================================================

import { useRef, useState } from 'react'
import { DatiVeicolo, TipoMezzo } from '../../../types/pratica'
import { ErrorBadge, PiedePasso, classeCampo } from './PezziFlusso'
import { FiguraMezzo } from './FigureMezzi'

interface Props {
  dati: DatiVeicolo
  onUpdate: (d: Partial<DatiVeicolo>) => void
  onNext: () => void
}

const MEZZI: { tipo: TipoMezzo; nome: string }[] = [
  { tipo: 'autovettura', nome: 'Autovettura' },
  { tipo: 'motoveicolo', nome: 'Motoveicolo' },
  { tipo: 'ciclomotore', nome: 'Ciclomotore' },
  { tipo: 'minicar', nome: 'Minicar' },
  { tipo: 'furgone', nome: 'Furgone' },
  { tipo: 'pullman', nome: 'Pullman' },
  { tipo: 'camion', nome: 'Camion' },
  { tipo: 'imbarcazione', nome: 'Imbarcazione' },
  { tipo: 'velivolo', nome: 'Velivolo' },
  { tipo: 'altro', nome: 'Altro mezzo' },
]

export function StepTipoVeicolo({ dati, onUpdate, onNext }: Props) {
  const [errore, setErrore] = useState(false)
  const [erroreAltro, setErroreAltro] = useState(false)
  // copia di quello che si scrive: resta nel campo mentre svanisce, e si
  // ritrova se si ripreme "Altro mezzo"
  const [testo, setTesto] = useState('')
  const campo = useRef<HTMLInputElement>(null)
  const altro = dati.tipo === 'altro'

  function scegli(tipo: TipoMezzo) {
    setErrore(false)
    setErroreAltro(false)
    if (altro) setTesto(dati.tipoAltro)
    if (tipo !== 'altro') return onUpdate({ tipo, tipoAltro: '' })
    if (altro) return onUpdate({ tipo: null, tipoAltro: '' })
    onUpdate({ tipo, tipoAltro: testo })
    vaiAlCampo()
  }

  // Si aspetta che il campo sia aperto; la pagina si muove solo se il campo
  // è fuori dallo schermo o sotto a "Continua" (telefoni bassi)
  function vaiAlCampo() {
    setTimeout(() => {
      campo.current?.focus({ preventScroll: true })
      campo.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    }, 260)
  }

  function handleContinua() {
    if (!dati.tipo) return setErrore(true)
    if (altro && !dati.tipoAltro.trim()) {
      setErroreAltro(true)
      return vaiAlCampo()
    }
    onNext()
  }

  return (
    <div className="passo-campi">
      {errore && <ErrorBadge>Seleziona un tipo di veicolo per continuare.</ErrorBadge>}

      <div>
        <div className="mezzi">
          {MEZZI.map(({ tipo, nome }) => (
            <button
              key={tipo}
              type="button"
              onClick={() => scegli(tipo)}
              aria-pressed={dati.tipo === tipo}
              className={`mezzo${dati.tipo === tipo ? ' mezzo--preso' : ''}`}
            >
              <FiguraMezzo tipo={tipo} />
              <span>{nome}</span>
              <i className="mezzo-spunta">
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12" /></svg>
              </i>
            </button>
          ))}
        </div>

        <div className={`mezzo-scritto${altro ? ' mezzo-scritto--aperto' : ''}`}>
          <div>
            <label htmlFor="altro-mezzo" className="campo-etichetta">Che mezzo è?</label>
            <input
              ref={campo}
              id="altro-mezzo"
              type="text"
              value={altro ? dati.tipoAltro : testo}
              onChange={e => { onUpdate({ tipoAltro: e.target.value }); setErroreAltro(false) }}
              placeholder="Trattore, quad, rimorchio…"
              autoComplete="off"
              className={classeCampo(erroreAltro)}
            />
            {erroreAltro && <span className="campo-aiuto campo-aiuto--errore">Scrivi che mezzo è per continuare.</span>}
          </div>
        </div>
      </div>

      {/* ⭐ 25/12 (Davide): sempre acceso come negli altri passi, al tocco
          dice cosa manca (regola d'oro 7) */}
      <PiedePasso>
        <button type="button" onClick={handleContinua} className="btn-pagina">
          Continua
        </button>
      </PiedePasso>
    </div>
  )
}
