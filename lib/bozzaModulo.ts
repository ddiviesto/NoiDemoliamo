// ============================================================
// LA BOZZA DEL MODULO (demolizione e valutazione)
// ⭐ 25/12 (mockup "spunti-modulo", punto 3, scelto da Davide): il modulo
// lasciato a metà si ritrova per 7 GIORNI su quel dispositivo, anche dopo
// aver chiuso il browser. Prima viveva solo finché la scheda era aperta.
//
// Due copie:
//  - quella della SCHEDA (sessionStorage), completa: ricaricare la pagina non
//    fa perdere niente;
//  - quella che RESTA 7 giorni (localStorage), SENZA codice fiscale.
// ⚠️ La password e le foto non si salvano mai, in nessuna delle due.
// Chi chiama passa già le due versioni: qui non si decide cosa togliere.
// ============================================================

const DURATA = 7 * 24 * 60 * 60 * 1000

export const BOZZA_DEMOLIZIONE = 'noidemoliamo-bozza-inizia'
export const BOZZA_VALUTAZIONE = 'noidemoliamo-bozza-valutazione'

/** Cosa va rimesso quando si riprende dopo aver chiuso il browser. */
export type DaRifare = { cf: boolean; foto: boolean }

// La bozza la legge solo chi l'ha scritta: ogni flusso controlla i suoi campi
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Bozza = any

function daScheda(chiave: string): Bozza | null {
  const raw = sessionStorage.getItem(chiave)
  return raw ? JSON.parse(raw) : null
}

function daDispositivo(chiave: string): Bozza | null {
  const raw = localStorage.getItem(chiave)
  if (!raw) return null
  const { salvata, bozza } = JSON.parse(raw)
  if (typeof salvata !== 'number' || Date.now() - salvata > DURATA) {
    localStorage.removeItem(chiave)
    return null
  }
  return bozza ?? null
}

/** `tornato` = il cliente aveva chiuso il browser: gli si dice bentornato. */
export function leggiBozza(chiave: string, iniziata: (b: Bozza) => boolean): { bozza: Bozza; tornato: boolean } | null {
  try {
    const scheda = daScheda(chiave)
    if (scheda && iniziata(scheda)) return { bozza: scheda, tornato: false }
  } catch { /* bozza corrotta o memoria bloccata */ }
  try {
    const dispositivo = daDispositivo(chiave)
    if (dispositivo && iniziata(dispositivo)) return { bozza: dispositivo, tornato: true }
  } catch { /* come sopra: si riparte da capo */ }
  return null
}

/** `ridotta` null = modulo non ancora iniziato: la copia dei 7 giorni non si tocca. */
export function salvaBozza(chiave: string, completa: Bozza, ridotta: Bozza | null) {
  try { sessionStorage.setItem(chiave, JSON.stringify(completa)) } catch { /* il modulo va avanti senza bozza */ }
  if (!ridotta) return
  try { localStorage.setItem(chiave, JSON.stringify({ salvata: Date.now(), bozza: ridotta })) } catch { /* come sopra */ }
}

export function cancellaBozza(chiave: string) {
  try { sessionStorage.removeItem(chiave) } catch { /* non bloccante */ }
  try { localStorage.removeItem(chiave) } catch { /* non bloccante */ }
}

/**
 * Il passo da cui riprendere: quello lasciato, oppure prima se bisogna
 * riscrivere il codice fiscale o rimettere le foto (altrimenti la richiesta
 * partirebbe senza e nessuno se ne accorgerebbe).
 */
export function passoDiRipresa(idx: number, passi: string[], daRifare: DaRifare): number {
  let i = idx
  if (daRifare.foto) i = Math.min(i, passi.indexOf('foto'))
  if (daRifare.cf && passi.includes('cf')) i = Math.min(i, passi.indexOf('cf'))
  return i
}
