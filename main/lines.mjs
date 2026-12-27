// Decks 5 to 20 as five rows of five: B, R, Y tiles, # metal, a dot is empty. A script picked
// them by how often a simulated new player wins the first try, easy to hard with a breather
// at 8, 12, 15 and 19. Their shortest wins all end on a flip.
export const boards=[
 "..BR#...##..R...B.RR.B..R",
 "..B.R....R....#...BR..RBR",
 "R..R.B.....BB.#...R.BB..R",
 "B......B#R.BB.R..R.#RR...",
 ".#BB..BR.R.BR..R.BR.#.#..",
 "RR.BRB..B....RR........BB",
 ".B..#..B.......BBRR.#R#R#",
 "RRBB.#..B.#.R..#R...#.B.B",
 "R.B..RYBY...YB.##B.#Y.RR.",
 "....#.B...R..BB.B.RRRR.B.",
 ".B...RRB.BRB.#..B.......R",
 "Y.....RB.B#..BR.YYRR#..BY",
 "#BB....YR.RY...BBRYRYYB#R",
 ".RBYY..RBY...RRR.....BYBY",
 "Y...B.YR..Y..RBRY.B#B.Y.R",
 "Y..B.RRBBY..RR..#BYY.##BR"
];
// The winning line shown on deck 4 and by a hint, for each deck. One letter per roll: L and R
// spin, l r u d flip, a dot lets the roll pass. Found by exhaustive search, fewest moves
// first. Decks 1 to 3 have their own spin lessons.
export const lines=["","","","LRd",".LLd",".RRu",".RRu","RRd",".R.RR.l",".RLRl",".R.R.Rl","RLRr","L.RLl","L.LRl",".RRLd","LLR.Lr",".R.RRLl","L.RLLr",".RLR.d",".LLRLru"];
export const fewest=[1,1,2,3,3,3,3,3,4,4,4,4,4,4,4,5,5,5,4,6];
