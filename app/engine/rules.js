// Rules of the simulator and where each comes from.
// [H] docs/handover.md and the study sheet (rulebook Versi 1, Nov 2026)
// [M] majiang.id/aturan/olahraga-orama, an independent summary of Panduan Ringkas Versi Kejuaraan 2026 (Final), read 28 Dec 2026
// [?] neither is clear: ask a referee
export const RULES = {
  minPoints: 5,          // [H][M] 5 lanjutan, 0 pemula
  games: 8,              // [H][M]
  huMult: 6, zimoMult: 8, bystanderMult: 1, // [H][M]
  quadConcealed: 6, quadOpen: 3,            // [H][M]
  penalty: 5,            // [H][M] each opponent gets +5 after a false call
  dealerStays: false,    // [M] East always moves on, also after a win or a draw
  tableWindEvery: 4,     // [M] games 1-4 table wind Timur, 5-8 Selatan
  noJokerOnBig: false,   // [?] [H] says the "without joker" value of big hands already includes +2 for no joker; [M] excludes it only for Tujuh Pasangan
  // [M] fixed in code: +10 joker pair and +20 joker trio replace the +1 per joker; a joker pair earns no +1 for 2 or 8;
  //     4 red flowers replace the +1 per flower and own-seat flower, 4 black replace the black own-seat flower;
  //     Empat Angin Kecil/Besar earn no wind trio points; 4 jokers or 8 flowers may be declared on your own turn;
  //     if two players can HU, the nearest in turn order wins.
  // [?] fixed in code: a joker tile always counts as a joker; it may stand for a fifth copy of a tile;
  //     a tile added to a PONG cannot be taken for HU.
};
export const pemula = { ...RULES, minPoints: 0 };
