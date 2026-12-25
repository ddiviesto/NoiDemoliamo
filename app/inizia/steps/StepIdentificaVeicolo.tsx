'use client'

import { useState } from 'react'
import { ALIMENTAZIONI, Alimentazione, DatiVeicolo, TipoCambio, TipoMezzo } from '../../../types/pratica'
import { CampoModulo, PiedePasso, SceltaPillola, classeCampo } from './PezziFlusso'
import { CampoMarca } from './CampoMarca'

interface Props {
  dati: DatiVeicolo
  onUpdate: (d: Partial<DatiVeicolo>) => void
  onNext: () => void
}

interface Errors {
  anno?: string
  km?: string
  marca?: string
  modello?: string
  cambio?: string
  alimentazione?: string
}

// Mezzi per cui ha senso chiedere il tipo di cambio (per gli altri —
// moto, ciclomotori, imbarcazioni, velivoli — la scelta non appare).
const MEZZI_CON_CAMBIO: TipoMezzo[] = ['autovettura', 'minicar', 'furgone', 'pullman', 'camion', 'altro']

export function StepIdentificaVeicolo({ dati, onUpdate, onNext }: Props) {
  const [errors, setErrors] = useState<Errors>({})

  function update(field: keyof DatiVeicolo, value: string) {
    onUpdate({ [field]: value })
    setErrors(prev => ({ ...prev, [field]: undefined }))
  }

  // La scelta del cambio appare solo per i mezzi che ce l'hanno
  const haCambio = dati.tipo == null || MEZZI_CON_CAMBIO.includes(dati.tipo)

  function setCambio(v: TipoCambio) {
    onUpdate({ tipoCambio: v })
    setErrors(prev => ({ ...prev, cambio: undefined }))
  }

  function setAlimentazione(v: Alimentazione) {
    onUpdate({ alimentazione: v })
    setErrors(prev => ({ ...prev, alimentazione: undefined }))
  }

  // Formatta numero con separatore migliaia: 180000 → "180.000"
  function formatKm(value: string): string {
    const onlyDigits = value.replace(/\D/g, '')
    if (!onlyDigits) return ''
    return onlyDigits.replace(/\B(?=(\d{3})+(?!\d))/g, '.')
  }

  function handleKmChange(value: string) {
    const onlyDigits = value.replace(/\D/g, '')
    update('km', onlyDigits)
  }

  function validate(): Errors {
    const e: Errors = {}
    if (!dati.anno.trim()) e.anno = "Inserisci l'anno"
    if (!dati.km.trim()) e.km = 'Inserisci i km'
    if (!dati.marca.trim()) e.marca = 'Inserisci la marca'
    if (!dati.modello.trim()) e.modello = 'Inserisci il modello'
    if (haCambio && !dati.tipoCambio) e.cambio = 'Scegli il tipo di cambio'
    if (!dati.alimentazione) e.alimentazione = "Scegli l'alimentazione"
    return e
  }

  function handleContinua() {
    const e = validate()
    if (Object.keys(e).length > 0) {
      setErrors(e)
      const firstKey = Object.keys(e)[0]
      const el = document.getElementById(`field-${firstKey}`)
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      return
    }
    onNext()
  }

  return (
    <div className="passo-campi">
      <div className="passo-griglia">
        {/* ⭐ 25/12 (mockup "spunti-modulo", punto 9, Davide): anno e km sono
            due numeri corti, stanno affiancati come marca e modello */}
        <CampoModulo id="field-anno" label="Immatricolazione" errore={errors.anno}>
          <input
            type="number"
            inputMode="numeric"
            value={dati.anno}
            onChange={e => update('anno', e.target.value)}
            placeholder="Es. 2008"
            min={1950} max={2026}
            className={classeCampo(!!errors.anno, '[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none')}
          />
        </CampoModulo>
        <CampoModulo id="field-km" label="Chilometri" errore={errors.km}>
          <input
            type="text"
            inputMode="numeric"
            value={formatKm(dati.km)}
            onChange={e => handleKmChange(e.target.value)}
            placeholder="Es. 85.000"
            className={classeCampo(!!errors.km)}
          />
        </CampoModulo>
        <CampoModulo id="field-marca" label="Marca" errore={errors.marca}>
          <CampoMarca tipo={dati.tipo} valore={dati.marca} errore={!!errors.marca} onCambia={v => update('marca', v)} />
        </CampoModulo>
        <CampoModulo id="field-modello" label="Modello" errore={errors.modello}>
          <input
            type="text"
            value={dati.modello}
            onChange={e => update('modello', e.target.value)}
            placeholder="Es. Panda"
            className={classeCampo(!!errors.modello)}
          />
        </CampoModulo>

        {/* Cambio e alimentazione (⭐ 03/09, mockup A scelto da Davide):
            righe a tutta larghezza con pillole uguali. ⭐ 25/12: il cambio
            (solo mezzi che ce l'hanno) va a metà e metà, le sei
            alimentazioni fanno due righe da tre. */}
        {haCambio && (
          <CampoModulo id="field-cambio" label="Tipo di cambio" errore={errors.cambio} classe="col-span-2">
            <div className="scelte-griglia scelte-griglia--due">
              {(['manuale', 'automatico'] as const).map(v => (
                <SceltaPillola
                  key={v}
                  label={v === 'manuale' ? 'Manuale' : 'Automatico'}
                  presa={dati.tipoCambio === v}
                  errore={!!errors.cambio}
                  onClick={() => setCambio(v)}
                />
              ))}
            </div>
          </CampoModulo>
        )}
        <CampoModulo id="field-alimentazione" label="Alimentazione" errore={errors.alimentazione} classe="col-span-2">
          <div className="scelte-griglia">
            {ALIMENTAZIONI.map(a => (
              <SceltaPillola
                key={a.valore}
                label={a.nome}
                presa={dati.alimentazione === a.valore}
                errore={!!errors.alimentazione}
                onClick={() => setAlimentazione(a.valore)}
              />
            ))}
          </div>
        </CampoModulo>
      </div>

      <PiedePasso>
        <button
          onClick={handleContinua}
          className="btn-pagina"
        >
          Continua
        </button>
      </PiedePasso>
    </div>
  )
}
