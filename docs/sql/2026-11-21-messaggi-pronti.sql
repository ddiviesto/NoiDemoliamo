-- ============================================================
-- 21/11/2026 · I MESSAGGI PRONTI DELLA PROPOSTA
--
-- Davide: quando ritocco il messaggio della proposta di demolizione
-- gratuita ("Vuole venderla", "Vuole demolire") voglio che resti quello,
-- così col tempo si migliorano le parole che chiudono il cliente.
--
-- I testi di partenza stanno nel codice (lib/statiValutazione.ts).
-- Qui finisce solo il testo ritoccato, uno per messaggio pronto: quando
-- c'è, vale quello. Dove nel testo c'è {nome} il sito mette il nome del
-- cliente.
--
-- Sicurezza: nessuno legge o scrive dal browser. Ci passa solo il
-- server, da /api/admin-valutazioni, che controlla che sia l'admin.
--
-- Si può lanciare più volte senza danni.
-- ============================================================

create table if not exists public.messaggi_pronti (
  chiave text primary key,
  testo text not null,
  aggiornato_il timestamptz not null default now()
);

alter table public.messaggi_pronti enable row level security;
