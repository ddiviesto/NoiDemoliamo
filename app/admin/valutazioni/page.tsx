'use client'

// ============================================================
// VALUTAZIONI — la lista delle richieste "Voglio sapere quanto vale"
// ⭐ 18/09 (mockup A approvato da Davide): pagina GEMELLA di /admin.
// Stessa barra azzurra, stessa fila di pillole del flusso, stesse righe
// e stessa tendina sotto la riga con le stesse cinque schede in fila:
// Cronologia e Note · Cliente · Casistiche · Veicolo · Dove si trova.
// In più, a destra, la sesta scheda FISSA: "Proposta" (23/11, Davide,
// mockup dal vivo "proposta-in-fila"): c'è già quando la pratica cala,
// non si apre e non sposta niente. Vedi SchedaProposta.tsx.
// I dati passano da /api/admin-valutazioni (service role): la tabella
// veicoli_vendita è visibile solo al proprietario.
// ============================================================

import { useCallback, useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import AdminSidebar from '../_components/AdminSidebar'
import ChipFiltro from '../../components/ChipFiltro'
import SchedaProposta from './SchedaProposta'
import IconaVeicolo from '../../components/IconaVeicolo'
import VisoreDocumenti from '../../components/VisoreDocumenti'
import { TessereFlusso, TesseraFase } from '../../components/TessereFlusso'
import { nomeAlimentazione } from '@/types/pratica'
import { STATI_VALUTAZIONE, metaValutazione, NOMI_CASISTICHE, EVENTI_VALUTAZIONE, voceProposta, euro } from '@/lib/statiValutazione'
import { SezTendinaMod, PillCondizioni, NotaClienteVeicolo, FERMO_LABEL, etichettaTarghe, etichettaCambio, indirizzoRitiroCompleto } from '../_components/PezziTendina'
import { VoceCronologia, DettaglioVoce, CampoNota, PillolaCronologia, ICONA_NOTA, PILLOLA_NOTA_PRIVATA } from '../_components/VoceCronologia'

const ADMIN_EMAIL = 'ddiviesto@gmail.com'

interface Foto { url: string; posizione: string | null }
interface Richiesta {
  id: string
  stato: string
  tipo_mezzo: string | null
  tipo_mezzo_altro: string | null
  marca: string | null
  modello: string | null
  anno: number | null
  km: number | null
  tipo_cambio: string | null
  alimentazione: string | null
  incidentato: boolean | null
  va_in_moto: boolean | null
  marciante: boolean | null
  parti_mancanti: boolean | null
  note_veicolo: string | null
  indirizzo: string | null
  comune: string | null
  provincia: string | null
  cap: string | null
  targa: string | null
  targhe_presenti: boolean | null
  codice_fiscale: string | null
  intestazione: string | null
  casistica: string | null
  fermo_amministrativo: string | null
  nome_richiedente: string | null
  telefono: string | null
  email?: string | null
  // ⭐ 22/11: quanto vorrebbe ricavare il cliente (o "fatemi voi la valutazione")
  cifra_richiesta?: number | null
  chiede_valutazione?: boolean | null
  offerta_tipo: string | null
  offerta_importo: number | null
  offerta_messaggio: string | null
  offerta_inviata_il: string | null
  risposta_cliente: string | null
  risposta_il: string | null
  pratica_id: string | null
  note_admin: string | null
  creato_il: string
  aggiornato_il?: string | null
  foto: Foto[]
}

export default function Valutazioni() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [richieste, setRichieste] = useState<Richiesta[]>([])
  // ⭐ 21/11: i messaggi pronti ritoccati e salvati da Davide (chiave → testo)
  const [testiSalvati, setTestiSalvati] = useState<Record<string, string>>({})
  const [filtro, setFiltro] = useState<string>('tutte')
  const [ricerca, setRicerca] = useState('')
  const [selId, setSelId] = useState<string | null>(null)
  const [hoverId, setHoverId] = useState<string | null>(null)
  // ⭐ 07/11 ("super fluido", Davide): la tendina resta montata finché si
  // riavvolge (320 ms), così la chiusura è morbida come l'apertura
  const [renderId, setRenderId] = useState<string | null>(null)
  function chiudi() {
    const id = selId
    setSelId(null)
    if (id) setTimeout(() => setRenderId(r => (r === id ? null : r)), 320)
  }
  function apriChiudi(id: string) {
    if (selId === id) chiudi()
    else { setRenderId(id); setSelId(id) }
  }
  const [errore, setErrore] = useState<string | null>(null)

  const chiama = useCallback(async (body: Record<string, unknown>) => {
    const { data: { session } } = await supabase.auth.getSession()
    const res = await fetch('/api/admin-valutazioni', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${session?.access_token}` },
      body: JSON.stringify(body),
    })
    const json = await res.json()
    if (!res.ok) throw new Error(json.error || 'Errore')
    return json
  }, [])

  const ricarica = useCallback(async () => {
    try {
      const json = await chiama({ azione: 'lista' })
      setRichieste(json.richieste || [])
      setTestiSalvati(json.messaggi || {})
    } catch (e) {
      setErrore(e instanceof Error ? e.message : 'Errore di caricamento')
    }
  }, [chiama])

  useEffect(() => {
    async function avvia() {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session || session.user.email !== ADMIN_EMAIL) { router.push('/login'); return }
      await ricarica()
      setLoading(false)
    }
    avvia()
  }, [router, ricarica])

  // Esc chiude la tendina, come nelle pratiche
  useEffect(() => {
    function onKey(e: KeyboardEvent) { if (e.key === 'Escape') chiudi() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const conta = (stato: string) => richieste.filter(r => r.stato === stato).length
  const q = ricerca.trim().toLowerCase()
  const visibili = richieste
    .filter(r => filtro === 'tutte' || r.stato === filtro)
    .filter(r => !q || [r.targa, r.marca, r.modello, r.nome_richiedente, r.comune, r.telefono].some(v => (v || '').toLowerCase().includes(q)))

  function cambiaFiltro(f: string) { setFiltro(prev => prev === f ? 'tutte' : f); chiudi() }

  if (loading) {
    return (
      <main className="h-screen overflow-hidden flex" style={{ background: '#ECEEF2' }}>
        <AdminSidebar attivo="valutazioni" />
        <div className="flex-1 min-w-0 flex items-center justify-center">
          <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
        </div>
      </main>
    )
  }

  return (
    <main className="h-screen overflow-hidden flex" style={{ background: '#ECEEF2' }}>
      <AdminSidebar attivo="valutazioni" />

      <div className="flex-1 min-w-0 flex flex-col">
        {/* TOP BAR azzurra, gemella di "Pratiche" */}
        <div className="border-b px-6 py-3 flex items-center gap-4" style={{ background: '#EFF6FF', borderColor: '#DBEAFE' }}>
          <div>
            <h1 className="text-lg font-bold text-gray-900 leading-none">Valutazioni</h1>
            <p className="text-xs text-gray-500 mt-1">{richieste.length} totali · {conta('da_valutare')} da valutare</p>
          </div>
          <div className="ml-auto">
            <div className="flex items-center gap-2 rounded-full border px-3.5 py-2 w-[210px] focus-within:w-[300px] bg-white border-[#DBEAFE] focus-within:border-blue-300 focus-within:shadow-[0_0_0_3px_rgba(37,99,235,0.10)] transition-all duration-300">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#6B7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="flex-shrink-0"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></svg>
              <input value={ricerca} onChange={e => setRicerca(e.target.value)} placeholder="Cerca…" className="flex-1 min-w-0 bg-transparent outline-none text-sm text-gray-900 placeholder:text-gray-400" />
              {ricerca && <button onClick={() => setRicerca('')} className="text-gray-400 hover:text-gray-600 text-sm flex-shrink-0">×</button>}
            </div>
          </div>
        </div>

        <div className="px-6 pt-6 flex-1 min-h-0 flex flex-col">
          {/* FLUSSO: le stesse tessere del flusso pratiche (⭐ 07/11, Davide:
              "come in demolizione"): tre fasi in fila con le frecce, poi
              Rifiutata e Chiusa senza freccia. Parole e ordine invariati. */}
          <div className="text-[12px] font-bold text-gray-500 uppercase tracking-wider mb-2">Flusso valutazioni</div>
          <TessereFlusso colonne={5} filtroAttivo={filtro !== 'tutte'}>
            {STATI_VALUTAZIONE.map((s, i, tutti) => (
              <TesseraFase
                key={s.chiave}
                nome={s.label}
                valore={conta(s.chiave)}
                attivo={filtro === s.chiave}
                freccia={s.inFila && !!tutti[i + 1]?.inFila}
                chiusa={s.chiave === 'passata_demolizione'}
                grigia={s.chiave === 'chiusa'}
                rossa={s.chiave === 'rifiutata'}
                onClick={() => cambiaFiltro(s.chiave)}
              />
            ))}
          </TessereFlusso>

          {/* FILTRI RAPIDI, come nelle pratiche (⭐ 07/11, mockup B) */}
          <div className="flex gap-1.5 mb-3 flex-wrap text-xs">
            <ChipFiltro attivo={filtro === 'tutte'} onClick={() => setFiltro('tutte')}>Tutte {richieste.filter(r => r.stato !== 'chiusa').length}</ChipFiltro>
            <ChipFiltro attivo={filtro === 'chiusa'} onClick={() => cambiaFiltro('chiusa')}>Chiuse {conta('chiusa')}</ChipFiltro>
          </div>

          {errore && <div className="mb-3 text-sm rounded-xl p-3" style={{ background: '#FEF6F6', border: '1.5px solid #F3C8C8', color: '#9B1C1C' }}>{errore}</div>}

          <div className="overflow-auto flex-1 min-h-0 pb-6">
            {visibili.length === 0 ? (
              <div className="card-admin px-4 py-10 text-center text-sm text-gray-500">Nessuna richiesta in questa vista.</div>
            ) : (
              <div className="flex flex-col gap-2.5">
                {visibili.map(r => {
                  const m = metaValutazione(r.stato)
                  const aperta = r.id === selId
                  const evidenzia = aperta || hoverId === r.id
                  return (
                    <div key={r.id} style={{ border: `2px solid ${aperta ? '#2563EB' : 'transparent'}`, borderRadius: 16, background: aperta ? '#F7F8FB' : 'transparent', boxShadow: aperta ? '0 4px 16px rgba(37,99,235,0.16)' : 'none', transition: 'all .28s ease' }}>
                      {/* LA RIGA (testata quando è aperta) */}
                      <div
                        onClick={() => apriChiudi(r.id)}
                        onMouseEnter={() => setHoverId(r.id)}
                        onMouseLeave={() => setHoverId(null)}
                        className={`cursor-pointer transition-all ${aperta ? '' : 'hover:!bg-[#EFF6FF] hover:!border-[#BFDBFE] hover:shadow-[0_2px_8px_rgba(37,99,235,0.10)] hover:-translate-y-[1px]'}`}
                        style={{ background: aperta ? '#EFF6FF' : '#fff', border: `1.5px solid ${aperta ? 'transparent' : '#E5E7EB'}`, borderRadius: aperta ? '13px 13px 0 0' : 14, padding: '13px 16px', display: 'flex', alignItems: 'center', gap: 14, boxShadow: aperta ? 'none' : '0 1px 3px rgba(16,24,40,0.07)', opacity: (r.stato === 'chiusa' || r.stato === 'rifiutata') && !aperta ? 0.82 : 1 }}
                      >
                        {/* ⭐ 19/11 (Davide): sempre l'icona del MEZZO, come nelle pratiche (prima, se passata a demolizione, c'era una spunta verde: lo stato lo dice già la pillola) */}
                        <div style={{ width: 46, height: 46, borderRadius: 12, background: '#DBEAFE', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                          <IconaVeicolo tipo={r.tipo_mezzo} />
                        </div>

                        {/* Veicolo */}
                        <div style={{ flex: 1.6, minWidth: 0 }}>
                          <div className="text-[15px] font-bold truncate" style={{ color: '#111827' }}>
                            {r.targa || 'Targa mancante'}{r.marca && ` · ${r.marca} ${r.modello || ''}`}{r.anno ? ` · ${r.anno}` : ''}{r.km != null ? ` · ${Number(r.km).toLocaleString('it-IT')} km` : ''}
                          </div>
                          <div className="text-[13.5px] truncate" style={{ color: '#4B5563', marginTop: 2 }}>
                            {/* ⭐ 19/11 (Davide): come nelle pratiche, il comune; se manca, il tipo di mezzo */}
                            {r.comune ? `${r.comune}${r.provincia ? ` (${r.provincia})` : ''}` : (r.tipo_mezzo_altro || r.tipo_mezzo || '—')}
                          </div>
                        </div>

                        {/* Cliente: sotto il nome la casistica, come nelle pratiche (targhe e fermo stanno nella scheda Casistiche) */}
                        <div style={{ flex: 1.3, minWidth: 0, borderLeft: '1px solid #EEF1F5', paddingLeft: 14 }}>
                          <div className="text-[13.5px] font-semibold text-gray-900 truncate">{r.nome_richiedente || '—'}</div>
                          <div className="text-[13.5px] truncate" style={{ color: '#4B5563', marginTop: 2 }}>
                            {r.casistica ? (NOMI_CASISTICHE[r.casistica] || r.casistica) : (r.tipo_mezzo || '—')}
                          </div>
                        </div>

                        {/* Stato: SOLO la pillola, come nelle pratiche (⭐ 19/11, Davide: via "accettata il…"
                            e "Apri la pratica", così spazi e misure sono quelli della lista pratiche).
                            Quello che è successo si legge nella Cronologia. */}
                        <div style={{ flex: 1.4, minWidth: 0, borderLeft: '1px solid #EEF1F5', paddingLeft: 14 }}>
                          <span className="inline-block text-[12.5px] font-bold rounded-full transition-colors" style={{ background: evidenzia && m.chiave !== 'rifiutata' ? '#fff' : m.bg, color: m.text, border: `1px solid ${evidenzia && m.chiave !== 'rifiutata' ? `${m.text}55` : 'transparent'}`, padding: '3px 11px' }}>{m.label}</span>
                        </div>

                        {/* ⭐ 19/11 (Davide): la pillola dello stato sta a destra come nelle pratiche;
                            la colonna con "Demolizione gratuita" è tolta, l'offerta la dice già il riquadro */}

                        {/* RIQUADRO A DESTRA, come nelle pratiche (⭐ 07/11, mockup B):
                            prima della risposta i giorni, dopo la cifra offerta */}
                        <MetricaValutazione r={r} />
                      </div>

                      {/* LA TENDINA: si srotola e si riavvolge morbida (grid 0fr↔1fr, come le pratiche) */}
                      <div style={{ display: 'grid', gridTemplateRows: aperta ? '1fr' : '0fr', transition: 'grid-template-rows .28s ease' }}>
                        <div style={{ overflow: 'hidden' }}>
                          {(aperta || r.id === renderId) && (
                            <Tendina r={r} chiama={chiama} ricarica={ricarica} testiSalvati={testiSalvati} />
                          )}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  )
}

// ============================================================
// LA TENDINA: cinque schede in fila
// ============================================================

// Il riquadro a destra della riga (⭐ 07/11, mockup B): giorni da quando è
// arrivata finché non rispondi, poi la cifra proposta (o "Demolizione
// Gratuita" su due righe); rifiutate e chiuse: spazio vuoto come
// le pratiche chiuse, così le righe restano allineate
function giorniDa(iso: string): number { return Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 86400000)) }

// ⭐ 20/11 (Davide): larghezza FISSA, uguale in tutti gli stati. Prima si allargava
// col testo ("da valutare" più largo di "offerta") e spostava le colonne della riga:
// le pillole dello stato non erano in colonna.
function MetricaValutazione({ r }: { r: Richiesta }) {
  const giorni = giorniDa(r.creato_il)
  if (r.stato === 'da_valutare') {
    const tardi = giorni >= 2
    return (
      <div style={{ flexShrink: 0, textAlign: 'center', background: tardi ? '#FCEBEB' : '#F3F5F9', borderRadius: 10, padding: '6px 8px', width: 96, boxSizing: 'border-box' }}>
        <div className="text-[14px] font-bold" style={{ color: tardi ? '#A32D2D' : '#374151' }}>{giorni}g</div>
        <div className="text-[11.5px] font-semibold uppercase" style={{ color: tardi ? '#A32D2D' : '#6B7280' }}>da valutare</div>
      </div>
    )
  }
  if (r.stato === 'risposta_inviata' || r.stato === 'passata_demolizione') {
    // ⭐ 22/11 (Davide, mockup "riquadro-gratis", scelte 1 e B): niente più
    // "Gratis / offerta". Con una cifra: il numero e sotto "proposta" (la parola
    // che usiamo ovunque). Con la Demolizione Gratuita si legge il nome dall'alto
    // in basso: "demolizione" piccolo sopra e "Gratuita" sotto, più piccola e meno
    // grassa dei numeri, perché non deve spiccare come loro.
    const conCifra = r.offerta_tipo === 'acquisto' && !!r.offerta_importo
    return (
      <div style={{ flexShrink: 0, textAlign: 'center', background: '#EFF6FF', borderRadius: 10, padding: '6px 8px', width: 96, boxSizing: 'border-box' }}>
        {conCifra ? (
          <>
            <div className="text-[14px] font-bold" style={{ color: '#1D4ED8' }}>{euro(r.offerta_importo)}</div>
            <div className="text-[11.5px] font-semibold uppercase" style={{ color: '#1D4ED8' }}>proposta</div>
          </>
        ) : (
          <>
            <div className="text-[11.5px] font-semibold uppercase" style={{ color: '#1D4ED8' }}>demolizione</div>
            <div className="text-[13.5px] font-semibold" style={{ color: '#1D4ED8' }}>Gratuita</div>
          </>
        )}
      </div>
    )
  }
  return <div style={{ flexShrink: 0, width: 96 }} />
}

function Tendina({ r, chiama, ricarica, testiSalvati }: { r: Richiesta; chiama: (b: Record<string, unknown>) => Promise<unknown>; ricarica: () => Promise<void>; testiSalvati: Record<string, string> }) {
  // ⭐ 19/11 (Davide): le foto si aprono dalla pillola "Documenti e Foto",
  // nel visore, come nelle pratiche (il riquadro "Foto" nella fila è tolto)
  const [triggerDoc, setTriggerDoc] = useState(0)
  const [docAperti, setDocAperti] = useState(false)
  const nFoto = r.foto.length
  // ⭐ 23/11 (Davide, mockup dal vivo "proposta-in-fila", scelta la A): la
  // proposta al cliente NON si apre più da pillole nella fila delle azioni.
  // È la sesta scheda fissa della fila, "Proposta", a destra di "Dove si
  // trova": c'è in tutti i momenti della richiesta e non sposta niente.
  return (
    <>
    {/* FILA AZIONI: seconda riga della testata azzurra, come nelle pratiche:
        Documenti e Foto. Chat ed Elimina arrivano dopo. */}
    <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', background: '#EFF6FF', padding: '0 16px 12px' }}>
      <button
        onClick={() => { if (nFoto > 0) setTriggerDoc(x => x + 1) }}
        disabled={nFoto === 0}
        title={nFoto === 0 ? 'Il cliente non ha caricato foto' : undefined}
        className={`flex items-center gap-1.5 transition-all ${nFoto > 0 ? 'hover:bg-blue-100' : ''}`}
        style={{ position: 'relative', background: docAperti ? '#DBEAFE' : '#fff', border: '1.5px solid #BFDBFE', color: '#1D4ED8', fontSize: 12.5, fontWeight: 700, borderRadius: 999, padding: '6px 12px', whiteSpace: 'nowrap', cursor: nFoto > 0 ? 'pointer' : 'default', opacity: nFoto > 0 ? 1 : 0.6 }}
      >
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /></svg>
        Documenti e Foto
        <span style={{ background: '#EFF6FF', borderRadius: 999, fontSize: 11.5, padding: '1px 7px' }}>{nFoto}</span>
      </button>
    </div>
    <VisoreDocumenti
      apriTrigger={triggerDoc}
      documenti={[]}
      foto={r.foto.map(x => x.url)}
      targa={r.targa}
      veicolo={[[r.marca, r.modello].filter(Boolean).join(' '), r.anno].filter(Boolean).join(' · ') || null}
      cliente={r.nome_richiedente}
      onStatoAperto={setDocAperti}
    />
    {/* le cinque schede e la Proposta, la sesta della fila, alta quanto loro */}
    <div style={{ padding: '14px 14px 16px' }}>
      <div style={{ display: 'flex', gap: 10, alignItems: 'stretch', flexWrap: 'wrap' }}>
        <SchedaNote key={r.id} r={r} />

        {/* ⭐ 19/11 (Davide, mockup "dati-due-liste"): I DATI NEGLI STESSI POSTI
            della tendina delle pratiche, con le stesse schede (SezTendinaMod),
            gli stessi nomi dei campi e lo stesso ordine: Cliente · Casistiche ·
            Veicolo · Dove si trova. Mancano solo i dati che il cliente dice
            dopo, completando la pratica (libretto, certificato di proprietà,
            delegato, spazio per il carro). Per ora in sola lettura. */}
        <SezTendinaMod soloLettura titolo="Cliente" righe={[
          { k: 'Nome', vista: r.nome_richiedente || '—' },
          { k: 'Telefono', vista: r.telefono || '—' },
          { k: r.casistica === 'societa' || r.casistica === 'societa_fallita' ? 'P.IVA' : 'CF', vista: r.codice_fiscale || '—' },
          { k: 'Email', vista: r.email || '—' },
        ]} />

        <SezTendinaMod soloLettura titolo="Casistiche" righe={[
          { k: 'Casistica', vista: r.casistica ? (NOMI_CASISTICHE[r.casistica] || r.casistica) : '—' },
          { k: 'Fermo Amministrativo', vista: r.fermo_amministrativo ? (FERMO_LABEL[r.fermo_amministrativo] || r.fermo_amministrativo) : '—', pillola: true },
          { k: 'Targhe', vista: etichettaTarghe(r.targhe_presenti), pillola: true },
        ]} />

        <SezTendinaMod soloLettura titolo="Veicolo" righe={[
          { k: 'Targa', vista: r.targa || '—' },
          { k: 'Marca', vista: r.marca || '—' },
          { k: 'Modello', vista: r.modello || '—' },
          { k: 'Anno', vista: r.anno ? String(r.anno) : '—' },
          { k: 'Km', vista: r.km ? Number(r.km).toLocaleString('it-IT') : '—' },
          { k: 'Cambio', vista: etichettaCambio(r.tipo_cambio) },
          { k: 'Alimentazione', vista: nomeAlimentazione(r.alimentazione) },
        ]} extra={
          <>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 3, paddingTop: 5 }}>
              <PillCondizioni v={r} />
            </div>
            <NotaClienteVeicolo testo={r.note_veicolo} />
          </>
        } />

        <SezTendinaMod soloLettura titolo="Dove si trova" righe={[
          { k: 'Indirizzo', vista: indirizzoRitiroCompleto({ indirizzo_ritiro: r.indirizzo, comune_ritiro: r.comune, provincia_ritiro: r.provincia, cap_ritiro: r.cap }) || '—', multiriga: true },
        ]} />

        <SchedaProposta r={r} chiama={chiama} ricarica={ricarica} testiSalvati={testiSalvati} />
      </div>
    </div>
    </>
  )
}

// ⭐ 19/11 (Davide): la scheda "Cronologia e Note" si vede UGUALE a quella delle
// pratiche di demolizione, perché è fatta con gli stessi pezzi (VoceCronologia):
// giorno e ora a sinistra, pillola, dettaglio sotto, e in fondo il campo per
// le note private (tante, ognuna con la sua data; prima era una nota sola con
// la matita). Gli eventi si ricavano dalle date della richiesta; le note stanno
// in `pratiche_note` con `veicolo_vendita_id` (SQL del 19/11).
interface NotaValutazione { id: string; testo: string; creato_il: string }

function SchedaNote({ r }: { r: Richiesta }) {
  const [note, setNote] = useState<NotaValutazione[]>([])
  const [sqlMancante, setSqlMancante] = useState(false)
  const [nuova, setNuova] = useState('')
  const [salvando, setSalvando] = useState(false)
  const [errore, setErrore] = useState('')

  useEffect(() => {
    let vivo = true
    supabase.from('pratiche_note').select('id, testo, creato_il').eq('veicolo_vendita_id', r.id).order('creato_il', { ascending: false })
      .then(({ data, error }) => {
        if (!vivo) return
        if (error) setSqlMancante(true)
        else { setSqlMancante(false); setNote((data as NotaValutazione[]) || []) }
      })
    return () => { vivo = false }
  }, [r.id])

  async function aggiungi() {
    const testo = nuova.trim()
    if (!testo) return
    setSalvando(true)
    setErrore('')
    const { data, error } = await supabase.from('pratiche_note').insert({ veicolo_vendita_id: r.id, testo }).select('id, testo, creato_il').single()
    if (!error && data) { setNote(prev => [data as NotaValutazione, ...prev]); setNuova('') }
    else setErrore('Nota non salvata. Riprova.')
    setSalvando(false)
  }

  // tutto in una lista sola, dal più recente; le voci senza data stanno in cima
  // ⭐ 19/11 (Davide): la storia della richiesta, con le pillole di
  // lib/statiValutazione. La frase sotto c'è SOLO dove aggiunge qualcosa: nella
  // proposta di una cifra (quanto, e le due righe scritte al cliente) e nelle
  // note. Le altre pillole dicono già cosa è successo, compresa "Proposta
  // demolizione gratuita" (20/11, Davide: sotto non ci va niente).
  const voci: { chiave: string; quando: string | null; pillola: PillolaCronologia; icona?: React.ReactNode; righe?: string[] }[] =
    note.map(n => ({ chiave: n.id, quando: n.creato_il, pillola: PILLOLA_NOTA_PRIVATA, icona: ICONA_NOTA, righe: [n.testo] }))
  // la nota unica di prima (finché l'SQL del 19/11 non la sposta tra le note)
  if (r.note_admin && r.note_admin.trim()) voci.push({ chiave: 'nota-di-prima', quando: null, pillola: PILLOLA_NOTA_PRIVATA, icona: ICONA_NOTA, righe: [r.note_admin] })
  if (r.offerta_inviata_il) {
    const proposta = voceProposta(r.offerta_tipo, r.offerta_importo)
    const righe = proposta.demolizione ? [] : [proposta.frase]
    if (!proposta.demolizione && r.offerta_messaggio) righe.push(`Scritto al cliente: “${r.offerta_messaggio}”`)
    voci.push({ chiave: 'risposta', quando: r.offerta_inviata_il, pillola: proposta.pillola, righe: righe.length ? righe : undefined })
  }
  if (r.risposta_il) voci.push({ chiave: 'cliente', quando: r.risposta_il, pillola: r.risposta_cliente === 'accettata' ? EVENTI_VALUTAZIONE.val_accettata : EVENTI_VALUTAZIONE.val_rifiutata })
  if (r.stato === 'passata_demolizione') voci.push({ chiave: 'passata', quando: r.aggiornato_il || null, pillola: EVENTI_VALUTAZIONE.val_passata })
  if (r.stato === 'chiusa') voci.push({ chiave: 'chiusa', quando: r.aggiornato_il || null, pillola: EVENTI_VALUTAZIONE.val_chiusa })
  // ⭐ 19/11 (Davide): si legge COME UNA CHAT, la prima cosa in alto e l'ultima in
  // basso, sopra il campo della nota (le voci senza data vanno in fondo); il
  // riquadro scende da solo sull'ultima, come nella cronologia delle pratiche
  voci.sort((x, y) => {
    if (!x.quando && !y.quando) return 0
    if (!x.quando) return 1
    if (!y.quando) return -1
    return new Date(x.quando).getTime() - new Date(y.quando).getTime()
  })
  const fondoRef = useRef<HTMLDivElement>(null)
  const quanteVoci = voci.length
  useEffect(() => {
    const el = fondoRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [quanteVoci])

  return (
    <div style={{ flex: 1.25, minWidth: 250, background: '#fff', border: '1.5px solid #E5E7EB', borderRadius: 12, padding: '11px 13px', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 4 }}>
        <span style={{ width: 3, height: 13, background: '#2563eb', borderRadius: 2, flexShrink: 0 }} />
        <span style={{ fontSize: 13, fontWeight: 700, color: '#0F1B33' }}>Cronologia e Note</span>
      </div>
      <div className="mt-2">
        <div ref={fondoRef} className="overflow-y-auto" style={{ maxHeight: 150, overscrollBehavior: 'contain' }}>
          {/* la prima voce: la stessa pillola che la pratica mostra in cima alla sua storia */}
          <VoceCronologia quando={r.creato_il} pillola={EVENTI_VALUTAZIONE.val_arrivata} ultima={voci.length === 0} />
          {voci.map((v, i) => (
            <VoceCronologia key={v.chiave} quando={v.quando} pillola={v.pillola} icona={v.icona} ultima={i === voci.length - 1}>
              {v.righe && v.righe.length > 0 && <DettaglioVoce>{v.righe.map((riga, n) => <span key={n} style={{ display: 'block' }}>{riga}</span>)}</DettaglioVoce>}
            </VoceCronologia>
          ))}
        </div>
        {sqlMancante ? (
          <p className="text-xs mt-2" style={{ color: '#854F0B', background: '#FDF7EA', border: '1px solid #F0DFB8', borderRadius: 10, padding: '8px 12px' }}>
            Per scrivere le note esegui su Supabase l&apos;SQL <b>docs/sql/2026-11-19-note-valutazioni.sql</b>
          </p>
        ) : (
          <CampoNota valore={nuova} onValore={setNuova} onInvia={aggiungi} occupato={salvando} placeholder="Scrivi una nota privata…" />
        )}
        {errore && <p className="text-[12.5px] mt-1.5" style={{ color: '#A32D2D' }}>{errore}</p>}
      </div>
    </div>
  )
}
