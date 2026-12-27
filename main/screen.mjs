// Connects the play screen in screen.js to the game. build.mjs runs it last, after the words.
export function screen(swap,between){
 // Board, words and result button follow the layout.
 swap('mainDrop=()=>deckIndex>=labPanFrom&&!intro?74:0','mainDrop=()=>layOn()?layDrop:deckIndex>=labPanFrom&&!intro?74:0');
 swap("'WATCH, THEN TRY',360,mainSignY+18,51","'WATCH, THEN TRY',360,layOn()?layTextY:mainSignY+18,51");
 swap('const y=mainDrop()?1002:960;','const y=layOn()?layTextY:mainDrop()?1002:960;');
 swap('heavy(lossCopy(),360,960+(mainDrop()?40:0),47','heavy(lossCopy(),360,layOn()?layTextY:960+(mainDrop()?40:0),47');
 swap("+'.',360,1001,33,ice,'Geo','center',650)","+'.',360,layOn()?1180:1001,33,ice,'Geo','center',650)");
 swap('606+mainDrop()-lift*(276+mainDrop())','606+mainDrop()+lift*(layMovesY+12-606-mainDrop())');
 swap('mainSign();success();','if(!layOn())mainSign();success();');
 swap('deckHeader();mainBulbDraw();','deckHeader();if(!layOn())mainBulbDraw();');
 // Counters in place of the three rows.
 swap(between("function deckHeader(){\n",'labPanRow()\n}'),'function deckHeader(){layTop()}');
 swap('deck();motion()})},false);','layZoom(()=>{deck();motion()})})},false);');
 swap('labGhostTop=300,labGhostTall=690','labGhostTop=150,labGhostTall=850');
 swap(' const x=357,on=mainHintDeck',' const x=layOn()?451:357,on=mainHintDeck');
 swap('y<=123&&x>=314&&x<=402','!layOn()&&y<=123&&x>=314&&x<=402');
 swap('if(y>115&&y<211&&','if(!layOn()&&y>115&&y<211&&');
 swap(' if(y>307&&y<=984){',' if(y>(layOn()?190:307)&&y<=984){');
 swap(' label(msg,360,1220,33,queued',' if(!layOn())label(msg,360,1220,33,queued');
 swap(" label('Tap to resume.',360,687,43,gold)"," label('Tap to resume.',360,687,43,gold);layPaused()");
 swap(' openSound();\n if(paused){resume();return}',' openSound();\n if(paused){if(!layPausedTap(x,y))resume();return}');
 swap("function render(sec){\n","function render(sec){\n if(ui('home').hidden)gear.hidden=layOn()&&!paused;gear.style.left=layOn()?'43.4%':'';gear.style.top=layOn()?'70%':'';\n");
 swap(' if(y<=123&&x>=499){selectDeck',' if(!layOn()&&y<=123&&x>=499){selectDeck');
 swap("completed.size+' of '+decks.length+' decks cleared'","layOn()?'':completed.size+' of '+decks.length+' decks cleared'");
 swap(" if(showRetryHint()){\n  coachFooter("," if(showRetryHint()){\n  if(layOn()){layRewind();return}\n  coachFooter(");
 swap("   if(x>=455)rewindSafe();else selectDeck(deckIndex);","   if(layOn()){if(abs(x-360)<150)rewindSafe()}else if(x>=455)rewindSafe();else selectDeck(deckIndex);");
 // Lessons of decks 1 to 4 on the same screen: the title above the board, the words where the flip sign goes later.
 swap(" heavy(title,360,934,51,queued?gold:mint,'center',622,ink,3);\n label(copy,360,986,33,ice,'Geo','center',650)"," heavy(title,360,layOn()?layTextY:934,51,queued?gold:mint,'center',622,ink,3);\n label(copy,layOn()?312:360,layOn()?layBarY+11:986,33,ice,'Geo','center',layOn()?540:650)");
 swap("if(!queued&&side===next)rect(x-155,1020,310,149,38,null,mint,5);","if(!queued&&side===next)layRing(side);");
 swap("if(!queued)rect(360+s*161-155,1020,310,149,38,null,mint,5)","if(!queued)layRing(s)");
 swap("    rect(360+s*161-155,1020,310,149,38,null,mint,5)","    layRing(s)");
 swap("}else coachFooter(deckIndex===0?'':","}else if(!layOn())coachFooter(deckIndex===0?'':");
 swap(" heavy(title,360,quick?934:961,51,mint,'center',624,ink,3);\n if(quick)label("," heavy(title,360,layOn()?layTextY:quick?934:961,51,mint,'center',624,ink,3);layMoveDial();\n if(quick)label(");
 swap("'Tap both before the tiles slide.',360,986,33,ice,'Geo','center',650)","'Tap both before the tiles slide.',360,layOn()?layBarY+11:986,33,ice,'Geo','center',650)");
 swap("  const x=360+side*161;\n  rect(x-155,1019,310,149,38,null,mint,5);","  const [x,y]=laySpot(side);\n  layRing(side);");
 swap("round(x,1089,24+45*z,24+45*z","round(x,y,24+45*z,24+45*z");swap("round(x,1089,17,17,white","round(x,y,17,17,white");
 swap(" const y=944;\n"," const y=layOn()?layTextY-16:944;\n");
 swap("(queued?' QUEUED':' NEXT'),360,960,50","(queued?' QUEUED':' NEXT'),360,layOn()?layTextY:960,50");
 swap("function mainCount(){\n","function mainCount(){\n if(layOn())scope(()=>{c.translate(352,layBarY);c.scale(.74,.74);c.translate(-361,-mainSignY);mainCountDraw()});else mainCountDraw()\n}\nfunction mainCountDraw(){\n");
 swap("mainNote(),360,1001,33","mainNote(),360,layOn()?layTextY-6:1001,33");
 swap("function mainSlide(way){\n","function mainSlide(way){\n if(layOn())scope(()=>{c.translate(0,-22);mainSlideDraw(way)});else mainSlideDraw(way)\n}\nfunction mainSlideDraw(way){\n");
 // Buttons.
 swap('function inactiveTurn(side){\n',"function inactiveTurn(side){\n if(layOn()){laySpin(side,'off');return}\n");
 swap(' const a=suggest?suggest===side:turn||wait||(guideHold&&tip.side===side);\n'," const a=suggest?suggest===side:turn||wait||(guideHold&&tip.side===side);\n if(layOn()){laySpin(side,a?'lit':'',pressed);return}\n");
 swap('function controls(){\n',"function controls(){\n if(layOn())layConsole();\n");
 swap('  opacity(a,()=>{\n   rect(118,1024','  opacity(a,()=>{\n   c.translate(0,layResultY());\n   rect(118,1024');
 swap("' decks cleared',360,1211,29","' decks cleared',360,(layOn()?1200:1211)-layResultY(),29");
 swap('if(x>=118&&x<=602&&(y>=996&&y<=1170||','if(x>=118&&x<=602&&(y-layResultY()>=996&&y-layResultY()<=1170||');
 swap("if(side===1||side===-1)rect(360+side*161-155,1020,310,149,38,null,mint,5);","if(side===1||side===-1)layRing(side);");
 swap('const x=360+o.side*161,y=1078+26*','const x=laySpot(o.side)[0],y0=laySpot(o.side)[1]-11,y=y0+26*');
 swap('round(x,1078,20+72*k,20+72*k','round(x,y0,20+72*k,20+72*k');
 // The load line sits by the buttons now, so the bottom line keeps only warnings.
 swap("labPans()?flickLine():'';","labPans()&&!layOn()?flickLine():'';");
 swap('if(labPans())return flickLine();',"if(labPans())return layOn()?'':flickLine();");
 swap("?'Spinning 90°':","&&!layOn()?'Spinning 90°':");
 // Touch.
 swap(' if(guideHold&&tip.side===null&&turnTarget(x,y)){',' if(layPress(x,y,e))return;\n if(guideHold&&tip.side===null&&turnTarget(x,y)){');
 swap('openSound();swipe(e);activeTouch=labGrab=null','openSound();swipe(e);layRelease(e);activeTouch=labGrab=null');
 swap('function turnTarget(x,y){\n','function turnTarget(x,y){\n if(layOn())return layHit(x,y);\n');
 swap(' if(y<=123&&x>=591){pause();return}',' if(layAsideTap(x,y))return;\n if(y<=123&&x>=591){pause();return}');
 swap("if(help)label('Or play your own move.',360,1220,33,ice)","if(help)label('Or play your own move.',360,layOn()?1212:1220,layOn()?26:33,ice)");
 swap(" ui('winShare').hidden="," ui('winShare').style.top=(.3+100*(754+mainDrop())/1280)+'%';ui('winShare').hidden=");
}
