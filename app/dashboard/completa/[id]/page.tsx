'use client'

// ============================================================
// "COMPLETA LA PRATICA" (flusso D, pezzo 3 — 03/10)
// Dopo che il cliente ha accettato la proposta, le domande che la
// valutazione non aveva fatto: spazio per il carro attrezzi · chi
// consegna (solo dove la delega è ammessa) · libretto · certificato di
// proprietà (non per targhe straniere). Alla fine la richiesta diventa
// una pratica di demolizione (/api/valutazione-completa) e si atterra
// sulla pagina della pratica, pronta per i documenti.
// Stessa veste e stessi testi dei passi del flusso /inizia.
// ============================================================

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { GuscioFlusso } from '../../../inizia/steps/GuscioFlusso'
import { CampoModulo, ErrorBadge, InfoBadge, PiedePasso, SceltaPillola, SceltaRiga, classeCampo } from '../../../inizia/steps/PezziFlusso'
import { FiguraRisposta } from '../../../inizia/steps/FigureRisposte'
import { Casistica, CdcStato, ConsegnaMezzo, LibrettoStato, SpazioCarroAttrezzi, TipoMezzo, delegaAmmessa } from '../../../../types/pratica'
import { articolo, articoloDel, nomeVeicolo } from '@/lib/nomiVeicolo'
import { euro } from '@/lib/statiValutazione'

type Passo = 'spazio' | 'consegna' | 'libretto' | 'cdc'

interface Richiesta {
  id: string
  stato: string
  risposta_cliente: string | null
  pratica_id: string | null
  tipo_mezzo: string | null
  tipo_mezzo_altro: string | null
  targa: string | null
  indirizzo: string | null
  casistica: string | null
  offerta_tipo: string | null
  offerta_importo: number | null
}

const ETICHETTE: Record<Passo, string> = { spazio: 'Spazio carro attrezzi', consegna: 'Chi consegna', libretto: 'Libretto', cdc: 'Certificato di proprietà' }

export default function CompletaPratica() {
  const router = useRouter()
  const { id } = useParams<{ id: string }>()
  const [r, setR] = useState<Richiesta | null>(null)
  const [caricamento, setCaricamento] = useState(true)
  const [idx, setIdx] = useState(0)
  const [errore, setErrore] = useState('')
  const [invio, setInvio] = useState(false)

  const [spazio, setSpazio] = useState<SpazioCarroAttrezzi | null>(null)
  const [spazioNote, setSpazioNote] = useState('')
  const [consegna, setConsegna] = useState<ConsegnaMezzo | null>(null)
  const [delegatoNome, setDelegatoNome] = useState('')
  const [delegatoTelefono, setDelegatoTelefono] = useState('')
  const [libretto, setLibretto] = useState<LibrettoStato | null>(null)
  const [cdc, setCdc] = useState<CdcStato | null>(null)

  useEffect(() => {
    async function carica() {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) { router.push('/login'); return }
      const { data } = await supabase.from('veicoli_vendita')
        .select('id, stato, risposta_cliente, pratica_id, tipo_mezzo, tipo_mezzo_altro, targa, indirizzo, casistica, offerta_tipo, offerta_importo')
        .eq('id', id).single()
      if (!data) { router.push('/dashboard'); return }
      // Già diventata pratica: dritto alla pratica
      if (data.pratica_id) { router.push(`/dashboard/${data.pratica_id}`); return }
      // Non ha ancora accettato: torna alla card
      if (data.stato !== 'risposta_inviata' || data.risposta_cliente !== 'accettata') { router.push('/dashboard'); return }
      setR(data)
      setCaricamento(false)
    }
    carica()
  }, [id, router])

  const casistica = (r?.casistica || null) as Casistica | null
  const tipo = (r?.tipo_mezzo || null) as TipoMezzo | null
  const tipoAltro = r?.tipo_mezzo_altro || ''
  const passi: Passo[] = ['spazio']
  if (delegaAmmessa(casistica)) passi.push('consegna')
  passi.push('libretto')
  if (casistica !== 'targhe_straniere') passi.push('cdc')
  const passo = passi[Math.min(idx, passi.length - 1)]
  const ultimo = idx === passi.length - 1

  function meta(p: Passo): { banner: string; titolo: string; sotto: string } {
    switch (p) {
      case 'spazio': return { banner: 'Spazio carro attrezzi', titolo: 'Il demolitore può *arrivare col carro attrezzi*?', sotto: `Pensa al punto esatto dove si trova ${articolo(tipo, tipoAltro)}${r?.indirizzo ? `: ${r.indirizzo}` : ''}.` }
      case 'consegna': return { banner: 'Consegna del mezzo', titolo: `Chi *consegnerà* ${articolo(tipo, tipoAltro)} al demolitore?`, sotto: 'La persona presente al ritiro che firma la consegna.' }
      case 'libretto': return { banner: 'Libretto di circolazione', titolo: `Hai il *libretto di circolazione* ${articoloDel(tipo, tipoAltro)}?`, sotto: "Il libretto originale va consegnato al demolitore al momento del ritiro. Così riceverai il primo documento per bloccare o spostare l'assicurazione." }
      case 'cdc': return { banner: 'Certificato di proprietà', titolo: 'Hai il *Certificato di Proprietà*?', sotto: 'È il documento che dimostra chi è il proprietario del mezzo.' }
    }
  }
  const m = meta(passo)

  function indietro() {
    setErrore('')
    if (idx === 0) router.push('/dashboard')
    else { setIdx(idx - 1); window.scrollTo({ top: 0 }) }
  }

  function valido(): string | null {
    if (passo === 'spazio' && !spazio) return "Seleziona un'opzione per lo spazio carro attrezzi."
    if (passo === 'consegna') {
      if (!consegna) return 'Seleziona chi consegnerà il mezzo per continuare.'
      if (consegna === 'delegato' && (!delegatoNome.trim() || !delegatoTelefono.trim())) return 'Scrivi nome e telefono del delegato.'
    }
    if (passo === 'libretto' && !libretto) return "Seleziona un'opzione per continuare."
    if (passo === 'cdc' && !cdc) return "Seleziona un'opzione per continuare."
    return null
  }

  async function avanti() {
    const e = valido()
    if (e) { setErrore(e); return }
    setErrore('')
    if (!ultimo) { setIdx(idx + 1); window.scrollTo({ top: 0 }); return }

    setInvio(true)
    try {
      const { data: { session } } = await supabase.auth.getSession()
      const res = await fetch('/api/valutazione-completa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${session?.access_token}` },
        body: JSON.stringify({
          id, spazio_carro_attrezzi: spazio, spazio_carro_attrezzi_note: spazioNote,
          consegna, delegato_nome: delegatoNome, delegato_telefono: delegatoTelefono,
          libretto, cdc,
        }),
      })
      const json = await res.json()
      if (res.status === 409 && json.pratica_id) { router.push(`/dashboard/${json.pratica_id}`); return }
      if (!res.ok) throw new Error(json.error || 'Errore')
      router.push(`/dashboard/${json.pratica_id}`)
    } catch (e) {
      setErrore(e instanceof Error ? e.message : 'Non siamo riusciti a creare la pratica. Riprova tra un attimo.')
      setInvio(false)
    }
  }

  if (caricamento || !r) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-white sm:bg-[linear-gradient(135deg,#e0e7ff_0%,#ddd6fe_100%)]">
        <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </main>
    )
  }

  const cifra = r.offerta_tipo === 'acquisto' && r.offerta_importo != null ? euro(r.offerta_importo) : 'Demolizione Gratuita'

  return (
    <GuscioFlusso
      servizio="Completa la pratica"
      mezzo={`${nomeVeicolo(tipo, tipoAltro)}${r.targa ? ` · ${r.targa}` : ''}`}
      passo={idx + 1}
      totale={passi.length}
      titoloBanner={m.banner}
      titolo={m.titolo}
      sotto={m.sotto}
      onIndietro={indietro}
      passiEtichette={passi.map(k => ETICHETTE[k])}
      icona={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>}
    >
      {idx === 0 && (
        <div><InfoBadge>Hai accettato: <strong>{cifra}</strong>. Rispondi a queste {passi.length} domande e la tua richiesta diventa una pratica, pronta per i documenti.</InfoBadge></div>
      )}

      {errore && <ErrorBadge>{errore}</ErrorBadge>}

      {passo === 'spazio' && (
        <div className="passo-campi">
          <div className="scelte-fila">
            <SceltaPillola label="Accesso libero" larga presa={spazio === 'libero'} onClick={() => { setSpazio('libero'); setErrore('') }} />
            <SceltaPillola label="Spazio stretto" larga presa={spazio === 'stretto'} onClick={() => { setSpazio('stretto'); setErrore('') }} />
            <SceltaPillola label="Non passa" larga presa={spazio === 'no'} onClick={() => { setSpazio('no'); setErrore('') }} />
          </div>
          <CampoModulo label="Note aggiuntive (opzionale)">
            <textarea value={spazioNote} onChange={e => setSpazioNote(e.target.value)} placeholder="Es. auto in garage, cortile con cancello stretto, strada in salita, posto auto sotto una tettoia" rows={2} className={classeCampo(false, 'campo-lungo')} />
          </CampoModulo>
        </div>
      )}

      {passo === 'consegna' && (
        <>
          <div className="scelte-righe">
            <SceltaRiga
              figura={<FiguraRisposta tipo="consegnaIo" />}
              nome="Io stesso"
              spiega="Sarò presente al ritiro"
              presa={consegna === 'io'}
              onClick={() => { setConsegna('io'); setErrore('') }}
            />
            <SceltaRiga
              figura={<FiguraRisposta tipo="consegnaDelegato" />}
              nome="Una persona delegata"
              spiega="Ti prepariamo noi la delega da firmare"
              presa={consegna === 'delegato'}
              onClick={() => { setConsegna('delegato'); setErrore('') }}
            />
          </div>
          {consegna === 'delegato' && (
            <div className="passo-campi">
              <InfoBadge>Nella tua area personale troverai la delega da compilare e firmare: la consegnerai al ritiro insieme ai documenti del delegato.</InfoBadge>
              <CampoModulo label="Nome e cognome del delegato">
                <input type="text" value={delegatoNome} onChange={e => { setDelegatoNome(e.target.value); setErrore('') }} placeholder="Mario Rossi" className={classeCampo()} />
              </CampoModulo>
              <CampoModulo label="Telefono del delegato" aiuto="Lo useremo solo per avvisare il delegato e accordarci sul giorno del ritiro. Nessun altro utilizzo.">
                <input type="tel" inputMode="tel" value={delegatoTelefono} onChange={e => { setDelegatoTelefono(e.target.value); setErrore('') }} placeholder="+39 333 1234567" className={classeCampo()} />
              </CampoModulo>
            </div>
          )}
        </>
      )}

      {passo === 'libretto' && (
        <>
          <div className="scelte-righe">
            <SceltaRiga
              figura={<FiguraRisposta tipo="libretto" />}
              nome="Sì, ho il libretto originale"
              spiega="Documento disponibile ed integro"
              presa={libretto === 'si'}
              onClick={() => { setLibretto('si'); setErrore('') }}
            />
            <SceltaRiga
              figura={<FiguraRisposta tipo="denuncia" />}
              nome="Ho la denuncia di smarrimento in originale"
              spiega="Emessa da Carabinieri o Polizia"
              presa={libretto === 'denuncia'}
              onClick={() => { setLibretto('denuncia'); setErrore('') }}
            />
            <SceltaRiga
              figura={<FiguraRisposta tipo="nessunFoglio" />}
              nome="Non ho nessuno dei due al momento"
              spiega="Ti spieghiamo come procedere"
              presa={libretto === 'no'}
              onClick={() => { setLibretto('no'); setErrore('') }}
            />
          </div>
          {libretto === 'no' && <div><InfoBadge>Nessun problema: <strong>ti chiamiamo noi</strong> per capire la situazione e dirti esattamente come fare. Intanto puoi completare la pratica e caricare gli altri documenti.</InfoBadge></div>}
        </>
      )}

      {passo === 'cdc' && (
        <>
          {/* ⭐ 13/10 (mockup A): stesso riquadro blu di /inizia, con l'avviso
              "non è il libretto" come prima riga (via la scheda gialla) */}
          <div className="rounded-xl py-3 px-3.5" style={{ background: '#EFF6FF', border: '1.5px solid #BFDBFE' }}>
            <div className="flex items-center gap-2 mb-2">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}><circle cx="12" cy="12" r="10" /><line x1="12" y1="16" x2="12" y2="12" /><line x1="12" y1="8" x2="12.01" y2="8" /></svg>
              <span className="text-[13.5px] font-bold" style={{ color: '#1E3A8A' }}>Come capire quale hai</span>
            </div>
            <div className="flex items-start gap-2 mb-2 pb-2" style={{ borderBottom: '1px solid #BFDBFE' }}>
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#2563eb', flexShrink: 0, marginTop: 7 }} />
              <span className="text-[13.5px] leading-relaxed font-semibold" style={{ color: '#1E3A8A' }}><strong>Non è il libretto di circolazione</strong>: è un documento a parte.</span>
            </div>
            <div className="flex items-start gap-2 mb-1.5">
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#2563eb', flexShrink: 0, marginTop: 7 }} />
              <span className="text-[13.5px] leading-relaxed" style={{ color: '#1E3A8A' }}>Passaggio di proprietà <strong>prima di ottobre 2015</strong>: foglio <strong>cartaceo</strong> con stemma ACI in alto.</span>
            </div>
            <div className="flex items-start gap-2">
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#2563eb', flexShrink: 0, marginTop: 7 }} />
              <span className="text-[13.5px] leading-relaxed" style={{ color: '#1E3A8A' }}>Passaggio <strong>dopo ottobre 2015</strong>: è <strong>digitale</strong>, non esiste un foglio da conservare.</span>
            </div>
          </div>
          <div className="scelte-righe">
            <SceltaRiga
              figura={<FiguraRisposta tipo="digitale" />}
              nome="Il mio è digitale"
              spiega="Passaggio dopo ottobre 2015: il certificato è negli archivi digitali del PRA e non va consegnato al ritiro"
              presa={cdc === 'digitale'}
              onClick={() => { setCdc('digitale'); setErrore('') }}
            />
            <SceltaRiga
              figura={<FiguraRisposta tipo="cartaceo" />}
              nome="Sì, ho quello cartaceo"
              spiega="Il foglio con lo stemma ACI in alto: va consegnato al momento del ritiro"
              presa={cdc === 'cartaceo'}
              onClick={() => { setCdc('cartaceo'); setErrore('') }}
            />
            <SceltaRiga
              figura={<FiguraRisposta tipo="denuncia" />}
              nome="Ho smarrito il cartaceo, ho la denuncia"
              spiega="La denuncia in originale va consegnata al momento del ritiro"
              presa={cdc === 'smarrito'}
              onClick={() => { setCdc('smarrito'); setErrore('') }}
            />
            <SceltaRiga
              figura={<FiguraRisposta tipo="nonSo" />}
              nome="Non lo trovo o non so cosa sia"
              spiega="Nessun problema: lo verifichiamo noi gratuitamente. Intanto puoi continuare e completare la richiesta"
              presa={cdc === 'nessuno'}
              onClick={() => { setCdc('nessuno'); setErrore('') }}
            />
          </div>
        </>
      )}

      <PiedePasso>
        <button onClick={avanti} disabled={invio} className="btn-pagina disabled:opacity-70">
          {invio ? 'Creo la tua pratica…' : ultimo ? 'Crea la pratica' : 'Continua'}
        </button>
      </PiedePasso>
    </GuscioFlusso>
  )
}
