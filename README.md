# Wrapped

Il contenuto del sito è in [src/recap.json](src/recap.json). Il file viene incorporato nella build pubblica. Usa solo dati e immagini che vuoi pubblicare.

## Come preparare un altro recap

1. Conserva una copia del JSON originale. In `app` cambia `firstName`, `lastName`, `brand`, `cover`, `description` e l’anteprima social. Il nome sulla copertina si ridimensiona per lasciar spazio all’anno.
2. Metti l’edizione da aprire per prima in cima a `editions`. Ogni anno è un numero univoco. Le altre edizioni compaiono nell’archivio. Con una sola edizione il pulsante dell’archivio scompare.
3. Per ogni edizione scegli le slide nell’ordine di lettura. La prima è la copertina, l’ultima ospita le azioni finali. Usa almeno due slide. Tieni stabili gli `id` per conservare i link come `#2026/caffe`. Il campo facoltativo `host` imposta un dominio dedicato e `legacyLinks` abilita i vecchi link senza anno.
4. Imposta `creator.showCreateButton` a `true` per mostrare «Crea il tuo». Con `false` i mini Wrapped già condivisi restano accessibili. Per disattivare anche i link personali imposta `creator.enabled` a `false`. Le etichette dei pulsanti e i messaggi sono in `ui`.
5. Esegui `npm run build` per controllare i dati e generare il sito in `dist/`. Il comando rigenera manifest, icone e cache offline. Pubblica la cartella alla radice di un dominio HTTPS.

### Esempio di slide

```json
{
  "id": "libri",
  "art": "moon",
  "color": "#9dcaff",
  "title": { "it": "Prima di dormire", "en": "Bedtime reading" },
  "value": 42,
  "unit": { "it": "libri iniziati", "en": "books started" },
  "joke": {
    "it": "Ho finito lo spazio sul comodino. I libri, ancora no.",
    "en": "I finished filling up my nightstand. Still working on the books."
  },
  "rows": [[1, { "it": "Libro finito", "en": "Book finished" }]]
}
```

- Una stringa semplice vale per entrambe le lingue. Per tradurre un campo usa un oggetto con `it` ed `en`. Il browser determina la prima lingua disponibile. Se nessuna corrisponde si usa `app.defaultLanguage`. Il pulsante memorizza la scelta sul dispositivo.
- Nelle slide delle edizioni puoi usare `{firstName}`, `{fullName}`, `{brand}`, `{cover}`, `{year}`, `{nextYear}` e `{latestYear}`.
- Per una slide testuale sostituisci `value` e `unit` con `heading`. I numeri sono formattati automaticamente. Puoi aggiungere `suffix`, righe `rows`, percentuali `bars` da 0 a 100, una chiusa `aside` e un `link` con `url`, `label` e una `quote` facoltativa. Con `shareAside` la chiusa finisce anche nel PNG.
- `art` indica il nome senza estensione di un WebP in `public/art/`. Per usare una nuova illustrazione aggiungila in quella cartella. Per cambiare l’icona imposta `app.icon` sul percorso di un SVG in `public/`, ad esempio `/favicon.svg`. Sostituisci anche `app.socialImage` con un’immagine da 1200 × 630 e aggiorna `socialAlt`. L’anteprima social statica usa l’italiano.
- I colori comuni sono in `app.theme`. Imposta `app.notes` a `[]` per togliere il suono. La sequenza di frequenze si ripete se le slide sono più numerose.
- In `app.autoplay`, `enabled` imposta la modalità iniziale e `delayMs` la durata di ogni slide in millisecondi (3500 per 3,5 secondi). Il pulsante accanto alle frecce memorizza la scelta sul dispositivo. Lo scorrimento si sospende quando apri un pannello o cambi scheda e si ferma sul finale.

### Mini Wrapped

Il modulo usa nome, anno, un profilo selezionabile e le quantità in `creator.questions`. Ogni domanda ha una chiave univoca, un’etichetta, un valore iniziale, un massimo, un passo e un moltiplicatore annuale. La slide con `metric` uguale alla chiave usa il totale. Le battute `jokes` sono lette in ordine e la prima con `below` maggiore della risposta vince. L’ultima non ha soglia. Una slide con `profile: true` usa il contenuto del profilo scelto.

Nei testi del mini Wrapped puoi usare `{name}`, `{year}`, `{nextYear}` e le chiavi delle domande come `{coffee}` per inserire i totali. Sulle slide metriche sono disponibili anche `{amount}` e `{multiplier}`. Il link personale contiene nome e risposte dopo il cancelletto. Chi riceve il link può leggerli.

## Prova locale

Con Node.js 22.12 o successivo esegui `npm ci`, poi `npm run dev` per modificare il sito. `npm test` controlla anche la compatibilità con i link storici di Luca. Se sostituisci le edizioni con un altro recap, adegua i test specifici ai nuovi dati.

Per provare l’installazione usa `npm run build` seguito da `npm run preview`. Apri il sito online, entra in **Condividi** o nell’indice e attendi **Disponibile offline**. Da qui puoi selezionare **Installa app**. Su iPhone e iPad usa **Condividi** in Safari e **Aggiungi alla schermata Home**.

Prova a disattivare la rete e ricaricare. Le slide, le illustrazioni, i font, il generatore e i PNG sono locali. I link esterni richiedono la rete.

Il sito controlla gli aggiornamenti all’apertura, quando torni sulla scheda o torna la connessione e ogni minuto mentre la pagina è visibile. Se cambia il contenuto della build, scarica prima tutti i file della nuova versione. Poi aggiorna le schede aperte sulla stessa slide, mantenendo le preferenze di lingua e riproduzione automatica. Se il download fallisce, resta disponibile la versione precedente e il sito riprova al controllo successivo.
