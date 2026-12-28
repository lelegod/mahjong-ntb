# Playstyle results

Made by `npm run analyze -- --rounds 200 --seed 200001`: 4800 rounds (38400 games).
Minimum 0 points. Every style sat in the same seats on the same walls. ± is a 95% interval; "vs Seimbang" compares on identical walls.

## Meja lemah: Asal buang, Pemula, Pemula

| Style | Score / round | vs Seimbang | 1st place | Wins / game | Points / win | Fed a win | Open hand | Win turn |
|---|---|---|---|---|---|---|---|---|
| Pemburu Pasangan | 142 ±11 | +7 ±13 | 48% | 29% | 8.5 | 14% | 29% | 7.4 |
| Tangan besar | 140 ±11 | +4 ±16 | 50% | 28% | 8.4 | 16% | 40% | 7.6 |
| Seimbang | 135 ±11 | - | 49% | 34% | 6.8 | 16% | 49% | 7.2 |
| Tertutup | 133 ±11 | -2 ±13 | 51% | 28% | 8.1 | 14% | 0% | 7.2 |
| Adaptif | 133 ±12 | -3 ±4 | 48% | 33% | 6.8 | 16% | 50% | 7.2 |
| Bertahan | 132 ±11 | -4 ±13 | 49% | 31% | 7.2 | 13% | 31% | 7.1 |
| Pemburu Seragam | 125 ±11 | -11 ±13 | 48% | 32% | 6.8 | 16% | 59% | 7.1 |
| Cepat | 123 ±9 | -12 ±12 | 54% | 40% | 5.2 | 16% | 70% | 6.5 |

## Meja campur: Pemula, Pembalap, Seimbang

| Style | Score / round | vs Seimbang | 1st place | Wins / game | Points / win | Fed a win | Open hand | Win turn |
|---|---|---|---|---|---|---|---|---|
| Seimbang | 98 ±10 | - | 27% | 22% | 6.8 | 17% | 42% | 6.3 |
| Adaptif | 97 ±10 | -2 ±2 | 26% | 22% | 6.8 | 17% | 41% | 6.2 |
| Tertutup | 95 ±10 | -3 ±11 | 25% | 18% | 8.2 | 18% | 0% | 6.5 |
| Pemburu Pasangan | 95 ±11 | -3 ±11 | 21% | 17% | 8.3 | 17% | 24% | 6.6 |
| Bertahan | 93 ±9 | -5 ±9 | 25% | 20% | 7.1 | 14% | 28% | 6.1 |
| Cepat | 92 ±8 | -6 ±9 | 24% | 27% | 5.3 | 16% | 63% | 5.7 |
| Tangan besar | 91 ±9 | -7 ±10 | 23% | 18% | 7.8 | 18% | 32% | 6.3 |
| Pemburu Seragam | 87 ±9 | -11 ±9 | 24% | 19% | 6.7 | 18% | 50% | 6.3 |

## Meja kuat: Cepat, Seimbang, Tertutup

| Style | Score / round | vs Seimbang | 1st place | Wins / game | Points / win | Fed a win | Open hand | Win turn |
|---|---|---|---|---|---|---|---|---|
| Pemburu Pasangan | 99 ±10 | +0 ±8 | 24% | 20% | 7.6 | 18% | 26% | 6.8 |
| Seimbang | 99 ±9 | - | 20% | 23% | 6.6 | 19% | 43% | 6.5 |
| Adaptif | 98 ±9 | -1 ±3 | 20% | 23% | 6.6 | 18% | 42% | 6.6 |
| Bertahan | 94 ±9 | -4 ±7 | 20% | 22% | 6.5 | 15% | 32% | 6.5 |
| Tertutup | 93 ±10 | -6 ±9 | 19% | 19% | 7.4 | 19% | 0% | 6.6 |
| Cepat | 91 ±7 | -8 ±7 | 23% | 27% | 5.1 | 18% | 63% | 6.1 |
| Pemburu Seragam | 90 ±9 | -9 ±8 | 18% | 21% | 6.6 | 20% | 51% | 6.6 |
| Tangan besar | 89 ±9 | -10 ±8 | 18% | 18% | 7.3 | 19% | 35% | 6.8 |

## Jumlah joker awal

Average score per game playing Seimbang, and what changes if you force another style from the same hand.

| Start | Games | Win | Score / game | Seragam | Pasangan | Tangan besar | Cepat |
|---|---|---|---|---|---|---|---|
| 0 | 2164 | 14% | 8.6 ±0.8 | -0.8 ±0.8 | -0.0 ±0.9 | -0.8 ±0.9 | -0.7 ±0.8 |
| 1 | 880 | 38% | 18.1 ±1.7 | -1.5 ±1.8 | -0.8 ±1.7 | -1.5 ±1.9 | -1.6 ±1.7 |
| 2 | 144 | 57% | 29.4 ±5.7 | -4.7 ±5.7 | +2.8 ±6.2 | -2.9 ±5.3 | +1.6 ±4.9 |
| 3+ | 12 | 75% | 41.0 ±19.0 | -11.9 ±14.9 | -7.1 ±27.4 | -0.8 ±19.1 | -0.1 ±26.2 |

## Ubin terbanyak dalam satu motif

Average score per game playing Seimbang, and what changes if you force another style from the same hand.

| Start | Games | Win | Score / game | Seragam | Pasangan | Tangan besar | Cepat |
|---|---|---|---|---|---|---|---|
| ≤5 | 2344 | 23% | 12.0 ±0.9 | -1.0 ±0.8 | +0.1 ±1.0 | -0.6 ±1.0 | -1.0 ±0.9 |
| 6 | 606 | 21% | 12.7 ±2.0 | -1.4 ±2.1 | -0.4 ±2.2 | -2.9 ±1.9 | -0.0 ±1.8 |
| 7 | 180 | 24% | 14.2 ±3.9 | -3.0 ±4.0 | -1.0 ±3.4 | -0.5 ±4.7 | -1.3 ±4.2 |
| 8 | 58 | 26% | 14.7 ±7.1 | -1.4 ±7.4 | -2.5 ±5.3 | -0.2 ±10.7 | -1.7 ±5.7 |
| 9 | 12 | 17% | 15.0 ±15.2 | -3.9 ±7.2 | -3.4 ±8.0 | -1.6 ±6.0 | -2.2 ±7.7 |

## Jumlah pasangan awal

Average score per game playing Seimbang, and what changes if you force another style from the same hand.

| Start | Games | Win | Score / game | Seragam | Pasangan | Tangan besar | Cepat |
|---|---|---|---|---|---|---|---|
| 0 | 436 | 24% | 10.9 ±1.5 | +0.0 ±1.7 | +0.3 ±1.4 | -1.6 ±1.8 | +1.0 ±1.5 |
| 1 | 1110 | 22% | 10.8 ±1.1 | -0.9 ±1.0 | -0.0 ±1.0 | -0.5 ±1.1 | -0.2 ±1.0 |
| 2 | 1158 | 23% | 12.2 ±1.3 | -1.6 ±1.4 | -0.2 ±1.6 | -1.9 ±1.6 | -0.6 ±1.3 |
| 3 | 416 | 21% | 15.1 ±2.9 | -1.6 ±2.9 | -0.6 ±3.1 | +0.2 ±3.4 | -4.3 ±2.8 |
| 4 | 76 | 32% | 28.2 ±9.8 | -4.0 ±7.7 | +1.5 ±8.2 | +0.1 ±8.1 | -5.1 ±7.2 |
| 5+ | 4 | 25% | 31.0 ±53.2 | -26.8 ±52.4 | -28.0 ±54.9 | +3.5 ±6.9 | -28.0 ±54.9 |
