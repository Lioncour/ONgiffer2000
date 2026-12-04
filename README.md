# ONgiffer2000

Slack-slashkommando som poster Oslonøkkelen-gifer i kanalen. `/giff sus` poster sus.gif; `/giff` uten treff viser lista (bare for deg).

## Kjøre lokalt

    npm install
    npm start          # http://localhost:5000

## Deploy på Vercel (gratis)

1. vercel.com → Add New → Project → importer `Lioncour/ONgiffer2000`. Ingen build-innstillinger trengs.
2. Under Settings → Environment Variables: legg til `SLACK_SIGNING_SECRET` (fra Slack-appen, se under). Redeploy.
3. Sjekk at `https://<prosjekt>.vercel.app/` svarer `works`.

Gifene serveres som statiske filer fra `/giffer/`, og Express-appen kjører som én funksjon via `api/index.js`.

## Slack-appen

1. api.slack.com/apps → Create New App → From scratch → velg workspacet.
2. Slash Commands → Create New Command:
   - Command: `/giff`
   - Request URL: `https://<prosjekt>.vercel.app/`
3. Basic Information → App Credentials → kopier **Signing Secret** til `SLACK_SIGNING_SECRET`.
4. Install App → Install to Workspace (kan kreve godkjenning fra admin).

## Legge til en gif

Legg fila i `giffer/` og en linje i `gifs` i `index.js` (`kommando: 'fil.gif'`). Hold gifene under ca. 2 MB.

## Miljøvariabler

| Navn | Påkrevd | Hva |
|---|---|---|
| `SLACK_SIGNING_SECRET` | Anbefalt | Avviser forespørsler som ikke kommer fra Slack. Uten den godtas alt. |
| `BASE_URL` | Nei | Offentlig adresse, hvis den ikke kan leses fra forespørselen. |
| `PORT` | Nei | Lokal port (standard 5000). |
