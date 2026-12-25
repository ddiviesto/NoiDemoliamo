// ============================================================
// STATI DELLA RICHIESTA DI VALUTAZIONE (flusso D) — la lingua della
// lista "Valutazioni" in admin e, a specchio, della card nel cliente.
// ⭐ 18/09 (mockup A approvato da Davide): tre fasi in fila e due
// caselle staccate. Stessa palette delle pratiche (lib/statiCrm.ts):
// il flusso è azzurro, il traguardo verde, il rifiuto rosso tenue.
// ============================================================

import { PILL_FLUSSO, PILL_ROSSO_TENUE } from './statiCrm'

export type StatoValutazione = 'da_valutare' | 'risposta_inviata' | 'passata_demolizione' | 'rifiutata' | 'chiusa'

export const STATI_VALUTAZIONE: { chiave: StatoValutazione; label: string; bg: string; text: string; inFila: boolean }[] = [
  { chiave: 'da_valutare', label: 'Da valutare', ...PILL_FLUSSO, inFila: true },
  // ⭐ 20/11 (Davide): si dice sempre "proposta". Il codice dello stato resta 'risposta_inviata'
  { chiave: 'risposta_inviata', label: 'Proposta inviata', ...PILL_FLUSSO, inFila: true },
  { chiave: 'passata_demolizione', label: 'Passata a demolizione', bg: '#DCF3E4', text: '#1F7A43', inFila: true },
  { chiave: 'rifiutata', label: 'Rifiutata', ...PILL_ROSSO_TENUE, inFila: false },
  { chiave: 'chiusa', label: 'Chiusa', bg: '#E8ECF3', text: '#5B6779', inFila: false },
]

export function metaValutazione(stato: string) {
  return STATI_VALUTAZIONE.find(s => s.chiave === stato) || { chiave: 'chiusa' as StatoValutazione, label: stato, bg: '#EDF0F5', text: '#64748B', inFila: false }
}

// Le due risposte dell'admin
export type OffertaTipo = 'demolizione' | 'acquisto'

// ⭐ 19/11 (Davide): gli EVENTI della valutazione, con le loro pillole. Li usano
// la scheda "Cronologia e Note" della richiesta e, quando la richiesta diventa
// una pratica, la cronologia della pratica: lì la storia arriva come righe di
// `pratiche_note` con questi codici in `evento` (vedi /api/valutazione-completa).
// ⭐ 19/11 (Davide: "non capisco la cronologia"): la storia della valutazione.
// Il cliente chiede la valutazione → noi proponiamo la demolizione gratuita
// oppure una cifra → il cliente accetta o rifiuta → se accetta e completa,
// nasce la pratica.
// REGOLA (Davide): sotto la pillola c'è una frase SOLO quando aggiunge
// qualcosa che la pillola non dice. "Accettata dal cliente", "Passata a
// demolizione", "Chiusa", "Richiesta valutazione" parlano da sole.
// ⭐ 20/11 (Davide): anche la proposta di demolizione parla da sola, con la
// pillola "Proposta demolizione gratuita" e NIENTE sotto; solo la proposta
// di una cifra tiene "Proposta inviata" con la cifra sotto (vedi voceProposta).
export const EVENTI_VALUTAZIONE: Record<'val_arrivata' | 'val_risposta' | 'val_accettata' | 'val_rifiutata' | 'val_chiusa' | 'val_passata', { label: string; bg: string; col: string }> = {
  val_arrivata: { label: 'Richiesta valutazione', bg: '#EEF1F5', col: '#5B6779' },
  val_risposta: { label: 'Proposta inviata', bg: '#DBEAFE', col: '#1D4ED8' },
  val_accettata: { label: 'Accettata dal cliente', bg: '#DCF3E4', col: '#1F7A43' },
  val_rifiutata: { label: 'Rifiutata dal cliente', bg: '#FBE2E2', col: '#A94444' },
  val_chiusa: { label: 'Chiusa', bg: '#E8ECF3', col: '#5B6779' },
  val_passata: { label: 'Passata a demolizione', bg: '#DCF3E4', col: '#1F7A43' },
}

/** ⭐ 23/11: le cifre in euro, SEMPRE col puntino delle migliaia ("2.000 €").
 *  `toLocaleString('it-IT')` il puntino lo mette solo da 10.000 in su, e
 *  "2000 €" si leggeva male sia in admin sia nella card del cliente. */
export function migliaia(n: number | string): string {
  return String(Math.round(Number(n))).replace(/\B(?=(\d{3})+$)/g, '.')
}
export function euro(importo: number | null | undefined): string {
  return importo == null ? '—' : `${migliaia(importo)} €`
}
const cifra = euro

/** Quale proposta abbiamo fatto al cliente */
export function fraseProposta(tipo: string | null | undefined, importo: number | null | undefined): string {
  if (tipo === 'acquisto') return `Proposta la cifra di ${cifra(importo)}`
  if (tipo === 'demolizione') return FRASE_DEMOLIZIONE
  return '—'
}

const FRASE_DEMOLIZIONE = 'Proposta la demolizione gratuita'
const PILLOLA_PROPOSTA_DEMOLIZIONE = { label: 'Proposta Demolizione Gratuita', bg: '#DBEAFE', col: '#1D4ED8' }

/** La voce "proposta" nella cronologia, uguale nella richiesta e nella pratica
 *  che ne nasce: la pillola e, solo per la cifra, la frase sotto */
export function voceProposta(tipo: string | null | undefined, importo: number | null | undefined): { pillola: { label: string; bg: string; col: string }; frase: string; demolizione: boolean } {
  if (tipo === 'demolizione') return { pillola: PILLOLA_PROPOSTA_DEMOLIZIONE, frase: '', demolizione: true }
  return { pillola: EVENTI_VALUTAZIONE.val_risposta, frase: fraseProposta(tipo, importo), demolizione: false }
}

/** La stessa voce, letta dalla riga di storia salvata nella pratica */
export function vocePropostaDaTesto(testo: string) {
  const frase = fraseDaTestoCorto(testo)
  if (frase === FRASE_DEMOLIZIONE) return voceProposta('demolizione', null)
  return { pillola: EVENTI_VALUTAZIONE.val_risposta, frase, demolizione: false }
}

/** Le righe di storia già salvate con le parole di prima ("Demolizione gratuita",
 *  "Riconosciamo 300 €", "Proposto l'acquisto a 300 €") si leggono con le
 *  stesse parole delle nuove */
export function fraseDaTestoCorto(testo: string): string {
  if (testo === 'Demolizione gratuita') return fraseProposta('demolizione', null)
  for (const vecchio of ['Riconosciamo ', "Proposto l'acquisto a "]) {
    if (testo.startsWith(vecchio)) return `Proposta la cifra di ${testo.slice(vecchio.length)}`
  }
  return testo
}

// ⭐ 22/11 (Davide, mockup B "riga-fissa"): la riga fissa di cosa comprende la
// Demolizione Gratuita ("Ritiro a domicilio incluso, costi di rottamazione
// inclusi…") è TOLTA dalla proposta: lo dice già il messaggio, il cliente lo
// leggeva due volte. Non rimetterla.

/** ⭐ 20/11 (Davide): i MESSAGGI PRONTI della proposta.
 *  Nella "Proposta" dell'admin il primo è già scritto; un tocco sulla pillola
 *  lo cambia, e con la matita si può ritoccare a mano prima di inviare.
 *  Le parole sono di Davide: non dicono mai "non ha mercato" e danno del tu.
 *  Per aggiungerne uno basta una riga qui. Dove c'è {nome} va il nome del
 *  cliente, vedi messaggioPronto().
 *  ⭐ 21/11 (Davide: "con il tempo si migliorano le parole che chiudono il
 *  cliente"): questi sono i testi DI PARTENZA. Quando Davide ritocca un
 *  messaggio e lascia la spunta "Salva come nuovo testo", il testo nuovo va
 *  nella tabella `messaggi_pronti` (SQL del 21/11) e da lì in poi vale quello. */
// ⭐ 22/11 (Davide, mockup A "proponi-cifra"): le due proposte sono GEMELLE,
// stessi tre messaggi pronti. `testo` è quello della demolizione gratuita,
// `testoCifra` quello della cifra: lì {cifra} è il posto della cifra, che il
// messaggio segue da solo. I ritocchi salvati della cifra stanno in
// `messaggi_pronti` con la chiave che finisce in "_cifra".
// ⚠️ I due testi della cifra sono BOZZE: le parole giuste le detta Davide
// (regole: mai detto chi compra, niente tempi promessi).
export const MESSAGGI_PRONTI: { chiave: string; nome: string; testo: string; testoCifra: string; libero?: boolean }[] = [
  {
    chiave: 'vendere',
    nome: 'Vuole venderla',
    testo: "Ciao {nome}, grazie per aver scelto NoiDemoliamo. Dopo un'attenta valutazione del tuo veicolo, non siamo interessati all'acquisto: per il valore e le condizioni generali risulterebbe antieconomico. Se non dovessi trovare un acquirente, ti offriamo la Demolizione Gratuita: ritiriamo il veicolo a domicilio, dove si trova, e tutti i costi sono a carico nostro. Riceverai il Certificato di Rottamazione.",
    testoCifra: "Ciao {nome}, grazie per aver scelto NoiDemoliamo. Dopo un'attenta valutazione del tuo veicolo, possiamo proporti {cifra}. Se accetti, ritiriamo il veicolo a domicilio, dove si trova.",
  },
  {
    chiave: 'demolire',
    nome: 'Vuole demolire',
    testo: "Ciao {nome}, grazie per aver scelto NoiDemoliamo. Dopo un'attenta valutazione del tuo veicolo, non possiamo riconoscerti una cifra: per il valore e le condizioni generali risulterebbe antieconomico. Ti offriamo però la Demolizione Gratuita: ritiriamo il veicolo a domicilio, dove si trova, e tutti i costi sono a carico nostro. Riceverai il Certificato di Rottamazione.",
    testoCifra: "Ciao {nome}, grazie per aver scelto NoiDemoliamo. Dopo un'attenta valutazione del tuo veicolo, per la demolizione possiamo riconoscerti {cifra}. Se accetti, ritiriamo il veicolo a domicilio, dove si trova.",
  },
  // ⭐ 21/11 (Davide: "una pillola a fianco di Vuole demolire per scrivere
  // qualcosa di differente"): il messaggio LIBERO. Parte dal solo saluto e si
  // apre subito per scriverlo; vale per quel cliente e non si salva.
  { chiave: 'altro', nome: 'Altro', testo: 'Ciao {nome}, ', testoCifra: 'Ciao {nome}, ', libero: true },
]

/** Il primo nome del cliente con la maiuscola; vuoto se manca o se al suo
 *  posto c'è l'email */
function nomePerSaluto(nome: string | null | undefined): string {
  const primo = (nome || '').trim().split(/\s+/)[0] || ''
  if (!primo || primo.includes('@')) return ''
  return primo.charAt(0).toUpperCase() + primo.slice(1).toLowerCase()
}

/** ⭐ 20/11 (Davide: "il messaggio si indirizzi al nome del cliente, crea più
 *  impatto"): il messaggio pronto col nome al posto di {nome}, "Ciao Mario,
 *  grazie per aver scelto…". "Ciao" e non "Gentile" perché al cliente diamo
 *  del tu. Se il nome manca, il saluto si toglie e la frase riparte con la
 *  maiuscola. */
export function messaggioPronto(m: { testo: string }, nome: string | null | undefined): string {
  const primo = nomePerSaluto(nome)
  if (primo) return m.testo.split('{nome}').join(primo)
  const senza = m.testo.replace(/^[^,.!?\n]*\{nome\}\s*[,.!]?\s*/, '').replace(/\s*\{nome\}/g, '')
  return senza.charAt(0).toUpperCase() + senza.slice(1)
}

/** Il contrario: dal messaggio ritoccato per un cliente al testo da salvare
 *  per tutti, col nome di quel cliente rimesso a segnaposto */
export function messaggioDaSalvare(testo: string, nome: string | null | undefined): string {
  const primo = nomePerSaluto(nome)
  const pulito = testo.trim()
  const i = primo ? pulito.indexOf(primo) : -1
  return i < 0 ? pulito : pulito.slice(0, i) + '{nome}' + pulito.slice(i + primo.length)
}

/** Com'è scritta la risposta data dall'admin, ovunque compaia */
export function testoOfferta(tipo: string | null | undefined, importo: number | null | undefined): string {
  if (tipo === 'acquisto') return `Riconosciamo ${euro(importo)}`
  if (tipo === 'demolizione') return 'Demolizione Gratuita'
  return '—'
}

export const NOMI_CASISTICHE: Record<string, string> = {
  persona_fisica: 'Persona fisica',
  eredi_accettato: 'Eredi (accettata)',
  eredi_rinuncia: 'Eredi (con rinuncia)',
  societa: 'Società',
  societa_fallita: 'Società fallita',
  associazione: 'Associazione',
  non_intestatario: 'Non intestatario',
  targhe_straniere: 'Targhe straniere',
}
