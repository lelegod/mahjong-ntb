# Handover: Majiang ORAMA 108, NTB selection prep

Written 28 Dec 2026. Start here; the full rulebook wins over this summary if they differ.

## Goal

Kyle wants to enter the NTB (Nusa Tenggara Barat) majiang selection. He is learning the ORAMA 108 rules and wants a winning strategy. He is still fairly new to the rules, so explain simply.

**How he likes to work:** mostly casual Indonesian, on his phone. Short answers with small tables and concrete tile examples have worked. He often restates a rule to check it, so say clearly whether he has it right.

## Attach to the new session

1. The official rulebook PDF: "Panduan Lengkap Peraturan Poin 108", PB ORAMA, Versi 1 (November 2026), 47 pages
2. `Tangan Menang Majiang ORAMA 108.pdf`: the study sheet made here. Use the **8-page** version, not the older 7-page one
3. `build.py`: only needed to edit the study sheet

## Rules summary

**Setup**
- 144 tiles, 4 players, 8 games per round. Highest total score wins the round, not most wins.
- Win = 4 sets + 1 pair (14 tiles). Exceptions: 7 pairs, 13 orphans, 9 gates, 4 jokers, 8 flowers.
- East starts with 14 tiles, others 13. Flowers are swapped from the tail of the wall.
- CHI only from the player on the left. PONG, KANG and HU from anyone.

**Score**
- ZI-MO: points x 8; everyone else 0.
- HU: points x 6; discarder 0; the other two get points x 1.
- Losers are never deducted.
- Quads score directly even without winning: concealed +6, open +3 (not multiplied).
- Minimum to win: none for pemula, 5 points for lanjutan. Checked before multiplying.
- The point list is the same at both levels.

**Joker**
- Joker = one step above the indicator tile, same type (9 goes to 1). It looks like an ordinary tile.
- Winds: East > South > West > North > East. Dragons: Red > Green > White > Red.
- If the indicator is a red flower, all black flowers are jokers, and vice versa. Those must not be swapped.
- Never discard a joker, and never expose one to CHI/PONG/KANG a discard. Either means no win and no more calls or quads that game.
- HU on a discard with jokers in the closed hand is fine.

**Penalties and traps**
- False HU or wrong call: each opponent +5, and no win or calls that game.
- Passing a valid HU blocks HU on discards until after your next turn. ZI-MO is still allowed.
- Discard time: 5 seconds lanjutan, 8 pemula, plus two 15-second extensions per game.
- The winner must name the scoring items and what each joker represents. The referee need not help.

## Hand values (with joker / without joker)

| Hand | Points |
|---|---|
| 4 Deret Urut | 2 |
| 4 Trio | 3 |
| Setengah Seragam | 3 |
| Urutan Lengkap | 3 |
| Campuran Terminal | 3 |
| Tiga Surat Kecil | 3 |
| Tujuh Pasangan | 10 / 20 |
| Seragam Lengkap | 15 / 25 |
| Tiga Surat Besar | 20 / 30 |
| Semua Angin/Surat | 20 / 30 |
| Semua Terminal | 20 / 30 |
| Empat Angin Kecil | 25 / 35 |
| Empat Angin Besar | 30 / 40 |
| 13 Pusaka | 30 / 40 |
| 9 Pintu | 30 / 40 |
| Semua Kuartet | 40 / 50 |
| 4 Joker, or 8 Bunga | 10 |

**Extras**

| Item | Points |
|---|---|
| ZI-MO | +1 |
| Closed hand | +1 |
| Whole hand from the wall (replaces the two above) | +3 |
| Red dragon trio | +2 |
| Green or white dragon trio | +1 |
| Table-wind trio / seat-wind trio (stack) | +1 each |
| Pair of 2s or 8s (not with 7 pairs) | +1 |
| Each joker | +1 |
| No joker (already included in "without joker" values) | +2 |
| Two jokers as a pair | +10 |
| Three jokers as a trio | +20 |
| Each red flower | +1 |
| Flower matching seat | +1 |
| All 4 black flowers | +3 |
| All 4 red flowers | +7 |
| No flowers, dragons or winds | +2 |

## Strategy so far

This is Claude's analysis, not simulated or taken from the rulebook.

- Lean towards big hands: only 8 games, linear scoring, no deductions. One no-joker Seragam Lengkap by HU (150) equals five 5-point wins (30 each).
- 9+ tiles in one suit: chase Seragam Lengkap.
- 4-5 pairs early: chase Tujuh Pasangan and do not PONG.
- Two jokers: use them as the pair (+10).
- Weak hand, or safely ahead in the last game: win small and fast.
- Usually take a valid HU rather than wait for ZI-MO.
- In small hands a joker costs only 1 point compared with no joker. In big hands it costs much more.

## Points already clarified with Kyle

- Sets can be runs or triplets, not only triplets.
- Setengah Seragam: every set **and** the pair must be one number suit, winds or dragons. No second number suit.
- Urutan Lengkap: 123+456+789 in one suit; the fourth set and the pair are completely free.
- Setengah Seragam + 1 joker is only 4 points, so it cannot win at lanjutan without 1 more point.
- The gold star on the joker in the study sheet is only a marker made for the PDF.

## Selection status

- ORAMA NTB held a 16-player Road to Kejurnas tournament at One Mahjong, Mataram, on 14 Dec 2026, also used to scout athletes.
- The first Kejurnas was 21-22 Dec 2026 in Tangerang, using ORAMA 108.
- PB ORAMA said in November that a second Kejurnas was planned for January 2027. No exact date found.
- No upcoming NTB selection date was found.
- NTB chair named in the press: Syahbudin, S.P., M.Si. No contact details found.

Sources:
- https://lombokpost.jawapos.com/sportivo/2612140064/gelar-turnamen-road-to-kejurnas-2026-orama-ntb-kenalkan-majiang-sebagai-olahraga-strategi
- https://www.viva.co.id/sport/1952638-kejurnas-orama-2026-rampung-sumatera-selatan-keluar-sebagai-juara
- https://www.medcom.id/olahraga/sports-lainnya/MkM5Womk-pb-orama-bidik-keanggotaan-koni-siapkan-dua-kejurnas-majiang
- https://majiang.id/aturan/olahraga-orama/ (independent rules summary)

## Still open

1. Ask ORAMA NTB: next selection date, how to register, pemula or lanjutan, and whether players advance by table placing or total score.
2. Confirm with a referee that stacked patterns count, such as Empat Angin Kecil + Setengah Seragam. The rulebook does not forbid it.
3. Offered but not started: a quiz (show 14 tiles, Kyle names the hand and points), and advice on photos of his starting hands.
4. In his first table photo the tile count looked off (15 without flowers), and the joker indicator was never confirmed.
