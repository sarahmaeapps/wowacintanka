const KEY='wowacintanka-v1';
let S=load();let flow=null;let carIdx=0;let screen='home';
function setScreen(n){screen=n}
function backBar(label,onclick){return `<button class="backbtn" onclick="${onclick}">← ${label}</button>`}
function rideBackBar(){return flow?backBar('Choose a different ride','rideMenu()'):backBar('Back to games','games()')}
function defaults(){return{v:1,onboarded:false,name:'',triggers:[],soothe:'visual',timerMins:10,snacks:[],log:[],seen:{},bags:{},daily:{date:'',id:''},lessonDone:{},theme:'aurora',snackPicks:[]}}
function load(){try{return Object.assign(defaults(),JSON.parse(localStorage.getItem(KEY))||{})}catch(e){return defaults()}}
function save(){localStorage.setItem(KEY,JSON.stringify(S))}
function el(){return document.getElementById('app')}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function encName(n){return encodeURIComponent(n).replace(/'/g,'%27')}
function toast(m){let t=document.createElement('div');t.className='toast';t.textContent=m;document.body.append(t);setTimeout(()=>t.remove(),2600)}
/* Themes: aurora palettes, persisted in S.theme, applied via data-theme + CSS vars */
const THEMES=[
 {id:'aurora',name:'Aurora Teal',meta:'#123c3a',sw:'linear-gradient(135deg,#08272e,#2dd4bf 55%,#f59e0b)'},
 {id:'violet',name:'Violet Aurora',meta:'#2b1454',sw:'linear-gradient(135deg,#160a2e,#a855f7 55%,#ec4899)'},
 {id:'sunset',name:'Ember Sunset',meta:'#571c2b',sw:'linear-gradient(135deg,#2a0f14,#f43f5e 55%,#f59e0b)'},
 {id:'prairie',name:'Prairie Moss',meta:'#1d3312',sw:'linear-gradient(135deg,#101f0a,#84cc16 55%,#facc15)'},
 {id:'deepsea',name:'Deep Sea',meta:'#0c2a4d',sw:'linear-gradient(135deg,#020617,#0369a1 55%,#2dd4bf)'},
 {id:'rose',name:'Rose Dawn',meta:'#571c3d',sw:'linear-gradient(135deg,#2b0f1e,#db2777 55%,#fb923c)'}];
function applyTheme(){let t=THEMES.find(x=>x.id===S.theme)||THEMES[0];
 document.documentElement.dataset.theme=t.id;
 let m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute('content',t.meta)}
function setTheme(id){S.theme=id;save();applyTheme();settings();toast('Theme: '+(THEMES.find(x=>x.id===id)||{}).name)}
/* Quick-pick snacks: tap to add/remove from the shelf */
const QUICK_SNACKS=['Greek yogurt','Popcorn','Apple + peanut butter','Cheese stick','Clementine','Handful of nuts','Hard-boiled egg','Pickles','Cucumber spears','Cottage cheese + berries','Banana','String cheese','Carrots + hummus','Sunflower seeds','Sugar-free gum','Strong mint','Hot tea','Sparkling water'];
function onShelf(name){return S.snacks.some(x=>x.toLowerCase()===name.toLowerCase())}
function quickSnackChips(rerender){return `<div class="chips">${QUICK_SNACKS.map(n=>`<button class="chip ${onShelf(n)?'on':''}" onclick="toggleQuickSnack(decodeURIComponent('${encName(n)}'),'${rerender}')">${onShelf(n)?'✓ ':''}${esc(n)}</button>`).join('')}</div>`}
function toggleQuickSnack(name,rerender){if(onShelf(name))S.snacks=S.snacks.filter(x=>x.toLowerCase()!==name.toLowerCase());
 else S.snacks.push(name);save();(rerender==='settings'?settings:onboarding)()}
const DISCLAIMER=`<div class="card disclaimer"><h3>⚠ Please read first</h3><p><b>Wowacintanka is a habit-training companion — it is not medical treatment, therapy, or medical advice.</b> It does not diagnose or treat any condition. If you have diabetes or another medical condition, follow your clinician's guidance about eating, medication, and blood sugar; never skip food or medicine your body needs because an app suggested a pause. If eating, mood, or urges feel out of control, please talk with a qualified professional. You deserve real support.</p></div>`;
function tabs(t){document.querySelectorAll('#tabs button').forEach(b=>b.classList.toggle('on',b.dataset.t===t))}
function go(t){tabs(t);window.scrollTo(0,0);setScreen(t);({home:home,lessons:lessons,games:games,stats:stats,settings:settings}[t]||home)()}
/* shuffle-bag rotation with cooldown */
function drawFrom(pool,bagKey,cooldownDays){
 let now=Date.now(),bag=S.bags[bagKey]||[];
 bag=bag.filter(id=>pool.some(p=>p.id===id));
 if(!bag.length){let fresh=pool.filter(p=>!S.seen[p.id]||now-S.seen[p.id]>cooldownDays*864e5).map(p=>p.id);
  if(fresh.length<Math.min(5,pool.length))fresh=pool.map(p=>p.id);
  bag=shuffle(fresh)}
 let id=bag.pop();S.bags[bagKey]=bag;S.seen[id]=now;save();
 return pool.find(p=>p.id===id)}
function lessonForFeeling(feeling){
 const map={stressed:['DT','SS'],bored:['HL','SS'],sad:['ER','SS'],social:['IE','CR'],winding:['SS','ME'],hungry:['ME','ER'],craving:['DT','CR']};
 let codes=map[feeling]||['ME','DT'];let pool=LESSONS.filter(l=>codes.includes(l.code));
 return drawFrom(pool,'lessons-'+codes.join(''),30)}
function dailyLesson(){let today=new Date().toDateString();
 if(S.daily.date===today){let l=LESSONS.find(x=>x.id===S.daily.id);if(l)return l}
 let codes=['ME','DT','ER','CR','HL','GS','RP','IE','SS'];let day=Math.floor(Date.now()/864e5);
 let pool=LESSONS.filter(l=>l.code===codes[day%9]);let l=drawFrom(pool,'daily-'+codes[day%9],30);
 S.daily={date:today,id:l.id};save();return l}
function lessonCard(l,btn){return `<div class="card"><p class="lessoncat">${esc(l.cat)} · ${esc(l.id)}</p><h2>${esc(l.title)}</h2><p>${esc(l.content)}</p><div class="action"><b>Try this:</b> ${esc(l.action)}</div>
 <label style="font-weight:700"><input type="checkbox" ${S.lessonDone[l.id]?'checked':''} onchange="toggleLesson('${l.id}',this.checked)"> I did the action step</label>${btn||''}</div>`}
function toggleLesson(id,v){S.lessonDone[id]=v;save();if(v)toast('Reps count. Nicely done.')}
function streak(){let days=new Set(S.log.map(x=>new Date(x.t).toDateString()));let n=0,d=new Date();
 if(!days.has(d.toDateString()))d.setDate(d.getDate()-1);
 while(days.has(d.toDateString())){n++;d.setDate(d.getDate()-1)}return n}
function home(){setScreen('home');if(!S.onboarded)return onboarding();
 let l=dailyLesson(),ridden=S.log.filter(x=>x.outcome==='skip'||x.outcome==='smaller').length;
 el().innerHTML=`<section class="card hero"><p class="eyebrow">Ride the wave${S.name?', '+esc(S.name):''}</p><h1>An urge is weather.<br>You are the shore.</h1><p>Pause first. Decide second. Every pause is a rep, whatever you choose next.</p>
 <button class="btn" style="font-size:21px;padding:20px" onclick="checkin()">🌊 I want to eat</button>
 <div class="row"><button class="btn ghost" onclick="dimeGame('home')">🪙 Do I eat or not?</button><button class="btn ghost" onclick="slip()">I ate anyway</button></div></section>
 <div class="statgrid"><div class="stat"><b>${S.log.length}</b><span>pauses taken</span></div><div class="stat"><b>${ridden}</b><span>urges ridden</span></div><div class="stat"><b>${streak()}</b><span>day streak</span></div></div>
 <p class="eyebrow" style="margin:20px 4px 0">Today's lesson</p>${lessonCard(l)}
 <div class="grid"><button class="tile" onclick="go('games')"><b>♟ Games</b><span>Give your hands a different job</span></button><button class="tile" onclick="go('stats')"><b>◔ My patterns</b><span>Charts of your reps and wins</span></button></div>`}
/* Onboarding */
let OB={step:0,triggers:[],soothe:'visual'};
function onboarding(){tabs('home');setScreen('onboarding');
 if(OB.step===0)el().innerHTML=`<section class="card hero"><p class="eyebrow">Welcome</p><h1>Wowacintanka</h1><p>Patience. Perseverance. Self-control.<br>A gentle trainer for hand-to-mouth urges — no shame, no calorie counting, no weigh-ins. We train the pause.</p></section>${DISCLAIMER}
 <div class="card"><label>What should we call you? (optional)</label><input type="text" id="obname" value="${esc(S.name)}" placeholder="Your name">
 <button class="btn" onclick="S.name=document.getElementById('obname').value.trim();save();OB.step=1;onboarding()">I understand — continue</button></div>`;
 else if(OB.step===1)el().innerHTML=backBar('Back','OB.step=0;onboarding()')+`<div class="card"><p class="eyebrow">Step 1 of 3</p><h2>When do urges usually visit?</h2><p class="muted">Pick any that fit. This helps the app offer the right lesson in the moment.</p>
 <div class="chips">${[['stressed','Stressed'],['bored','Bored'],['sad','Sad / lonely'],['social','Social settings'],['winding','Winding down'],['craving','Just craving']].map(([v,t])=>`<button class="chip ${OB.triggers.includes(v)?'on':''}" onclick="obTrig('${v}')">${t}</button>`).join('')}</div>
 <button class="btn" onclick="OB.step=2;onboarding()">Continue</button></div>`;
 else if(OB.step===2)el().innerHTML=backBar('Back','OB.step=1;onboarding()')+`<div class="card"><p class="eyebrow">Step 2 of 3</p><h2>What settles you best?</h2>
 <div class="chips">${[['rhythmic','Rhythmic / tapping'],['visual','Visual puzzles'],['tactile','Touch & texture'],['words','Reading & words']].map(([v,t])=>`<button class="chip ${OB.soothe===v?'on':''}" onclick="OB.soothe='${v}';onboarding()">${t}</button>`).join('')}</div>
 <label>Wave timer length</label><select id="obtimer">${[5,10,15,20].map(m=>`<option ${S.timerMins===m?'selected':''} value="${m}">${m} minutes</option>`).join('')}</select>
 <button class="btn" onclick="S.timerMins=+document.getElementById('obtimer').value;save();OB.step=3;onboarding()">Continue</button></div>`;
 else el().innerHTML=backBar('Back','OB.step=2;onboarding()')+`<div class="card"><p class="eyebrow">Step 3 of 3 · optional</p><h2>Your better-snack shelf</h2>
 <p class="muted">Add snacks you actually keep around. If you decide to eat anyway, the app suggests from your shelf first. Skip this and generic ideas step in — you can add snacks anytime in Settings.</p>
 <p class="muted small"><b>Tap to add</b> anything you keep around — tap again to remove:</p>
 ${quickSnackChips('onboarding')}
 <div id="obsnacks">${S.snacks.filter(s=>!QUICK_SNACKS.some(q=>q.toLowerCase()===s.toLowerCase())).map(s=>`<div class="listitem"><span>${esc(s)}</span><button class="chip" onclick="removeSnack(decodeURIComponent('${encName(s)}'));onboarding()">Remove</button></div>`).join('')}</div>
 <label>Something else?</label>
 <div class="searchrow"><input type="text" id="newsnack" placeholder="Type your own snack…" onkeydown="if(event.key==='Enter')addSnack('newsnack',onboarding)"><button class="chip" onclick="addSnack('newsnack',onboarding)">Add</button></div>
 <button class="btn" onclick="finishOB()">Start riding waves</button><button class="btn ghost" onclick="finishOB()">Skip for now</button></div>`}
function obTrig(v){OB.triggers=OB.triggers.includes(v)?OB.triggers.filter(x=>x!==v):[...OB.triggers,v];onboarding()}
function addSnack(id,rerender){let v=document.getElementById(id).value.trim();
 if(v&&!onShelf(v)){S.snacks.push(v);save();toast('Added to your shelf: '+v)}
 else if(v)toast('Already on your shelf: '+v);rerender()}
function removeSnack(name){S.snacks=S.snacks.filter(x=>x!==name);save()}
function finishOB(){S.triggers=OB.triggers;S.soothe=OB.soothe;S.onboarded=true;save();go('home');toast('Welcome. One pause at a time.')}
/* Urge flow */
function checkin(){setScreen('checkin');
 if(!flow||Date.now()-flow.t>2*3600e3){flow={t:Date.now(),feeling:'craving',hunger:5,distress:5,lastAte:'1-3h'};wave={end:0,total:0}}
 el().innerHTML=backBar('Home','go(\'home\')')+`<div class="card"><p class="eyebrow">The pause · 30 seconds</p><h2>Check in before you decide</h2>
 <label>Physical hunger <span class="val" id="hv">${flow.hunger}</span>/10</label><input type="range" min="1" max="10" value="${flow.hunger}" oninput="flow.hunger=+this.value;document.getElementById('hv').textContent=this.value">
 <label>Urge / distress intensity <span class="val" id="dv">${flow.distress}</span>/10</label><input type="range" min="1" max="10" value="${flow.distress}" oninput="flow.distress=+this.value;document.getElementById('dv').textContent=this.value">
 <label>What is visiting?</label><div class="chips" id="feelchips">${[['stressed','Stressed'],['bored','Bored'],['sad','Sad / lonely'],['social','Social'],['winding','Winding down'],['hungry','Actually hungry'],['craving','Just craving']].map(([v,t])=>`<button class="chip ${v===flow.feeling?'on':''}" onclick="flow.feeling='${v}';document.querySelectorAll('#feelchips .chip').forEach(c=>c.classList.remove('on'));this.classList.add('on')">${t}</button>`).join('')}</div>
 <label>Last ate</label><select onchange="flow.lastAte=this.value">${[['<1h','Less than an hour ago'],['1-3h','1–3 hours ago'],['3-5h','3–5 hours ago'],['5h+','More than 5 hours ago']].map(([v,t])=>`<option value="${v}" ${flow.lastAte===v?'selected':''}>${t}</option>`).join('')}</select>
 <button class="btn" onclick="rideChoice()">Choose my ride →</button><button class="btn ghost" onclick="dimeGame('checkin')">🪙 Play the Dime Game instead</button></div>`}
function rideChoice(){setScreen('rideChoice');if(flow&&flow.hunger>=9||flow&&flow.lastAte==='5h+'&&flow.hunger>=7){
  el().innerHTML=backBar('Back to check-in','checkin()')+`<div class="card"><p class="eyebrow">Body first</p><h2>That sounds like real hunger</h2><p>Your body is asking for fuel, and fuel is not the enemy. Eat something nourishing, enjoy it, and log the pause — you still took one.</p>${snackSuggestions()}<button class="btn alt" onclick="outcome('mindful')">I ate — log it kindly</button><button class="btn ghost" onclick="rideMenu()">Ride anyway</button></div>`;return}
 rideMenu()}
function rideMenu(){setScreen('rideMenu');if(!flow)flow={t:Date.now(),feeling:'craving',hunger:5,distress:5,lastAte:'1-3h'};
 let tipp=['tipp-temp','tipp-move','tipp-breath','tipp-muscle','stop'];
 let ex=(flow.exercise&&EXERCISES.find(e=>e.id===flow.exercise)&&(flow.distress<8||tipp.includes(flow.exercise)))?EXERCISES.find(e=>e.id===flow.exercise)
   :drawFrom(EXERCISES.filter(e=>flow.distress>=8?tipp.includes(e.id):true),'exercises',14);
 let les=(flow.lesson&&LESSONS.find(l=>l.id===flow.lesson))?LESSONS.find(l=>l.id===flow.lesson):lessonForFeeling(flow.feeling);
 flow.exercise=ex.id;flow.lesson=les.id;
 el().innerHTML=backBar('Back to check-in','checkin()')+`<div class="card"><p class="eyebrow">Choose your ride</p><h2>Ten minutes. One wave.</h2>
 ${flow&&flow.distress>=8?'<p><b>Intensity is high — body first.</b> The exercise below is a body reset.</p>':''}
 <button class="btn" onclick="go('games')">♟ Play a game</button>
 <button class="btn alt" onclick="showExercise('${ex.id}')">✦ Exercise: ${esc(ex.title)}</button>
 <button class="btn ghost" onclick="showLesson('${les.id}',true)">📖 Read: ${esc(les.title)}</button>
 <button class="btn ghost" onclick="dimeGame('ride')">🪙 Dime Game: Do I eat or not?</button>
 ${waveTimer()}</div>`;startWave()}
let waveInt=null;let wave={end:0,total:0};
const WAVE_SCREENS=['rideMenu','exercise','lesson-flow','games','game','dime'];
function waveActive(){return wave.end>Date.now()}
function waveTimer(compact){return `<div class="wavewrap"><div class="wave ${compact?'compact':''}"><div class="wavefill" id="wavefill" style="height:100%"></div><div class="wavepct"><div><span id="wavepct">100%</span><small>of the wave left</small></div></div></div><div class="timer" id="timertext">${S.timerMins}:00</div><p class="muted small">Watch the white foam line sink. The wave crests and drains — so does an urge.</p><button class="btn smallbtn ghost" onclick="afterRide()">Urge passed — check in</button></div>`}
function startWave(){clearInterval(waveInt);
 if(!waveActive()){wave.total=S.timerMins*60;wave.end=Date.now()+wave.total*1000}
 let tick=()=>{let left=Math.max(0,(wave.end-Date.now())/1000),frac=wave.total?left/wave.total:0;
  let tt=document.getElementById('timertext'),wf=document.getElementById('wavefill'),pct=document.getElementById('wavepct');
  if(tt)tt.textContent=Math.floor(left/60)+':'+String(Math.floor(left%60)).padStart(2,'0');
  if(wf)wf.style.height=(frac*100)+'%';if(pct)pct.textContent=Math.ceil(frac*100)+'%';
  if(left<=0){clearInterval(waveInt);if(WAVE_SCREENS.includes(screen))afterRide()}};
 tick();waveInt=setInterval(tick,250)}
function showExercise(id){setScreen('exercise');let e=EXERCISES.find(x=>x.id===id);S.seen[id]=Date.now();save();
 el().innerHTML=rideBackBar()+`<div class="card"><p class="lessoncat">Exercise · about ${e.mins} min</p><h2>${esc(e.title)}</h2>${e.steps.map((s,i)=>`<p><b>${i+1}.</b> ${esc(s)}</p>`).join('')}
 ${waveTimer()}<button class="btn ghost" onclick="rideMenu()">Different ride</button></div>`;startWave()}
function showLesson(id,inFlow){setScreen(inFlow?'lesson-flow':'lesson');let l=LESSONS.find(x=>x.id===id);S.seen[id]=Date.now();save();
 el().innerHTML=(inFlow?rideBackBar():backBar('Back to library',"go('lessons')"))+lessonCard(l,inFlow?waveTimer()+'<button class="btn ghost" onclick="rideMenu()">Different ride</button>':'<button class="btn ghost" onclick="go(\'lessons\')">Back to library</button>');
 if(inFlow)startWave()}
function afterRide(){setScreen('afterRide');clearInterval(waveInt);if(!flow)flow={t:Date.now(),feeling:'craving',hunger:5,distress:5};
 el().innerHTML=`<div class="card"><p class="eyebrow">Re-check</p><h2>How is the wave now?</h2>
 <label>Hunger now <span class="val" id="hv2">${flow.hunger}</span>/10</label><input type="range" min="1" max="10" value="${flow.hunger}" oninput="flow.hungerAfter=+this.value;document.getElementById('hv2').textContent=this.value">
 <p class="muted">All three are wins. You paused — that is the rep.</p>
 <button class="btn" onclick="outcome('skip')">🌊 Skip it — I'm good</button>
 <button class="btn alt" onclick="smallerChoice()">🍎 Eat something smaller</button>
 <button class="btn ghost" onclick="eatAnyway('afterRide')">🍽 Eat mindfully / anyway</button>
 <button class="btn ghost" onclick="rideMenu()">← Not yet — back to ride choices</button></div>`}
function snackButton(name,note){let chosen=flow&&flow.chosenSnack===name;
 return `<button class="snack ${chosen?'chosen':''}" data-snack="${esc(name)}" onclick="chooseSnack(decodeURIComponent('${encName(name)}'),this)"><b>${chosen?'✓ ':''}${esc(name)}</b>${note?`<br><span class="muted">${esc(note)}</span>`:''}<span class="pick">${chosen?'Chosen — recorded in your patterns':'Tap to choose this one'}</span></button>`}
function snackSuggestions(){let mine=S.snacks.length?`<h3>From your shelf</h3>${shuffle(S.snacks).slice(0,3).map(s=>snackButton(s,'')).join('')}`:'';
 let gen=shuffle(GENERIC_SNACKS).slice(0,3),ff=shuffle(FASTFOOD_SNACKS).slice(0,2);
 return `<p class="muted small">Tap the snack you choose — it is recorded so your patterns can show what actually helps.</p>${mine}<h3>Better-choice ideas</h3>${gen.map(s=>snackButton(s.name,s.note)).join('')}
 <h3>Out and about?</h3>${ff.map(s=>snackButton(s.name,s.note)).join('')}`}
function chooseSnack(name,btn){if(!flow)flow={t:Date.now(),feeling:'craving',hunger:5,distress:5};
 flow.chosenSnack=name;
 if(!Array.isArray(S.snackPicks))S.snackPicks=[];
 if(flow.pickIdx!==undefined&&S.snackPicks[flow.pickIdx])S.snackPicks[flow.pickIdx]={t:Date.now(),name};
 else{flow.pickIdx=S.snackPicks.length;S.snackPicks.push({t:Date.now(),name})}
 save();
 document.querySelectorAll('.snack').forEach(b=>{let on=b.dataset.snack===name;b.classList.toggle('chosen',on);
  let pick=b.querySelector('.pick');if(pick)pick.textContent=on?'Chosen — recorded in your patterns':'Tap to choose this one';
  let bold=b.querySelector('b');if(bold)bold.textContent=(on?'✓ ':'')+b.dataset.snack});
 toast('Chosen: '+name)}
function eatAnyway(origin){setScreen('eatAnyway');if(!flow)flow={t:Date.now(),feeling:'craving',hunger:5,distress:5};
 let back=origin==='dime'?backBar('Back to Dime Game result','dimeResult()'):origin==='body'?backBar('Back','rideChoice()'):backBar('Back to re-check','afterRide()');
 el().innerHTML=back+`<div class="card"><p class="eyebrow">No shame. Better choices.</p><h2>Eat — and make it count</h2>
 <p>Anchor bite first, fork down between bites, taste the first three bites fully. If a smaller or kinder option satisfies, tap your choice:</p>${snackSuggestions()}
 <button class="btn" onclick="outcome('mindful')">Log it kindly</button></div>`}
function smallerChoice(){setScreen('smaller');if(!flow)flow={t:Date.now(),feeling:'craving',hunger:5,distress:5};
 el().innerHTML=backBar('Back to re-check','afterRide()')+`<div class="card"><p class="eyebrow">Smaller, on purpose</p><h2>Pick the smaller thing</h2>
 <p>Deliberate and smaller is a real win. Tap what you are choosing:</p>${snackSuggestions()}
 <button class="btn" onclick="outcome('smaller')">🍎 Log my smaller choice</button>
 <button class="btn ghost" onclick="afterRide()">Back</button></div>`}
function outcome(kind){setScreen('outcome');clearInterval(waveInt);wave={end:0,total:0};let f=flow||{t:Date.now(),feeling:'craving',hunger:5,distress:5};
 S.log.push({t:Date.now(),feeling:f.feeling,hunger:f.hunger,hungerAfter:f.hungerAfter??f.hunger,distress:f.distress,outcome:kind,exercise:f.exercise||null,lesson:f.lesson||null,snack:f.chosenSnack||null});save();flow=null;
 let msg={skip:'Wave ridden. That is brain training in action.',smaller:'Smaller and deliberate — a real win.',mindful:'Paused, chose, logged. No shame, only data.'}[kind];
 el().innerHTML=`<div class="card hero"><div style="font-size:54px">🌊</div><h2>${msg}</h2><p class="muted">Pause days streak: ${streak()} · Total pauses: ${S.log.length}</p>
 <button class="btn" onclick="go('home')">Home</button><button class="btn ghost" onclick="go('stats')">See my patterns</button></div>`}
function slip(){setScreen('slip');let l=drawFrom(LESSONS.filter(x=>x.code==='RP'),'slip',30);
 el().innerHTML=backBar('Home',"go('home')")+`<div class="card"><p class="eyebrow">Slip ≠ relapse</p><h2>It happened. You are still in training.</h2><p>One eating moment does not erase your reps. Curiosity, not punishment:</p>
 <label>What was the cue?</label><input type="text" id="slipcue" placeholder="Boredom, the pantry was open, hard day…">
 <label>What ride could you try next time?</label><input type="text" id="slipnext" placeholder="Game, walk, Dime Game…"></div>
 ${lessonCard(l)}<div class="card"><button class="btn" onclick="logSlip()">Log it and move on</button></div>`}
function logSlip(){S.log.push({t:Date.now(),feeling:'slip',hunger:5,hungerAfter:5,distress:5,outcome:'mindful',note:document.getElementById('slipcue')?.value||''});save();go('home');toast('Logged. Onward.')}
/* Dime Game */
let DIME;
function dimeGame(origin){DIME={i:0,dimes:0,answers:[],origin:origin||(flow?'ride':'home')};drawDime()}
function dimeBack(){let o=DIME&&DIME.origin;
 if(o==='checkin')checkin();else if(o==='ride'&&flow)rideMenu();else go('home')}
function dimePrev(){if(!DIME||DIME.i===0)return;DIME.i--;let yes=DIME.answers.pop(),q=DIME_QUESTIONS[DIME.i];
 if(q.eat?!yes:yes)DIME.dimes--;drawDime()}
function drawDime(){setScreen('dime');if(DIME.i>=DIME_QUESTIONS.length)return dimeResult();
 let q=DIME_QUESTIONS[DIME.i];
 el().innerHTML=backBar(DIME.origin==='checkin'?'Back to check-in':DIME.origin==='ride'&&flow?'Choose a different ride':'Home','dimeBack()')
 +(DIME.i>0?backBar('Previous question','dimePrev()'):'')
 +`<div class="card"><p class="eyebrow">The Dime Game · Question ${DIME.i+1} of 10</p><h2>Do I eat or not?</h2>
 <div class="dimes">${Array.from({length:10},(_,i)=>`<span class="dime ${i<DIME.dimes?'banked':''}">10¢</span>`).join('')}</div>
 <p style="font-size:20px;line-height:1.5">${esc(q.t)}</p>
 <div class="row"><button class="btn" onclick="dimeAnswer(true)">Yes</button><button class="btn alt" onclick="dimeAnswer(false)">No</button></div>
 <p class="muted small">Each answer that points toward riding it out banks a dime.</p>${waveActive()?waveTimer(true):''}</div>`;if(waveActive())startWave()}
function dimeAnswer(yes){let q=DIME_QUESTIONS[DIME.i];let ride=q.eat?!yes:yes;if(ride)DIME.dimes++;DIME.answers.push(yes);DIME.i++;drawDime()}
function dimeResult(){setScreen('dimeResult');let d=DIME.dimes;let rec=d<=2?['Eat, enjoy it, no guilt.','The dimes say your body likely needs fuel. Anchor bite, savor, move on.']
 :d<=5?['Eat something smaller, mindfully.','Mixed signals — a kinder portion or a better-choice snack fits.']
 :d<=7?['Ride ten minutes, then re-decide.','The wave is probably louder than the hunger. Give it one timer.']
 :['Ride the wave — you have got this.','Nearly every dime says this is urge, not fuel. Pick a ride.'];
 el().innerHTML=backBar(DIME.origin==='checkin'?'Back to check-in':DIME.origin==='ride'&&flow?'Choose a different ride':'Home','dimeBack()')+`<div class="card hero"><p class="eyebrow">Dime Game result</p><div class="dimes" style="justify-content:center">${Array.from({length:10},(_,i)=>`<span class="dime ${i<d?'banked':''}">10¢</span>`).join('')}</div>
 <h2>${d} dimes banked</h2><p style="font-size:19px"><b>${rec[0]}</b><br>${rec[1]}</p>
 <label>Wise-mind override — what does the calm, knowing part of you say?</label>
 <div class="row"><button class="btn" onclick="eatAnyway('dime')">Eat anyway, kindly</button><button class="btn alt" onclick="if(!flow)flow={t:Date.now(),feeling:'craving',hunger:5,distress:5};rideMenu()">Ride the wave</button></div>
 <button class="btn ghost" onclick="dimeGame(DIME.origin)">Play again</button>
 <button class="btn ghost" onclick="go('home')">Home</button></div>`}
/* Lessons library */
function lessons(){setScreen('lessons');let cats=[...new Set(LESSONS.map(l=>l.cat))];
 el().innerHTML=`<div class="card"><p class="eyebrow">Library · 135 lessons</p><h2>Browse & explore</h2>
 <div class="searchrow"><input type="text" id="lsearch" placeholder="Search lessons…" oninput="filterLessons()"></div><div id="llist"></div></div>
 <p class="eyebrow" style="margin:18px 4px 0">Today's lesson</p>${lessonCard(dailyLesson())}`;
 filterLessons()}
function filterLessons(){let q=(document.getElementById('lsearch')?.value||'').toLowerCase();
 let list=LESSONS.filter(l=>!q||(l.title+' '+l.cat+' '+l.content).toLowerCase().includes(q));
 let byCat={};list.forEach(l=>{(byCat[l.cat]=byCat[l.cat]||[]).push(l)});
 document.getElementById('llist').innerHTML=Object.entries(byCat).map(([c,ls])=>`<details ${q?'open':''}><summary>${esc(c)} (${ls.length})</summary>${ls.map(l=>`<div class="listitem"><span>${esc(l.title)} ${S.lessonDone[l.id]?'✓':''}</span><button class="chip" onclick="showLesson('${l.id}',false)">Read</button></div>`).join('')}</details>`).join('')||'<p class="muted">No matches.</p>'}
/* Games carousel */
function games(){setScreen('games');tabs('games');let order={rhythmic:['simon','bubble','memory','cribbage','ttt','mahjong','g2048','wordsearch','solitaire'],visual:['mahjong','g2048','memory','bubble','wordsearch','solitaire','simon','cribbage','ttt'],tactile:['bubble','memory','mahjong','simon','ttt','g2048','cribbage','wordsearch','solitaire'],words:['wordsearch','cribbage','solitaire','ttt','memory','mahjong','g2048','simon','bubble']}[S.soothe]||GAMES.map(g=>g.id);
 let gs=order.map(id=>GAMES.find(g=>g.id===id));window._carGames=gs;
 el().innerHTML=(flow?backBar('Choose a different ride','rideMenu()'):'')+`<div class="card"><p class="eyebrow">Give your hands a job</p><h2>Spin the carousel</h2>
 <div class="carousel-scene"><div class="carousel" id="carousel">${gs.map((g,i)=>`<div class="car-card" style="background:${g.grad};transform:rotateY(${i*(360/gs.length)}deg) translateZ(245px)"><div class="big">${g.icon}</div><b>${g.name}</b><span>${g.desc}</span></div>`).join('')}</div></div>
 <div class="row"><button class="btn ghost" onclick="spinCar(-1)">← Spin</button><button class="btn" id="playbtn" onclick="playCar()">Play</button><button class="btn ghost" onclick="spinCar(1)">Spin →</button></div>
 <div class="grid" style="margin-top:12px">${gs.map(g=>`<button class="tile" onclick="startGame('${g.id}')"><b>${g.icon} ${g.name}</b><span>${g.desc}</span></button>`).join('')}</div>
 ${waveTimer()}</div>`;spinCar(0);startWave()}
function spinCar(d){let n=(window._carGames||GAMES).length;carIdx=((carIdx+d)%n+n)%n;let c=document.getElementById('carousel');if(c)c.style.transform=`rotateY(${-carIdx*(360/n)}deg)`;
 let b=document.getElementById('playbtn');if(b&&window._carGames)b.textContent='Play '+window._carGames[carIdx].name}
function playCar(){startGame(window._carGames[carIdx].id)}
/* Stats */
function stats(){setScreen('stats');tabs('stats');let log=S.log;let ridden=log.filter(x=>x.outcome==='skip').length,smaller=log.filter(x=>x.outcome==='smaller').length,ate=log.filter(x=>x.outcome==='mindful').length;
 let last14=Array.from({length:14},(_,i)=>{let d=new Date();d.setDate(d.getDate()-(13-i));let key=d.toDateString();
  return{label:(d.getMonth()+1)+'/'+d.getDate(),ridden:log.filter(x=>new Date(x.t).toDateString()===key&&(x.outcome==='skip'||x.outcome==='smaller')).length,ate:log.filter(x=>new Date(x.t).toDateString()===key&&x.outcome==='mindful').length}});
 let max=Math.max(1,...last14.map(d=>d.ridden+d.ate));
 let feelings={};log.forEach(x=>feelings[x.feeling]=(feelings[x.feeling]||0)+1);
 let drops=log.filter(x=>x.hungerAfter!==undefined);let avgDrop=drops.length?(drops.reduce((a,x)=>a+(x.hunger-x.hungerAfter),0)/drops.length).toFixed(1):'—';
 el().innerHTML=`<div class="card"><p class="eyebrow">Patterns, not judgment</p><h2>Your brain-training reps</h2>
 <div class="statgrid"><div class="stat"><b>${log.length}</b><span>pauses</span></div><div class="stat"><b>${streak()}</b><span>day streak</span></div><div class="stat"><b>${avgDrop}</b><span>avg hunger drop</span></div></div>
 <h3 style="margin-top:22px">Outcomes</h3>
 ${[['Ridden out 🌊',ridden],['Smaller 🍎',smaller],['Ate mindfully 🍽',ate]].map(([t,v])=>`<div class="bar-row"><span>${t}</span><div class="track"><div class="fill" style="width:${log.length?v/log.length*100:0}%"></div></div><b>${v}</b></div>`).join('')}
 <h3 style="margin-top:22px">Last 14 days</h3>
 <svg viewBox="0 0 560 180" style="width:100%;background:#ffffff10;border-radius:18px">${last14.map((d,i)=>{let x=18+i*38,h1=d.ridden/max*120,h2=d.ate/max*120;
  return `<rect x="${x}" y="${145-h1}" width="24" height="${h1}" rx="5" fill="#2dd4bf"/><rect x="${x}" y="${145-h1-h2}" width="24" height="${h2}" rx="5" fill="#f59e0b"/><text x="${x+12}" y="165" fill="#fff8ec" font-size="11" text-anchor="middle">${d.label}</text>`}).join('')}</svg>
 <p class="small muted">Teal = ridden/smaller · Gold = ate mindfully. Both mean you paused.</p>
 <h3>What visits most</h3>${Object.entries(feelings).sort((a,b)=>b[1]-a[1]).map(([f,v])=>`<div class="bar-row"><span>${esc(f)}</span><div class="track"><div class="fill" style="width:${v/Math.max(1,log.length)*100}%"></div></div><b>${v}</b></div>`).join('')||'<p class="muted">Log your first pause and patterns will grow here.</p>'}
 <h3 style="margin-top:22px">🍎 Snacks you actually choose</h3>${(()=>{let picks={};
   (Array.isArray(S.snackPicks)?S.snackPicks:[]).forEach(x=>{if(x&&x.name)picks[x.name]=(picks[x.name]||0)+1});
   let top=Object.entries(picks).sort((a,b)=>b[1]-a[1]).slice(0,6);
   if(!top.length)return '<p class="muted">When snack ideas appear, tap the one you choose — your most-picked snacks will show up here.</p>';
   let maxPick=top[0][1];
   return top.map(([n,v])=>`<div class="bar-row"><span>${esc(n)}</span><div class="track"><div class="fill" style="width:${v/maxPick*100}%"></div></div><b>${v}</b></div>`).join('')
    +'<p class="small muted">Your go-to shelf, learned from real choices. Keep the top ones stocked.</p>'})()}
 </div>`}
/* Settings + backup */
function settings(){setScreen('settings');tabs('home');
 el().innerHTML=backBar('Home',"go('home')")+`<div class="card"><p class="eyebrow">Settings</p><h2>Yours, on this device</h2>
 <label>Name</label><input type="text" id="setname" value="${esc(S.name)}">
 <label>Wave timer</label><select id="settimer">${[5,10,15,20].map(m=>`<option ${S.timerMins===m?'selected':''} value="${m}">${m} minutes</option>`).join('')}</select>
 <button class="btn alt" onclick="S.name=document.getElementById('setname').value.trim();S.timerMins=+document.getElementById('settimer').value;save();toast('Saved')">Save settings</button></div>
 <div class="card"><h3>🎨 Color theme</h3><p class="muted">Pick an aurora palette — it applies right away and is remembered on this device.</p>
 <div class="themegrid">${THEMES.map(t=>`<button class="themebtn ${S.theme===t.id?'on':''}" onclick="setTheme('${t.id}')"><span class="swatch" style="background:${t.sw}"></span><span class="tname">${S.theme===t.id?'✓ ':''}${t.name}</span></button>`).join('')}</div></div>
 <div class="card"><h3>🍎 My better-snack shelf</h3>
 <p class="muted small"><b>Tap to add</b> — tap again to remove. Checked snacks are on your shelf:</p>
 ${quickSnackChips('settings')}
 ${S.snacks.filter(s=>!QUICK_SNACKS.some(q=>q.toLowerCase()===s.toLowerCase())).map(s=>`<div class="listitem"><span>${esc(s)}</span><button class="chip" onclick="removeSnack(decodeURIComponent('${encName(s)}'));settings()">Remove</button></div>`).join('')}
 ${S.snacks.length?'':'<p class="muted">Shelf is empty — generic suggestions will step in.</p>'}
 <label>Something else?</label>
 <div class="searchrow"><input type="text" id="setnew" placeholder="Type your own snack…" onkeydown="if(event.key==='Enter')addSnack('setnew',settings)"><button class="chip" onclick="addSnack('setnew',settings)">Add</button></div></div>
 <div class="card"><h3>💾 Backup</h3><p class="muted">Your data lives only on this device. Save a backup file to iCloud Drive, Google Drive, or Files — wherever you keep things — and restore it on any phone.</p>
 <button class="btn" onclick="exportBackup()">Save backup file</button>
 <label>Restore from backup</label><input type="file" accept="application/json,.json" onchange="importBackup(this)"></div>
 ${DISCLAIMER}
 <div class="card"><button class="btn ghost" onclick="if(confirm('Erase all Wowacintanka data on this device?')){localStorage.removeItem(KEY);S=defaults();applyTheme();OB={step:0,triggers:[],soothe:'visual'};go('home')}">Erase my data</button></div>`}
function exportBackup(){let blob=new Blob([JSON.stringify(S,null,2)],{type:'application/json'});let a=document.createElement('a');
 a.href=URL.createObjectURL(blob);a.download='wowacintanka-backup-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);toast('Backup ready — save it where you like')}
function importBackup(input){let f=input.files[0];if(!f)return;f.text().then(t=>{try{let d=JSON.parse(t);
 if(!d||!Array.isArray(d.log))throw 0;S=Object.assign(defaults(),d);save();applyTheme();go('home');toast('Backup restored. Welcome back.')}catch(e){toast('That file did not look like a backup')}})}
applyTheme();
go('home');
