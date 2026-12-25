'use client'

// ============================================================
// TARGA E CODICE FISCALE NELLO STESSO PASSO (⭐ 25/12, Davide: "così
// risparmiamo una scheda"). Condiviso da demolizione e valutazione: titolo
// del passo e campo del codice fiscale (o partita IVA) stanno qui.
// Con le targhe straniere il codice fiscale non si chiede.
// ============================================================

import { Intestazione } from '../../../types/pratica'
import { CampoModulo, classeCampo } from './PezziFlusso'

/** Società e associazioni hanno anche il codice da 11 cifre. */
export function codiceDa11(intestazione: Intestazione | null): boolean {
  return intestazione === 'societa' || intestazione === 'associazione'
}

export function codiceValido(cf: string, intestazione: Intestazione | null): boolean {
  return cf.length === 16 || (codiceDa11(intestazione) && cf.length === 11)
}

/** Nome, titolo e spiegazione del passo. `artDel` = "dell'autovettura", "del furgone"… */
export function testiPassoTarga(intestazione: Intestazione | null, artDel: string): { banner: string; titolo: string; sotto: string } {
  if (intestazione === 'targhe_straniere') {
    return { banner: 'Targa', titolo: `Qual è la *targa* ${artDel}?`, sotto: 'Inserisci la targa estera così come appare sul mezzo.' }
  }
  if (intestazione === 'societa') {
    return { banner: 'Targa e partita IVA', titolo: '*Targa* e *partita IVA*', sotto: 'La targa la trovi sul libretto di circolazione, la partita IVA anche in visura camerale.' }
  }
  return {
    banner: 'Targa e codice fiscale',
    titolo: '*Targa* e *codice fiscale*',
    sotto: intestazione === 'associazione' ? 'La targa la trovi sul libretto di circolazione.' : 'Li trovi tutti e due sul libretto di circolazione.',
  }
}

// Di chi è il codice: cambia con l'intestazione scelta al passo 2
const TESTI: Partial<Record<Intestazione, { label: string; aiuto: string }>> = {
  societa: { label: 'Partita IVA della società', aiuto: 'Va bene anche il codice fiscale della società.' },
  associazione: { label: "Codice fiscale dell'associazione", aiuto: 'È sul certificato di attribuzione del codice fiscale.' },
  deceduto: { label: "Codice fiscale dell'intestatario deceduto", aiuto: 'Lo trovi sul libretto o sui documenti del defunto.' },
  altra_persona: { label: 'Codice fiscale di chi risulta intestatario al PRA', aiuto: 'Lo trovi sul libretto o sul certificato di proprietà.' },
}
const TESTI_MIEI = { label: 'Il tuo codice fiscale', aiuto: 'Ci serve per verificare eventuali fermi al PRA.' }

export function CampoCodiceFiscale({ intestazione, valore, errore, onCambia }: {
  intestazione: Intestazione | null
  valore: string
  errore?: boolean
  onCambia: (v: string) => void
}) {
  const da11 = codiceDa11(intestazione)
  const valido = codiceValido(valore, intestazione)
  const { label, aiuto } = (intestazione && TESTI[intestazione]) || TESTI_MIEI
  const mancano = 16 - valore.length

  return (
    <CampoModulo
      id="box-cf"
      label={label}
      errore={errore ? (da11 ? 'Servono 11 cifre (partita IVA) o 16 caratteri.' : 'Scrivi tutti i 16 caratteri del codice fiscale.') : undefined}
      aiuto={valido
        ? (valore.length === 11 ? 'Partita IVA valida' : 'Codice fiscale valido')
        : valore.length === 0 ? aiuto
          : da11 ? 'Partita IVA: 11 cifre. Codice fiscale: 16 caratteri.'
            : mancano === 1 ? 'Manca 1 carattere' : `Mancano ${mancano} caratteri`}
      aiutoTipo={valido ? 'ok' : undefined}
    >
      <input
        type="text"
        value={valore}
        onChange={e => onCambia(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))}
        placeholder={da11 ? '12345678901' : 'RSSMRA80A01H501Z'}
        aria-label={label}
        autoCapitalize="characters"
        autoComplete="off"
        spellCheck={false}
        className={classeCampo(errore, 'campo-pillola--grande uppercase')}
        maxLength={16}
      />
    </CampoModulo>
  )
}
