# Strike · Rivarolo Bowling

Demo pubblica su https://borinsimone.github.io/rivarolo-bowling/. GitHub Actions pubblica dist a ogni push su main con VITE_PAGES=true. Il modulo prepara una mail da inviare manualmente. Il sito pubblico non usa SQLite.

Usa Node 22.18+ e npm. Esegui `npm ci` e `npm run dev` per compilare e aprire http://127.0.0.1:5189. Dopo modifiche al frontend esegui `npm run build` e aggiorna la pagina.

## Gestione
Apri /gestione con utente admin e password generata nel file locale data/admin.txt. Proteggi questa cartella, che contiene anche requests.sqlite. Il server ascolta solo in locale. Per la demo usa dati fittizi.

Le richieste seguono gli orari ordinari, con arrivi ogni mezz'ora fino alle 23:30. Il gestore verifica manualmente la disponibilità e comunica telefonicamente l'esito. Nessuna assegnazione automatica delle piste o notifica. Prima della pubblicazione confermare regole, festività, prezzi e permessi sulle foto, predisporre hosting HTTPS, accessi e gestione dei dati personali.

Foto delle attività da bowlingrivarolo.it. Strike è un’illustrazione generata. [Foto torta da Unsplash](https://images.unsplash.com/photo-1464349095431-e9a21285b5f3). Valutazione da Maps fornita dal committente.

## Verifiche
`npm test` controlla gli orari. Con server locale attivo, `npx playwright install chromium --only-shell` e `node check.js` provano il flusso di richiesta e conferma e rimuovono la richiesta di test.
