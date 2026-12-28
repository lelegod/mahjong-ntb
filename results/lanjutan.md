# Playstyle results

Made by `npm run analyze -- --rounds 500 --seed 200001`: 12000 rounds (96000 games).
Minimum 5 points. Every style sat in the same seats on the same walls. ± is a 95% interval; "vs Seimbang" compares on identical walls.

## Meja lemah: Asal buang, Pemula, Pemula

| Style | Score / round | vs Seimbang | 1st place | Wins / game | Points / win | Fed a win | Open hand | Win turn |
|---|---|---|---|---|---|---|---|---|
| Tangan besar | 244 ±11 | +12 ±12 | 69% | 42% | 10.3 | 9% | 41% | 9.5 |
| Pemburu Pasangan | 238 ±9 | +6 ±11 | 72% | 43% | 9.9 | 8% | 23% | 9.3 |
| Pemburu Seragam | 235 ±10 | +3 ±12 | 68% | 44% | 9.5 | 9% | 60% | 9.3 |
| Adaptif | 233 ±8 | +2 ±4 | 74% | 48% | 8.6 | 8% | 41% | 8.9 |
| Seimbang | 232 ±8 | - | 73% | 47% | 8.6 | 8% | 40% | 8.9 |
| Tertutup | 231 ±9 | -1 ±11 | 69% | 45% | 9.1 | 8% | 0% | 9.3 |
| Cepat | 210 ±7 | -22 ±10 | 70% | 50% | 7.3 | 8% | 46% | 8.8 |
| Bertahan | 210 ±9 | -22 ±11 | 64% | 41% | 8.9 | 6% | 25% | 9.0 |

## Meja campur: Pemula, Pembalap, Seimbang

| Style | Score / round | vs Seimbang | 1st place | Wins / game | Points / win | Fed a win | Open hand | Win turn |
|---|---|---|---|---|---|---|---|---|
| Seimbang | 143 ±7 | - | 32% | 28% | 8.1 | 12% | 32% | 7.8 |
| Adaptif | 141 ±7 | -3 ±3 | 33% | 27% | 8.2 | 13% | 32% | 7.7 |
| Pemburu Pasangan | 140 ±8 | -3 ±9 | 30% | 24% | 9.4 | 12% | 18% | 7.9 |
| Tangan besar | 140 ±8 | -3 ±9 | 30% | 24% | 9.3 | 13% | 34% | 7.8 |
| Tertutup | 139 ±7 | -4 ±8 | 31% | 26% | 8.7 | 13% | 0% | 8.0 |
| Cepat | 137 ±6 | -6 ±7 | 33% | 30% | 7.2 | 13% | 38% | 7.5 |
| Bertahan | 137 ±7 | -7 ±8 | 30% | 26% | 8.4 | 9% | 20% | 7.5 |
| Pemburu Seragam | 132 ±7 | -12 ±8 | 28% | 25% | 8.6 | 14% | 50% | 7.9 |

## Meja kuat: Cepat, Seimbang, Tertutup

| Style | Score / round | vs Seimbang | 1st place | Wins / game | Points / win | Fed a win | Open hand | Win turn |
|---|---|---|---|---|---|---|---|---|
| Seimbang | 127 ±6 | - | 24% | 24% | 8.1 | 15% | 29% | 7.6 |
| Tertutup | 125 ±6 | -1 ±6 | 24% | 23% | 8.4 | 16% | 0% | 7.7 |
| Adaptif | 125 ±6 | -2 ±2 | 24% | 24% | 8.2 | 15% | 29% | 7.5 |
| Bertahan | 124 ±7 | -3 ±6 | 21% | 23% | 8.3 | 13% | 21% | 7.5 |
| Pemburu Pasangan | 123 ±7 | -4 ±6 | 21% | 21% | 9.0 | 15% | 17% | 7.7 |
| Cepat | 122 ±6 | -5 ±6 | 26% | 26% | 7.3 | 15% | 36% | 7.4 |
| Tangan besar | 121 ±7 | -6 ±6 | 21% | 20% | 9.1 | 16% | 31% | 7.8 |
| Pemburu Seragam | 117 ±6 | -9 ±6 | 20% | 21% | 8.5 | 18% | 46% | 7.7 |

## Jumlah joker awal

Average score per game playing Seimbang, and what changes if you force another style from the same hand.

| Start | Games | Win | Score / game | Seragam | Pasangan | Tangan besar | Cepat |
|---|---|---|---|---|---|---|---|
| 0 | 5404 | 18% | 12.7 ±0.7 | -1.3 ±0.7 | -0.5 ±0.7 | -0.7 ±0.7 | -0.4 ±0.7 |
| 1 | 2264 | 40% | 23.7 ±1.3 | -1.8 ±1.4 | -0.6 ±1.3 | -0.5 ±1.4 | -1.6 ±1.3 |
| 2 | 312 | 63% | 36.9 ±3.8 | +0.7 ±3.8 | +1.6 ±4.3 | +2.5 ±4.9 | +1.3 ±4.0 |
| 3+ | 20 | 85% | 57.0 ±20.7 | +5.5 ±10.6 | +21.4 ±22.4 | -5.8 ±15.4 | -3.9 ±15.2 |

## Ubin terbanyak dalam satu motif

Average score per game playing Seimbang, and what changes if you force another style from the same hand.

| Start | Games | Win | Score / game | Seragam | Pasangan | Tangan besar | Cepat |
|---|---|---|---|---|---|---|---|
| ≤5 | 5958 | 26% | 16.3 ±0.7 | -1.0 ±0.7 | -0.4 ±0.7 | -0.3 ±0.7 | -0.8 ±0.7 |
| 6 | 1454 | 28% | 17.8 ±1.5 | -2.1 ±1.7 | -0.7 ±1.5 | -0.9 ±1.7 | -1.0 ±1.5 |
| 7 | 460 | 29% | 19.5 ±2.8 | -3.0 ±3.4 | -0.8 ±2.8 | -1.8 ±3.0 | +2.3 ±2.8 |
| 8 | 112 | 33% | 23.5 ±6.5 | -0.1 ±7.1 | +1.9 ±6.6 | -2.1 ±6.4 | +2.5 ±6.9 |
| 9 | 16 | 38% | 35.9 ±27.2 | +6.9 ±32.3 | -0.8 ±2.3 | -7.4 ±13.7 | -26.0 ±26.6 |

## Jumlah pasangan awal

Average score per game playing Seimbang, and what changes if you force another style from the same hand.

| Start | Games | Win | Score / game | Seragam | Pasangan | Tangan besar | Cepat |
|---|---|---|---|---|---|---|---|
| 0 | 1020 | 29% | 15.8 ±1.5 | -0.5 ±1.6 | +0.4 ±1.2 | +0.2 ±1.7 | -0.2 ±1.5 |
| 1 | 2840 | 26% | 15.3 ±0.9 | -0.4 ±1.0 | -0.7 ±0.9 | -0.9 ±1.0 | -0.5 ±0.9 |
| 2 | 2864 | 26% | 17.2 ±1.0 | -2.5 ±1.1 | -1.1 ±1.1 | -1.4 ±1.1 | -1.1 ±1.0 |
| 3 | 1080 | 22% | 17.7 ±1.9 | -0.6 ±2.1 | +1.5 ±2.0 | +2.4 ±2.2 | -0.0 ±2.0 |
| 4 | 182 | 36% | 34.9 ±6.8 | -5.4 ±6.7 | -2.1 ±6.1 | -2.2 ±5.5 | -3.9 ±5.3 |
| 5+ | 14 | 43% | 55.4 ±33.5 | -7.1 ±33.9 | -3.9 ±21.0 | -3.9 ±21.0 | -2.6 ±22.2 |
