# Playstyle results

Made by `npm run analyze -- --rounds 500 --seed 200001`: 12000 rounds (96000 games).
Minimum 5 points. Every style sat in the same seats on the same walls. ± is a 95% interval; "vs Seimbang" compares on identical walls.

## Meja lemah: Asal buang, Pemula, Pemula

| Style | Score / round | vs Seimbang | 1st place | Wins / game | Points / win | Fed a win | Open hand | Win turn |
|---|---|---|---|---|---|---|---|---|
| Tangan besar | 241 ±10 | +10 ±12 | 69% | 42% | 10.2 | 9% | 42% | 9.5 |
| Pemburu Pasangan | 236 ±9 | +5 ±11 | 71% | 43% | 9.9 | 8% | 23% | 9.3 |
| Adaptif | 234 ±8 | +3 ±3 | 72% | 48% | 8.7 | 8% | 41% | 8.9 |
| Seimbang | 231 ±8 | - | 72% | 47% | 8.7 | 8% | 41% | 8.9 |
| Tertutup | 231 ±9 | -0 ±11 | 67% | 45% | 9.1 | 8% | 0% | 9.3 |
| Pemburu Seragam | 230 ±10 | -1 ±12 | 65% | 43% | 9.5 | 9% | 59% | 9.3 |
| Bertahan | 210 ±9 | -21 ±11 | 64% | 41% | 8.9 | 7% | 25% | 9.0 |
| Cepat | 210 ±7 | -21 ±10 | 69% | 50% | 7.3 | 8% | 46% | 8.8 |

## Meja campur: Pemula, Pembalap, Seimbang

| Style | Score / round | vs Seimbang | 1st place | Wins / game | Points / win | Fed a win | Open hand | Win turn |
|---|---|---|---|---|---|---|---|---|
| Seimbang | 142 ±7 | - | 33% | 28% | 8.2 | 13% | 32% | 7.8 |
| Pemburu Pasangan | 142 ±8 | -0 ±8 | 30% | 24% | 9.5 | 12% | 18% | 8.0 |
| Adaptif | 141 ±7 | -2 ±3 | 34% | 27% | 8.3 | 13% | 33% | 7.7 |
| Tertutup | 139 ±7 | -3 ±8 | 32% | 26% | 8.7 | 12% | 0% | 7.9 |
| Tangan besar | 139 ±8 | -4 ±9 | 27% | 24% | 9.2 | 13% | 35% | 7.9 |
| Bertahan | 138 ±7 | -4 ±8 | 31% | 26% | 8.5 | 9% | 21% | 7.6 |
| Cepat | 138 ±6 | -5 ±8 | 32% | 30% | 7.2 | 13% | 39% | 7.6 |
| Pemburu Seragam | 135 ±7 | -7 ±8 | 28% | 25% | 8.6 | 14% | 50% | 8.0 |

## Meja kuat: Cepat, Seimbang, Tertutup

| Style | Score / round | vs Seimbang | 1st place | Wins / game | Points / win | Fed a win | Open hand | Win turn |
|---|---|---|---|---|---|---|---|---|
| Seimbang | 127 ±6 | - | 23% | 25% | 8.0 | 15% | 30% | 7.5 |
| Tertutup | 126 ±6 | -1 ±6 | 24% | 23% | 8.4 | 16% | 0% | 7.7 |
| Adaptif | 126 ±6 | -1 ±3 | 24% | 24% | 8.1 | 15% | 30% | 7.5 |
| Pemburu Pasangan | 124 ±7 | -3 ±6 | 21% | 21% | 9.0 | 15% | 18% | 7.7 |
| Bertahan | 124 ±7 | -3 ±6 | 22% | 23% | 8.2 | 13% | 22% | 7.5 |
| Cepat | 123 ±6 | -4 ±6 | 25% | 26% | 7.3 | 15% | 36% | 7.5 |
| Tangan besar | 122 ±7 | -5 ±6 | 21% | 21% | 9.0 | 16% | 32% | 7.8 |
| Pemburu Seragam | 118 ±7 | -8 ±6 | 21% | 22% | 8.5 | 17% | 47% | 7.8 |

## Jumlah joker awal

Average score per game playing Seimbang, and what changes if you force another style from the same hand.

| Start | Games | Win | Score / game | Seragam | Pasangan | Tangan besar | Cepat |
|---|---|---|---|---|---|---|---|
| 0 | 5404 | 18% | 12.8 ±0.7 | -0.9 ±0.7 | -0.6 ±0.7 | -0.7 ±0.7 | -0.4 ±0.7 |
| 1 | 2264 | 40% | 23.2 ±1.3 | -1.3 ±1.4 | -0.0 ±1.3 | -0.2 ±1.4 | -1.0 ±1.3 |
| 2 | 312 | 64% | 37.5 ±3.8 | -1.5 ±3.9 | +2.7 ±4.2 | -0.1 ±4.3 | +0.8 ±4.0 |
| 3+ | 20 | 85% | 59.3 ±20.8 | +1.1 ±11.5 | +20.8 ±21.6 | -4.3 ±14.8 | -7.8 ±15.8 |

## Ubin terbanyak dalam satu motif

Average score per game playing Seimbang, and what changes if you force another style from the same hand.

| Start | Games | Win | Score / game | Seragam | Pasangan | Tangan besar | Cepat |
|---|---|---|---|---|---|---|---|
| ≤5 | 5958 | 25% | 16.2 ±0.7 | -1.0 ±0.7 | -0.2 ±0.7 | -0.4 ±0.7 | -0.8 ±0.7 |
| 6 | 1454 | 28% | 17.8 ±1.5 | -0.9 ±1.8 | -0.3 ±1.6 | -1.1 ±1.6 | -0.7 ±1.5 |
| 7 | 460 | 30% | 19.8 ±2.8 | -1.9 ±3.5 | -1.6 ±2.8 | +0.1 ±3.1 | +2.4 ±2.8 |
| 8 | 112 | 30% | 22.8 ±6.6 | -0.3 ±6.8 | +3.6 ±7.2 | -4.3 ±5.9 | +2.8 ±6.9 |
| 9 | 16 | 31% | 30.8 ±26.0 | +15.2 ±34.3 | +1.1 ±4.4 | -2.6 ±7.3 | -19.8 ±25.9 |

## Jumlah pasangan awal

Average score per game playing Seimbang, and what changes if you force another style from the same hand.

| Start | Games | Win | Score / game | Seragam | Pasangan | Tangan besar | Cepat |
|---|---|---|---|---|---|---|---|
| 0 | 1020 | 29% | 16.2 ±1.6 | -0.6 ±1.6 | -0.5 ±1.1 | -0.9 ±1.7 | -1.0 ±1.5 |
| 1 | 2840 | 26% | 15.3 ±0.9 | -0.2 ±1.0 | -0.4 ±0.9 | -0.9 ±1.0 | -0.2 ±0.9 |
| 2 | 2864 | 26% | 16.8 ±1.0 | -1.7 ±1.1 | -0.8 ±1.1 | -1.0 ±1.1 | -0.7 ±1.0 |
| 3 | 1080 | 22% | 17.9 ±2.0 | -0.8 ±2.1 | +2.3 ±2.1 | +2.0 ±2.2 | -0.1 ±2.0 |
| 4 | 182 | 35% | 35.1 ±6.9 | -4.9 ±6.9 | -1.5 ±6.7 | -1.8 ±5.6 | -3.7 ±5.3 |
| 5+ | 14 | 57% | 63.5 ±31.4 | -7.1 ±33.5 | -12.0 ±18.2 | -0.9 ±28.8 | -11.2 ±18.5 |
