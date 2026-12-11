window.GAMES=[
{id:'ttt',name:'Tic-Tac-Toe',icon:'✕○',desc:'Quick rounds against the computer',grad:'linear-gradient(145deg,#0f766e,#164e63)'},
{id:'memory',name:'Memory Match',icon:'🂠',desc:'Find the pairs, feed your focus',grad:'linear-gradient(145deg,#7c3aed,#be185d)'},
{id:'solitaire',name:'Solitaire',icon:'♠',desc:'Klondike, tap to move',grad:'linear-gradient(145deg,#166534,#713f12)'},
{id:'mahjong',name:'Mahjong Tiles',icon:'🀄',desc:'Match free pairs, clear the board',grad:'linear-gradient(145deg,#b45309,#7f1d1d)'}];
function shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function gameBackBars(){return backBar('Back to games','games()')+(flow?backBar('Choose a different ride','rideMenu()'):'')}
function gameWave(){return waveActive()?waveTimer(true):''}
function gameDone(msg){return `<div class="card" style="text-align:center"><div style="font-size:46px">🌊</div><h3>${msg}</h3><p class="muted">You gave your hands and brain a different job. That is the training.</p><button class="btn alt" onclick="afterRide()">Check the urge again</button><button class="btn ghost" onclick="go('games')">Keep playing</button>${flow?'<button class="btn ghost" onclick="rideMenu()">Choose a different ride</button>':''}</div>`}
/* Tic-tac-toe */
let TTT;
function startTTT(){TTT={b:Array(9).fill(''),over:false};drawTTT()}
function drawTTT(msg){setScreen('game');el().innerHTML=gameBackBars()+`<div class="card"><p class="eyebrow">Game</p><h2>Tic-Tac-Toe</h2><p class="muted">${msg||'You are ✕. Three in a row wins.'}</p><div class="board">${TTT.b.map((v,i)=>`<button class="cell" onclick="tttMove(${i})">${v}</button>`).join('')}</div><button class="btn ghost" onclick="startTTT()">New round</button><button class="btn alt" onclick="afterRide()">Urge check</button>${gameWave()}</div>`;if(waveActive())startWave()}
function tttWin(b){const L=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];for(const l of L)if(b[l[0]]&&b[l[0]]===b[l[1]]&&b[l[1]]===b[l[2]])return b[l[0]];return b.every(x=>x)?'draw':null}
function tttMove(i){if(TTT.over||TTT.b[i])return;TTT.b[i]='✕';let w=tttWin(TTT.b);if(w)return tttEnd(w);
 let empty=TTT.b.map((v,j)=>v?null:j).filter(x=>x!==null);
 let pick=empty.find(j=>{let b=[...TTT.b];b[j]='○';return tttWin(b)==='○'})??empty.find(j=>{let b=[...TTT.b];b[j]='✕';return tttWin(b)==='✕'})??(TTT.b[4]?'':4);
 if(pick===''||pick===undefined)pick=empty[Math.floor(Math.random()*empty.length)];
 TTT.b[pick]='○';w=tttWin(TTT.b);if(w)return tttEnd(w);drawTTT()}
function tttEnd(w){TTT.over=true;drawTTT(w==='draw'?'A draw — nicely defended.':w==='✕'?'You win! Sharp mind.':'Computer takes that one. Rematch?');if(w!=='○')setTimeout(()=>{if(TTT.over&&screen==='game')el().insertAdjacentHTML('beforeend',gameDone('Round complete'))},900)}
/* Memory */
let MEM;
function startMemory(){const faces=['🌙','⭐','🌿','🦋','🌸','🐚','🍂','🔮'];MEM={cards:shuffle([...faces,...faces]).map(f=>({f,open:false,done:false})),first:null,lock:false,moves:0};drawMem()}
function drawMem(){setScreen('game');el().innerHTML=gameBackBars()+`<div class="card"><p class="eyebrow">Game · Moves ${MEM.moves}</p><h2>Memory Match</h2><p class="muted">Find all eight pairs.</p><div class="memory">${MEM.cards.map((c,i)=>`<button class="mcard ${c.open||c.done?'open':''} ${c.done?'done':''}" onclick="memFlip(${i})">${c.open||c.done?c.f:'✦'}</button>`).join('')}</div><button class="btn ghost" onclick="startMemory()">Shuffle again</button><button class="btn alt" onclick="afterRide()">Urge check</button>${gameWave()}</div>`;if(waveActive())startWave()}
function memFlip(i){let c=MEM.cards[i];if(MEM.lock||c.open||c.done)return;c.open=true;
 if(MEM.first===null){MEM.first=i;drawMem();return}
 MEM.moves++;let a=MEM.cards[MEM.first];MEM.first=null;
 if(a.f===c.f){a.done=c.done=true;drawMem();if(MEM.cards.every(x=>x.done))el().insertAdjacentHTML('beforeend',gameDone('All pairs found in '+MEM.moves+' moves'))}
 else{MEM.lock=true;drawMem();setTimeout(()=>{a.open=c.open=false;MEM.lock=false;if(screen==='game')drawMem()},750)}}
/* ---------- Solitaire: real Klondike, tap-to-move ----------
   Stock -> waste (draw 1), tap empty stock to redeal the waste back.
   Tap a face-up card (or waste top) to select it and any valid sequence
   below it, then tap a destination column / foundation pile.
   Tapping the selected single top card again sends it to its foundation. */
let SOL;
const SUITS=['♠','♥','♦','♣'];
function startSol(){let deck=shuffle(SUITS.flatMap(s=>Array.from({length:13},(_,i)=>({s,r:i+1,red:s==='♥'||s==='♦',up:false}))));
 SOL={cols:[],stock:[],waste:[],found:{'♠':0,'♥':0,'♦':0,'♣':0},sel:null,moves:0,redeals:0,msg:'',hint:null,history:[]};
 for(let c=0;c<7;c++){SOL.cols.push(deck.splice(0,c+1));SOL.cols[c].at(-1).up=true}
 SOL.stock=deck;drawSol()}
function rank(r){return r===1?'A':r===11?'J':r===12?'Q':r===13?'K':r}
function cardName(c){return rank(c.r)+c.s}
function solSnapshot(){SOL.history.push(JSON.stringify({cols:SOL.cols,stock:SOL.stock,waste:SOL.waste,found:SOL.found,moves:SOL.moves,redeals:SOL.redeals}));if(SOL.history.length>60)SOL.history.shift()}
function solUndo(){let h=SOL.history.pop();if(!h){SOL.msg='Nothing to undo.';drawSol();return}
 Object.assign(SOL,JSON.parse(h));SOL.sel=null;SOL.hint=null;SOL.msg='Undone.';drawSol()}
function solWon(){return Object.values(SOL.found).reduce((a,b)=>a+b,0)===52}
function solCanAuto(){return !SOL.stock.length&&!SOL.waste.length&&SOL.cols.every(col=>col.every(c=>c.up))&&!solWon()}
function isSeq(cards){for(let i=0;i<cards.length;i++){if(!cards[i].up)return false;
  if(i&&!(cards[i-1].r===cards[i].r+1&&cards[i-1].red!==cards[i].red))return false}return cards.length>0}
function solSelectedCards(){if(!SOL.sel)return null;
 return SOL.sel.src==='waste'?SOL.waste.slice(-1):SOL.cols[SOL.sel.c].slice(SOL.sel.r)}
function solFlipExposed(col){if(col.length&&!col.at(-1).up)col.at(-1).up=true}
function cardHTML(c,attrs,extra){return `<div class="pcard ${c.up?(c.red?'red':''):'back'} ${extra||''}" ${attrs||''}>${c.up?rank(c.r)+'<span class="suit">'+c.s+'</span>':'✦'}</div>`}
function drawSol(){setScreen('game');let won=solWon();
 let stockHTML=SOL.stock.length
  ?`<div class="pcard back" onclick="event.stopPropagation();solDraw()">✦</div>`
  :`<div class="empty-slot" onclick="event.stopPropagation();solDraw()">${SOL.waste.length?'↻':'·'}</div>`;
 let wasteTop=SOL.waste.at(-1);
 let wasteHTML=wasteTop
  ?cardHTML(wasteTop,`onclick="event.stopPropagation();solWasteTap()"`,SOL.sel&&SOL.sel.src==='waste'?'sel':(SOL.hint==='waste'?'hint':''))
  :`<div class="empty-slot">·</div>`;
 let foundHTML=SUITS.map(s=>{let v=SOL.found[s];
  let inner=v?`<div class="pcard ${s==='♥'||s==='♦'?'red':''}">${rank(v)}<span class="suit">${s}</span></div>`
             :`<div class="empty-slot" style="opacity:.55">${s}</div>`;
  return `<div class="pile found" onclick="solFoundationTap('${s}')">${inner}<div class="pilelabel">${s} ${v}/13</div></div>`}).join('');
 el().innerHTML=gameBackBars()+`<div class="card"><p class="eyebrow">Game · Moves ${SOL.moves}${SOL.redeals?' · Redeals '+SOL.redeals:''}</p><h2>Solitaire</h2>
 <p class="muted">Tap the <b>stock</b> to draw to the waste pile. Tap a card to pick it up, then tap where it goes — a column or a foundation. Tap a picked-up card again to send it home. Kings fill empty columns.</p>
 <div class="sol-top">
  <div class="pile" onclick="solDraw()">${stockHTML}<div class="pilelabel">Stock ${SOL.stock.length}</div></div>
  <div class="pile" onclick="solWasteTap()">${wasteHTML}<div class="pilelabel">Waste ${SOL.waste.length}</div></div>
  <div></div>${foundHTML}
 </div>
 <div class="sol">${SOL.cols.map((col,ci)=>`<div class="pile" onclick="solPileTap(${ci})">${col.length?col.map((c,ri)=>{
    let sel=SOL.sel&&SOL.sel.src==='col'&&SOL.sel.c===ci&&ri>=SOL.sel.r;
    let hint=SOL.hint&&SOL.hint.c===ci&&ri>=SOL.hint.r;
    return cardHTML(c,`onclick="event.stopPropagation();solCardTap(${ci},${ri})"`,sel?'sel':hint?'hint':'')}).join('')
   :`<div class="empty-slot">K</div>`}</div>`).join('')}</div>
 <p class="solmsg" aria-live="polite">${esc(SOL.msg||'')}</p>
 <div class="row"><button class="btn smallbtn ghost" onclick="solHint()">💡 Hint</button><button class="btn smallbtn ghost" onclick="solUndo()">↩ Undo</button><button class="btn smallbtn ghost" onclick="startSol()">New deal</button></div>
 ${solCanAuto()?`<button class="btn alt" onclick="solAutoFinish()">✨ Auto-finish — send them all home</button>`:''}
 <button class="btn alt" onclick="afterRide()">Urge check</button>${gameWave()}</div>${won?gameDone('You cleared the whole deck — every card home!'):''}`;if(waveActive())startWave()}
function solDraw(){SOL.hint=null;
 if(SOL.stock.length){solSnapshot();let c=SOL.stock.pop();c.up=true;SOL.waste.push(c);SOL.moves++;SOL.sel=null;SOL.msg='Drew '+cardName(c)+'. Tap it to pick it up.'}
 else if(SOL.waste.length){solSnapshot();SOL.stock=SOL.waste.reverse().map(c=>({...c,up:false}));SOL.waste=[];SOL.redeals++;SOL.moves++;SOL.sel=null;SOL.msg='Redealt the waste back into the stock. Tap to draw again.'}
 else SOL.msg='Stock and waste are both empty.';
 drawSol()}
function solWasteTap(){let top=SOL.waste.at(-1);if(!top)return;SOL.hint=null;
 if(SOL.sel&&SOL.sel.src==='waste'){ /* second tap: try foundation, else put down */
   if(solTryFoundation())return;SOL.sel=null;SOL.msg='Put '+cardName(top)+' back down.';drawSol();return}
 SOL.sel={src:'waste'};SOL.msg='Picked up '+cardName(top)+' — tap a column or foundation.';drawSol()}
function solTryFoundation(){let cards=solSelectedCards();if(!cards||cards.length!==1)return false;
 let c=cards[0];if(c.r!==SOL.found[c.s]+1)return false;
 solSnapshot();
 if(SOL.sel.src==='waste')SOL.waste.pop();else{let col=SOL.cols[SOL.sel.c];col.pop();solFlipExposed(col)}
 SOL.found[c.s]++;SOL.moves++;SOL.sel=null;SOL.hint=null;SOL.msg=cardName(c)+' home to the '+c.s+' foundation.';
 drawSol();return true}
function solFoundationTap(suit){SOL.hint=null;
 if(!SOL.sel){SOL.msg='Pick up a card first, then tap its foundation. Aces start each pile.';drawSol();return}
 let cards=solSelectedCards(),c=cards&&cards[0];
 if(cards.length===1&&c.s===suit&&solTryFoundation())return;
 SOL.msg=cards.length>1?'Only one card at a time goes to a foundation.'
   :cardName(c)+' does not go on the '+suit+' pile yet — it needs '+(SOL.found[c.s]?rank(SOL.found[c.s]+1):'the Ace')+' of '+c.s+' next.';
 drawSol()}
function solMoveToCol(ci){let cards=solSelectedCards();if(!cards||!cards.length)return false;
 if(SOL.sel.src==='col'&&SOL.sel.c===ci)return false;
 let dest=SOL.cols[ci],top=dest.at(-1),head=cards[0];
 let ok=dest.length===0?head.r===13:(top.up&&top.red!==head.red&&top.r===head.r+1);
 if(!ok)return false;
 solSnapshot();
 if(SOL.sel.src==='waste')SOL.waste.pop();
 else{let from=SOL.cols[SOL.sel.c];from.splice(SOL.sel.r);solFlipExposed(from)}
 dest.push(...cards);SOL.moves++;SOL.sel=null;SOL.hint=null;
 SOL.msg='Moved '+cardName(head)+(cards.length>1?' and its run':'')+' over.';
 drawSol();return true}
function solCardTap(ci,ri){let col=SOL.cols[ci],c=col[ri];SOL.hint=null;
 if(!c.up){SOL.msg='That card is face down — free the cards above it first.';drawSol();return}
 /* A card is picked up and this tap is on another column: this is the destination. */
 if(SOL.sel&&!(SOL.sel.src==='col'&&SOL.sel.c===ci)){
   if(solMoveToCol(ci))return;
   let head=solSelectedCards()[0],top=col.at(-1);
   SOL.msg=cardName(head)+' cannot land on '+cardName(top)+' — build down in alternating colors. Picking up '+cardName(c)+' instead.';
   /* fall through and select the tapped card */
 } else if(SOL.sel&&SOL.sel.src==='col'&&SOL.sel.c===ci&&SOL.sel.r===ri){
   /* Tapped the picked-up card again: send home if possible, else put down. */
   if(ri===col.length-1&&solTryFoundation())return;
   SOL.sel=null;SOL.msg='Put '+cardName(c)+' back down.';drawSol();return;
 }
 let run=col.slice(ri);
 if(!isSeq(run)){SOL.sel=null;SOL.msg='That run is not a descending red-black sequence, so it cannot move together. Tap the top card of a proper run.';drawSol();return}
 SOL.sel={src:'col',c:ci,r:ri};
 SOL.msg='Picked up '+cardName(c)+(run.length>1?' with '+(run.length-1)+' card'+(run.length>2?'s':'')+' below it':'')+' — tap a destination column or foundation.';
 drawSol()}
function solPileTap(ci){SOL.hint=null;
 if(!SOL.sel){SOL.msg=SOL.cols[ci].length?'Tap a face-up card to pick it up.':'Empty column — only a King (with its run) can move here.';drawSol();return}
 if(SOL.sel.src==='col'&&SOL.sel.c===ci){SOL.sel=null;SOL.msg='Put it back down.';drawSol();return}
 if(solMoveToCol(ci))return;
 let head=solSelectedCards()[0],dest=SOL.cols[ci];
 SOL.msg=dest.length?cardName(head)+' cannot land on '+cardName(dest.at(-1))+' — build down in alternating colors.'
                     :'Only a King can fill an empty column.';
 drawSol()}
function solHint(){SOL.hint=null;
 let wasteTop=SOL.waste.at(-1);
 if(wasteTop&&wasteTop.r===SOL.found[wasteTop.s]+1){SOL.hint='waste';SOL.msg='Hint: '+cardName(wasteTop)+' on the waste goes home to its foundation.';drawSol();return}
 for(let ci=0;ci<7;ci++){let col=SOL.cols[ci],top=col.at(-1);
  if(top&&top.up&&top.r===SOL.found[top.s]+1){SOL.hint={c:ci,r:col.length-1};SOL.msg='Hint: '+cardName(top)+' can go home to its foundation.';drawSol();return}}
 /* tableau / waste run onto another column (prefer moves that flip a card) */
 let sources=[];
 if(wasteTop)sources.push({cards:[wasteTop],from:'waste',flips:false});
 SOL.cols.forEach((col,ci)=>{for(let ri=0;ri<col.length;ri++){let run=col.slice(ri);
   if(isSeq(run))sources.push({cards:run,from:ci,r:ri,flips:ri>0&&!col[ri-1].up})}});
 sources.sort((a,b)=>(b.flips?1:0)-(a.flips?1:0));
 for(let src of sources){let head=src.cards[0];
  for(let ci=0;ci<7;ci++){if(ci===src.from)continue;let dest=SOL.cols[ci],top=dest.at(-1);
   if(dest.length===0&&head.r===13&&!(src.from!=='waste'&&src.r===0)){
     if(src.from!=='waste')SOL.hint={c:src.from,r:src.r};else SOL.hint='waste';
     SOL.msg='Hint: move '+cardName(head)+' to the empty column.';drawSol();return}
   if(top&&top.up&&top.red!==head.red&&top.r===head.r+1){
     if(src.from!=='waste')SOL.hint={c:src.from,r:src.r};else SOL.hint='waste';
     SOL.msg='Hint: move '+cardName(head)+' onto '+cardName(top)+'.';drawSol();return}}}
 if(SOL.stock.length){SOL.msg='Hint: no moves on the board — draw from the stock.';drawSol();return}
 if(SOL.waste.length){SOL.msg='Hint: tap the empty stock to redeal the waste and cycle through again.';drawSol();return}
 SOL.msg='No moves left on this deal. Undo, or start a fresh deal — no shame either way.';drawSol()}
function solAutoFinish(){solSnapshot();let guard=0,progress=true;
 while(progress&&guard++<200){progress=false;
  for(let ci=0;ci<7;ci++){let col=SOL.cols[ci],top=col.at(-1);
   if(top&&top.r===SOL.found[top.s]+1){col.pop();SOL.found[top.s]++;SOL.moves++;progress=true}}}
 SOL.sel=null;SOL.hint=null;SOL.msg=solWon()?'All home. Beautifully ridden.':'Sent what could go home.';
 drawSol()}
/* ---------- Mahjong tiles: big 4-column board, guaranteed solvable ----------
   24 tiles (12 faces x2). Outer columns are dealt as pairs among themselves
   and inner columns as pairs among themselves, so a clearing order always
   exists: clear the free edges first, then the middle opens up. */
let MAH;
const MAH_FACES=[
 {g:'中',c:'#be123c'},{g:'發',c:'#15803d'},{g:'東',c:'#1d4ed8'},{g:'南',c:'#b45309'},
 {g:'西',c:'#7c3aed'},{g:'北',c:'#0f766e'},{g:'春',c:'#db2777'},{g:'夏',c:'#dc2626'},
 {g:'秋',c:'#c2410c'},{g:'冬',c:'#0369a1'},{g:'梅',c:'#be185d'},{g:'蘭',c:'#4d7c0f'}];
function mahDeal(){let faces=shuffle(MAH_FACES.map((_,i)=>i));
 let outer=shuffle(faces.slice(0,6).flatMap(f=>[f,f]));   /* 12 edge slots */
 let inner=shuffle(faces.slice(6).flatMap(f=>[f,f]));     /* 12 middle slots */
 let tiles=new Array(24);
 for(let row=0;row<6;row++){tiles[row*4]=outer[row*2];tiles[row*4+3]=outer[row*2+1];
  tiles[row*4+1]=inner[row*2];tiles[row*4+2]=inner[row*2+1]}
 return tiles.map(f=>({f,gone:false}))}
function startMah(){MAH={tiles:mahDeal(),sel:null,hint:null,msg:'',pairs:0};drawMah()}
function mahFree(i){let t=MAH.tiles;if(!t[i]||t[i].gone)return false;let col=i%4;
 let left=col===0||t[i-1].gone,right=col===3||t[i+1].gone;return left||right}
function mahMoves(){let moves=[],t=MAH.tiles;
 for(let i=0;i<t.length;i++)if(mahFree(i))
  for(let j=i+1;j<t.length;j++)if(mahFree(j)&&t[i].f===t[j].f)moves.push([i,j]);
 return moves}
function drawMah(){setScreen('game');let left=MAH.tiles.filter(t=>!t.gone).length;let stuck=left>0&&mahMoves().length===0;
 el().innerHTML=gameBackBars()+`<div class="card"><p class="eyebrow">Game · ${left} tiles left · ${MAH.pairs} pairs matched</p><h2>Mahjong Tiles</h2>
 <p class="muted">Match two identical tiles that have a free left or right side. Dimmed tiles are blocked for now — clear the edges and the middle opens up.</p>
 <div class="mahj">${MAH.tiles.map((t,i)=>{let face=MAH_FACES[t.f];
   return `<button class="tile2 ${t.gone?'gone':''} ${MAH.sel===i?'sel':''} ${MAH.hint&&MAH.hint.includes(i)?'hint':''} ${!t.gone&&!mahFree(i)?'blocked':''}" style="color:${face.c}" onclick="mahTap(${i})" aria-label="tile ${face.g}">${face.g}</button>`}).join('')}</div>
 <p class="solmsg" aria-live="polite">${esc(MAH.msg||(stuck?'No free pair right now — shuffle the remaining tiles and keep going.':''))}</p>
 <div class="row"><button class="btn smallbtn ghost" onclick="mahHint()">💡 Hint</button><button class="btn smallbtn ${stuck?'':'ghost'}" onclick="mahShuffle()">🔀 Shuffle tiles</button><button class="btn smallbtn ghost" onclick="startMah()">New board</button></div>
 <button class="btn alt" onclick="afterRide()">Urge check</button>${gameWave()}</div>${left===0?gameDone('Board cleared — beautiful focus'):''}`;if(waveActive())startWave()}
function mahTap(i){MAH.hint=null;
 if(!mahFree(i)){MAH.msg='That tile is blocked on both sides. Free an edge tile first.';drawMah();return}
 if(MAH.sel===null){MAH.sel=i;MAH.msg='Now tap its matching twin.';drawMah();return}
 if(MAH.sel===i){MAH.sel=null;MAH.msg='';drawMah();return}
 if(MAH.tiles[MAH.sel].f===MAH.tiles[i].f){MAH.tiles[MAH.sel].gone=MAH.tiles[i].gone=true;MAH.sel=null;MAH.pairs++;
  MAH.msg=MAH.tiles.every(t=>t.gone)?'':'Pair matched. Keep going.'}
 else{MAH.sel=i;MAH.msg='Those do not match — this one is selected now.'}
 drawMah()}
function mahHint(){let moves=mahMoves();
 if(!moves.length){MAH.hint=null;MAH.msg='No free pair right now — tap Shuffle tiles and the board will open up.'}
 else{MAH.hint=moves[0];MAH.msg='Hint: the two glowing '+MAH_FACES[MAH.tiles[moves[0][0]].f].g+' tiles match.'}
 drawMah()}
function mahShuffle(){let remaining=MAH.tiles.map((t,i)=>t.gone?null:i).filter(i=>i!==null);
 if(remaining.length<2)return;
 let faces=shuffle(remaining.map(i=>MAH.tiles[i].f));
 remaining.forEach((slot,k)=>MAH.tiles[slot].f=faces[k]);
 /* Guarantee at least one playable pair: put a matched pair on two free slots. */
 if(mahMoves().length===0){
  let free=remaining.filter(i=>mahFree(i));
  if(free.length>=2){let a=free[0],b=free[1],face=MAH.tiles[a].f;
   let donor=remaining.find(i=>i!==a&&i!==b&&MAH.tiles[i].f===face);
   if(donor!==undefined){MAH.tiles[donor].f=MAH.tiles[b].f;MAH.tiles[b].f=face}}}
 MAH.sel=null;MAH.hint=null;MAH.msg='Shuffled. A fresh pair is waiting at the edges.';drawMah()}
function startGame(id){({ttt:startTTT,memory:startMemory,solitaire:startSol,mahjong:startMah}[id]||startTTT)();window.scrollTo(0,0)}
