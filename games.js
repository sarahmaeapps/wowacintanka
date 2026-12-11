window.GAMES=[
{id:'ttt',name:'Tic-Tac-Toe',icon:'✕○',desc:'Quick rounds against the computer',grad:'linear-gradient(145deg,#0f766e,#164e63)'},
{id:'memory',name:'Memory Match',icon:'🂠',desc:'Find the pairs, feed your focus',grad:'linear-gradient(145deg,#7c3aed,#be185d)'},
{id:'solitaire',name:'Solitaire',icon:'♠',desc:'Klondike, tap to move',grad:'linear-gradient(145deg,#166534,#713f12)'},
{id:'mahjong',name:'Mahjong Tiles',icon:'🀄',desc:'Match free pairs, clear the board',grad:'linear-gradient(145deg,#b45309,#7f1d1d)'}];
function shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function gameDone(msg){return `<div class="card" style="text-align:center"><div style="font-size:46px">🌊</div><h3>${msg}</h3><p class="muted">You gave your hands and brain a different job. That is the training.</p><button class="btn alt" onclick="afterRide()">Check the urge again</button><button class="btn ghost" onclick="go('games')">Keep playing</button></div>`}
/* Tic-tac-toe */
let TTT;
function startTTT(){TTT={b:Array(9).fill(''),over:false};drawTTT()}
function drawTTT(msg){el().innerHTML=`<div class="card"><p class="eyebrow">Game</p><h2>Tic-Tac-Toe</h2><p class="muted">${msg||'You are ✕. Three in a row wins.'}</p><div class="board">${TTT.b.map((v,i)=>`<button class="cell" onclick="tttMove(${i})">${v}</button>`).join('')}</div><button class="btn ghost" onclick="startTTT()">New round</button><button class="btn alt" onclick="afterRide()">Urge check</button></div>`}
function tttWin(b){const L=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];for(const l of L)if(b[l[0]]&&b[l[0]]===b[l[1]]&&b[l[1]]===b[l[2]])return b[l[0]];return b.every(x=>x)?'draw':null}
function tttMove(i){if(TTT.over||TTT.b[i])return;TTT.b[i]='✕';let w=tttWin(TTT.b);if(w)return tttEnd(w);
 let empty=TTT.b.map((v,j)=>v?null:j).filter(x=>x!==null);
 let pick=empty.find(j=>{let b=[...TTT.b];b[j]='○';return tttWin(b)==='○'})??empty.find(j=>{let b=[...TTT.b];b[j]='✕';return tttWin(b)==='✕'})??(TTT.b[4]?'':4);
 if(pick===''||pick===undefined)pick=empty[Math.floor(Math.random()*empty.length)];
 TTT.b[pick]='○';w=tttWin(TTT.b);if(w)return tttEnd(w);drawTTT()}
function tttEnd(w){TTT.over=true;drawTTT(w==='draw'?'A draw — nicely defended.':w==='✕'?'You win! Sharp mind.':'Computer takes that one. Rematch?');if(w!=='○')setTimeout(()=>{if(TTT.over)el().insertAdjacentHTML('beforeend',gameDone('Round complete'))},900)}
/* Memory */
let MEM;
function startMemory(){const faces=['🌙','⭐','🌿','🦋','🌸','🐚','🍂','🔮'];MEM={cards:shuffle([...faces,...faces]).map(f=>({f,open:false,done:false})),first:null,lock:false,moves:0};drawMem()}
function drawMem(){el().innerHTML=`<div class="card"><p class="eyebrow">Game · Moves ${MEM.moves}</p><h2>Memory Match</h2><p class="muted">Find all eight pairs.</p><div class="memory">${MEM.cards.map((c,i)=>`<button class="mcard ${c.open||c.done?'open':''} ${c.done?'done':''}" onclick="memFlip(${i})">${c.open||c.done?c.f:'✦'}</button>`).join('')}</div><button class="btn ghost" onclick="startMemory()">Shuffle again</button><button class="btn alt" onclick="afterRide()">Urge check</button></div>`}
function memFlip(i){let c=MEM.cards[i];if(MEM.lock||c.open||c.done)return;c.open=true;
 if(MEM.first===null){MEM.first=i;drawMem();return}
 MEM.moves++;let a=MEM.cards[MEM.first];MEM.first=null;
 if(a.f===c.f){a.done=c.done=true;drawMem();if(MEM.cards.every(x=>x.done))el().insertAdjacentHTML('beforeend',gameDone('All pairs found in '+MEM.moves+' moves'))}
 else{MEM.lock=true;drawMem();setTimeout(()=>{a.open=c.open=false;MEM.lock=false;drawMem()},750)}}
/* Solitaire (simplified Klondike, tap-to-move, auto foundation) */
let SOL;
function startSol(){const suits=['♠','♥','♦','♣'];let deck=shuffle(suits.flatMap(s=>Array.from({length:13},(_,i)=>({s,r:i+1,red:s==='♥'||s==='♦',up:false}))));
 SOL={cols:[],stock:deck,found:{'♠':0,'♥':0,'♦':0,'♣':0},sel:null,moves:0};
 for(let c=0;c<7;c++){SOL.cols.push(SOL.stock.splice(0,c+1));SOL.cols[c].at(-1).up=true}drawSol()}
function rank(r){return r===1?'A':r===11?'J':r===12?'Q':r===13?'K':r}
function drawSol(){let won=Object.values(SOL.found).reduce((a,b)=>a+b,0)===52;
 el().innerHTML=`<div class="card"><p class="eyebrow">Game · Moves ${SOL.moves}</p><h2>Solitaire</h2><p class="muted">Tap the stock to draw. Tap a card, then tap where it goes. Aces build up automatically when tapped.</p>
 <div class="row"><button class="btn smallbtn alt" onclick="solDraw()">Stock (${SOL.stock.length}) — draw</button><button class="btn smallbtn ghost" onclick="startSol()">New deal</button></div>
 <p>Foundations: ${Object.entries(SOL.found).map(([s,v])=>`${s} ${v?rank(v):'–'}`).join(' &nbsp; ')}</p>
 <div class="sol">${SOL.cols.map((col,ci)=>`<div class="pile" onclick="solPile(${ci})">${col.map((c,ri)=>`<div class="pcard ${c.up?(c.red?'red':''):'back'} ${SOL.sel&&SOL.sel.c===ci&&SOL.sel.r===ri?'sel':''}" onclick="event.stopPropagation();solTap(${ci},${ri})">${c.up?rank(c.r)+c.s:'✦'}</div>`).join('')}</div>`).join('')}</div>
 <button class="btn alt" onclick="afterRide()">Urge check</button></div>${won?gameDone('You cleared the whole deck!'):''}`}
function solDraw(){if(!SOL.stock.length){el().insertAdjacentHTML('beforeend','<div class="toast">Stock empty — new deal or urge check</div>');return}
 let c=SOL.stock.pop();c.up=true;let target=SOL.cols.reduce((a,col,i)=>col.length<SOL.cols[a].length?i:a,0);SOL.cols[target].push(c);SOL.moves++;drawSol()}
function solTap(ci,ri){let col=SOL.cols[ci],c=col[ri];if(!c.up)return;
 if(ri===col.length-1&&c.r===SOL.found[c.s]+1){col.pop();SOL.found[c.s]++;SOL.moves++;if(col.length)col.at(-1).up=true;SOL.sel=null;drawSol();return}
 SOL.sel={c:ci,r:ri};drawSol()}
function solPile(ci){if(!SOL.sel)return;let from=SOL.cols[SOL.sel.c],moving=from.slice(SOL.sel.r),dest=SOL.cols[ci],top=dest.at(-1),head=moving[0];
 let ok=dest.length===0?head.r===13:(top.up&&top.red!==head.red&&top.r===head.r+1);
 if(ok&&ci!==SOL.sel.c){from.splice(SOL.sel.r);dest.push(...moving);SOL.moves++;if(from.length)from.at(-1).up=true}
 SOL.sel=null;drawSol()}
/* Mahjong tiles: layered-free pairs on a grid, edge-free rule simplified */
let MAH;
function startMah(){const faces=['🀇','🀈','🀉','🀊','🀋','🀌','🀍','🀎','🀏','🀐','🀑','🀒'];let tiles=shuffle([...faces,...faces,...faces,...faces].slice(0,36));
 MAH={tiles:tiles.map(f=>({f,gone:false})),sel:null};drawMah()}
function mahFree(i){let t=MAH.tiles;if(t[i].gone)return false;let col=i%6;let left=col===0||t[i-1].gone,right=col===5||t[i+1].gone;return left||right}
function drawMah(){let left=MAH.tiles.filter(t=>!t.gone).length;
 el().innerHTML=`<div class="card"><p class="eyebrow">Game · ${left} tiles left</p><h2>Mahjong Tiles</h2><p class="muted">Match identical tiles that have a free left or right side.</p><div class="mahj">${MAH.tiles.map((t,i)=>`<button class="tile2 ${t.gone?'gone':''} ${MAH.sel===i?'sel':''}" onclick="mahTap(${i})">${t.f}</button>`).join('')}</div>
 <button class="btn ghost" onclick="startMah()">New board</button><button class="btn alt" onclick="afterRide()">Urge check</button></div>${left===0?gameDone('Board cleared — beautiful focus'):''}`}
function mahTap(i){if(!mahFree(i))return;
 if(MAH.sel===null){MAH.sel=i;drawMah();return}
 if(MAH.sel!==i&&MAH.tiles[MAH.sel].f===MAH.tiles[i].f){MAH.tiles[MAH.sel].gone=MAH.tiles[i].gone=true;MAH.sel=null}
 else MAH.sel=i;drawMah()}
function startGame(id){({ttt:startTTT,memory:startMemory,solitaire:startSol,mahjong:startMah}[id]||startTTT)();window.scrollTo(0,0)}
