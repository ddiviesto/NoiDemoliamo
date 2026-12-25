'use client'

// ============================================================
// IL CAMPO CHE APRE UN ELENCO (⭐ 25/12, mockup "mockup-informazioni", Davide)
// Tipo di cambio e alimentazione nel passo "Informazioni sul veicolo": da
// chiuso è un campo uguale agli altri (una forma sola in tutta la schermata),
// toccandolo si apre l'elenco con le figure.
//   · Telefono: l'elenco sale dal basso e, scegliendo o toccando fuori,
//     scende liscio. Sta in fondo alla pagina (portale), sopra "Continua".
//   · PC: si apre sotto il campo. `forma` dice quanto è largo:
//     'stretto' come il campo, 'largo' come le due colonne (tre voci per
//     riga), 'pieno' quando il campo occupa già tutta la riga.
// La veste è in globals.css (.elenco-scelte).
// ============================================================

import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { classeCampo } from './PezziFlusso'

const Spunta = () => (
  <svg className="elenco-spunta" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12" /></svg>
)

export function CampoElenco<V extends string>({ etichetta, voci, valore, onScegli, errore, forma = 'stretto' }: {
  etichetta: string
  voci: { valore: V; nome: string; figura: React.ReactNode }[]
  valore: V | null | undefined
  onScegli: (v: V) => void
  errore?: boolean
  forma?: 'stretto' | 'largo' | 'pieno'
}) {
  const [fase, setFase] = useState<'chiuso' | 'aperto' | 'chiude'>('chiuso')
  const [telefono, setTelefono] = useState(false)
  const bottone = useRef<HTMLButtonElement>(null)
  const elenco = useRef<HTMLDivElement>(null)
  const scelta = voci.find(v => v.valore === valore)

  const chiudi = () => setFase(f => (f === 'aperto' ? 'chiude' : f))

  useEffect(() => {
    if (fase === 'aperto') {
      // il fuoco passa all'elenco: sul telefono così si chiude anche la tastiera
      const voce = elenco.current?.querySelector<HTMLElement>('[aria-selected="true"]') ?? elenco.current?.querySelector<HTMLElement>('[role="option"]')
      voce?.focus({ preventScroll: true })
      const fuori = (e: PointerEvent) => {
        const dove = e.target as Element
        // il tocco sul velo lo chiude il velo, col suo clic
        if (!elenco.current?.contains(dove) && !bottone.current?.contains(dove) && !dove.closest('.elenco-velo')) setFase('chiude')
      }
      document.addEventListener('pointerdown', fuori)
      return () => document.removeEventListener('pointerdown', fuori)
    }
    if (fase === 'chiude') {
      // si toglie a movimento finito; il tempo è di riserva
      const fermo = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      const t = setTimeout(() => setFase('chiuso'), fermo ? 0 : 450)
      return () => clearTimeout(t)
    }
  }, [fase])

  function apriOChiudi() {
    if (fase === 'aperto') { chiudi(); return }
    setTelefono(window.matchMedia('(max-width: 639px)').matches)
    setFase('aperto')
  }

  function scegli(v: V) {
    onScegli(v)
    bottone.current?.focus({ preventScroll: true })
    // un attimo per vedere la spunta spostarsi sulla scelta
    setTimeout(chiudi, telefono ? 110 : 60)
  }

  function tasto(e: React.KeyboardEvent) {
    const opzioni = [...(elenco.current?.querySelectorAll<HTMLElement>('[role="option"]') ?? [])]
    const i = opzioni.indexOf(document.activeElement as HTMLElement)
    const vai = (n: number) => { e.preventDefault(); opzioni[(n + opzioni.length) % opzioni.length]?.focus() }
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') vai(i + 1)
    else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') vai(i - 1)
    else if (e.key === 'Escape' || e.key === 'Tab') {
      e.preventDefault()
      bottone.current?.focus({ preventScroll: true })
      chiudi()
    }
  }

  const chiude = fase === 'chiude'
  const contenuto = fase !== 'chiuso' && (
    <>
      {telefono && <div className={`elenco-velo${chiude ? ' elenco-velo--chiude' : ''}`} onClick={chiudi} aria-hidden="true" />}
      <div
        ref={elenco}
        role="listbox"
        aria-label={etichetta}
        className={`elenco-scelte ${telefono ? 'elenco-scelte--telefono' : `elenco-scelte--${forma}`}${chiude ? ' elenco-scelte--chiude' : ''}`}
        onKeyDown={tasto}
        // solo la fine della CHIUSURA lo toglie: quella dell'apertura può
        // arrivare tardi, se si sceglie mentre l'elenco sta ancora salendo
        onAnimationEnd={e => { if (e.animationName === 'foglio-scende' || e.animationName === 'elenco-svanisce') setFase('chiuso') }}
      >
        {telefono && <div className="elenco-titolo" aria-hidden="true">{etichetta}</div>}
        {voci.map(v => (
          <button
            key={v.valore}
            type="button"
            role="option"
            aria-selected={v.valore === valore}
            onClick={() => scegli(v.valore)}
          >
            {v.figura}
            <span>{v.nome}</span>
            {v.valore === valore && <Spunta />}
          </button>
        ))}
      </div>
    </>
  )

  return (
    <div className="relative">
      <button
        ref={bottone}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={fase === 'aperto'}
        aria-label={`${etichetta}: ${scelta?.nome ?? 'scegli'}`}
        onClick={apriOChiudi}
        className={classeCampo(errore, `campo-elenco${scelta ? '' : ' campo-elenco--vuoto'}`)}
      >
        <span>{scelta?.nome ?? 'Scegli'}</span>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9" /></svg>
      </button>
      {telefono ? contenuto && createPortal(contenuto, document.body) : contenuto}
    </div>
  )
}
