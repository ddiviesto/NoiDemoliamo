'use client'

// ============================================================
// STEP "A CHI È INTESTATO IL MEZZO" — CONDIVISO
// Lo usano il flusso demolizione (/inizia) e quello della valutazione
// (/vendi-auto): stesse sei scelte, stesse figure, stesse parole.
// ⚠️ Se si aggiunge o si cambia una scelta, si fa QUI e vale per tutti e due.
// ⭐ 25/12 (mockup "mockup-intestazione" A, Davide): righe a pillola come nel
// passo 1, con la spiegazione sempre sotto il nome (da questa risposta
// dipendono i documenti: si deve capire PRIMA di scegliere).
// ============================================================

import { Intestazione } from '../../../types/pratica'
import { SceltaRiga, ErrorBadge, PiedePasso } from './PezziFlusso'
import { FiguraIntestazione } from './FigureIntestazione'

const SCELTE: { valore: Intestazione; nome: string; spiega: string }[] = [
  { valore: 'me', nome: 'A un privato cittadino', spiega: "Il proprietario è una persona, non un'azienda" },
  { valore: 'societa', nome: 'A una società o azienda', spiega: 'Mezzo intestato a una ditta con partita IVA' },
  { valore: 'deceduto', nome: 'A una persona deceduta', spiega: 'Il proprietario è venuto a mancare' },
  { valore: 'associazione', nome: "A un'associazione", spiega: 'Mezzo intestato a un ente o associazione' },
  { valore: 'altra_persona', nome: 'Passaggio di proprietà non completato', spiega: 'Non risulto proprietario sui documenti' },
  { valore: 'targhe_straniere', nome: 'Il mezzo ha targhe straniere', spiega: "Veicolo immatricolato all'estero" },
]

export function StepIntestazione({ valore, onScegli, onContinua, errore }: {
  valore: Intestazione | null
  onScegli: (v: Intestazione) => void
  onContinua: () => void
  errore: boolean
}) {
  return (
    <>
      {errore && <ErrorBadge>Seleziona a chi è intestato il mezzo per continuare.</ErrorBadge>}
      <div className="scelte-righe">
        {SCELTE.map(s => (
          <SceltaRiga
            key={s.valore}
            figura={<FiguraIntestazione tipo={s.valore} />}
            nome={s.nome}
            spiega={s.spiega}
            presa={valore === s.valore}
            onClick={() => onScegli(s.valore)}
            errore={errore}
          />
        ))}
      </div>
      <PiedePasso>
        <button type="button" onClick={onContinua} className="btn-pagina">Continua</button>
      </PiedePasso>
    </>
  )
}
