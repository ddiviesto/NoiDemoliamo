'use client'

// ============================================================
// LA SCHEDA "PROPOSTA" (il cuore della pagina Valutazioni)
// ⭐ 23/11 (Davide, mockup dal vivo "proposta-in-fila", scelta la A):
// la Proposta è la SESTA SCHEDA FISSA della pratica, in fila con
// Cronologia · Cliente · Casistiche · Veicolo · Dove si trova. C'è già
// quando la pratica cala: NON si apre, NON si chiude e NON sposta
// niente ("mi piace la pratica che cala con tutti i riquadri; quando le
// cose escono fuori posto non mi piace"). Nella fila delle azioni non
// ci sono più le pillole "Proponi…".
// È fatta con le stesse righe delle altre schede (RigaScheda):
//   Cifra richiesta   quanto vorrebbe ricavare il cliente
//   Cosa proponi      "Demolizione Gratuita" · "Una cifra"
//   La tua cifra      solo per la cifra: campo AFFUSOLATO come le
//                     pillole sopra, piccolo (bocciato quello grosso)
// Poi i messaggi pronti ("Vuole venderla" · "Vuole demolire" · "Altro",
// il messaggio libero) con la matita a destra (la spunta richiude), il
// messaggio nel riquadro grigino e in fondo "Invia la proposta",
// STRETTO E AL CENTRO (bocciato largo quanto la scheda).
// Finché non scegli cosa proporre c'è solo un invito: così non parte
// per sbaglio una proposta che non volevi.
// La scheda è alta sempre uguale: scegliendo, scrivendo o ritoccando
// il messaggio la fila non cambia altezza (il messaggio lungo scorre
// dentro il suo riquadro).
// Dopo l'invio resta al suo posto e dice cosa è stato inviato, quando
// e la risposta del cliente, con "Cambia la proposta" e "Chiudi senza
// seguito" (o "Fai una nuova proposta" se ha rifiutato).
// Il messaggio arriva già scritto, col saluto per nome. Quando Davide
// lo ritocca compare la spunta "Salva come nuovo testo": se resta
// accesa, inviando quel testo diventa il messaggio pronto da lì in poi
// (tabella `messaggi_pronti`). Le due proposte sono gemelle: stessi
// messaggi pronti, la cifra ha i suoi testi con {cifra} che segue il campo.
// Le parole: mai detto chi compra, mai "non ha mercato".
// ⚠️ Provati e BOCCIATI da Davide (20-23/11): il pannello da destra, la
// finestra staccata, la colonna che si apre e stringe le schede, la
// fascia sotto le schede, la pagina a parte ("scrivania").
// ============================================================

import { useEffect, useRef, useState } from 'react'
import { OffertaTipo, MESSAGGI_PRONTI, messaggioPronto, messaggioDaSalvare, euro, migliaia } from '@/lib/statiValutazione'
import { RigaScheda } from '../_components/PezziTendina'

// Della richiesta alla proposta servono solo questi campi
export interface RichiestaProposta {
  id: string
  stato: string
  nome_richiedente: string | null
  cifra_richiesta?: number | null
  chiede_valutazione?: boolean | null
  offerta_tipo: string | null
  offerta_importo: number | null
  offerta_messaggio: string | null
  offerta_inviata_il: string | null
  risposta_cliente: string | null
  risposta_il: string | null
}

// "2 ore fa", "ieri", "il 15/09"
function daQuanto(iso: string | null): string {
  if (!iso) return '—'
  const min = Math.floor((Date.now() - new Date(iso).getTime()) / 60000)
  if (min < 2) return 'adesso'
  if (min < 60) return `${min} minuti fa`
  const ore = Math.floor(min / 60)
  if (ore < 24) return `${ore} ${ore === 1 ? 'ora' : 'ore'} fa`
  const giorni = Math.floor(ore / 24)
  if (giorni === 1) return 'ieri'
  if (giorni < 7) return `${giorni} giorni fa`
  return `il ${new Date(iso).toLocaleDateString('it-IT', { day: '2-digit', month: '2-digit' })}`
}
function dataOra(iso: string | null): string | undefined {
  if (!iso) return undefined
  const d = new Date(iso)
  return `${d.toLocaleDateString('it-IT', { day: '2-digit', month: '2-digit', year: 'numeric' })} alle ${d.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' })}`
}

// Larga 372, alta almeno 384: ci sta il messaggio più lungo senza scorrere
const LARGA = 372
const ALTA = 384

type Chiama = (b: Record<string, unknown>) => Promise<unknown>

export default function SchedaProposta({ r, chiama, ricarica, testiSalvati }: { r: RichiestaProposta; chiama: Chiama; ricarica: () => Promise<void>; testiSalvati: Record<string, string> }) {
  // Esc mentre scrivi nella scheda: esce dal campo e basta, così il testo non
  // si perde e la pratica non si richiude
  const scheda = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const suTasto = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      const attivo = document.activeElement as HTMLElement | null
      if (attivo && scheda.current?.contains(attivo) && (attivo.tagName === 'TEXTAREA' || attivo.tagName === 'INPUT')) { e.stopPropagation(); attivo.blur() }
    }
    window.addEventListener('keydown', suTasto, true)
    return () => window.removeEventListener('keydown', suTasto, true)
  }, [])

  return (
    // stessa veste delle schede accanto (SezTendinaMod)
    <div ref={scheda} style={{ flex: `0 0 ${LARGA}px`, minWidth: 0, minHeight: ALTA, background: '#fff', border: '1.5px solid #E5E7EB', borderRadius: 12, padding: '11px 13px', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 7, fontSize: 13, fontWeight: 700, color: '#0F1B33', flexShrink: 0 }}>
        <span style={{ width: 3, height: 13, background: '#2563eb', borderRadius: 2, flexShrink: 0 }} />
        Proposta
      </div>
      {/* montato con key = id + stato: a ogni cambio di stato riparte pulito
          coi valori della richiesta, senza effetti */}
      <CorpoProposta key={`${r.id}-${r.stato}`} r={r} chiama={chiama} ricarica={ricarica} testiSalvati={testiSalvati} />
    </div>
  )
}

// il messaggio in lettura: nel riquadro grigino, come lo leggerà il cliente
const RIQUADRO = { background: '#F7F9FC', borderRadius: 10, padding: '8px 12px', fontSize: 13.5, lineHeight: '19px', color: '#1F2937', whiteSpace: 'pre-line' as const, overflowY: 'auto' as const, minHeight: 0 }
// il campo acceso, con lo stesso filo blu dei campi in modifica del CRM
const ACCESO = { border: '1.5px solid #60A5FA', boxShadow: '0 0 0 3px rgba(37,99,235,0.10)', borderRadius: 10, outline: 'none' }

// Nei messaggi della cifra il posto della cifra è il segnaposto {cifra}:
// il testo segue da solo l'importo scritto nel campo
const CIFRA = '{cifra}'
type Bozza = { pronto: string; testo: string; ritoccato: boolean }

// Il messaggio della cifra in lettura: la cifra in grassetto; finché non è
// scritta, il suo posto è segnato in celeste
function TestoConCifra({ testo, importo }: { testo: string; importo: string }) {
  const pezzi = testo.split(CIFRA)
  return (
    <>
      {pezzi.map((p, i) => (
        <span key={i}>
          {p}
          {i < pezzi.length - 1 && (importo
            ? <b style={{ color: '#0F172A', fontWeight: 700 }}>{euro(Number(importo))}</b>
            : <span style={{ background: '#EFF6FF', color: '#1D4ED8', fontWeight: 700, borderRadius: 4, padding: '0 4px' }}>la cifra</span>)}
        </span>
      ))}
    </>
  )
}

// La prima riga, uguale in tutti i momenti: quanto vorrebbe ricavare il
// cliente. Se ha toccato "Fatemi voi la vostra valutazione" lo dice; le
// richieste di prima del 22/11 non hanno né l'una né l'altra.
function RigaCifraRichiesta({ r, forte }: { r: RichiestaProposta; forte?: boolean }) {
  if (r.cifra_richiesta != null) return <RigaScheda k="Cifra richiesta" forte={forte}>{euro(r.cifra_richiesta)}</RigaScheda>
  return <RigaScheda k="Cifra richiesta">{r.chiede_valutazione ? 'Aspetta la tua valutazione' : '—'}</RigaScheda>
}

function CorpoProposta({ r, chiama, ricarica, testiSalvati }: { r: RichiestaProposta; chiama: Chiama; ricarica: () => Promise<void>; testiSalvati: Record<string, string> }) {
  // si scrive una proposta quando è da valutare o chiusa; negli altri
  // stati si guarda quella inviata
  const daScrivere = r.stato === 'da_valutare' || r.stato === 'chiusa'
  // cosa proponi: all'inizio niente (lo scegli tu); se c'era già una proposta
  // (l'hai riaperta per cambiarla) riparte da quella
  const [tipo, setTipo] = useState<OffertaTipo | null>(r.offerta_tipo === 'acquisto' || r.offerta_tipo === 'demolizione' ? r.offerta_tipo : null)
  const [importo, setImporto] = useState(r.offerta_importo ? String(r.offerta_importo) : '')

  // Sotto che nome è salvato il testo ritoccato: la cifra ha i suoi
  const chiaveSalvata = (t: OffertaTipo, chiave: string) => (t === 'acquisto' ? `${chiave}_cifra` : chiave)
  // Il testo di un messaggio pronto per QUESTO cliente: quello salvato da
  // Davide se c'è, altrimenti quello di partenza, col nome al suo posto
  // (nei testi della cifra resta il segnaposto {cifra})
  const testoDi = (t: OffertaTipo, chiave: string) => {
    const m = MESSAGGI_PRONTI.find(x => x.chiave === chiave) || MESSAGGI_PRONTI[0]
    return messaggioPronto({ testo: testiSalvati[chiaveSalvata(t, m.chiave)] || (t === 'acquisto' ? m.testoCifra : m.testo) }, r.nome_richiedente)
  }
  // Le due proposte sono GEMELLE. Ognuna ha la sua bozza: quale messaggio
  // pronto è in uso (la sua pillola resta accesa anche mentre lo ritocchi), il
  // testo, e se è stato ritoccato a mano. Passando dall'una all'altra non si mescolano.
  const [bozze, setBozze] = useState<Record<OffertaTipo, Bozza>>(() => {
    const primo = MESSAGGI_PRONTI[0].chiave
    const parte = (t: OffertaTipo): Bozza => ({ pronto: primo, testo: r.offerta_tipo === t && r.offerta_messaggio ? r.offerta_messaggio : testoDi(t, primo), ritoccato: false })
    return { demolizione: parte('demolizione'), acquisto: parte('acquisto') }
  })
  const bozza = tipo ? bozze[tipo] : null
  const cambiaBozza = (p: Partial<Bozza>) => { if (tipo) setBozze(b => ({ ...b, [tipo]: { ...b[tipo], ...p } })) }
  // la matita apre il messaggio per ritoccarlo, la spunta lo richiude
  // (vale per la proposta in cui l'hai aperto: cambiando scelta si richiude)
  const [modificaDi, setModificaDi] = useState<OffertaTipo | null>(null)
  const inModifica = !!tipo && modificaDi === tipo
  // "Salva come nuovo testo": compare solo se il messaggio è stato ritoccato a
  // mano ed è diverso dal pronto; nasce accesa
  const [salvaTesto, setSalvaTesto] = useState(true)
  const prontoInUso = bozza ? MESSAGGI_PRONTI.find(m => m.chiave === bozza.pronto) : undefined
  // "Altro" è il messaggio libero: vale per quel cliente, non si salva
  const libero = !!prontoInUso?.libero
  const uguale = !!tipo && !!bozza && bozza.testo.trim() === testoDi(tipo, bozza.pronto).trim()
  const daSalvare = !!bozza && !libero && bozza.ritoccato && !!bozza.testo.trim() && !uguale

  // Mentre si ritocca il messaggio della cifra, nel campo al posto del
  // segnaposto si legge la cifra vera (o "[cifra]" se manca ancora)
  const gettone = importo ? euro(Number(importo)) : '[cifra]'
  const nelCampo = !bozza ? '' : tipo === 'acquisto' ? bozza.testo.split(CIFRA).join(gettone) : bozza.testo
  const dalCampo = (v: string) => (tipo === 'acquisto' ? v.replace(gettone, CIFRA) : v)
  // Quello che parte: la cifra scritta per esteso
  const messaggio = !bozza ? '' : (tipo === 'acquisto' ? bozza.testo.split(CIFRA).join(importo ? euro(Number(importo)) : '') : bozza.testo).trim()

  const [lavoro, setLavoro] = useState(false)
  const [errore, setErrore] = useState<string | null>(null)
  const [conferma, setConferma] = useState<'chiudi' | 'riapri' | null>(null)

  async function azione(body: Record<string, unknown>) {
    setLavoro(true); setErrore(null)
    try { await chiama({ ...body, id: r.id }); await ricarica(); setConferma(null) }
    catch (e) { setErrore(e instanceof Error ? e.message : 'Errore') }
    finally { setLavoro(false) }
  }
  // Inviando, prima si salva il testo ritoccato (se la spunta è accesa): se il
  // salvataggio non riesce ci si ferma e lo si dice, la proposta non parte a metà
  async function invia() {
    if (!tipo || !bozza) return
    if (tipo === 'acquisto' && !(Number(importo) > 0)) { setErrore('Scrivi la cifra.'); return }
    // il messaggio libero lasciato al solo saluto non parte
    if (!messaggio || (libero && uguale)) { setErrore('Scrivi il messaggio per il cliente.'); setModificaDi(tipo); return }
    setLavoro(true); setErrore(null)
    try {
      if (daSalvare && salvaTesto) {
        try { await chiama({ azione: 'salva_messaggio', chiave: chiaveSalvata(tipo, bozza.pronto), testo: messaggioDaSalvare(bozza.testo, r.nome_richiedente) }) }
        catch (e) { throw new Error(`Il testo non si è salvato (${e instanceof Error ? e.message : 'errore'}). Per inviare lo stesso, spegni la spunta.`) }
      }
      await chiama({ azione: 'rispondi', id: r.id, tipo, importo: importo ? Number(importo) : null, messaggio })
      await ricarica()
    }
    catch (e) { setErrore(e instanceof Error ? e.message : 'Errore') }
    finally { setLavoro(false) }
  }

  // la pillola delle scelte e dei messaggi pronti: quella dei filtri, in piccolo
  const pillola = (testo: string, scelta: boolean, onClick: () => void) => (
    <button key={testo} type="button" onClick={onClick} className="transition-colors hover:!border-blue-200" style={{ fontSize: 12.5, fontWeight: 600, borderRadius: 999, padding: '4px 11px', border: `1.5px solid ${scelta ? '#93C5FD' : '#E5E7EB'}`, background: scelta ? '#EFF6FF' : '#fff', color: scelta ? '#1D4ED8' : '#55637A', cursor: 'pointer', whiteSpace: 'nowrap' }}>{testo}</button>
  )
  // i bottoni di dopo l'invio (stretti, al centro)
  const bottone = (testo: string, onClick: () => void, blu?: boolean) => (
    <button type="button" onClick={onClick} disabled={lavoro} className={`disabled:opacity-50 transition-colors ${blu ? 'hover:!bg-blue-700' : 'hover:!bg-gray-50'}`} style={{ borderRadius: 999, fontSize: 13, fontWeight: 700, padding: blu ? '8px 20px' : '7px 16px', border: `1.5px solid ${blu ? '#2563EB' : '#E5E7EB'}`, background: blu ? '#2563EB' : '#fff', color: blu ? '#fff' : '#1F2937', cursor: 'pointer' }}>{testo}</button>
  )
  const fila = { display: 'flex', gap: 8, justifyContent: 'center' }
  const scrittaErrore = errore && <div role="alert" style={{ fontSize: 12.5, fontWeight: 600, color: '#A94444', marginTop: 7, lineHeight: 1.5, flexShrink: 0 }}>{errore}</div>

  // ---------- la proposta già fatta: cosa, quando, la risposta ----------
  if (!daScrivere) {
    const rifiutata = r.stato === 'rifiutata'
    const accettata = r.risposta_cliente === 'accettata' || r.stato === 'passata_demolizione'
    return (
      <>
        <RigaCifraRichiesta r={r} />
        <RigaScheda k="Proposta inviata" forte>{r.offerta_tipo === 'acquisto' ? euro(r.offerta_importo) : 'Demolizione Gratuita'}</RigaScheda>
        <RigaScheda k="Inviata" titolo={dataOra(r.offerta_inviata_il)}>{daQuanto(r.offerta_inviata_il)}</RigaScheda>
        <RigaScheda k="Risposta del cliente" titolo={dataOra(r.risposta_il)}>
          {rifiutata ? <span style={{ color: '#A94444', fontWeight: 600 }}>rifiutata {daQuanto(r.risposta_il)}</span>
            : accettata ? <span style={{ color: '#1F7A43', fontWeight: 600 }}>accettata{r.risposta_il ? ` ${daQuanto(r.risposta_il)}` : ''}</span>
            : 'in attesa'}
        </RigaScheda>
        {r.offerta_messaggio?.trim() && <div style={{ ...RIQUADRO, marginTop: 8 }}>{r.offerta_messaggio.trim()}</div>}
        {scrittaErrore}
        {r.stato === 'rifiutata' && (
          <div style={{ ...fila, marginTop: 'auto', paddingTop: 10, flexShrink: 0 }}>{bottone(lavoro ? 'Un attimo…' : 'Fai una nuova proposta', () => azione({ azione: 'riapri' }), true)}</div>
        )}
        {r.stato === 'risposta_inviata' && (
          <div style={{ marginTop: 'auto', paddingTop: 10, textAlign: 'center', flexShrink: 0 }}>
            {conferma === null ? (
              <div style={fila}>
                {bottone('Cambia la proposta', () => setConferma('riapri'))}
                {bottone('Chiudi senza seguito', () => setConferma('chiudi'))}
              </div>
            ) : (
              <div style={{ fontSize: 13, color: '#3E4C63', lineHeight: 1.5 }}>
                {conferma === 'riapri' ? 'La proposta inviata sparisce dall’area del cliente. Vai avanti?' : 'La richiesta si chiude senza seguito. Vai avanti?'}
                <div style={{ ...fila, marginTop: 8 }}>
                  {bottone(lavoro ? 'Un attimo…' : 'Sì', () => azione({ azione: conferma }), true)}
                  {bottone('No', () => setConferma(null))}
                </div>
              </div>
            )}
          </div>
        )}
      </>
    )
  }

  // ---------- la proposta da scrivere ----------
  const scegli = (t: OffertaTipo) => {
    if (t === tipo) return
    setTipo(t); setErrore(null)
    // il messaggio libero ("Altro") si riapre subito per scriverlo
    setModificaDi(MESSAGGI_PRONTI.find(m => m.chiave === bozze[t].pronto)?.libero ? t : null)
  }
  return (
    <>
      <RigaCifraRichiesta r={r} forte />
      <RigaScheda k="Cosa proponi" alta>
        {pillola('Demolizione Gratuita', tipo === 'demolizione', () => scegli('demolizione'))}
        {pillola('Una cifra', tipo === 'acquisto', () => scegli('acquisto'))}
      </RigaScheda>
      {tipo === 'acquisto' && (
        <RigaScheda k={<label htmlFor={`cifra-${r.id}`}>La tua cifra</label>} alta>
          {/* affusolato e alto come le pillole della riga sopra (Davide, 23/11) */}
          <label className="transition-all focus-within:!border-blue-600 focus-within:shadow-[0_0_0_3px_rgba(37,99,235,0.12)]" style={{ display: 'inline-flex', alignItems: 'baseline', gap: 5, border: '1.5px solid #BFDBFE', borderRadius: 999, background: '#fff', padding: '4px 13px', cursor: 'text', fontSize: 13.5, lineHeight: '16px', fontWeight: 700, color: '#0F172A' }}>
            <input id={`cifra-${r.id}`} autoFocus={!importo} value={importo ? migliaia(importo) : ''} onChange={e => { setImporto(e.target.value.replace(/\D/g, '').replace(/^0+/, '').slice(0, 6)); setErrore(null) }} inputMode="numeric" autoComplete="off" placeholder="scrivi" className="outline-none placeholder:text-[#A9B4C4] placeholder:font-medium placeholder:text-[12.5px]" style={{ width: `${importo ? migliaia(importo).length + 0.4 : 5.4}ch`, font: 'inherit', color: 'inherit', border: 'none', background: 'none', padding: 0, textAlign: 'right' }} />
            <span>€</span>
          </label>
        </RigaScheda>
      )}

      {!tipo || !bozza ? (
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontSize: 13, color: '#8A94A6', lineHeight: 1.55, padding: '0 22px' }}>
          <span>Scegli cosa proporre.<br />Qui sotto compare il messaggio, già scritto.</span>
        </div>
      ) : (
        <>
          {/* I messaggi pronti: un tocco e il messaggio si riscrive (col testo
              salvato da Davide, se c'è). A destra la matita: solo il simbolo. */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, margin: '8px 0', flexShrink: 0 }}>
            {MESSAGGI_PRONTI.map(m => pillola(m.nome, bozza.pronto === m.chiave, () => { cambiaBozza({ pronto: m.chiave, testo: testoDi(tipo, m.chiave), ritoccato: false }); setSalvaTesto(true); setErrore(null); setModificaDi(m.libero ? tipo : null) }))}
            <button type="button" onClick={() => setModificaDi(inModifica ? null : tipo)} title={inModifica ? 'Fatto' : 'Modifica il messaggio'} aria-label={inModifica ? 'Fatto' : 'Modifica il messaggio'} className={`transition-colors ${inModifica ? 'hover:!bg-blue-700' : 'hover:!bg-blue-100'}`} style={{ marginLeft: 'auto', width: 28, height: 26, borderRadius: 8, border: 'none', background: inModifica ? '#2563EB' : '#EFF6FF', color: inModifica ? '#fff' : '#1D4ED8', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0 }}>
              {inModifica
                ? <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
                : <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9" /><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" /></svg>}
            </button>
          </div>
          {inModifica ? (
            // il campo riempie lo spazio del messaggio: aprendolo la scheda non cambia altezza
            <textarea autoFocus onFocus={e => { const fine = e.target.value.length; e.target.setSelectionRange(fine, fine) }} value={nelCampo} onChange={e => cambiaBozza({ testo: dalCampo(e.target.value), ritoccato: true })} aria-label="Messaggio per il cliente" className="w-full" style={{ ...ACCESO, flex: '1 1 0px', minHeight: 76, padding: '7px 11px', resize: 'none', fontSize: 13.5, lineHeight: '19px', color: '#111827', display: 'block' }} />
          ) : (
            <div style={{ ...RIQUADRO, flex: '1 1 0px' }}>
              {bozza.testo.trim()
                ? (tipo === 'acquisto' ? <TestoConCifra testo={bozza.testo.trim()} importo={importo} /> : bozza.testo.trim())
                : <span style={{ color: '#6B7280' }}>Nessun messaggio: scrivilo con la matita.</span>}
            </div>
          )}
          {daSalvare && (
            <button type="button" role="checkbox" aria-checked={salvaTesto} onClick={() => setSalvaTesto(v => !v)} style={{ display: 'flex', alignItems: 'center', gap: 7, marginTop: 7, padding: 0, border: 'none', background: 'none', fontSize: 12.5, color: '#3E4C63', cursor: 'pointer', textAlign: 'left', flexShrink: 0 }}>
              <span style={{ width: 16, height: 16, borderRadius: 5, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: salvaTesto ? '#2563EB' : '#fff', border: `1.5px solid ${salvaTesto ? '#2563EB' : '#C5CEDB'}`, transition: 'background .15s, border-color .15s' }}>
                {salvaTesto && <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>}
              </span>
              Salva come nuovo testo di &quot;{prontoInUso?.nome}&quot;
            </button>
          )}
          {scrittaErrore}
          {r.stato === 'chiusa' && <div style={{ fontSize: 12.5, color: '#6B7280', marginTop: 7, textAlign: 'center', flexShrink: 0 }}>La richiesta è chiusa: inviando una proposta si riapre.</div>}
          {/* stretto e al centro (Davide, 23/11: largo quanto la scheda era troppo) */}
          <button type="button" onClick={invia} disabled={lavoro} className="disabled:opacity-50 transition-colors hover:!bg-blue-700" style={{ alignSelf: 'center', marginTop: 9, height: 34, padding: '0 22px', borderRadius: 999, border: 'none', background: '#2563EB', color: '#fff', fontSize: 13.5, fontWeight: 700, cursor: 'pointer', flexShrink: 0 }}>{lavoro ? 'Invio…' : 'Invia la proposta'}</button>
        </>
      )}
    </>
  )
}
