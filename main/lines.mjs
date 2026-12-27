// The winning line shown on deck 4 and after a failed try, for each deck, under the rule
// that any 2 spins load 1 flick. One letter per roll: L and R spin, l r u d flick, a dot
// lets the roll pass. Found by exhaustive search, fewest moves first, then fewest rolls.
// Decks 1 to 3 have their own spin lessons.
export const lines=["", "", "", "RRd", "RR.d", "LRd", ".L.L..u", "RLu", ".RLd", ".RLr", "RLl", "R.Lr", "RLlR", "LL.u", "R.Ru", "RLl.R", "RRdR", ".RR.uL", ".LRr", ".RRu."];
