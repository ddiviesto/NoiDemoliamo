/**
 * Endpoint server-side: LA SVEGLIA DEL DATABASE.
 *
 * ⭐ 25/12 (Davide): col piano gratuito Supabase mette il progetto in pausa
 * dopo circa 7 giorni senza attività, e il sito online si apre ma non
 * funzionano accessi, richieste e admin. Una volta al giorno Vercel chiama
 * questo endpoint (orario in vercel.json), che fa una piccola lettura.
 *
 * È pubblico ma innocuo: usa la chiave pubblica (non quella di servizio),
 * non scrive niente e non restituisce nessun dato, solo se il database
 * risponde. Se non risponde dà 503, così si vede rosso nei log di Vercel.
 *
 * Non sveglia un progetto GIÀ in pausa: quello si riaccende solo a mano
 * dalla dashboard di Supabase. Col piano Pro non serve più.
 */

import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

// mai una risposta salvata: ogni chiamata deve arrivare davvero al database
export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!)
    const { error } = await supabase.from('veicoli_vendita').select('id').limit(1).abortSignal(AbortSignal.timeout(8000))
    if (error) throw new Error(error.message)
    return NextResponse.json({ sveglio: true })
  } catch (e) {
    console.error('[sveglia] il database non risponde:', e instanceof Error ? e.message : e)
    return NextResponse.json({ sveglio: false }, { status: 503 })
  }
}
