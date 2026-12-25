'use client'

// ============================================================
// IL PASSO DELLE FOTO — condiviso da demolizione e valutazione
// ⭐ 25/12 (mockup "foto-invito", B + D scelti da Davide):
//   · nessuna foto → un riquadro con le FOTO STAMPATE della 500 (gli altri
//     mezzi hanno il MAZZO di foto disegnato) e il bottone blu: "Scegli le
//     foto" su PC, "Scatta una foto" / "Scegli dalla galleria" sul telefono
//   · dalla prima foto in poi → contatore, le foto vere con la ✕ bianca e
//     accanto la CASELLA CELESTE col mazzo, "Aggiungi altre foto", che su PC
//     riempie sempre la riga; sul telefono due tasti disegnati. Sotto
//     l'incoraggiamento con l'ANELLO che si riempie, poi il bottone
//   · su PC le foto si TRASCINANO, prima e dopo, in qualsiasi punto della
//     colonna: mentre si trascina la casella si accende, "Lascia qui le foto"
//   Niente segno +, niente riquadri tratteggiati, niente posti vuoti.
// La veste sta in globals.css ("IL PASSO DELLE FOTO").
// `minime`: quante foto servono per continuare (0 = facoltative).
// ============================================================

import { useEffect, useRef, useState } from 'react'
import { articoloDel } from '@/lib/nomiVeicolo'
import type { TipoMezzo } from '@/types/pratica'
import { ErrorBadge, PiedePasso } from './PezziFlusso'

const CONSIGLIATE = 4

const IconaCamera = ({ colore = '#1D4ED8' }: { colore?: string }) => (
  <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke={colore} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" /><circle cx="12" cy="13" r="4" /></svg>
)
const IconaGalleria = ({ colore = '#1D4ED8' }: { colore?: string }) => (
  <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke={colore} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><polyline points="21 15 16 10 5 21" /></svg>
)

// ---------- i disegni ----------
function FotoDisegnata({ x, y, giro, classe }: { x: number; y: number; giro: number; classe: string }) {
  return (
    <g className={classe}>
      <g transform={`translate(${x} ${y}) rotate(${giro})`}>
        <rect x="-32" y="-27" width="64" height="54" rx="7" fill="#fff" stroke="#BFDBFE" strokeWidth="1.5" />
        <rect x="-26" y="-21" width="52" height="42" rx="3" fill="#DBEAFE" />
        <circle cx="-12" cy="-9" r="5" fill="#93C5FD" />
        <path d="M-26 13 L-10 -3 L3 10 L11 3 L26 17 V18 a3 3 0 0 1 -3 3 H-23 a3 3 0 0 1 -3 -3Z" fill="#2563eb" />
      </g>
    </g>
  )
}
/** Tre foto una sull'altra: al passaggio del mouse si aprono a ventaglio. */
function MazzoFoto() {
  return (
    <svg className="foto-mazzo" width="132" height="96" viewBox="0 0 132 96" aria-hidden="true">
      <FotoDisegnata x={42} y={46} giro={-14} classe="foto-mazzo-sx" />
      <FotoDisegnata x={90} y={46} giro={13} classe="foto-mazzo-dx" />
      <FotoDisegnata x={66} y={56} giro={0} classe="foto-mazzo-su" />
    </svg>
  )
}
function Fotocamera() {
  return (
    <svg width="80" height="62" viewBox="0 0 80 62" aria-hidden="true">
      <path d="M27 12 L31 5 Q33 2 37 2 H45 Q49 2 51 5 L55 12Z" fill="#1D4ED8" />
      <rect x="2" y="11" width="76" height="49" rx="12" fill="#2563eb" />
      <circle cx="41" cy="36" r="17" fill="#fff" /><circle cx="41" cy="36" r="12.5" fill="#BFDBFE" /><circle cx="41" cy="36" r="7" fill="#1D4ED8" />
      <rect x="62" y="19" width="8" height="5" rx="2.5" fill="#BFDBFE" />
    </svg>
  )
}
/** La 500 della home in tre foto stampate: dietro, davanti, di lato. */
function FotoStampate() {
  return (
    <div className="foto-stampe" aria-hidden="true">
      <span className="foto-stampa foto-stampa--dietro" />
      <span className="foto-stampa foto-stampa--davanti" />
      <span className="foto-stampa foto-stampa--lato" />
    </div>
  )
}

// L'anteprima di ogni foto si crea una volta sola: rifarla a ogni disegno
// della pagina (e mentre si trascina succede spesso) la farebbe lampeggiare
const anteprime = new WeakMap<File, string>()
function anteprima(f: File) {
  let url = anteprime.get(f)
  if (!url) anteprime.set(f, url = URL.createObjectURL(f))
  return url
}

// Windows non sempre riconosce le foto dell'iPhone (HEIC): si guarda anche il nome
const eFoto = (f: File) => f.type.startsWith('image/') || /\.(heic|heif)$/i.test(f.name)
const portaFile = (e: { dataTransfer: DataTransfer | null }) => !!e.dataTransfer?.types.includes('Files')

export function StepFoto({ foto, onAggiungi, onRimuovi, onContinua, tipo, tipoAltro, minime = 0, perChi = 'il demolitore' }: {
  foto: File[]
  onAggiungi: (nuove: File[]) => void
  onRimuovi: (indice: number) => void
  onContinua: () => void
  tipo: TipoMezzo | null
  tipoAltro?: string
  minime?: number            // es. 4 → senza non si continua
  perChi?: string            // chi guarda le foto, per i testi
}) {
  const refCamera = useRef<HTMLInputElement>(null)
  const refGalleria = useRef<HTMLInputElement>(null)
  const [trascina, setTrascina] = useState(false)
  const [nonFoto, setNonFoto] = useState(false)
  const n = foto.length
  const ok = n >= CONSIGLIATE
  const mancano = Math.max(0, CONSIGLIATE - n)
  const bloccato = minime > 0 && n < minime
  // moto e ciclomotori non hanno l'abitacolo (25/12, Davide)
  const conAbitacolo = tipo !== 'motoveicolo' && tipo !== 'ciclomotore'

  // Una foto lasciata fuori dalla colonna aprirebbe il file al posto del modulo
  useEffect(() => {
    const ferma = (e: DragEvent) => { if (portaFile(e)) e.preventDefault() }
    window.addEventListener('dragover', ferma)
    window.addEventListener('drop', ferma)
    return () => { window.removeEventListener('dragover', ferma); window.removeEventListener('drop', ferma) }
  }, [])

  function apriCamera() { refCamera.current?.click() }
  function apriGalleria() { refGalleria.current?.click() }

  function aggiungi(files: File[]) {
    const buone = files.filter(eFoto)
    setNonFoto(buone.length < files.length)
    if (buone.length) onAggiungi(buone)
  }
  function presi(e: React.ChangeEvent<HTMLInputElement>) {
    if (e.target.files?.length) aggiungi(Array.from(e.target.files))
    e.target.value = ''
  }
  function lasciate(e: React.DragEvent) {
    if (!portaFile(e)) return
    e.preventDefault()
    setTrascina(false)
    aggiungi(Array.from(e.dataTransfer.files))
  }

  const testoBottone = bloccato
    ? 'Continua'
    : n === 0 ? 'Continua senza foto, le aggiungo dopo'
      : ok ? `Continua con ${n} foto` : `Continua comunque con ${n} foto`

  return (
    <div
      className={`passo-campi${trascina ? ' foto-trascina' : ''}`}
      onDragOver={e => { if (portaFile(e)) { e.preventDefault(); setTrascina(true) } }}
      onDragLeave={e => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setTrascina(false) }}
      onDrop={lasciate}
    >
      <input ref={refCamera} type="file" accept="image/*" capture="environment" multiple onChange={presi} className="hidden" />
      <input ref={refGalleria} type="file" accept="image/*" multiple onChange={presi} className="hidden" />

      {nonFoto && <ErrorBadge>Qui vanno solo le foto: gli altri file non sono stati aggiunti.</ErrorBadge>}

      {n === 0 ? (
        // su PC si clicca tutto il riquadro, sul telefono solo i due bottoni
        <div className="foto-invito" onClick={() => { if (window.matchMedia('(min-width: 640px)').matches) apriGalleria() }}>
          {tipo === 'autovettura' ? <FotoStampate /> : <MazzoFoto />}
          <div className="foto-invito-testo" onClick={e => { if ((e.target as Element).closest('button')) e.stopPropagation() }}>
            <h2>Aggiungi le foto {articoloDel(tipo, tipoAltro)}</h2>
            <p>Frontale, posteriore{conAbitacolo ? ', laterali e abitacolo' : ' e laterali'}. Non serve che siano perfette.{minime > 0 && ` Ne servono almeno ${minime}.`}</p>
            <div className="hidden sm:block">
              <button type="button" className="foto-azione" onClick={apriGalleria}><IconaGalleria colore="#fff" />Scegli le foto</button>
              <span className="foto-trascinale">{trascina ? 'lasciale qui' : 'oppure trascinale qui'}</span>
            </div>
            <div className="sm:hidden"><div className="passo-scelte">
              <button type="button" className="foto-azione" onClick={apriCamera}><IconaCamera colore="#fff" />Scatta una foto</button>
              <button type="button" className="foto-azione foto-azione--chiara" onClick={apriGalleria}><IconaGalleria />Scegli dalla galleria</button>
            </div></div>
          </div>
        </div>
      ) : (
        <div>
          <div className="flex items-center justify-between mb-2.5">
            <span className="text-[14px] font-bold text-gray-900">{n} {n === 1 ? 'foto caricata' : 'foto caricate'}</span>
            <span className="text-[12.5px] font-bold rounded-full px-2.5 py-1" style={{ background: ok ? '#DCF3E4' : '#EFF6FF', color: ok ? '#1F7A43' : '#1D4ED8' }}>{ok ? '✓ Pronte' : `consigliate ${CONSIGLIATE}`}</span>
          </div>
          <div className="grid grid-cols-3 gap-2.5">
            {foto.map((f, i) => (
              <div key={i} className="relative overflow-hidden" style={{ aspectRatio: '1', borderRadius: 14, background: '#E5E9F0', boxShadow: '0 2px 8px rgba(15,27,51,0.10)' }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={anteprima(f)} alt={`foto ${i + 1}`} className="w-full h-full object-cover" />
                <button type="button" onClick={() => onRimuovi(i)} aria-label="Rimuovi foto" className="absolute flex items-center justify-center transition-opacity hover:opacity-80" style={{ top: 6, right: 6, width: 24, height: 24, borderRadius: 999, background: 'rgba(255,255,255,0.92)', boxShadow: '0 1px 4px rgba(0,0,0,0.2)', border: 'none', cursor: 'pointer' }}>
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#0F172A" strokeWidth="2.6" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
                </button>
              </div>
            ))}
            {/* PC: la casella prende i posti che restano nella riga (3, 2 o 1) */}
            <button type="button" onClick={apriGalleria} className={`foto-casella foto-casella--${3 - n % 3}`}>
              <MazzoFoto />
              {trascina
                ? <b>Lascia qui le foto</b>
                : <span><b>Aggiungi altre foto</b><small>{n % 3 === 2 ? 'Clicca o trascina qui' : 'Trascinale qui, oppure clicca per sceglierle'}</small></span>}
            </button>
          </div>
          {/* telefono: i due tasti disegnati */}
          <div className="sm:hidden grid grid-cols-2 gap-2.5 mt-2.5">
            <button type="button" onClick={apriCamera} className="foto-casella"><Fotocamera /><b>Scatta un&apos;altra</b></button>
            <button type="button" onClick={apriGalleria} className="foto-casella"><MazzoFoto /><b>Dalla galleria</b></button>
          </div>

          {/* l'incoraggiamento con l'anello che si riempie */}
          <div className="flex items-center gap-2.5 mt-3" style={{ background: ok ? '#DCF3E4' : '#EFF6FF', border: `1.5px solid ${ok ? '#B7E4C7' : '#BFDBFE'}`, borderRadius: 14, padding: '11px 12px', fontSize: 13.5, color: ok ? '#1F7A43' : '#1E3A8A', lineHeight: 1.5 }}>
            <span className="flex items-center justify-center flex-shrink-0" style={{ width: 38, height: 38, borderRadius: 999, background: ok ? `conic-gradient(#16A34A 100%, #B7E4C7 0)` : `conic-gradient(#2563eb ${Math.min(n, CONSIGLIATE) * 25}%, #DBEAFE 0)` }}>
              <span className="flex items-center justify-center font-extrabold" style={{ width: 28, height: 28, borderRadius: 999, background: ok ? '#DCF3E4' : '#EFF6FF', fontSize: 12, color: ok ? '#1F7A43' : '#1D4ED8' }}>{ok ? n : `${n}/${CONSIGLIATE}`}</span>
            </span>
            <span>
              {ok
                ? <><strong>Perfetto!</strong> Un buon numero di foto. Puoi continuare o aggiungerne ancora.</>
                : <><strong>Ottimo inizio!</strong> Aggiungi almeno {mancano} {mancano === 1 ? 'altra foto' : 'altre foto'}: frontale, posteriore, laterali{conAbitacolo && ', abitacolo'}. Aiutano {perChi} a capire meglio.</>}
            </span>
          </div>
        </div>
      )}

      <PiedePasso>
        <button
          type="button"
          onClick={onContinua}
          className={`btn-pagina${bloccato ? ' btn-pagina--spento' : ''}`}
          style={!bloccato && !ok ? { background: '#fff', color: '#1D4ED8', border: '1.5px solid #BFDBFE', boxShadow: 'none' } : undefined}
        >
          {testoBottone}
        </button>
      </PiedePasso>
    </div>
  )
}
