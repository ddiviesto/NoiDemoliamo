'use client'

// ============================================================
// PANNELLO DA DESTRA dell'admin, gemello del visore dei documenti.
// Scivola a tutta altezza sopra la pagina (che resta ferma), con la
// testata azzurra; clic fuori, × o Esc lo chiudono e riscivola via.
// ⭐ 20/11: il guscio di "Assegnazione" nelle pratiche, tenuto come
// pezzo a sé: chi lo usa mette dentro solo il contenuto.
// (La "Proposta" delle valutazioni l'ha usato per un giorno, poi
// Davide l'ha voluta come colonna dentro la pratica: 21/11.)
// ============================================================

import { useEffect, useRef, useState } from 'react'

export default function PannelloDestra({ icona, titolo, sotto, onChiudi, chiudiSegnale, children }: {
  icona: React.ReactNode
  titolo: string
  sotto?: React.ReactNode
  onChiudi: () => void
  // Riclic sulla pillola che lo apre: il padre incrementa il segnale e il
  // pannello si chiude CON l'animazione
  chiudiSegnale?: number
  children: React.ReactNode
}) {
  // Chiusura CON animazione (scivola via verso destra), poi si smonta
  const [chiudendo, setChiudendo] = useState(false)
  const inChiusura = useRef(false)
  function chiudi() {
    if (inChiusura.current) return
    inChiusura.current = true
    setChiudendo(true)
    setTimeout(onChiudi, 240)
  }

  const segnaleGestito = useRef(chiudiSegnale ?? 0)
  useEffect(() => {
    if (chiudiSegnale != null && chiudiSegnale > segnaleGestito.current) {
      segnaleGestito.current = chiudiSegnale
      chiudi()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chiudiSegnale])

  // Col pannello aperto la pagina dietro non scorre. Esc chiude SOLO il
  // pannello: il tasto si ferma qui e non arriva alla pagina sotto (che
  // nelle valutazioni con Esc richiude la tendina).
  useEffect(() => {
    const prima = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const suTasto = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); chiudi() } }
    window.addEventListener('keydown', suTasto, true)
    return () => { document.body.style.overflow = prima; window.removeEventListener('keydown', suTasto, true) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="fixed inset-0 z-50" onClick={chiudi}>
      {/* Entra scivolando DA DESTRA ed esce riscivolando VERSO DESTRA:
          animazione al montaggio + transizione in uscita */}
      <style>{'@keyframes assegna-drawer{from{transform:translateX(105%)}to{transform:none}}'}</style>
      <div
        className="absolute top-0 right-0 bottom-0 bg-white flex flex-col overflow-hidden"
        style={{ width: 'min(470px, calc(100vw - 230px))', borderLeft: '1.5px solid #E5E7EB', boxShadow: '-18px 0 44px rgba(15,23,42,0.22)', animation: 'assegna-drawer .24s ease', transition: 'transform .24s ease', transform: chiudendo ? 'translateX(105%)' : undefined }}
        onClick={e => e.stopPropagation()}
      >
        {/* Testata azzurra gemella del visore */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', borderBottom: '1px solid #DBEAFE', background: '#EFF6FF', flexShrink: 0 }}>
          <span style={{ width: 34, height: 34, borderRadius: 9, background: '#DBEAFE', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: '#2563EB' }}>
            {icona}
          </span>
          <span style={{ minWidth: 0 }}>
            <span style={{ display: 'block', fontSize: 13.5, fontWeight: 700, color: '#1D4ED8', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{titolo}</span>
            {sotto && <span style={{ display: 'block', fontSize: 12, color: '#4B5563', marginTop: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{sotto}</span>}
          </span>
          <span style={{ flex: 1 }} />
          <button onClick={chiudi} aria-label="Chiudi" className="text-gray-400 hover:text-gray-700" style={{ fontSize: 21, background: 'none', border: 'none', cursor: 'pointer', flexShrink: 0, lineHeight: 1 }}>×</button>
        </div>

        <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', padding: '12px 14px' }}>
          {children}
        </div>
      </div>
    </div>
  )
}
