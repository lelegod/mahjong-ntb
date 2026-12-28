# Majiang ORAMA 108: NTB selection prep

Practice game, bots and simulations for the ORAMA Poin 108 rules. The app is in Indonesian and made for phones.

## Play

- **Phone or web:** deploy to Vercel (below), open the address, then "Add to Home Screen". It also works offline after the first visit.
- **On a computer:** `npm run play`, then open the printed address. Needs Node 22 or newer; nothing to install.

| Screen | What it does |
|---|---|
| Main | 8-game rounds against three bots: Mudah, Campur, Kuat, or Rahasia (hidden until the end). *Latihan* shows points and advice. *Tanding* has the clock and punishes a false HU. Rounds are saved and can be resumed. |
| Simulasi | Results of the big analysis, plus your own bot-against-bot runs on the phone. |
| Riwayat | Your scores, mistakes, and which bot style you play most like (after 3 rounds). |
| Panduan | Point list and the rules that are still assumptions. |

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

## Rules still to confirm

The official rulebook is not in this repository. Points and payouts follow `docs/handover.md`; everything marked "assumed" in `app/engine/rules.js` needs checking against the rulebook or with a referee.
