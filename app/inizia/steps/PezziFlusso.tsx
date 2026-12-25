'use client'

// ============================================================
// PEZZI CONDIVISI DEI FLUSSI (demolizione e valutazione)
// ⭐ 19/08: prima vivevano dentro /inizia/page.tsx e il flusso della
// valutazione se li era ricostruiti simili ma non uguali, quindi le due
// schermate erano diverse. Ora stanno qui e li usano tutti e due: se si
// cambiano, cambiano in entrambi i flussi.
// ============================================================

import { useEffect, useRef, useState } from 'react'

// ============================================================
// IL CAMPO DA COMPILARE (⭐ 24/08, mockup B approvato)
// Etichetta piccola FUORI, pillola bianca sotto. Prima era un riquadro
// grigio con l'etichetta dentro: pesava e faceva a pugni col resto.
// La veste sta in globals.css (.campo-pillola), qui c'è solo l'impaginazione.
// ============================================================
export function CampoModulo({ id, label, aiuto, aiutoTipo, errore, classe, children }: {
  id?: string
  label?: string
  aiuto?: React.ReactNode
  aiutoTipo?: 'ok' | 'errore'
  errore?: string
  classe?: string
  children: React.ReactNode
}) {
  return (
    <div id={id} className={classe}>
      {label && <label className="campo-etichetta">{label}</label>}
      {children}
      {errore
        ? <span className="campo-aiuto campo-aiuto--errore">{errore}</span>
        : aiuto && <span className={`campo-aiuto${aiutoTipo ? ' campo-aiuto--' + aiutoTipo : ''}`}>{aiuto}</span>}
    </div>
  )
}

/** La spunta tonda delle righe (si vede solo sulla riga scelta) */
export function SpuntaRiga() {
  return (
    <i className="mezzo-spunta">
      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12" /></svg>
    </i>
  )
}

/**
 * SCELTA A RIGA (⭐ 25/12, mockup "mockup-intestazione" A, Davide): pillola
 * larga con figura a due toni, nome e spiegazione sotto. È la scelta di tutti
 * i passi con la spiegazione (ha preso il posto di RuoloButton). Le righe stanno in
 * un div `scelte-righe` (tutte alte uguali). Dopo la scelta le altre NON
 * sbiadiscono. La veste è in globals.css (.scelta-riga).
 */
export function SceltaRiga({ figura, nome, spiega, presa, onClick, errore }: {
  figura: React.ReactNode
  nome: string
  spiega: string
  presa: boolean
  onClick: () => void
  errore?: boolean
}) {
  return (
    <button type="button" onClick={onClick} aria-pressed={presa} className={`scelta-riga${presa ? ' scelta-riga--presa' : errore ? ' scelta-riga--errore' : ''}`}>
      {figura}
      <span><b>{nome}</b><small>{spiega}</small></span>
      <SpuntaRiga />
    </button>
  )
}

/**
 * IL PIEDE DEL PASSO: "Continua" SEMPRE NELLO STESSO PUNTO (⭐ 25/12, mockup
 * "modulo-allineato", Davide). Sul telefono in fondo allo schermo, su PC
 * vicino ai campi; nei passi lunghi i campi gli scorrono sotto. Va messo per ULTIMO nel passo; la veste è in
 * globals.css (.piede-passo). `lungo` = la pagina scorre: solo allora dietro
 * al bottone compare la sfumatura che nasconde i campi (PC).
 */
export function PiedePasso({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const [lungo, setLungo] = useState(false)

  useEffect(() => {
    const misura = () => setLungo(document.documentElement.scrollHeight > window.innerHeight + 2)
    const occhio = new ResizeObserver(misura)
    occhio.observe(document.body)
    window.addEventListener('resize', misura)
    return () => { occhio.disconnect(); window.removeEventListener('resize', misura) }
  }, [])

  // Il bottone si può premere anche da fermi in cima: se l'errore esce fuori
  // dallo schermo ci si va, altrimenti sembrerebbe che non succeda niente
  function mostraErrore() {
    setTimeout(() => {
      const err = ref.current?.closest('.flusso-destra')?.querySelector('[role="alert"], .campo-aiuto--errore, .campo-pillola--errore')
      if (!err) return
      const { top, bottom } = err.getBoundingClientRect()
      // 70: la testata blu del telefono, ferma in cima, coprirebbe l'errore
      if (top < 70 || bottom > window.innerHeight - 90) err.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }, 60)
  }

  return <div ref={ref} onClick={mostraErrore} className={`piede-passo${lungo ? ' piede-passo--lungo' : ''}`}>{children}</div>
}

/** Le classi della pillola da scrivere: `classeCampo(errore)` sull'input. */
export function classeCampo(errore?: boolean, extra?: string) {
  return `campo-pillola${errore ? ' campo-pillola--errore' : ''}${extra ? ' ' + extra : ''}`
}

// ============================================================
// LA SCELTA A PILLOLA (⭐ 24/08, mockup B approvato)
// Tutte le scelte del flusso (Sì/No, accesso libero, tipo di cambio…)
// sono pillole bianche che si accendono di BLU con la spunta.
// ⚠️ Niente verde/ambra/rosso: il "va bene / non va bene" serve a noi in
// ufficio, non al cliente mentre compila.
// ============================================================
export function SceltaPillola({ label, presa, errore, larga, onClick }: {
  label: string
  presa: boolean
  errore?: boolean
  larga?: boolean               // occupa tutto lo spazio disponibile in fila
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={presa}
      className={`scelta-pillola${presa ? ' scelta-pillola--presa' : ''}${errore && !presa ? ' scelta-pillola--errore' : ''}${larga ? ' flex-1' : ''}`}
    >
      {presa && (
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
          <polyline points="20 6 9 17 4 12" />
        </svg>
      )}
      {label}
    </button>
  )
}

export function InfoBadge({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-2.5 rounded-xl p-3 text-[13.5px] leading-relaxed" style={{ background: '#EFF6FF', border: '1.5px solid #BFDBFE', color: '#1E3A8A' }}>
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, marginTop: 2 }}><circle cx="12" cy="12" r="10" /><line x1="12" y1="16" x2="12" y2="12" /><line x1="12" y1="8" x2="12.01" y2="8" /></svg>
      <span>{children}</span>
    </div>
  )
}

export function ErrorBadge({ children }: { children: React.ReactNode }) {
  return (
    <div role="alert" className="flex items-start gap-2.5 rounded-xl p-3 text-[13.5px] leading-relaxed" style={{ background: '#FEF6F6', border: '1.5px solid #F3C8C8', color: '#9B1C1C' }}>
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#C0392B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, marginTop: 2 }}><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" /><line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" /></svg>
      <span>{children}</span>
    </div>
  )
}

/** Barra di avanzamento sottile sotto la testata blu. */
export function BarraAvanzamento({ percento }: { percento: number }) {
  return (
    <div className="h-1 bg-gray-100 rounded-full mb-5 mt-1 overflow-hidden">
      <div className="h-full bg-blue-600 rounded-full transition-all duration-500 ease-out" style={{ width: `${percento}%` }} />
    </div>
  )
}

/**
 * Titolo del passo: le parti tra *asterischi* diventano blu sul telefono e
 * in SFUMATURA blu-viola su PC (regola in globals.css, .flusso-titolo .parola).
 */
// `sottoTelefono`: se c'è, sul telefono prende il posto di `sotto` (la parte
// tra *asterischi* è in blu)
export function TitoloPasso({ titolo, sotto, sottoTelefono }: { titolo: string; sotto?: string; sottoTelefono?: string }) {
  const veste = 'text-[14px] sm:text-[16px] text-gray-700 leading-relaxed mb-[22px] sm:mb-7 sm:max-w-[560px]'
  return (
    <>
      <h1 className="flusso-titolo text-[21px] sm:text-[33px] font-extrabold text-[#0F172A] tracking-[-0.1px] sm:tracking-[-0.2px] leading-tight mb-1 sm:mb-3">
        {titolo.split('*').map((p, i) => (i % 2 === 1 ? <span key={i} className="parola" style={{ color: '#1D4ED8' }}>{p}</span> : p))}
      </h1>
      {sottoTelefono && <p className={`${veste} sm:hidden`}>{sottoTelefono.split('*').map((p, i) => (i % 2 === 1 ? <b key={i} className="font-bold text-[#1D4ED8]">{p}</b> : p))}</p>}
      {sotto && <p className={`${veste}${sottoTelefono ? ' max-sm:hidden' : ''}`}>{sotto}</p>}
    </>
  )
}

/**
 * FASCETTA "DOVE SONO": striscia azzurra sotto la testata blu che dice al
 * cliente in che richiesta si trova e con che mezzo.
 * ⭐ 19/08 (rifinitura 2 approvata da Davide): azzurra chiara come le barre
 * del CRM, così sembra parte della card e non un secondo pezzo di testata.
 */
export function FascettaServizio({ servizio, mezzo }: { servizio: string; mezzo: string }) {
  return (
    <div
      className="-mx-7 -mt-5 mb-5 px-4 flex items-center gap-2"
      style={{ background: '#EFF6FF', borderBottom: '1px solid #DBEAFE', padding: '9px 16px' }}
    >
      {/* ⚠️ 19/08 (Davide): niente puntino di separazione, dava fastidio.
          Servizio e mezzo si separano con lo spazio e col colore. */}
      <span style={{ fontSize: 12.5, fontWeight: 700, color: '#1D4ED8' }}>{servizio}</span>
      <span style={{ fontSize: 12.5, fontWeight: 600, color: '#3E4C63', marginLeft: 6 }}>{mezzo}</span>
    </div>
  )
}
