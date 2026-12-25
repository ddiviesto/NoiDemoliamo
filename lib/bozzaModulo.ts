// ============================================================
// LA BOZZA DEL MODULO (demolizione e valutazione)
// ⭐ 25/12 (Davide: "riprende dal punto dove era rimasto, semplice e basta"):
// il modulo lasciato a metà si ritrova per 7 GIORNI su quel dispositivo,
// anche dopo aver chiuso il browser: stesso passo, stesse risposte, nessun
// avviso e niente da rifare.
//
// Due copie uguali: quella della scheda (sessionStorage), così due schede
// aperte non si mescolano, e quella che resta 7 giorni (localStorage).
// ⚠️ La password e le foto non si salvano mai: chi chiama non le passa.
// ============================================================

const DURATA = 7 * 24 * 60 * 60 * 1000

export const BOZZA_DEMOLIZIONE = 'noidemoliamo-bozza-inizia'
export const BOZZA_VALUTAZIONE = 'noidemoliamo-bozza-valutazione'

// La bozza la legge solo chi l'ha scritta: ogni flusso controlla i suoi campi
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Bozza = any

// Iniziata = il cliente ha scelto almeno il tipo di veicolo
function iniziata(b: Bozza): boolean {
  return !!(b?.dati?.veicolo ?? b?.veicolo)?.tipo
}

// Dal 25/12 targa e codice fiscale sono UN passo solo: chi aveva iniziato
// prima era un numero più avanti, e ritroverebbe il passo sbagliato.
// (Le bozze durano 7 giorni: da gennaio 2027 questa funzione si può togliere)
function conPassiNuovi(b: Bozza): Bozza {
  if (!b || b.passiUniti) return b
  const { intestazione } = b.dati ?? b
  const chiave = b.dati ? 'curIdx' : 'idx'
  const targa = (b.dati ? 5 : 6) + (intestazione === 'deceduto' || intestazione === 'societa' ? 1 : 0)
  return intestazione !== 'targhe_straniere' && b[chiave] > targa ? { ...b, [chiave]: b[chiave] - 1 } : b
}

export function leggiBozza(chiave: string): Bozza | null {
  try {
    const scheda = JSON.parse(sessionStorage.getItem(chiave) ?? 'null')
    if (iniziata(scheda)) return conPassiNuovi(scheda)
  } catch { /* bozza corrotta o memoria bloccata */ }
  try {
    const copia = JSON.parse(localStorage.getItem(chiave) ?? 'null')
    if (!copia) return null
    if (typeof copia.salvata === 'number' && Date.now() - copia.salvata <= DURATA) return iniziata(copia.bozza) ? conPassiNuovi(copia.bozza) : null
    localStorage.removeItem(chiave)
  } catch { /* come sopra: si riparte da capo */ }
  return null
}

export function salvaBozza(chiave: string, dati: Bozza) {
  const bozza = { ...dati, passiUniti: true }
  try { sessionStorage.setItem(chiave, JSON.stringify(bozza)) } catch { /* il modulo va avanti senza bozza */ }
  // un modulo appena aperto e vuoto non deve cancellare quello lasciato a metà
  if (!iniziata(bozza)) return
  try { localStorage.setItem(chiave, JSON.stringify({ salvata: Date.now(), bozza })) } catch { /* come sopra */ }
}

export function cancellaBozza(chiave: string) {
  try { sessionStorage.removeItem(chiave) } catch { /* non bloccante */ }
  try { localStorage.removeItem(chiave) } catch { /* non bloccante */ }
}
