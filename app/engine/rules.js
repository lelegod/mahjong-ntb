// Every rule the simulator had to pick. "handover" = stated in docs/handover.md or the study sheet.
// "assumed" = neither says; check these against the official rulebook, then change the value here.
export const RULES = {
  minPoints: 5,          // handover: 5 lanjutan, 0 pemula
  games: 8,              // handover
  huMult: 6, zimoMult: 8, bystanderMult: 1, // handover
  quadConcealed: 6, quadOpen: 3,            // handover
  penalty: 5,            // handover: each opponent gets +5
  dealerStays: false,    // assumed: East moves on after every game
  tableWindEvery: 4,     // assumed: games 1-4 table wind Timur, 5-8 Selatan
  jokerPairKeepsEach: true, // assumed: +10 / +20 comes on top of +1 per joker
  allRedReplacesEach: true, // assumed: +7 replaces the four +1
  robQuad: false,        // assumed: no HU on a tile added to a PONG
  // assumed, fixed in code: a joker may stand for a fifth copy of a tile; a joker tile always counts as a joker,
  // even when used as itself; if two players can HU, the nearest in turn order wins.
};
export const pemula = { ...RULES, minPoints: 0 };
