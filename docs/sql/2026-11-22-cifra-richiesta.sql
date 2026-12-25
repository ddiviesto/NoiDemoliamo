-- ============================================================
-- 22/11/2026 · QUANTO VORREBBE RICAVARE IL CLIENTE
--
-- Davide: nel modulo di valutazione, subito dopo il tipo di veicolo, il
-- cliente dice quanto vorrebbe ricavare. Scrive una cifra, oppure tocca
-- "Fatemi voi la vostra valutazione".
--
-- Due colonne nuove nella richiesta di valutazione:
--   cifra_richiesta     la cifra scritta dal cliente, in euro (vuota se
--                       non l'ha scritta)
--   chiede_valutazione  vero se ha toccato "Fatemi voi la vostra
--                       valutazione"
-- Le richieste arrivate prima di oggi restano con la cifra vuota e
-- "falso": a loro la domanda non è stata fatta.
--
-- Finché questo file non è lanciato il modulo funziona lo stesso: la
-- richiesta si salva, ma senza la cifra.
--
-- Si può lanciare più volte senza danni.
-- ============================================================

alter table public.veicoli_vendita
  add column if not exists cifra_richiesta integer,
  add column if not exists chiede_valutazione boolean not null default false;
