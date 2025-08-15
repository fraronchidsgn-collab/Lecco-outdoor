# Lecco Outdoor — Mappa Locali all’Aperto

Mappa web/mobile con filtri stile Booking.com (Comune, Cibo, Drink, Location, Servizi, Prezzo) e schede locali a tutto schermo.

## Pubblicazione su GitHub Pages (metodo semplice)
1. Crea un nuovo repository pubblico su GitHub (es. `lecco-outdoor`).
2. Carica **tutti i file di questa cartella** nel repository (usa l’interfaccia web o `git`).
3. Vai su **Settings → Pages** e in **Build and deployment** seleziona **Source: Deploy from a branch**.
4. Scegli **Branch: `main`** e **Folder: `/ (root)`**, salva.
5. Dopo 1–2 minuti, l’app sarà visibile su `https://<tuo-utente>.github.io/<repo>/`.

## Dati
- `data/locali.json`: elenco locali (estendibile). Campi: `name, address, comune, lat, lng, proposal, position, price_band, contacts, tags{cibo,drink,location,servizi}, hours, best_link, image`.

## Personalizzazioni
- Per migliore anteprima WhatsApp/Telegram, cambia l’`og:image` in `index.html` con uno screenshot ospitato nel repository.

Buona mappa! 🍹🌊
