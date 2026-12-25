/**
 * Endpoint admin per le RICHIESTE DI VALUTAZIONE (flusso D).
 *
 * `veicoli_vendita` ha le policy RLS "solo il proprietario vede le sue":
 * l'admin dal browser non vedrebbe niente, quindi la lista e le azioni
 * passano da qui col service role, SOLO admin (stesso schema di
 * /api/pratica-dati).
 *
 * Azioni (POST, body { azione, ...}):
 *   lista                         → tutte le richieste con le foto, e i messaggi
 *                                   pronti ritoccati da Davide (`messaggi`)
 *   salva_messaggio { chiave, testo }
 *                                 → il nuovo testo di un messaggio pronto
 *                                   (tabella messaggi_pronti, SQL del 21/11)
 *   rispondi { id, tipo, importo, messaggio }
 *                                 → salva la proposta e mette "risposta_inviata"
 *                                   (tipo 'demolizione' = demolizione gratuita,
 *                                    tipo 'acquisto' = una cifra)
 *   chiudi { id }                 → "chiusa" (senza seguito)
 *   riapri { id }                 → torna "da_valutare" (anche per cambiare la proposta)
 *
 * ⚠️ Le email al cliente si faranno col lavoro Resend: qui va ricordato
 * che "rispondi" è il momento dell'email "proposta pronta".
 */

import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { MESSAGGI_PRONTI } from '@/lib/statiValutazione'

const ADMIN_EMAIL = 'ddiviesto@gmail.com'

const CAMPI = 'id, user_id, stato, aggiornato_il, tipo_mezzo, tipo_mezzo_altro, marca, modello, anno, km, tipo_cambio, alimentazione, incidentato, va_in_moto, marciante, parti_mancanti, note_veicolo, indirizzo, comune, provincia, cap, targa, targhe_presenti, codice_fiscale, intestazione, eredi_rinuncia, societa_fallita, casistica, fermo_amministrativo, nome_richiedente, telefono, offerta_tipo, offerta_importo, offerta_messaggio, offerta_inviata_il, risposta_cliente, risposta_il, pratica_id, note_admin, creato_il, aggiornato_il'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const azione: string = body.azione

    // Solo admin
    const authHeader = req.headers.get('authorization')
    if (!authHeader?.startsWith('Bearer ')) return NextResponse.json({ error: 'Non autorizzato' }, { status: 401 })
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
    const supabaseUser = createClient(supabaseUrl, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!)
    const { data: { user } } = await supabaseUser.auth.getUser(authHeader.substring(7))
    if (!user || user.email !== ADMIN_EMAIL) return NextResponse.json({ error: 'Non autorizzato' }, { status: 401 })

    const supabase = createClient(supabaseUrl, process.env.SUPABASE_SERVICE_ROLE_KEY!)

    if (azione === 'lista') {
      // ⭐ 23/11: con la cifra che il cliente vorrebbe ricavare (SQL del 22/11).
      // Se le due colonne non ci sono ancora la lista si carica lo stesso, senza.
      type Riga = Record<string, unknown> & { id: string; user_id: string }
      const leggi = (campi: string) => supabase.from('veicoli_vendita').select(campi).order('creato_il', { ascending: false })
      let risposta = await leggi(`${CAMPI}, cifra_richiesta, chiede_valutazione`)
      if (risposta.error && /cifra_richiesta|chiede_valutazione/.test(risposta.error.message)) risposta = await leggi(CAMPI)
      if (risposta.error) throw risposta.error
      const righe = (risposta.data || []) as unknown as Riga[]
      const ids = (righe || []).map(r => r.id)
      const { data: foto } = ids.length
        ? await supabase.from('foto_veicoli_vendita').select('veicolo_vendita_id, url, posizione, creato_il').in('veicolo_vendita_id', ids).order('creato_il')
        : { data: [] }
      const perRichiesta: Record<string, { url: string; posizione: string | null }[]> = {}
      for (const f of foto || []) (perRichiesta[f.veicolo_vendita_id] ||= []).push({ url: f.url, posizione: f.posizione })
      // ⭐ 19/11: l'email dell'account, come nella scheda Cliente delle pratiche
      // (dal browser l'admin non può leggere `utenti`: ognuno vede solo sé)
      const idUtenti = [...new Set((righe || []).map(r => r.user_id).filter(Boolean))]
      const { data: utenti } = idUtenti.length
        ? await supabase.from('utenti').select('id, email').in('id', idUtenti)
        : { data: [] }
      const emailDi: Record<string, string | null> = {}
      for (const u of utenti || []) emailDi[u.id] = u.email || null
      // ⭐ 21/11: i messaggi pronti che Davide ha ritoccato e salvato. Se la
      // tabella non c'è ancora (SQL non lanciato) si va avanti coi testi di partenza.
      const { data: salvati } = await supabase.from('messaggi_pronti').select('chiave, testo')
      const messaggi: Record<string, string> = {}
      for (const m of salvati || []) messaggi[m.chiave] = m.testo
      return NextResponse.json({ richieste: (righe || []).map(r => ({ ...r, email: emailDi[r.user_id] || null, foto: perRichiesta[r.id] || [] })), messaggi })
    }

    if (azione === 'salva_messaggio') {
      const chiave: string = body.chiave
      // i ritocchi della demolizione stanno sotto la chiave, quelli della cifra sotto chiave + "_cifra"
      if (!MESSAGGI_PRONTI.some(m => !m.libero && (chiave === m.chiave || chiave === `${m.chiave}_cifra`))) return NextResponse.json({ error: 'Messaggio pronto sconosciuto' }, { status: 400 })
      const testo = typeof body.testo === 'string' ? body.testo.trim() : ''
      if (!testo) return NextResponse.json({ error: 'Il testo è vuoto' }, { status: 400 })
      if (testo.length > 3000) return NextResponse.json({ error: 'Il testo è troppo lungo' }, { status: 400 })
      const { error } = await supabase.from('messaggi_pronti').upsert({ chiave, testo, aggiornato_il: new Date().toISOString() })
      if (error) {
        console.error('Errore salva_messaggio:', error)
        // tabella mancante: lo dice chiaro, così si sa cosa fare
        const manca = error.code === '42P01' || error.code === 'PGRST205'
        return NextResponse.json({ error: manca ? 'Manca la tabella dei messaggi pronti: va lanciato in Supabase il file SQL del 21/11' : 'Errore del server' }, { status: 500 })
      }
      return NextResponse.json({ ok: true })
    }

    const id: string | undefined = body.id
    if (!id) return NextResponse.json({ error: 'Manca id' }, { status: 400 })
    const { data: richiesta } = await supabase.from('veicoli_vendita').select('id, stato').eq('id', id).single()
    if (!richiesta) return NextResponse.json({ error: 'Richiesta non trovata' }, { status: 404 })

    const adesso = new Date().toISOString()

    if (azione === 'rispondi') {
      const tipo: string = body.tipo
      if (tipo !== 'demolizione' && tipo !== 'acquisto') return NextResponse.json({ error: 'Tipo di proposta non valido' }, { status: 400 })
      const importo = tipo === 'acquisto' ? Math.round(Number(body.importo)) : null
      if (tipo === 'acquisto' && (!importo || importo <= 0)) return NextResponse.json({ error: 'Scrivi un importo' }, { status: 400 })
      const messaggio = typeof body.messaggio === 'string' ? body.messaggio.trim() : ''
      if (tipo === 'demolizione' && !messaggio) return NextResponse.json({ error: 'Scrivi il messaggio per il cliente' }, { status: 400 })
      if (richiesta.stato === 'passata_demolizione') return NextResponse.json({ error: 'La richiesta è già diventata una pratica' }, { status: 400 })
      const { error } = await supabase.from('veicoli_vendita').update({
        stato: 'risposta_inviata',
        offerta_tipo: tipo,
        offerta_importo: importo,
        offerta_messaggio: messaggio || null,
        offerta_inviata_il: adesso,
        risposta_cliente: null,
        risposta_il: null,
        aggiornato_il: adesso,
      }).eq('id', id)
      if (error) throw error
      // TODO Resend: email "risposta pronta" al cliente
      return NextResponse.json({ ok: true })
    }

    if (azione === 'chiudi') {
      if (richiesta.stato === 'passata_demolizione') return NextResponse.json({ error: 'La richiesta è già diventata una pratica' }, { status: 400 })
      const { error } = await supabase.from('veicoli_vendita').update({ stato: 'chiusa', aggiornato_il: adesso }).eq('id', id)
      if (error) throw error
      return NextResponse.json({ ok: true })
    }

    if (azione === 'riapri') {
      if (richiesta.stato === 'passata_demolizione') return NextResponse.json({ error: 'La richiesta è già diventata una pratica' }, { status: 400 })
      const { error } = await supabase.from('veicoli_vendita').update({
        stato: 'da_valutare', offerta_tipo: null, offerta_importo: null, offerta_messaggio: null, offerta_inviata_il: null,
        risposta_cliente: null, risposta_il: null, aggiornato_il: adesso,
      }).eq('id', id)
      if (error) throw error
      return NextResponse.json({ ok: true })
    }

    return NextResponse.json({ error: 'Azione sconosciuta' }, { status: 400 })
  } catch (e: unknown) {
    console.error('Errore admin-valutazioni:', e)
    return NextResponse.json({ error: 'Errore del server' }, { status: 500 })
  }
}
