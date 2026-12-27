// The main game's own words, labels and buttons, in place of the ones left from the older
// versions it is built from. build.mjs applies them last. No rule changes here.
export const words=[
// The badge beside the logo named the control test. Now it shows only during a demo.
["if(!paused&&(!finished()||lesson)){","if(!paused&&(lesson||trial||guiding)){"],
// The moving hand teaches decks 1 to 3, so the older DEMO button under it goes.
[" rect(x-108,y-39,216,80,24,'#041529',ink,3);"," if(!undo)return;\n rect(x-108,y-39,216,80,24,'#041529',ink,3);"],
["label(text,239,y+10,31,alert?'#ffb09b':ice,'Geo','center',419);","label(text,undo?239:360,y+10,31,alert?'#ffb09b':ice,'Geo','center',undo?419:640);"],
["  if(x>=455&&(guideHold||offer()?.left<=6||offer()?.risky)){watchDemo();return}\n",""],
["if(k==='u')rewindSafe();else watchDemo();","if(k==='u')rewindSafe();else mainHint();"],
// The Guide switch is gone, and with it the words for playing with or without it.
["+' decks cleared  •  '+solo.size+' solo'","+' decks cleared'"],
["'Guided  •  Perfect is '","'With help  •  Perfect is '"],
["'Practice refills your spins at zero.'","'Practice refills your moves at zero.'"],
["'Need '+cost+' spins. You have '","'Need '+cost+' moves. You have '"],
// One name for the board.
["'The arena spins right after the reds clear.'","'The board spins right after the reds clear.'"],
["'The arena will wait.'","'The board will wait.'"],
["'The arena spins right for the blues.'","'The board spins right for the blues.'"],
["<strong>The tray rolls by itself</strong>","<strong>The board rolls by itself</strong>"],
// How to Play: what a move costs, flip for the move, slide or flick for the hand.
["Tap Spin Left or Spin Right. You get 9 moves.","Tap Spin Left or Spin Right. You get 9 moves. A spin or a flip uses 1."],
["Slide on the board, or flick your phone. From deck 4, any 2 spins load 1 flick. The tiles fly that way.","From deck 4, 2 spins load a flip and 3 more add another. Slide a finger on the board, or flick your phone."],
// The hints.
["Moves left at the end are saved, and 9 make a refill.","9 saved moves make a refill."],
// PLAY DECK 10 and up stays on one line.
[".ayn-btn.go svg{stroke-width:4}",".ayn-btn.go svg{stroke-width:4}\n#homePlay{gap:.6rem;padding:0 .8rem;font-size:2.8rem;white-space:nowrap}"]
];
// What a screen reader says for the board.
export const spoken='Holy Roly. Clear every tile on all 20 decks. The board rolls by itself, and tiles slide one square toward the gold lights. Line up 3 tiles of the same color to clear them. Metal blocks stop tiles. You get 9 moves. A spin or a flip uses 1. Rolls are free. From deck 5, clears give moves back, and bigger clears and chains give more. The last 2 tiles of a color clear when they touch. Left and Right arrows spin the board. From deck 4, 2 spins load a flip, and every 3 more spins add another. I, J, K and L flip up, left, down and right. Decks 1 to 4 show you the moves and refill at zero. From deck 5, H uses a hint to show the winning moves. U rewinds when a deck can no longer be won. R restarts the deck. P pauses. M turns sound on or off. S opens Settings. Enter goes on after a result.';
