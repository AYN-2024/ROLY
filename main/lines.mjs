// Decks 5 to 20 as five rows of five: B, R, Y tiles, # metal, a dot is empty. A script picked
// them for their chain reactions, which grow from deck to deck, and by how often a simulated
// new player wins the first try: easy to hard, with a breather at 8, 12, 15 and 19.
export const boards=[
 "R.B.#RB...#.R...B.R.RBB..",
 "..BB.....B.BR..B..R.R.BRR",
 "R...B..R.#RB.R..R.B..B..B",
 ".BRYY#.RY.RRB..YBBR.#B.##",
 ".#B.Y....YBYRBBY..RRBR#RY",
 "#Y...RB.B#RRBYY#R.RYYBB..",
 ".YB..YBRR.B.RY.YB...YB#RR",
 "..B..R..YB.Y.YRBYBRYRRB..",
 ".YYR##BB.#.YRYB.Y.RRB#R.B",
 "R...YBRR.Y.#BR.B..YBRYYB.",
 "RR..BYB.BYB..B#R.RYYYR...",
 "#.Y#B#RRYRY.B...B.RR#BYBY",
 "YRY.BY...B.B.Y..R.BYRRBR.",
 "YBRBRY..B#.R#.Y.RB...YYRB",
 "B..RYRRB.BYB..Y..YY.B.R.R",
 "B.RB.BB..BY..YRY.R.BR.RYY"
];
// The winning line shown on deck 4 and by a hint, for each deck. One letter per roll: L and R
// spin, l r u d flip, a dot lets the roll pass. Found by exhaustive search, fewest moves
// first, then the longest chain. Decks 1 to 3 have their own spin lessons.
export const lines=["","","","LRd","L.Ru","RLl",".RLu","LRl","L.Rr",".RLr","L.Rd",".L.Rd","LL.L.u",".RRu.L","L..L.u","L.Lu.","LLRd.",".L.Ld.R",".RL.L.d..","R.RL.d."];
export const fewest=[1,1,2,3,3,3,3,3,3,3,3,3,4,4,3,3,4,4,4,4];
