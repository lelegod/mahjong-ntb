# Majiang ORAMA 108: NTB selection prep

Practice game, bots and simulations for the ORAMA Poin 108 rules. The app is in Indonesian and made for a laptop first (mouse or keyboard); it also runs on phones.

Keyboard: ← → choose a tile, Enter throws it. H = HU / ZI-MO, K = KANG, P = PONG, C / 2 / 3 = CHI, L = Lewat, Esc = pause.

The interface switches between Indonesian and English (ID / EN in the menu bar, or in the pause menu). Texts are in `app/i18n.js`.

## Play

- **Phone or web:** deploy to Vercel (below), open the address, then "Add to Home Screen". It also works offline after the first visit.
- **On a computer:** `npm run play`, then open the printed address. Needs Node 22 or newer; nothing to install.

| Screen | What it does |
|---|---|
| Main | 8-game rounds against three bots: Mudah, Campur, Kuat, or Rahasia (hidden until the end). *Santai* has no clock, *Tanding* does. You are only asked when there is something to take, and nothing coaches you during play. The review comes after each game. Rounds are saved and can be resumed. |
| Simulasi | Results of the big analysis, plus your own bot-against-bot runs. |
| Riwayat | Your scores, mistakes, and which bot style you play most like (after 3 rounds). |
| Poin | Point list and the rules that are still assumptions. |

## Simulate

```sh
npm run sim -- --players seimbang,cepat,pembalap,pemula --rounds 400
npm run analyze -- --rounds 500 --out results/lanjutan   # every style on the same walls, about 5 minutes
npm run analyze -- --rounds 200 --minPoints 0 --out results/pemula
npm test
```

Any rule in `app/engine/rules.js` can be changed from the command line, for example `--dealerStays true`.
To refresh the app's Simulasi screen: `cp results/lanjutan.json app/data/analysis.json`.

**Bots.** Weak: `acak` (random), `pemula` (calls almost everything, sometimes misses HU). Middle: `pembalap` (fastest hand, ignores points), `lumayan` (good but makes mistakes). Strong: `seimbang`, `cepat`, `besar`, `seragam`, `pasangan`, `tertutup`, `bertahan`, `adaptif`. No bot sees hidden tiles; a test checks this.

## Findings

See [docs/findings.md](docs/findings.md); full tables are in `results/`.

## Host it

- **Front (Vercel):** import this repository. `vercel.json` already points at `app/`; there is no build step.
- **Back (optional, your server):** shares history between devices and runs large simulations.

```sh
docker build -f server/Dockerfile -t mahjong-ntb .
docker run -d -p 8109:8109 -v mahjong-data:/data -e ACCESS_KEY=<16+ random characters> -e ALLOW_ORIGIN=https://<your-app>.vercel.app mahjong-ntb
```

Put it behind HTTPS, then enter the address and key in the app under Riwayat. `POST /simulate` takes `{"players":["seimbang","cepat","pemula","acak"],"rounds":1000}`.

## Layout

`app/` web app, `app/engine/` rules, scoring and bots (shared by app, tools and server), `tools/` command line, `server/` backend, `docs/` handover, study sheet and findings.

## Rules

`app/engine/rules.js` lists each rule with its source: the handover notes, or the summary of the official Versi Kejuaraan 2026 at <https://majiang.id/aturan/olahraga-orama/> (an independent site). The official rulebook itself is not in this repository.

Still to confirm with a referee:

1. Do big hands without a joker (Seragam Lengkap and up) also earn +2 "Tanpa joker"? The study sheet says no; the majiang.id table excludes it only for Tujuh Pasangan. Here: no. Try the other with `--noJokerOnBig true`.
2. After passing a HU, is only that tile blocked or every HU until your next turn ends? majiang.id states both. Here: every HU.
3. Does a joker tile used as itself still count as a joker? Here: yes.
4. Can a tile added to a PONG be taken for HU? Here: no.
