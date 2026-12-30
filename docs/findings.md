# What the simulations say

Source: `results/lanjutan.md` (12,000 rounds, minimum 5 points) and `results/pemula.md` (4,800 rounds, no minimum).
Scores are for a bot in one chair, against the same walls for every style.

These are bots playing bots, with a few rules still unconfirmed (see README). They are not real opponents. Trust the large gaps and ignore the small ones.

## At 5 points minimum

1. **At mixed and strong tables, style matters little.** Seven of the eight styles land within about 7 points per round of each other, which is about the margin of error. Playing each hand for what it is beats having a fixed style.
2. **Do not chase one suit by habit.** Pemburu Seragam was clearly behind at the mixed table (-12 ±8 per round) and the strong table (-9 ±6).
3. **Do not rush against weak players.** Cepat won the most games there (50%) but scored 22 ±10 less per round than Seimbang, because its wins were small.
4. **Avoiding dangerous discards costs you against weak players** (-22 ±11) and made no measurable difference elsewhere. The discarder only misses out on points x 1; nothing is deducted.
5. **Four pairs at the start is a strong hand:** 35 ±7 per game, against 15 to 18 with zero to three pairs.
6. **Jokers decide a lot:** 13 per game with none, 23 with one, 37 with two.
7. **Never calling costs nothing measurable.** Tertutup matched Seimbang at all three tables.

## With no minimum (pemula)

Fixed styles lose a little more at the strong table: Tangan besar -10 ±9, Pemburu Seragam -10 ±8, Cepat -9 ±8. Seimbang, Pemburu Pasangan and Adaptif are level. Games are faster and wins smaller.

## Checked against the earlier strategy notes (docs/handover.md)

| Earlier advice | Simulation |
|---|---|
| Lean towards big hands | Not confirmed. Tangan besar was +12 ±12 at the weak table (borderline) and level or slightly behind elsewhere. |
| 9+ tiles in one suit: chase Seragam Lengkap | Unknown. Only 16 such starting hands came up. |
| 4-5 pairs early: chase Tujuh Pasangan | Such hands are strong. Forcing the plan was no better than letting Seimbang choose. |
| Two jokers: use them as the pair | Not tested separately. |
| Take a valid HU rather than wait for ZI-MO | Not tested. Every bot always takes it. |

## Limits

- The bots' judgement was tuned by simulation, so "Seimbang" is a decent player and not perfect play. The review after each game comes from it.
- With 21 comparisons per level, one or two can look significant by luck.
