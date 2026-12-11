window.GAMES=[
{id:'ttt',name:'Tic-Tac-Toe',icon:'✕○',desc:'Quick rounds against the computer',grad:'linear-gradient(145deg,#0f766e,#164e63)'},
{id:'memory',name:'Memory Match',icon:'🂠',desc:'Find the pairs, feed your focus',grad:'linear-gradient(145deg,#7c3aed,#be185d)'},
{id:'solitaire',name:'Solitaire',icon:'♠',desc:'Klondike, tap to move',grad:'linear-gradient(145deg,#166534,#713f12)'},
{id:'mahjong',name:'Mahjong Tiles',icon:'🀄',desc:'Match free pairs, clear the board',grad:'linear-gradient(145deg,#b45309,#7f1d1d)'},
{id:'cribbage',name:'Cribbage',icon:'🃏',desc:'Pegging & counting vs computer · 61 or 121',grad:'linear-gradient(145deg,#9a3412,#713f12)'},
{id:'g2048',name:'2048',icon:'🔢',desc:'Slide, merge, chase the big tile',grad:'linear-gradient(145deg,#b45309,#a16207)'},
{id:'simon',name:'Simon Says',icon:'🎵',desc:'Watch, listen, repeat the pattern',grad:'linear-gradient(145deg,#1d4ed8,#6d28d9)'},
{id:'bubble',name:'Bubble Pop',icon:'🫧',desc:'Soothing popping, no way to lose',grad:'linear-gradient(145deg,#0284c7,#0d9488)'},
{id:'wordsearch',name:'Word Search',icon:'🔤',desc:'Find the calm words hidden in the grid',grad:'linear-gradient(145deg,#15803d,#0f766e)'}];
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
/* ---------- Mahjong tiles: stacked 3D board, guaranteed solvable ----------
   72 tiles in 3 layers (40 + 24 + 8). Positions are in half-tile units;
   a tile covers [x,x+2) x [y,y+2). Free = nothing overlapping above and
   left or right side open. Faces are dealt by reverse construction:
   repeatedly pick two currently-free slots, give them a matching pair,
   and remove them -- that removal order is a guaranteed solution. */
let MAH;
const MAH_FACES=[
 {g:'中',c:'#be123c'},{g:'發',c:'#15803d'},{g:'東',c:'#1d4ed8'},{g:'南',c:'#b45309'},
 {g:'西',c:'#7c3aed'},{g:'北',c:'#0f766e'},{g:'春',c:'#db2777'},{g:'夏',c:'#dc2626'},
 {g:'秋',c:'#c2410c'},{g:'冬',c:'#0369a1'},{g:'梅',c:'#be185d'},{g:'蘭',c:'#4d7c0f'},
 {g:'竹',c:'#166534'},{g:'菊',c:'#a21caf'},{g:'松',c:'#14532d'},{g:'月',c:'#1e40af'},
 {g:'星',c:'#b45309'},{g:'雲',c:'#0369a1'}];
function mahLayout(){let pos=[];
 for(let r=0;r<5;r++)for(let c=0;c<8;c++)pos.push({x:c*2,y:r*2,z:0});
 for(let r=0;r<4;r++)for(let c=0;c<6;c++)pos.push({x:2+c*2,y:1+r*2,z:1});
 for(let r=0;r<2;r++)for(let c=0;c<4;c++)pos.push({x:4+c*2,y:3+r*2,z:2});
 return pos}
function mahFreeIn(tiles,i){let t=tiles[i];if(!t||t.gone)return false;
 for(let j=0;j<tiles.length;j++){let o=tiles[j];if(j===i||o.gone)continue;
  if(o.z>t.z&&Math.abs(o.x-t.x)<2&&Math.abs(o.y-t.y)<2)return false}
 let leftBlocked=false,rightBlocked=false;
 for(let j=0;j<tiles.length;j++){let o=tiles[j];if(j===i||o.gone||o.z!==t.z)continue;
  if(Math.abs(o.y-t.y)<2){if(o.x===t.x-2)leftBlocked=true;if(o.x===t.x+2)rightBlocked=true}}
 return !leftBlocked||!rightBlocked}
/* Assign faces (array, even length, pairs) to the given slot indexes so the
   position is guaranteed clearable. Returns true on success. */
function mahAssign(tiles,slots,faces){
 for(let attempt=0;attempt<200;attempt++){
  let work=tiles.map(t=>({...t}));slots.forEach(i=>work[i].gone=false);
  let cnt={};faces.forEach(f=>cnt[f]=(cnt[f]||0)+1);let bag=shuffle(Object.keys(cnt).flatMap(f=>Array(cnt[f]/2).fill(+f))),assign={},ok=true;
  while(bag.length){
   let free=slots.filter(i=>!work[i].gone&&mahFreeIn(work,i));
   if(free.length<2){ok=false;break}
   /* bias toward freeing covered tiles: prefer higher layers */
   free.sort((a,b)=>work[b].z-work[a].z);
   let pool=free.slice(0,Math.max(2,Math.ceil(free.length*0.7)));
   let a=pool[Math.floor(Math.random()*pool.length)];
   let rest=pool.filter(i=>i!==a);
   let b=rest[Math.floor(Math.random()*rest.length)];
   let f=bag.pop();
   assign[a]=f;assign[b]=f;work[a].gone=work[b].gone=true}
  if(ok){slots.forEach(i=>tiles[i].f=assign[i]);return true}}
 return false}
function mahDeal(){let tiles=mahLayout().map(p=>({...p,f:0,gone:false}));
 let faces=MAH_FACES.flatMap((_,i)=>[i,i,i,i]);
 mahAssign(tiles,tiles.map((_,i)=>i),faces);
 return tiles}
function startMah(){MAH={tiles:mahDeal(),sel:null,hint:null,msg:'',pairs:0};drawMah()}
function mahFree(i){return mahFreeIn(MAH.tiles,i)}
function mahMoves(){let moves=[],t=MAH.tiles;
 for(let i=0;i<t.length;i++)if(mahFree(i))
  for(let j=i+1;j<t.length;j++)if(mahFree(j)&&t[i].f===t[j].f)moves.push([i,j]);
 return moves}
function drawMah(){setScreen('game');let left=MAH.tiles.filter(t=>!t.gone).length;let stuck=left>0&&mahMoves().length===0;
 el().innerHTML=gameBackBars()+`<div class="card mahcard"><p class="eyebrow">Game · ${left} tiles left · ${MAH.pairs} pairs matched</p><h2>Mahjong Tiles</h2>
 <p class="muted mahhelp">Match two identical <b>free</b> tiles — nothing on top, and a free left or right side. Bright tiles are free; dimmed ones are covered or boxed in.</p>
 <div class="mahj">${MAH.tiles.map((t,i)=>{let face=MAH_FACES[t.f];
   if(t.gone)return '';
   let leftPct=(t.x/16*100).toFixed(2),topPct=(t.y/2*16.2).toFixed(2);
   return `<button class="tile2 z${t.z} ${MAH.sel===i?'sel':''} ${MAH.hint&&MAH.hint.includes(i)?'hint':''} ${!mahFree(i)?'blocked':''}" style="color:${face.c};left:${leftPct}%;top:${topPct}%;z-index:${t.z*100+t.y*4+t.x}" onclick="mahTap(${i})" aria-label="tile ${face.g}">${face.g}</button>`}).join('')}</div>
 <p class="solmsg" aria-live="polite">${esc(MAH.msg||(stuck?'No free pair right now — shuffle the remaining tiles and keep going.':''))}</p>
 <div class="row"><button class="btn smallbtn ghost" onclick="mahHint()">💡 Hint</button><button class="btn smallbtn ${stuck?'':'ghost'}" onclick="mahShuffle()">🔀 Shuffle tiles</button><button class="btn smallbtn ghost" onclick="startMah()">New board</button></div>
 <button class="btn alt" onclick="afterRide()">Urge check</button>${gameWave()}</div>${left===0?gameDone('Board cleared — beautiful focus'):''}`;if(waveActive())startWave()}
function mahTap(i){MAH.hint=null;
 if(!mahFree(i)){MAH.msg='That tile is covered or boxed in on both sides. Free a bright tile first.';drawMah();return}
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
 /* Re-deal the remaining faces by reverse construction: guaranteed clearable. */
 mahAssign(MAH.tiles,remaining,remaining.map(i=>MAH.tiles[i].f));
 MAH.sel=null;MAH.hint=null;MAH.msg='Shuffled — and this board is guaranteed clearable from here.';drawMah()}
function startGame(id){({ttt:startTTT,memory:startMemory,solitaire:startSol,mahjong:startMah,cribbage:startCrib,g2048:start2048,simon:startSimon,bubble:startBubble,wordsearch:startWord}[id]||startTTT)();window.scrollTo(0,0)}

/* ===== Cribbage vs computer: discard to crib, pegging, counting ===== */
let CRI;
function cribVal(c){return Math.min(c.r,10)}
function cribScore(hand,starter,isCrib){
 let cards=[...hand,starter],parts=[],total=0;
 for(let mask=1;mask<32;mask++){let sub=cards.filter((_,i)=>mask>>i&1);
  if(sub.length>=2&&sub.reduce((a,c)=>a+cribVal(c),0)===15){total+=2;parts.push('Fifteen '+sub.map(cardName).join('+')+' = 2')}}
 for(let i=0;i<5;i++)for(let j=i+1;j<5;j++)if(cards[i].r===cards[j].r){total+=2;parts.push('Pair '+cardName(cards[i])+' '+cardName(cards[j])+' = 2')}
 let bestRun=0,runCount=0;
 for(let mask=1;mask<32;mask++){let sub=cards.filter((_,i)=>mask>>i&1);if(sub.length<3)continue;
  let rs=sub.map(c=>c.r).sort((a,b)=>a-b);
  if(new Set(rs).size===rs.length&&rs[rs.length-1]-rs[0]===rs.length-1){
   if(rs.length>bestRun){bestRun=rs.length;runCount=1}else if(rs.length===bestRun)runCount++}}
 if(bestRun>=3){total+=bestRun*runCount;parts.push('Run of '+bestRun+(runCount>1?' × '+runCount:'')+' = '+(bestRun*runCount))}
 let flushSuit=hand[0].s;
 if(hand.every(c=>c.s===flushSuit)){
  if(starter.s===flushSuit){total+=5;parts.push('Flush of five = 5')}
  else if(!isCrib){total+=4;parts.push('Flush of four = 4')}}
 if(hand.some(c=>c.r===11&&c.s===starter.s)){total+=1;parts.push('His nobs (Jack of starter suit) = 1')}
 if(total===0)parts.push('Nothing — a nineteen hand, sadly famous');
 return{total,parts}}
function pegPoints(seq,count){
 let pts=0,why=[];
 if(count===15){pts+=2;why.push('fifteen for 2')}
 if(count===31){pts+=2;why.push('thirty-one for 2')}
 let last=seq[seq.length-1].r,pairRun=1;
 for(let i=seq.length-2;i>=0;i--){if(seq[i].r===last)pairRun++;else break}
 if(pairRun===2){pts+=2;why.push('pair for 2')}
 else if(pairRun===3){pts+=6;why.push('pair royal for 6')}
 else if(pairRun===4){pts+=12;why.push('double pair royal for 12')}
 for(let len=Math.min(seq.length,7);len>=3;len--){
  let rs=seq.slice(-len).map(c=>c.r);
  if(new Set(rs).size===len&&Math.max(...rs)-Math.min(...rs)===len-1){pts+=len;why.push('run of '+len+' for '+len);break}}
 return{pts,why}}
function startCrib(){CRI={phase:'choose',target:61,scores:[0,0],dealer:1,log:[],breakdown:[],winner:null};drawCrib()}
function cribNewGame(target){CRI={phase:'discard',target,scores:[0,0],dealer:Math.random()<.5?0:1,log:[],breakdown:[],winner:null,handNo:0};cribDeal()}
function cribDeal(){
 let deck=shuffle(SUITS.flatMap(s=>Array.from({length:13},(_,i)=>({s,r:i+1,red:s==='♥'||s==='♦',up:true}))));
 CRI.handNo++;CRI.hands=[deck.slice(0,6),deck.slice(6,12)];CRI.rest=deck.slice(12);
 CRI.crib=[];CRI.starter=null;CRI.sel=[];CRI.phase='discard';CRI.breakdown=[];
 CRI.msg=(CRI.dealer===0?'Your crib. ':'Computer’s crib. ')+'Pick 2 cards to send to the crib.';
 drawCrib()}
function cribToggle(i){if(CRI.phase!=='discard')return;
 let k=CRI.sel.indexOf(i);if(k>=0)CRI.sel.splice(k,1);else if(CRI.sel.length<2)CRI.sel.push(i);drawCrib()}
function cribCpuDiscard(hand){
 let best=null,bestScore=-1e9;
 for(let i=0;i<6;i++)for(let j=i+1;j<6;j++){
  let keep=hand.filter((_,k)=>k!==i&&k!==j);
  let fake={r:5,s:'♠',red:false};
  let sc=cribScore(keep,fake,false).total+keep.filter(c=>c.r===5).length*2;
  if(CRI.dealer===1)sc+=(hand[i].r===5)+(hand[j].r===5);
  if(sc>bestScore){bestScore=sc;best=[i,j]}}
 return best}
function cribConfirmDiscard(){
 if(CRI.sel.length!==2){CRI.msg='Pick exactly 2 cards for the crib first.';drawCrib();return}
 let cpuSel=cribCpuDiscard(CRI.hands[1]);
 CRI.crib=[...CRI.sel.map(i=>CRI.hands[0][i]),...cpuSel.map(i=>CRI.hands[1][i])];
 CRI.hands=[CRI.hands[0].filter((_,i)=>!CRI.sel.includes(i)),CRI.hands[1].filter((_,i)=>!cpuSel.includes(i))];
 CRI.pegHands=[[...CRI.hands[0]],[...CRI.hands[1]]];
 CRI.starter=CRI.rest[0];CRI.seq=[];CRI.count=0;CRI.turn=1-CRI.dealer;CRI.passed=[false,false];
 CRI.phase='peg';CRI.log=[];
 CRI.msg='Starter cut: '+cardName(CRI.starter)+'. '+(CRI.turn===0?'You lead the pegging.':'Computer leads…');
 if(CRI.starter.r===11){cribAdd(CRI.dealer,2,'His heels — Jack starter, dealer pegs 2');if(CRI.winner!==null){drawCrib();return}}
 drawCrib();cribMaybeCpu()}
function cribAdd(who,pts,label){
 if(pts<=0)return;CRI.scores[who]+=pts;
 CRI.log.unshift((who===0?'You':'Computer')+' +'+pts+' — '+label);
 if(CRI.scores[who]>=CRI.target&&CRI.winner===null){CRI.winner=who;CRI.phase='over'}}
function cribPlayable(who){return CRI.pegHands[who].filter(c=>CRI.count+cribVal(c)<=31)}
function cribPlay(who,card){
 CRI.pegHands[who]=CRI.pegHands[who].filter(c=>c!==card);
 CRI.seq.push(card);CRI.count+=cribVal(card);CRI.passed=[false,false];
 let p=pegPoints(CRI.seq,CRI.count);
 if(p.pts)cribAdd(who,p.pts,p.why.join(', ')+' (count '+CRI.count+')');
 else CRI.log.unshift((who===0?'You play ':'Computer plays ')+cardName(card)+' — count '+CRI.count);
 if(CRI.winner!==null){drawCrib();return}
 let other=1-who;
 if(CRI.count===31){CRI.seq=[];CRI.count=0;CRI.turn=other;
  if(!CRI.pegHands[other].length&&CRI.pegHands[who].length)CRI.turn=who}
 else if(cribPlayable(other).length)CRI.turn=other;
 else if(cribPlayable(who).length){CRI.turn=who;CRI.log.unshift((other===0?'You say':'Computer says')+' “Go”')}
 else{
  cribAdd(who,1,'last card (go)');
  if(CRI.winner!==null){drawCrib();return}
  CRI.seq=[];CRI.count=0;CRI.turn=other;
  if(!CRI.pegHands[other].length)CRI.turn=who}
 if(!CRI.pegHands[0].length&&!CRI.pegHands[1].length){cribCountHands();return}
 drawCrib();cribMaybeCpu()}
function cribTap(i){
 if(CRI.phase!=='peg'||CRI.turn!==0)return;
 let card=CRI.pegHands[0][i];
 if(CRI.count+cribVal(card)>31){CRI.msg='That would pass 31 — pick a smaller card.';drawCrib();return}
 CRI.msg='';cribPlay(0,card)}
function cribMaybeCpu(){
 if(CRI.phase!=='peg'||CRI.turn!==1||CRI.winner!==null)return;
 setTimeout(()=>{if(!CRI||CRI.phase!=='peg'||CRI.turn!==1||!document.getElementById('cribboard'))return;
  let opts=cribPlayable(1);
  if(!opts.length)return;
  let scored=opts.map(c=>({c,p:pegPoints([...CRI.seq,c],CRI.count+cribVal(c)).pts}));
  scored.sort((a,b)=>b.p-a.p||cribVal(b.c)-cribVal(a.c));
  cribPlay(1,scored[0].c)},750)}
function cribCountHands(){
 CRI.phase='count';CRI.breakdown=[];
 let order=[1-CRI.dealer,CRI.dealer];
 for(let who of order){
  let s=cribScore(CRI.hands[who],CRI.starter,false);
  CRI.breakdown.push({title:(who===0?'Your hand':'Computer hand')+' '+CRI.hands[who].map(cardName).join(' ')+' + starter '+cardName(CRI.starter),parts:s.parts,total:s.total});
  cribAdd(who,s.total,'hand count');
  if(CRI.winner!==null){drawCrib();return}}
 let cs=cribScore(CRI.crib,CRI.starter,true);
 CRI.breakdown.push({title:(CRI.dealer===0?'Your crib':'Computer crib')+' '+CRI.crib.map(cardName).join(' ')+' + starter '+cardName(CRI.starter),parts:cs.parts,total:cs.total});
 cribAdd(CRI.dealer,cs.total,'crib count');
 CRI.msg=CRI.winner!==null?'':'Hand counted. '+(CRI.dealer===0?'Computer deals next.':'You deal next.');
 drawCrib()}
function cribNextHand(){CRI.dealer=1-CRI.dealer;cribDeal()}
function cribCardBtn(c,onclick,sel,dim){
 return `<button class="ccard ${c.red?'red':''} ${sel?'sel':''} ${dim?'dim':''}" ${onclick?`onclick="${onclick}"`:''}>${rank(c.r)}<span>${c.s}</span></button>`}
function drawCrib(){setScreen('game');
 let head=gameBackBars();
 if(CRI.phase==='choose'){
  el().innerHTML=head+`<div class="card"><p class="eyebrow">Game</p><h2>Cribbage 🃏</h2>
  <p class="muted">Full game vs the computer: send 2 to the crib, peg to 31, then count hands and crib with every point explained.</p>
  <button class="btn" onclick="cribNewGame(61)">Short game — first to 61</button>
  <button class="btn alt" onclick="cribNewGame(121)">Full game — first to 121</button>
  <button class="btn ghost" onclick="afterRide()">Urge check</button>${gameWave()}</div>`;
  if(waveActive())startWave();return}
 let track=(who,label)=>`<div class="crib-track"><span>${label} <b>${CRI.scores[who]}</b>/${CRI.target}</span><div class="track"><div class="fill" style="width:${Math.min(100,CRI.scores[who]/CRI.target*100)}%"></div></div></div>`;
 let body='';
 if(CRI.phase==='discard'){
  body=`<p class="muted">${esc(CRI.msg)}</p><div class="ccards">${CRI.hands[0].map((c,i)=>cribCardBtn(c,`cribToggle(${i})`,CRI.sel.includes(i))).join('')}</div>
  <button class="btn" onclick="cribConfirmDiscard()">Send ${CRI.sel.length}/2 to the crib</button>`}
 else if(CRI.phase==='peg'){
  body=`<p class="muted">Starter <b>${cardName(CRI.starter)}</b> · Count <b>${CRI.count}</b>/31 · ${CRI.turn===0?'Your play':'Computer thinking…'}</p>
  <div class="ccards small">${CRI.seq.map(c=>cribCardBtn(c,'')).join('')||'<span class="muted">Pegging pile is empty</span>'}</div>
  <p class="eyebrow">Your cards (${CRI.pegHands[0].length}) · Computer has ${CRI.pegHands[1].length}</p>
  <div class="ccards">${CRI.pegHands[0].map((c,i)=>cribCardBtn(c,`cribTap(${i})`,false,CRI.count+cribVal(c)>31||CRI.turn!==0)).join('')}</div>
  ${CRI.msg?`<p class="solmsg">${esc(CRI.msg)}</p>`:''}`}
 else{
  body=`<p class="muted">Starter <b>${cardName(CRI.starter)}</b></p>`+
   CRI.breakdown.map(b=>`<div class="breakdown"><b>${esc(b.title)} — ${b.total} pts</b><ul>${b.parts.map(p=>`<li>${esc(p)}</li>`).join('')}</ul></div>`).join('')+
   (CRI.phase==='count'?`<button class="btn" onclick="cribNextHand()">Next hand</button>`:'')}
 let log=CRI.log.length?`<div class="criblog">${CRI.log.slice(0,6).map(l=>`<div>${esc(l)}</div>`).join('')}</div>`:'';
 el().innerHTML=head+`<div class="card" id="cribboard"><p class="eyebrow">Cribbage · hand ${CRI.handNo} · ${CRI.dealer===0?'your crib':'computer crib'}</p>
 <h2>You ${CRI.scores[0]} — ${CRI.scores[1]} Computer</h2>
 ${track(0,'You')}${track(1,'Computer')}${body}${log}
 <div class="row"><button class="btn ghost" onclick="startCrib()">New game</button><button class="btn alt" onclick="afterRide()">Urge check</button></div>
 ${gameWave()}</div>`+(CRI.phase==='over'?gameDone(CRI.winner===0?'You win the cribbage game! 🏆':'Computer takes this one — good pegging'):'');
 if(waveActive())startWave()}

/* ===== 2048 ===== */
let G48;
function slideRow(row){
 let a=row.filter(v=>v),gain=0,out=[];
 for(let i=0;i<a.length;i++){
  if(a[i]===a[i+1]){out.push(a[i]*2);gain+=a[i]*2;i++}else out.push(a[i])}
 while(out.length<4)out.push(0);
 return{row:out,gain}}
function g48MoveBoard(b,dir){
 let nb=b.map(r=>[...r]),gain=0;
 const get=(r,c)=>dir==='left'?b[r][c]:dir==='right'?b[r][3-c]:dir==='up'?b[c][r]:b[3-c][r];
 const set=(r,c,v)=>{if(dir==='left')nb[r][c]=v;else if(dir==='right')nb[r][3-c]=v;else if(dir==='up')nb[c][r]=v;else nb[3-c][r]=v};
 for(let r=0;r<4;r++){let line=[0,1,2,3].map(c=>get(r,c));let s=slideRow(line);gain+=s.gain;
  s.row.forEach((v,c)=>set(r,c,v))}
 return{board:nb,gain,changed:JSON.stringify(nb)!==JSON.stringify(b)}}
function g48Spawn(b){let empty=[];b.forEach((row,r)=>row.forEach((v,c)=>{if(!v)empty.push([r,c])}));
 if(empty.length){let[r,c]=empty[Math.floor(Math.random()*empty.length)];b[r][c]=Math.random()<.9?2:4}return b}
function g48Over(b){return['left','right','up','down'].every(d=>!g48MoveBoard(b,d).changed)}
function start2048(){let b=Array.from({length:4},()=>[0,0,0,0]);g48Spawn(b);g48Spawn(b);
 G48={b,score:0,best:+(localStorage.getItem('wowacintanka-2048best')||0),won:false,keep:false,msg:'Swipe, tap arrows, or use arrow keys.'};draw2048()}
function g48Move(dir){if(g48Over(G48.b))return;
 let m=g48MoveBoard(G48.b,dir);if(!m.changed){G48.msg='No slide that way — try another direction.';draw2048();return}
 G48.b=g48Spawn(m.board);G48.score+=m.gain;
 if(G48.score>G48.best){G48.best=G48.score;localStorage.setItem('wowacintanka-2048best',G48.best)}
 if(!G48.won&&G48.b.flat().includes(2048)){G48.won=true;G48.msg='2048! You built the big tile 🎉'}
 else G48.msg=g48Over(G48.b)?'No moves left — lovely run.':'';
 draw2048()}
function draw2048(){setScreen('game');let over=g48Over(G48.b);
 el().innerHTML=gameBackBars()+`<div class="card"><p class="eyebrow">Game · Score ${G48.score} · Best ${G48.best}</p><h2>2048</h2>
 <p class="muted">${esc(G48.msg||'Slide tiles together; matching numbers merge and double.')}</p>
 <div class="g48" id="g48board">${G48.b.flat().map(v=>`<div class="g48tile v${v}">${v||''}</div>`).join('')}</div>
 <div class="g48pad">
  <span></span><button class="btn ghost" onclick="g48Move('up')" aria-label="Slide up">↑</button><span></span>
  <button class="btn ghost" onclick="g48Move('left')" aria-label="Slide left">←</button>
  <button class="btn ghost" onclick="g48Move('down')" aria-label="Slide down">↓</button>
  <button class="btn ghost" onclick="g48Move('right')" aria-label="Slide right">→</button></div>
 <div class="row"><button class="btn ghost" onclick="start2048()">New game</button><button class="btn alt" onclick="afterRide()">Urge check</button></div>
 ${gameWave()}</div>`+((over||G48.won&&!G48.keep)?gameDone(G48.won?'2048 reached — wave ridden in style':'Board full — good sliding')+(G48.won&&!over?'<button class="btn" onclick="G48.keep=true;draw2048()">Keep going past 2048</button>':''):'');
 let bd=document.getElementById('g48board');let sx=0,sy=0;
 if(bd){bd.addEventListener('touchstart',e=>{sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});
  bd.addEventListener('touchend',e=>{let dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;
   if(Math.max(Math.abs(dx),Math.abs(dy))<24)return;
   g48Move(Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up'))},{passive:true})}
 if(waveActive())startWave()}
document.addEventListener('keydown',e=>{
 if(screen!=='game'||!document.getElementById('g48board'))return;
 let d={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down'}[e.key];
 if(d){e.preventDefault();g48Move(d)}});
/* ===== Simon Says ===== */
let SIM;const SIM_PADS=[{c:'#22c55e',f:329.6,n:'green'},{c:'#ef4444',f:261.6,n:'red'},{c:'#eab308',f:392,n:'yellow'},{c:'#3b82f6',f:440,n:'blue'}];
let simAudio=null;
function simTone(i){if(SIM.muted)return;
 try{simAudio=simAudio||new(window.AudioContext||window.webkitAudioContext)();
  let o=simAudio.createOscillator(),g=simAudio.createGain();
  o.frequency.value=SIM_PADS[i].f;o.type='sine';g.gain.setValueAtTime(.18,simAudio.currentTime);
  g.gain.exponentialRampToValueAtTime(.001,simAudio.currentTime+.35);
  o.connect(g).connect(simAudio.destination);o.start();o.stop(simAudio.currentTime+.36)}catch(e){}}
function startSimon(){SIM={seq:[],input:0,level:0,playing:false,muted:localStorage.getItem('wowacintanka-simon-muted')==='1',msg:'Watch the pattern, then tap it back.',best:+(localStorage.getItem('wowacintanka-simon-best')||0),flash:-1,over:false};
 drawSimon()}
function simNext(){SIM.seq.push(Math.floor(Math.random()*4));SIM.level=SIM.seq.length;SIM.input=0;simPlayback()}
function simPlayback(){SIM.playing=true;SIM.msg='Watch… level '+SIM.level;drawSimon();
 let token=SIM;let i=0;
 let step=()=>{if(SIM!==token||!document.getElementById('simonboard'))return;
  if(i>=SIM.seq.length){SIM.flash=-1;SIM.playing=false;SIM.msg='Your turn — repeat '+SIM.level+' step'+(SIM.level>1?'s':'');drawSimon();return}
  SIM.flash=SIM.seq[i];simTone(SIM.flash);drawSimon();
  setTimeout(()=>{if(SIM!==token)return;SIM.flash=-1;drawSimon();i++;setTimeout(step,180)},420)};
 setTimeout(step,450)}
function simTap(i){if(SIM.playing||!SIM.seq.length||SIM.over)return;
 SIM.flash=i;simTone(i);drawSimon();
 setTimeout(()=>{if(document.getElementById('simonboard')){SIM.flash=-1;drawSimon()}},220);
 if(i!==SIM.seq[SIM.input]){
  SIM.over=true;
  if(SIM.level-1>SIM.best){SIM.best=SIM.level-1;localStorage.setItem('wowacintanka-simon-best',SIM.best)}
  SIM.msg='That broke the pattern at level '+SIM.level+'. Best completed: '+SIM.best+'. No shame — patterns are training.';
  setTimeout(()=>{if(document.getElementById('simonboard'))drawSimon()},260);return}
 SIM.input++;
 if(SIM.input===SIM.seq.length){
  SIM.msg='Perfect — level '+SIM.level+' complete!';
  if(SIM.level>SIM.best){SIM.best=SIM.level;localStorage.setItem('wowacintanka-simon-best',SIM.best)}
  SIM.playing=true;setTimeout(()=>{if(document.getElementById('simonboard'))simNext()},800)}}
function drawSimon(){setScreen('game');
 el().innerHTML=gameBackBars()+`<div class="card"><p class="eyebrow">Game · Level ${SIM.level} · Best ${SIM.best}</p><h2>Simon Says 🎵</h2>
 <p class="muted" aria-live="polite">${esc(SIM.msg)}</p>
 <div class="simon" id="simonboard">${SIM_PADS.map((p,i)=>`<button class="simpad ${SIM.flash===i?'lit':''}" style="background:${p.c}" onclick="simTap(${i})" aria-label="${p.n} pad"></button>`).join('')}</div>
 <div class="row"><button class="btn" onclick="startSimon();simNext()">${SIM.seq.length?'Restart':'Start pattern'}</button>
 <button class="btn ghost" onclick="SIM.muted=!SIM.muted;localStorage.setItem('wowacintanka-simon-muted',SIM.muted?'1':'0');drawSimon()">${SIM.muted?'🔇 Sound off':'🔊 Sound on'}</button></div>
 <button class="btn alt" onclick="afterRide()">Urge check</button>${gameWave()}</div>`+
 (SIM.over?gameDone('Pattern practice done — level '+Math.max(0,SIM.level-1)+' completed'):'');
 if(waveActive())startWave()}

/* ===== Bubble Pop =====
   Bubbles are real DOM nodes created once and moved by JS each tick.
   (The old version rebuilt arena.innerHTML every 200ms, which restarted
   every bubble's CSS rise animation at the bottom -- bubbles appeared,
   vanished, and never floated up.) */
let BUB;
function startBubble(){BUB={popped:0,left:60,running:false,bubbles:new Map(),nextId:1,msg:'Tap Start, then pop bubbles as they float up. There is no way to lose.'};drawBubble()}
function bubStart(){if(BUB.running)return;BUB.running=true;BUB.left=60;BUB.popped=0;BUB.bubbles=new Map();BUB.msg='Pop away…';
 drawBubble();let token=BUB;let last=Date.now(),spawnIn=0,secondIn=1000;
 let iv=setInterval(()=>{
  let arena=document.getElementById('bubarena');
  if(BUB!==token||!arena||!BUB.running){clearInterval(iv);return}
  let now=Date.now(),dt=Math.min(100,now-last);last=now;
  secondIn-=dt;
  if(secondIn<=0){secondIn+=1000;BUB.left--;
   if(BUB.left<=0){BUB.left=0;BUB.running=false;clearInterval(iv);
    BUB.msg='Time! You popped '+BUB.popped+' bubbles.';drawBubble();return}}
  spawnIn-=dt;
  if(spawnIn<=0&&BUB.bubbles.size<14){spawnIn=350+Math.random()*450;bubSpawn(arena)}
  let H=arena.clientHeight;
  for(let b of [...BUB.bubbles.values()]){
   b.y-=b.speed*dt/1000;
   if(b.y<-b.size-10){b.el.remove();BUB.bubbles.delete(b.id);continue}
   let sway=Math.sin((now-b.born)/650+b.phase)*10;
   b.el.style.transform=`translate(${sway.toFixed(1)}px,${b.y.toFixed(1)}px)`}
  let hud=document.getElementById('bubhud');if(hud)hud.textContent='🫧 '+BUB.popped+' popped · '+BUB.left+'s left';
 },50)}
function bubSpawn(arena){let size=46+Math.random()*46;
 let b={id:BUB.nextId++,size:Math.round(size),born:Date.now(),phase:Math.random()*6.28,
  speed:(arena.clientHeight+size+20)/(5.5+Math.random()*3.5),y:arena.clientHeight+6};
 let btn=document.createElement('button');btn.className='bubble';btn.setAttribute('aria-label','pop bubble');
 let hue=[190,160,280,330,45][Math.floor(Math.random()*5)];
 btn.style.cssText=`left:${(3+Math.random()*82).toFixed(1)}%;width:${b.size}px;height:${b.size}px;background:radial-gradient(circle at 32% 30%,#ffffffdd,hsla(${hue},90%,65%,.55) 55%,hsla(${hue},90%,50%,.75));transform:translate(0,${b.y}px)`;
 btn.onclick=()=>bubPop(b.id);
 b.el=btn;BUB.bubbles.set(b.id,b);arena.appendChild(btn)}
function bubPop(id){let b=BUB.bubbles.get(id);if(!b)return;
 b.el.remove();BUB.bubbles.delete(id);BUB.popped++;
 let hud=document.getElementById('bubhud');if(hud)hud.textContent='🫧 '+BUB.popped+' popped · '+BUB.left+'s left'}
function drawBubble(){setScreen('game');
 el().innerHTML=gameBackBars()+`<div class="card"><p class="eyebrow" id="bubhud">🫧 ${BUB.popped} popped · ${BUB.left}s left</p><h2>Bubble Pop</h2>
 <p class="muted">${esc(BUB.msg)}</p>
 <div class="bubarena" id="bubarena">${BUB.running?'':'<div class="bubidle">🫧</div>'}</div>
 <div class="row"><button class="btn" onclick="bubStart()">${BUB.popped&&!BUB.running?'Pop again (60s)':'Start popping (60s)'}</button>
 <button class="btn alt" onclick="afterRide()">Urge check</button></div>${gameWave()}</div>`+
 (!BUB.running&&BUB.popped?gameDone(BUB.popped+' bubbles popped — hands busy, wave smaller'):'');
 if(waveActive())startWave()}
/* ===== Word Search ===== */
let WS;
const WS_SETS=[
 ['RIVER','MEADOW','BREEZE','STONE','WILLOW','SUNSET'],
 ['CALM','BREATHE','GENTLE','STEADY','PATIENCE','QUIET'],
 ['MOUNTAIN','PRAIRIE','THUNDER','HORIZON','FEATHER','CANYON'],
 ['GARDEN','MORNING','LANTERN','HARBOR','MELODY','WANDER']];
function wsBuild(words,size){
 size=size||10;
 for(let attempt=0;attempt<200;attempt++){
  let grid=Array.from({length:size},()=>Array(size).fill('')),placed=[];
  let ok=true;
  for(let w of [...words].sort((a,b)=>b.length-a.length)){
   let done=false;
   for(let t=0;t<200&&!done;t++){
    let dir=Math.floor(Math.random()*3);
    let dr=dir===1?1:dir===2?1:0,dc=dir===0?1:dir===2?1:0;
    let r=Math.floor(Math.random()*(size-dr*(w.length-1)));
    let c=Math.floor(Math.random()*(size-dc*(w.length-1)));
    let cells=[...w].map((ch,k)=>[r+dr*k,c+dc*k]);
    if(cells.every(([rr,cc],k)=>!grid[rr][cc]||grid[rr][cc]===w[k])){
     cells.forEach(([rr,cc],k)=>grid[rr][cc]=w[k]);placed.push({w,cells});done=true}}
   if(!done){ok=false;break}}
  if(ok){const letters='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
   grid=grid.map(row=>row.map(ch=>ch||letters[Math.floor(Math.random()*26)]));
   return{grid,placed}}}
 return null}
function startWord(){let words=WS_SETS[Math.floor(Math.random()*WS_SETS.length)];
 let built=wsBuild(words,10);
 WS={grid:built.grid,placed:built.placed,found:[],sel:null,msg:'Tap the first letter of a word, then its last letter.',hint:null};
 drawWord()}
function wsFoundCells(){let s=new Set();
 WS.placed.filter(p=>WS.found.includes(p.w)).forEach(p=>p.cells.forEach(([r,c])=>s.add(r+','+c)));return s}
function wsTap(r,c){
 if(!WS.sel){WS.sel=[r,c];WS.msg='Now tap the last letter of the word.';drawWord();return}
 let[r1,c1]=WS.sel;WS.sel=null;
 let dr=Math.sign(r-r1),dc=Math.sign(c-c1),len=Math.max(Math.abs(r-r1),Math.abs(c-c1))+1;
 if(!(dr===0||dc===0||Math.abs(r-r1)===Math.abs(c-c1))||len<2){WS.msg='Words run straight — across, down, or diagonal.';drawWord();return}
 let cells=Array.from({length:len},(_,k)=>[r1+dr*k,c1+dc*k]);
 let str=cells.map(([rr,cc])=>WS.grid[rr][cc]).join('');
 let hit=WS.placed.find(p=>!WS.found.includes(p.w)&&(p.w===str||p.w===[...str].reverse().join('')));
 if(hit){WS.found.push(hit.w);WS.hint=null;
  WS.msg=WS.found.length===WS.placed.length?'Every word found!':'Found '+hit.w+' — '+(WS.placed.length-WS.found.length)+' to go.'}
 else WS.msg='“'+str+'” is not one of the hidden words. Keep looking.';
 drawWord()}
function wsHint(){let left=WS.placed.find(p=>!WS.found.includes(p.w));
 if(left){WS.hint=left.cells[0];WS.msg='Hint: '+left.w+' starts at the glowing letter.'}drawWord()}
function drawWord(){setScreen('game');let foundCells=wsFoundCells();
 el().innerHTML=gameBackBars()+`<div class="card"><p class="eyebrow">Game · ${WS.found.length}/${WS.placed.length} found</p><h2>Word Search 🔤</h2>
 <p class="muted" aria-live="polite">${esc(WS.msg)}</p>
 <div class="wsgrid">${WS.grid.map((row,r)=>row.map((ch,c)=>
  `<button class="wscell ${foundCells.has(r+','+c)?'found':''} ${WS.sel&&WS.sel[0]===r&&WS.sel[1]===c?'sel':''} ${WS.hint&&WS.hint[0]===r&&WS.hint[1]===c?'hint':''}" onclick="wsTap(${r},${c})">${ch}</button>`).join('')).join('')}</div>
 <div class="chips">${WS.placed.map(p=>`<span class="chip ${WS.found.includes(p.w)?'on':''}" style="${WS.found.includes(p.w)?'text-decoration:line-through':''}">${p.w}</span>`).join('')}</div>
 <div class="row"><button class="btn ghost" onclick="wsHint()">💡 Hint</button><button class="btn ghost" onclick="startWord()">New puzzle</button></div>
 <button class="btn alt" onclick="afterRide()">Urge check</button>${gameWave()}</div>`+
 (WS.found.length===WS.placed.length?gameDone('All words found — sharp, calm focus'):'');
 if(waveActive())startWave()}
