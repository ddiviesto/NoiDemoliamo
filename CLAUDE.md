@AGENTS.md
Leggi sempre ARCHITETTURA.md: è la memoria completa del progetto dove ci sono dati stabili, policy, regole, flussi, e dati stabili su come è fatto il sito, oltre a questo ci sono dati stabili sul layout e la grafica del sito e delle componenti nella pagine. Non ci devono essere cose inutili. Chiedi sempre a Davide per capire cosa deve essere messo dentro o no. Una volta al giorno circa passa in rassegna con Davide per vedere se ci sono cose superflue da eliminare. Non deve essere troppo lungo se le cose sono cambiate si prendono in considerazione gli ultimi aggiornamenti, quelli vecchi vengono cancellati.



## Allineamento dei moduli (25/12, Davide)

Vale per demolizione, valutazione e "Completa la pratica". Le misure stanno in un posto solo, il blocco "L'ALLINEAMENTO DEL MODULO" di `app/globals.css`: nessun passo ha le sue.

- Righe sempre piene: due scelte a metà e metà, tre o sei a tre per riga. Campi e pillole alti 48px.
- Etichette e righe di aiuto partono dal bordo della pillola, senza rientro.
- 18px tra un campo e l'altro (`passo-campi`), 10px tra scelte vicine (`passo-scelte`). Niente margini messi a mano nel singolo passo.
- "Continua" sta sempre dentro `PiedePasso`, per ultimo nel passo, e ha la stessa misura ovunque. Su PC sta vicino ai campi, alla stessa altezza nei passi normali; nei passi lunghi viene dopo i campi e resta visibile mentre si scorre. Sul telefono è fisso in fondo allo schermo.
- Su PC la cima del titolo è alla stessa altezza del primo elemento a destra.
- Un passo nuovo o cambiato si controlla su PC e su telefono (390 e 360 di larghezza), anche con gli errori visibili.

Leggi sempre docs/casistiche/Casistiche\_Demolizione.md: è la fonte ufficiale delle 8 casistiche di demolizione (documenti da caricare, da consegnare al ritiro, moduli PDF, integrazioni fermo/targhe). Attieniti a questo documento per ogni lavoro sulle pratiche di demolizione. Chiedi sempre a Davide il permesso di modificare.

