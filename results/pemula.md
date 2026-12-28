# Playstyle results

Made by `npm run analyze -- --rounds 200 --seed 200001`: 4800 rounds (38400 games).
Minimum 0 points. Every style sat in the same seats on the same walls. ± is a 95% interval; "vs Seimbang" compares on identical walls.

## Meja lemah: Asal buang, Pemula, Pemula

| Style | Score / round | vs Seimbang | 1st place | Wins / game | Points / win | Fed a win | Open hand | Win turn |
|---|---|---|---|---|---|---|---|---|
| Tangan besar | 145 ±12 | +7 ±16 | 51% | 28% | 8.7 | 16% | 38% | 7.5 |
| Pemburu Pasangan | 142 ±11 | +4 ±14 | 48% | 28% | 8.6 | 15% | 29% | 7.5 |
| Seimbang | 138 ±12 | - | 50% | 35% | 6.8 | 17% | 49% | 7.1 |
| Bertahan | 135 ±11 | -2 ±14 | 48% | 31% | 7.4 | 13% | 30% | 7.0 |
| Tertutup | 134 ±11 | -4 ±13 | 52% | 28% | 8.0 | 14% | 0% | 7.1 |
| Adaptif | 134 ±11 | -4 ±4 | 50% | 34% | 6.7 | 16% | 49% | 7.1 |
| Pemburu Seragam | 130 ±11 | -8 ±13 | 51% | 33% | 6.9 | 16% | 59% | 7.1 |
| Cepat | 122 ±9 | -15 ±12 | 52% | 40% | 5.2 | 16% | 69% | 6.5 |

## Meja campur: Pemula, Pembalap, Seimbang

| Style | Score / round | vs Seimbang | 1st place | Wins / game | Points / win | Fed a win | Open hand | Win turn |
|---|---|---|---|---|---|---|---|---|
| Seimbang | 97 ±10 | - | 27% | 22% | 6.8 | 17% | 41% | 6.2 |
| Tertutup | 96 ±10 | -1 ±11 | 24% | 18% | 8.1 | 18% | 0% | 6.4 |
| Bertahan | 96 ±9 | -1 ±9 | 27% | 20% | 7.3 | 14% | 27% | 6.2 |
| Adaptif | 95 ±9 | -2 ±3 | 26% | 22% | 6.8 | 17% | 40% | 6.1 |
| Cepat | 93 ±8 | -4 ±10 | 25% | 26% | 5.4 | 16% | 63% | 5.7 |
| Tangan besar | 93 ±10 | -5 ±10 | 23% | 18% | 8.0 | 18% | 32% | 6.2 |
| Pemburu Pasangan | 92 ±10 | -5 ±10 | 19% | 17% | 8.2 | 17% | 24% | 6.4 |
| Pemburu Seragam | 88 ±10 | -9 ±9 | 21% | 20% | 6.7 | 18% | 50% | 6.2 |

## Meja kuat: Cepat, Seimbang, Tertutup

| Style | Score / round | vs Seimbang | 1st place | Wins / game | Points / win | Fed a win | Open hand | Win turn |
|---|---|---|---|---|---|---|---|---|
| Seimbang | 100 ±9 | - | 20% | 23% | 6.6 | 19% | 42% | 6.4 |
| Adaptif | 98 ±9 | -2 ±3 | 20% | 22% | 6.7 | 18% | 42% | 6.5 |
| Pemburu Pasangan | 98 ±10 | -2 ±8 | 25% | 20% | 7.5 | 18% | 26% | 6.7 |
| Bertahan | 96 ±9 | -4 ±7 | 21% | 22% | 6.6 | 15% | 32% | 6.4 |
| Tertutup | 93 ±10 | -7 ±9 | 20% | 19% | 7.4 | 19% | 0% | 6.5 |
| Cepat | 91 ±7 | -9 ±8 | 23% | 27% | 5.1 | 18% | 63% | 6.1 |
| Tangan besar | 90 ±10 | -10 ±9 | 18% | 18% | 7.6 | 18% | 34% | 6.9 |
| Pemburu Seragam | 90 ±9 | -10 ±8 | 19% | 21% | 6.7 | 20% | 51% | 6.5 |

## Jumlah joker awal

Average score per game playing Seimbang, and what changes if you force another style from the same hand.

| Start | Games | Win | Score / game | Seragam | Pasangan | Tangan besar | Cepat |
|---|---|---|---|---|---|---|---|
| 0 | 2164 | 14% | 8.6 ±0.8 | -0.9 ±0.8 | -0.1 ±0.9 | -0.6 ±0.9 | -0.7 ±0.8 |
| 1 | 880 | 37% | 17.7 ±1.7 | -1.2 ±1.8 | -1.1 ±1.6 | -0.7 ±1.9 | -1.0 ±1.7 |
| 2 | 144 | 60% | 32.8 ±5.9 | -6.1 ±5.7 | -2.3 ±5.6 | -6.0 ±5.8 | -2.0 ±4.8 |
| 3+ | 12 | 75% | 38.8 ±18.3 | -1.4 ±16.9 | -3.3 ±32.9 | -1.7 ±20.4 | +2.1 ±23.4 |

## Ubin terbanyak dalam satu motif

Average score per game playing Seimbang, and what changes if you force another style from the same hand.

| Start | Games | Win | Score / game | Seragam | Pasangan | Tangan besar | Cepat |
|---|---|---|---|---|---|---|---|
| ≤5 | 2344 | 23% | 12.0 ±0.9 | -1.0 ±0.9 | -0.3 ±0.9 | -0.4 ±1.0 | -1.0 ±0.9 |
| 6 | 606 | 22% | 12.8 ±1.9 | -1.5 ±2.1 | -0.9 ±2.1 | -3.1 ±1.8 | +0.1 ±1.8 |
| 7 | 180 | 26% | 14.3 ±3.8 | -3.6 ±4.3 | -0.3 ±3.9 | -1.3 ±4.7 | -1.9 ±4.0 |
| 8 | 58 | 24% | 14.5 ±7.1 | +1.5 ±6.2 | -1.9 ±5.4 | +2.4 ±10.0 | -2.1 ±5.5 |
| 9 | 12 | 17% | 15.9 ±15.0 | -4.9 ±7.2 | -4.0 ±8.0 | -2.6 ±6.1 | -0.6 ±12.3 |

## Jumlah pasangan awal

Average score per game playing Seimbang, and what changes if you force another style from the same hand.

| Start | Games | Win | Score / game | Seragam | Pasangan | Tangan besar | Cepat |
|---|---|---|---|---|---|---|---|
| 0 | 436 | 23% | 10.6 ±1.5 | -0.2 ±1.6 | +0.1 ±1.1 | -0.6 ±1.8 | +1.1 ±1.5 |
| 1 | 1110 | 21% | 10.8 ±1.1 | -0.6 ±1.1 | -0.2 ±1.0 | -0.4 ±1.1 | +0.1 ±1.0 |
| 2 | 1158 | 23% | 12.3 ±1.3 | -1.7 ±1.4 | -0.8 ±1.6 | -1.8 ±1.6 | -0.7 ±1.3 |
| 3 | 416 | 22% | 15.8 ±2.9 | -2.3 ±3.1 | -1.6 ±3.0 | -0.6 ±3.4 | -5.2 ±2.9 |
| 4 | 76 | 29% | 25.9 ±9.5 | -0.9 ±8.0 | +4.8 ±8.6 | +2.8 ±8.8 | -2.7 ±6.9 |
| 5+ | 4 | 25% | 30.3 ±53.6 | -26.8 ±52.4 | -28.0 ±54.9 | +3.5 ±6.9 | -28.0 ±54.9 |
