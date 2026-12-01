const $=(id)=>document.getElementById(id);

// ---------- Model data (synthetic team workbook values) ----------
// Unrounded so live results match the workbook (tables show these rounded to 2 dp):
// expected NPV 5.785 / 5.671 / 6.067, B-vs-C crossover 9.8%, EVPI 0.93, CE at R=$10B 4.66 / 3.06 / 4.15.
const NPV={A:[11.544,5.924,-0.534],B:[15.339,4.945,-3.723],C:[14.612,5.002,-1.697]};  // [Scale, Mixed, Shock], $B
const NAMES={A:'A · GPU-led',B:'B · Custom-first',C:'C · Adaptive'};
const P_SCALE=0.32;
const BASE_PROBS=[0.32,0.38,0.30];
const SIGNAL=[0.90,0.45,0.10];  // P(positive pilot | Scale, Mixed, Shock)

const expected=(v,p)=>v.reduce((s,x,i)=>s+x*p[i],0);
const ce=(v,p,R)=>R>=1e6?expected(v,p):-R*Math.log(v.reduce((s,x,i)=>s+p[i]*Math.exp(-x/R),0));
const best=(vals)=>Object.keys(vals).reduce((a,b)=>vals[b]>vals[a]?b:a);
const fmtB=(n,sign=false)=>`${n<0?'−':(sign?'+':'')}$${Math.abs(n).toFixed(2)}B`;
const probsFor=(s)=>[P_SCALE,1-P_SCALE-s,s];
const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};

const state={pick:store.get('silicon-pick'),shock:0.30,R:50,priority:'ev'};

// ---------- Slider tick markers ----------
function placeTicks(id,input,marks){
  const min=+input.min,max=+input.max,box=$(id);
  box.innerHTML=marks.map(m=>`<span style="left:calc(${(m.v-min)/(max-min)*100}% + ${(0.5-(m.v-min)/(max-min))*16}px)" class="${m.cls||''}"><i></i>${m.label}</span>`).join('');
}

// ---------- Starting point (hero) ----------
const pickButtons=[...document.querySelectorAll('[data-pick]')];
const PICK_MSG={
  A:'<b>The safest bet in a downturn.</b> At base-case assumptions our analysis prefers C, but A wins for a cautious committee. The risk-appetite panel in the Risk section shows exactly where.',
  B:'<b>The biggest upside.</b> B wins only if a Shock is unlikely (below about 10%). The downturn-odds panel in the Risk section shows the threshold.',
  C:'<b>Same as our recommendation.</b> Keep scrolling to see what could change it: a cautious committee favors A, and a low chance of Shock favors B.'
};
function renderPick(animate){
  const k=state.pick;
  pickButtons.forEach(b=>{const on=b.dataset.pick===k;b.classList.toggle('active',on);b.setAttribute('aria-checked',on);});
  document.querySelectorAll('.strategy-card').forEach(c=>c.classList.toggle('mine',c.dataset.strategy===k));
  document.querySelectorAll('.ev-row[data-policy], #matrix tbody tr').forEach(r=>r.classList.toggle('mine',r.dataset.policy===k));
  const box=$('yourCall'), chip=$('pickChip');
  if(!k){box.classList.remove('picked');$('callFeedback').hidden=true;chip.hidden=true;return;}
  box.classList.add('picked');
  $('callKicker').textContent='YOUR STARTING POINT · CHANGE ANYTIME';
  $('callTitle').textContent=`Starting point: ${NAMES[k]}`;
  $('callSub').textContent='Just a reference. It is marked in the charts below and compared with the result at the end.';
  $('callMsg').innerHTML=PICK_MSG[k];
  $('callFeedback').hidden=false;
  chip.hidden=false; $('pickChipName').textContent=NAMES[k];
  if(animate){box.classList.remove('pulse');void box.offsetWidth;box.classList.add('pulse');chip.classList.remove('pulse');void chip.offsetWidth;chip.classList.add('pulse');}
}
pickButtons.forEach(b=>b.addEventListener('click',()=>{state.pick=b.dataset.pick;store.set('silicon-pick',state.pick);renderPick(true);renderVerdict();}));

// ---------- Links that open a folded panel before jumping to it ----------
document.querySelectorAll('[data-open]').forEach(a=>a.addEventListener('click',e=>{
  const d=$(a.dataset.open); if(!d)return;
  e.preventDefault(); d.open=true;
  d.scrollIntoView({behavior:'smooth',block:'start'});
  d.classList.remove('flash'); void d.offsetWidth; d.classList.add('flash');
}));

// ---------- Policy cards + per-future bars + matrix highlight ----------
const strategyData={
  A:{why:'Lowest initial capital ($3.14B), fastest payback (1.7 years) and highest IRR (61.2%). Best policy in the Mixed and Shock futures.',rule:'Preferred if the committee is risk-averse (R below about $33B)'},
  B:{why:'Largest upside: +$15.34B in the Scale future and the highest 90th-percentile NPV (+$17.10B).',rule:'Leads only if the chance of a Shock is below about 10%'},
  C:{why:'Highest expected NPV ($6.07B) and five-year EBITDA ($19.47B). Keeps the right, not the obligation, to shift the mix after the 2027 pilot.',rule:'Start at 35%; move to 70% or 10% on the pilot signal'}
};
function selectPolicy(k){
  document.querySelectorAll('.strategy-card').forEach(c=>c.classList.toggle('selected',c.dataset.strategy===k));
  document.querySelectorAll('#matrix tbody tr').forEach(r=>r.classList.toggle('picked',r.dataset.policy===k));
  $('detailName').textContent=NAMES[k].toUpperCase();
  $('detailWhy').textContent=strategyData[k].why;
  $('detailRule').textContent=strategyData[k].rule;
  document.querySelectorAll('#futureBars .fb-row').forEach((row,i)=>{
    const v=NPV[k][i], winner=best({A:NPV.A[i],B:NPV.B[i],C:NPV.C[i]})===k;
    const bar=row.querySelector('i');
    bar.style.width=`${Math.abs(v)/15.34*100}%`;
    bar.classList.toggle('neg',v<0);
    row.querySelector('b').textContent=fmtB(v,true)+(winner?' ★':'');
  });
}
document.querySelectorAll('.strategy-card').forEach(card=>card.addEventListener('click',()=>selectPolicy(card.dataset.strategy)));
selectPolicy('C');

// ---------- Bars helper ----------
function drawBars(chartId,vals,scaleMax){
  const win=best(vals);
  document.querySelectorAll(`#${chartId} .ev-row`).forEach(row=>{
    const k=row.dataset.policy, v=vals[k];
    row.querySelector('i').style.width=`${Math.max(0,Math.min(100,v/scaleMax*100))}%`;
    row.querySelector('b').textContent=fmtB(v);
    row.classList.toggle('winner',k===win);
  });
  return win;
}

// ---------- Risk appetite (uses the downturn odds set below) ----------
const riskTol=$('riskTol');
const rButtons=[...document.querySelectorAll('[data-r]')];
function flipPoints(p){ // every R in $5–100B where the preferred policy changes
  const out=[]; let prev=null;
  for(let R=5;R<=100;R+=0.5){
    const w=best({A:ce(NPV.A,p,R),B:ce(NPV.B,p,R),C:ce(NPV.C,p,R)});
    if(prev&&w!==prev)out.push({R,from:prev,to:w});
    prev=w;
  }
  return out;
}
function updateRisk(){
  const R=state.R=+riskTol.value, p=probsFor(state.shock);
  const ev={},c={};
  for(const k of 'ABC'){ev[k]=expected(NPV[k],p);c[k]=ce(NPV[k],p,R);}
  const flips=flipPoints(p);
  const marks=[{v:10,label:'$10B'},{v:50,label:'$50B'}].filter(m=>flips.every(f=>Math.abs(f.R-m.v)>12));
  flips.forEach((f,i)=>marks.push({v:f.R,label:`${f.from}→${f.to} $${Math.round(f.R)}B`,cls:i%2?'mark low':'mark'}));
  placeTicks('rTicks',riskTol,marks);
  $('riskShockNow').textContent=`${Math.round(state.shock*100)}%`;
  const win=best(c), evWin=best(ev);
  document.querySelectorAll('#ceChart .ev-row').forEach(row=>{
    const k=row.dataset.policy;
    row.querySelector('i').style.width=`${Math.max(0,c[k])/7*100}%`;
    const em=row.querySelector('em');
    em.style.left=`${Math.max(0,c[k])/7*100}%`;
    em.style.width=`${Math.max(0,ev[k]-c[k])/7*100}%`;
    row.querySelector('b').textContent=fmtB(c[k]);
    row.classList.toggle('winner',k===win);
  });
  $('rOut').textContent=`$${R}B`;
  $('ceWinner').textContent=NAMES[win];
  $('riskCostC').textContent=fmtB(ev.C-c.C);
  const cx=typeof crossBCat==='function'?crossBCat(R):null;
  $('ceCross').textContent=cx===null?'B never beats C':`≈ ${(cx*100).toFixed(1)}% chance of Shock${win==='A'?' (A leads here)':''}`;
  $('rFlipLabel').textContent=flips.length===1?`${flips[0].from} gives way to ${flips[0].to} at`:flips.length?'Preference flips at':'Preference flips at';
  $('rFlip').textContent=flips.length===1?`R ≈ $${Math.round(flips[0].R)}B`:flips.length?flips.map(f=>`${f.from}→${f.to} $${Math.round(f.R)}B`).join(' · '):'No flip in $5–100B';
  const badge=$('ceBadge');
  badge.textContent=win===evWin?'MATCHES EXPECTED NPV':'RISK AVERSION FLIPS THE CHOICE';
  badge.className=`status ${win===evWin?'positive':'negative'}`;
  rButtons.forEach(b=>b.classList.toggle('active',+b.dataset.r===R));
  renderMap();renderRule();if(typeof renderSim==='function')renderSim();renderVerdict();
}
riskTol.addEventListener('input',updateRisk);
rButtons.forEach(b=>b.addEventListener('click',()=>{riskTol.value=b.dataset.r;updateRisk()}));

// ---------- Downturn odds (P(Shock) sensitivity) ----------
const shock=$('shockProb');
function crossoverBC(){
  const d=k=>NPV.B[k]-NPV.C[k];
  return (P_SCALE*d(0)+(1-P_SCALE)*d(1))/(d(1)-d(2));
}
const cross=crossoverBC();
placeTicks('sTicks',shock,[{v:cross*100,label:`B↔C ≈ ${(cross*100).toFixed(1)}%`,cls:'mark'},{v:30,label:'our estimate 30%'}]);
function updateSensitivity(){
  const s=state.shock=+shock.value/100, p=probsFor(s);
  const ev={A:expected(NPV.A,p),B:expected(NPV.B,p),C:expected(NPV.C,p)};
  const win=drawBars('evChart',ev,9);
  $('shockOut').textContent=`${shock.value}%`;
  $('shockOut2').textContent=`${shock.value}%`;
  $('mixedOut').textContent=`${Math.round(p[1]*100)}%`;
  $('mixedFormula').textContent=p[1].toFixed(2);
  $('shockFormula').textContent=s.toFixed(2);
  $('evWinner').textContent=NAMES[win];
  $('gapCA').textContent=fmtB(ev.C-ev.A,true);
  $('gapCB').textContent=fmtB(ev.C-ev.B,true);
  $('crossover').textContent=`≈ ${(cross*100).toFixed(1)}% chance of Shock`;
  const badge=$('crossBadge'), above=s>=cross;
  badge.textContent=above?'ABOVE CROSSOVER · C LEADS':'BELOW CROSSOVER · B LEADS';
  badge.className=`status ${above?'positive':'negative'}`;
  updateRisk();  // risk appetite depends on the downturn odds; it also refreshes the map, simulator and verdict
}
shock.addEventListener('input',updateSensitivity);
$('resetShock').addEventListener('click',()=>{shock.value=30;updateSensitivity()});

// ---------- Lab 3: winner map ----------
const MAP_S=[0,5,10,15,20,25,30,35,40,45,50,55,60];
const MAP_R=[5,10,15,20,25,33,40,50,75,100,1e6];
const map=$('winnerMap');
map.style.gridTemplateColumns=`44px repeat(${MAP_R.length},1fr)`;
map.innerHTML='<div class="corner"></div>'+MAP_R.map(r=>`<div class="mh">${r>=1e6?'∞':r}</div>`).join('')+
  MAP_S.map(s=>`<div class="mh row">${s}%</div>`+MAP_R.map(r=>{
    const p=probsFor(s/100), w=best({A:ce(NPV.A,p,r),B:ce(NPV.B,p,r),C:ce(NPV.C,p,r)});
    const lbl=`${s}% chance of Shock, ${r>=1e6?'risk-neutral':'risk tolerance $'+r+'B'}: ${NAMES[w]} wins`;
    return `<div class="cell ${w}" role="button" tabindex="-1" aria-label="${lbl}" data-s="${s}" data-r="${r}" title="${lbl}">${w}</div>`;
  }).join('')).join('');
const near=(arr,v)=>arr.reduce((a,b)=>Math.abs(b-v)<Math.abs(a-v)?b:a);
function renderMap(){
  const s=state.shock, R=state.R, p=probsFor(s);
  const w=best({A:ce(NPV.A,p,R),B:ce(NPV.B,p,R),C:ce(NPV.C,p,R)});
  const ns=near(MAP_S,s*100), nr=near(MAP_R.slice(0,-1),R);
  const focusInMap=map.contains(document.activeElement);
  map.querySelectorAll('.cell').forEach(c=>{
    const here=+c.dataset.s===ns&&+c.dataset.r===nr;
    c.classList.toggle('here',here);
    if(!focusInMap)c.tabIndex=here?0:-1;  // roving tabindex: one tab stop for the whole map
    c.setAttribute('aria-pressed',here);
  });
  $('mapWinner').textContent=NAMES[w];
  $('mapWhere').textContent=`${Math.round(s*100)}% chance of Shock · R $${R}B`;
}
function chooseCell(c){
  shock.value=c.dataset.s; if(+c.dataset.r<1e6) riskTol.value=c.dataset.r;
  updateSensitivity();
}
map.addEventListener('click',e=>{const c=e.target.closest('.cell'); if(c)chooseCell(c);});
// Keyboard: arrows move between cells, Enter or Space selects
map.addEventListener('keydown',e=>{
  const c=e.target.closest('.cell'); if(!c)return;
  if(e.key==='Enter'||e.key===' '){e.preventDefault();chooseCell(c);c.focus();return;}
  const si=MAP_S.indexOf(+c.dataset.s), ri=MAP_R.indexOf(+c.dataset.r);
  const mv={ArrowUp:[-1,0],ArrowDown:[1,0],ArrowLeft:[0,-1],ArrowRight:[0,1]}[e.key]; if(!mv)return;
  e.preventDefault();
  const ns=MAP_S[Math.min(MAP_S.length-1,Math.max(0,si+mv[0]))], nr=MAP_R[Math.min(MAP_R.length-1,Math.max(0,ri+mv[1]))];
  const next=map.querySelector(`.cell[data-s="${ns}"][data-r="${nr}"]`);
  if(next){map.querySelectorAll('.cell').forEach(x=>x.tabIndex=-1);next.tabIndex=0;next.focus();}
});
map.addEventListener('focusout',e=>{if(!map.contains(e.relatedTarget))renderMap();});

// ---------- Pilot signal explorer (Bayes) ----------
const sigButtons=[...document.querySelectorAll('[data-signal]')];
function renderSignal(sig){
  const prior=BASE_PROBS, pPos=prior.reduce((a,p,i)=>a+p*SIGNAL[i],0);
  let post=prior, target=35, text='Before the pilot, C hedges at 35% custom.', line="Bayes' rule: P(future | signal) = P(signal | future) × P(future) ÷ P(signal).";
  if(sig==='pos'){post=prior.map((p,i)=>p*SIGNAL[i]/pPos);target=70;text=`A positive pilot (${(pPos*100).toFixed(1)}% chance) makes Scale the most likely future, so C expands to 70% custom.`;line=`P(Shock | positive) = 0.10 × 0.30 ÷ ${pPos.toFixed(3)} = ${(post[2]*100).toFixed(1)}%`;}
  if(sig==='neg'){post=prior.map((p,i)=>p*(1-SIGNAL[i])/(1-pPos));target=10;text=`A negative pilot (${((1-pPos)*100).toFixed(1)}% chance) makes Shock the most likely future, so C cuts back to 10% custom.`;line=`P(Shock | negative) = 0.90 × 0.30 ÷ ${(1-pPos).toFixed(3)} = ${(post[2]*100).toFixed(1)}%`;}
  document.querySelectorAll('#beliefChart .ev-row').forEach(row=>{
    const i=+row.dataset.f;
    row.querySelector('i').style.width=`${post[i]*100}%`;
    row.querySelector('b').textContent=`${(post[i]*100).toFixed(1)}%`;
    row.classList.toggle('changed',sig!=='none');
  });
  $('targetShare').textContent=`${target}%`;
  $('targetBar').style.width=`${target}%`;
  $('signalText').textContent=text;
  $('bayesLine').textContent=line;
  sigButtons.forEach(b=>b.classList.toggle('active',b.dataset.signal===sig));
}
sigButtons.forEach(b=>b.addEventListener('click',()=>renderSignal(b.dataset.signal)));
renderSignal('none');

// ---------- Five rules stepper ----------
let rule=0;
const ruleButtons=[...document.querySelectorAll('[data-rule]')];
function renderRule(){
  const R=state.R, p=probsFor(state.shock), pct=x=>`${Math.round(x*100)}%`;
  const c={A:ce(NPV.A,p,R),B:ce(NPV.B,p,R),C:ce(NPV.C,p,R)}, w=best(c);
  const bodies=[
    `<strong>Describe what could happen, and how likely it is.</strong><p>Three futures: Scale ${pct(p[0])}, Mixed ${pct(p[1])}, Shock ${pct(p[2])} (from the downturn-odds panel). Each policy gets an NPV in each future (the payoff table).</p>`,
    `<strong>Rank the outcomes from best to worst.</strong><p>Best: B in Scale (+$15.34B). Worst: B in Shock (−$3.72B). Every other outcome sits between them.</p>`,
    `<strong>Find the sure amount that feels as good as each gamble.</strong><p>This needs the committee's own risk preference. We illustrate it with the risk appetite set in the Risk section (currently <b>R = $${R}B</b>). Amazon's real preference has not been measured.</p>`,
    `<strong>Replace each policy's gamble with its risk-adjusted value.</strong><p>At R = $${R}B and a ${pct(p[2])} chance of Shock: A ${fmtB(c.A)} · B ${fmtB(c.B)} · C ${fmtB(c.C)}.</p>`,
    `<strong>Choose the highest.</strong><p>At these settings the choice is <b>${NAMES[w]}</b>. Change the risk appetite or downturn odds and this step updates. The financial model covers rules 1–2; rules 3–5 need the committee's own preferences.</p>`
  ];
  $('ruleBody').innerHTML=bodies[rule];
  ruleButtons.forEach((b,i)=>{b.classList.toggle('active',i===rule);b.classList.toggle('done',i<rule);});
  $('rulePrev').disabled=rule===0; $('ruleNext').disabled=rule===4;
}
ruleButtons.forEach((b,i)=>b.addEventListener('click',()=>{rule=i;renderRule()}));
$('rulePrev').addEventListener('click',()=>{rule=Math.max(0,rule-1);renderRule()});
$('ruleNext').addEventListener('click',()=>{rule=Math.min(4,rule+1);renderRule()});

// ---------- Decision-quality spider ----------
// [element, team score, what it checks, why the team gave that score]
const DQ=[
  ['Appropriate frame',85,'What is controllable, over what horizon?','Scope, horizon and controls are explicit, but the baseline against Amazon\'s current committed capital is unvalidated.'],
  ['Creative, doable alternatives',80,'A / B / C are feasible policy choices','Three distinct, feasible policies including an adaptive one; variants like an AMD second source were not modeled.'],
  ['Meaningful, reliable information',55,'Public facts strong; unit economics missing','Public facts are solid, but costs, contracts, workload eligibility and probabilities are synthetic.'],
  ['Clear values and trade-offs',70,'NPV, liquidity, risk and strategic control','NPV leads and the trade-offs are named, but the committee\'s risk tolerance has not been measured.'],
  ['Logically correct reasoning',75,'Payoffs, probabilities, utility, option costs','One consistent model across futures, simulation and utility, but only C can adapt and probabilities are uncalibrated.'],
  ['Commitment to action',55,'90-day stage gates; full funding conditional','A 90-day plan and one-week ask exist, but owners, thresholds and funding are not yet agreed.']
];
const dqVals=DQ.map(d=>d[1]);
$('dqSliders').innerHTML=DQ.map((d,i)=>`<label for="dq${i}"><span>${d[0]}<small class="dq-desc">${d[2]}</small></span><output id="dqo${i}">${d[1]}</output></label><input id="dq${i}" type="range" min="0" max="100" step="5" value="${d[1]}">`).join('');
function renderSpider(){
  const cx=210,cy=190,r=135,n=6, pt=(i,v)=>{const a=-Math.PI/2+i*2*Math.PI/n;return [cx+Math.cos(a)*r*v/100,cy+Math.sin(a)*r*v/100]};
  const minV=Math.min(...dqVals), weak=dqVals.map((v,i)=>v===minV?i:-1).filter(i=>i>=0);
  let svg='';
  [25,50,75,100].forEach(g=>{svg+=`<polygon points="${[...Array(n)].map((_,i)=>pt(i,g).join(',')).join(' ')}" fill="none" stroke="#dfe5ee"/>`});
  for(let i=0;i<n;i++){const [x,y]=pt(i,100);svg+=`<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="#dfe5ee"/>`;}
  svg+=`<polygon points="${dqVals.map((v,i)=>pt(i,v).join(',')).join(' ')}" fill="rgba(36,116,255,.16)" stroke="#2474ff" stroke-width="2"/>`;
  dqVals.forEach((v,i)=>{const [x,y]=pt(i,v);svg+=`<circle cx="${x}" cy="${y}" r="5" fill="${weak.includes(i)?'#ff8a00':'#2474ff'}"/>`;});
  const short=['Frame','Alternatives','Information','Values','Reasoning','Commitment'];
  for(let i=0;i<n;i++){const [x,y]=pt(i,118);const anchor=Math.abs(x-cx)<5?'middle':(x>cx?'start':'end');
    svg+=`<text x="${x}" y="${y+4}" text-anchor="${anchor}" font-size="12" font-weight="${weak.includes(i)?800:600}" fill="${weak.includes(i)?'#a85a00':'#4e596b'}">${short[i]} ${dqVals[i]}</text>`;}
  $('dqSpider').innerHTML=svg;
  $('dqTable').innerHTML=DQ.map((d,i)=>`<tr class="${weak.includes(i)?'weak':''}"><th>${d[0]}</th><td class="sc">${dqVals[i]}</td><td>${dqVals[i]===d[1]?d[3]:'Adjusted from the team\'s '+d[1]+'.'}</td></tr>`).join('');
  $('dqWeak').textContent=`${weak.map(i=>DQ[i][0]).join(' & ')} · ${minV}/100`;
  const FIX=['Gate 1 re-checks the scope and horizon with the CFO.','Keep A, B and C on the table until gate 3.','Gates 1–2 replace synthetic figures with real costs, contracts and workload data.','Gate 1 records the committee\'s risk tolerance before any capital moves.','Gate 3 recomputes NPV and risk with the validated inputs.','Named owners and a one-week decision; gates set the release rules.'];
  $('dqFix').innerHTML=weak.map(i=>`<li>${FIX[i]}</li>`).join('');
}
DQ.forEach((d,i)=>$(`dq${i}`).addEventListener('input',e=>{dqVals[i]=+e.target.value;$(`dqo${i}`).textContent=e.target.value;renderSpider();}));
$('dqReset').addEventListener('click',()=>{DQ.forEach((d,i)=>{dqVals[i]=d[1];$(`dq${i}`).value=d[1];$(`dqo${i}`).textContent=d[1];});renderSpider();});
renderSpider();

// ---------- Priority picker ----------
const PRIORITY={
  ev:{label:'Highest expected NPV',w:'C',vals:['$5.79B','$5.67B','$6.07B'],why:'C is never the best in any single future but never the worst, so it has the highest probability-weighted value.'},
  shock:{label:'Smallest Shock loss',w:'A',vals:['−$0.53B','−$3.72B','−$1.70B'],why:'A commits the least to custom chips, so a downturn hurts it least.'},
  loss:{label:'Lowest chance of loss',w:'A',vals:['19.4%','29.5%','25.2%'],why:'Across 12,000 simulated trials, A loses money least often.'},
  upside:{label:'Largest upside',w:'B',vals:['+$11.54B','+$15.34B','+$14.61B'],why:'If demand scales and customers adopt custom chips, the biggest custom commitment pays most.'},
  payback:{label:'Fastest payback',w:'A',vals:['1.7 yrs','2.1 yrs','2.0 yrs'],why:'A needs the least capital up front, so it recovers its investment soonest.'},
  ebitda:{label:'Highest EBITDA',w:'C',vals:['$17.96B','$19.05B','$19.47B'],why:'C captures custom-chip margins when they pay and avoids them when they don\'t.'}
};
const prButtons=[...document.querySelectorAll('[data-priority]')];
function renderPriority(){
  const d=PRIORITY[state.priority];
  $('prWinner').textContent=NAMES[d.w];
  $('prValues').innerHTML='ABC'.split('').map((k,i)=>`<div class="${k===d.w?'win':''}"><small>${NAMES[k]}</small><b>${d.vals[i]}</b></div>`).join('');
  $('prWhy').textContent=d.why;
  prButtons.forEach(b=>b.classList.toggle('active',b.dataset.priority===state.priority));
  renderVerdict();
}
prButtons.forEach(b=>b.addEventListener('click',()=>{state.priority=b.dataset.priority;renderPriority()}));

// ---------- Decision request: committee simulator ----------
const CAPITAL={A:3.14,B:3.71,C:3.48};
const sim={g1:null,g2:null};  // signed-off snapshots
const simShock=$('simShock'), simR=$('simR'), simSave=$('simSave');
const checks=['chkSla','chkAdopt','chkSupply'].map($);
placeTicks('saveTicks',simSave,[{v:30,label:'threshold 30%',cls:'mark'}]);
const ceAll=(s,R)=>{const p=probsFor(s);return {A:ce(NPV.A,p,R),B:ce(NPV.B,p,R),C:ce(NPV.C,p,R)};};
function econStatus(save,chk){
  const fails=[];
  if(save<30)fails.push(`saving ${save}% is below the 30% threshold`);
  if(!chk[0])fails.push('service levels not met');
  if(!chk[1])fails.push('outside adoption not growing');
  if(!chk[2])fails.push('supply not secured');
  return {ok:fails.length===0,fails};
}
// Find the nearest boundary where the preferred policy changes, by stepping then bisecting.
function boundary(f,x0,lo,hi,step){
  const w=f(x0); let best_=null;
  for(const dir of [-1,1]){
    for(let x=x0+dir*step;x>=lo-1e-9&&x<=hi+1e-9;x+=dir*step){
      const w2=f(x); if(w2!==w){
        let a=x-dir*step,b=x; for(let i=0;i<30;i++){const m=(a+b)/2; if(f(m)===w)a=m;else b=m;}
        const cand={x:(a+b)/2,dir,to:w2};
        if(!best_||Math.abs(cand.x-x0)<Math.abs(best_.x-x0))best_=cand;
        break;
      }
    }
  }
  return best_;
}
function flipText(s,R){
  const sB=boundary(x=>best(ceAll(x,R)),s,0,0.68,0.01);
  const rB=boundary(x=>best(ceAll(s,x)),R,5,100,1);
  const parts=[];
  if(sB)parts.push(`a chance of Shock ${sB.dir<0?'below':'above'} about ${(sB.x*100).toFixed(1)}% would favor ${NAMES[sB.to]}`);
  if(rB)parts.push(`a risk tolerance ${rB.dir<0?'below':'above'} about $${Math.round(rB.x)}B would favor ${NAMES[rB.to]}`);
  return parts.length?`At the signed-off inputs, ${parts.join('; ')}.`:'No change in the winner within the tested range of probabilities and risk tolerance.';
}
// B-vs-C crossover in chance of Shock for a given risk tolerance (null if B never beats C)
function crossBCat(R){
  const d=s=>{const c=ceAll(s,R);return c.B-c.C;};
  if(d(0)<=0)return null; if(d(0.68)>0)return 0.68;
  let a=0,b=0.68; for(let i=0;i<40;i++){const m=(a+b)/2; if(d(m)>0)a=m;else b=m;}
  return (a+b)/2;
}
function decide(){
  if(!sim.g1||!sim.g2)return null;
  const c=ceAll(sim.g1.s,sim.g1.R), w=best(c), econ=econStatus(sim.g2.save,sim.g2.chk);
  const why=[`At a ${Math.round(sim.g1.s*100)}% chance of Shock and R = $${sim.g1.R}B, ${NAMES[w]} has the highest risk-adjusted value (${fmtB(c[w])}).`];
  let policy=w, head, kind;
  if(w==='A'){head='Fund A · GPU-led';kind='alt';why.push('The committee\'s inputs favor buying GPUs, so custom chips stay at 20% whatever the economics test showed.');}
  else if(econ.ok){head=`Release ${NAMES[w]}`;kind=w==='C'?'go':'alt';why.push(`Custom-chip economics verified: ${sim.g2.save}% saving per workload after porting, with service levels, outside adoption and supply all passing.`);if(w==='B')why.push('A low chance of Shock makes the full custom commitment worth it; C would be the cautious alternative.');}
  else{policy='A';head='Hold the custom expansion · fund A';kind='hold';why.push(`Custom-chip economics not verified: ${econ.fails.join(', ')}.`);why.push('Fund the GPU-led path now and re-test with the next Trainium generation.');}
  return {policy,head,kind,why,amount:CAPITAL[policy]};
}
function inputsChanged(){return !!sim.g1&&(Math.round(sim.g1.s*100)!==+simShock.value||sim.g1.R!==+simR.value);}
function econChanged(){return !!sim.g2&&(sim.g2.save!==+simSave.value||sim.g2.chk.some((v,i)=>v!==checks[i].checked));}
function setState(el,txt,cls){el.querySelector('.gate-state').textContent=txt;el.classList.remove('locked','passed','stale');if(cls)el.classList.add(cls);}
function renderSim(){
  if(!simShock)return;
  simShock.value=Math.round(state.shock*100); simR.value=state.R;
  $('simShockOut').textContent=`${simShock.value}%`; $('simROut').textContent=`$${simR.value}B`;
  const c=ceAll(+simShock.value/100,+simR.value), w=best(c);
  $('simLead').textContent=NAMES[w];
  $('simLeadCE').textContent=`Risk-adjusted values: A ${fmtB(c.A)} · B ${fmtB(c.B)} · C ${fmtB(c.C)}`;
  const leadForGate2=sim.g1?best(ceAll(sim.g1.s,sim.g1.R)):w;
  $('gate2Note').hidden=leadForGate2!=='A';
  $('simSaveOut').textContent=`${simSave.value}%`;
  const econ=econStatus(+simSave.value,checks.map(x=>x.checked));
  $('econResult').textContent=econ.ok?'Verified':'Not verified';
  $('econWhy').textContent=econ.ok?'All four maturity tests pass.':econ.fails.join(' · ');
  $('econReadout').classList.toggle('bad',!econ.ok);
  const g1=$('gate1'),g2=$('gate2'),g3=$('gate3');
  if(sim.g1&&inputsChanged())setState(g1,'Changed · sign off again','stale');
  else setState(g1,sim.g1?'Signed off':'Open',sim.g1?'passed':'');
  $('sign1').textContent=sim.g1&&!inputsChanged()?'Signed off ✓':'Sign off inputs';
  if(!sim.g1)setState(g2,'Locked','locked');
  else if(sim.g2&&econChanged())setState(g2,'Changed · sign off again','stale');
  else setState(g2,sim.g2?'Signed off':'Open',sim.g2?'passed':'');
  $('sign2').disabled=!sim.g1;
  $('sign2').textContent=sim.g2&&!econChanged()?'Signed off ✓':'Sign off economics';
  const d=decide(), dec=$('decision');
  if(!d){
    setState(g3,'Locked','locked');
    $('decHead').textContent=sim.g1?'Waiting for gate 2':'Waiting for gates 1 and 2';
    $('decAmount').textContent='';$('decWhy').innerHTML='';$('decFlip').textContent='—';dec.className='decision';
  }else{
    setState(g3,'Decided','passed');
    $('decHead').textContent=d.head;
    $('decAmount').textContent=`$${d.amount.toFixed(2)}B initial capital, released in stages as milestones are met`;
    $('decWhy').innerHTML=d.why.map(x=>`<li>${x}</li>`).join('');
    $('decFlip').textContent=flipText(sim.g1.s,sim.g1.R);
    dec.className=`decision ${d.kind}`;
  }
  const passed=(sim.g1?1:0)+(sim.g2?1:0)+(d?1:0);
  const rs=$('releaseStatus');
  rs.querySelector('strong').textContent=!sim.g1?'Gate 1 open · $0 released':!sim.g2?'Inputs signed off · economics test under way · $0 released':`Decision made · $${d.amount.toFixed(2)}B released in stages to ${NAMES[d.policy]}`;
  rs.querySelector('i').style.width=`${passed/3*100}%`;
  rs.classList.toggle('done',!!d);
}
simShock.addEventListener('input',()=>{shock.value=simShock.value;updateSensitivity();});
simR.addEventListener('input',()=>{riskTol.value=simR.value;updateRisk();});
[simSave,...checks].forEach(el=>el.addEventListener('input',()=>{renderSim();renderVerdict();}));
$('sign1').addEventListener('click',()=>{sim.g1={s:+simShock.value/100,R:+simR.value};sim.g2=null;renderSim();renderVerdict();});
$('sign2').addEventListener('click',()=>{if(!sim.g1)return;sim.g2={save:+simSave.value,chk:checks.map(x=>x.checked)};renderSim();renderVerdict();});
$('simReset').addEventListener('click',()=>{sim.g1=null;sim.g2=null;simSave.value=35;checks.forEach(x=>{x.checked=true;});renderSim();renderVerdict();});

// ---------- Starting point vs the result ----------
function renderVerdict(){
  if(!$('vPick'))return;
  const p=probsFor(state.shock);
  const ev={A:expected(NPV.A,p),B:expected(NPV.B,p),C:expected(NPV.C,p)};
  const evW=best(ev), prW=PRIORITY[state.priority].w, d=decide();
  $('vPick').textContent=state.pick?NAMES[state.pick]:'—';
  $('vDec').textContent=d?NAMES[d.policy]:'Run the gates first';
  $('vEv').textContent=`${NAMES[evW]} (${Math.round(state.shock*100)}%)`;
  $('vPr').textContent=`${NAMES[prW]} (${PRIORITY[state.priority].label})`;
  const v=$('verdict');
  if(!state.pick){$('vText').textContent='Choose a starting point at the top of the page to compare it with the result.';v.className='verdict';return;}
  if(!d){$('vText').textContent='Run the three gates above to get a result, then compare it with your starting point.';v.className='verdict';return;}
  if(d.policy===state.pick){
    $('vText').textContent=`The gates confirm your starting point, ${NAMES[d.policy]}. `+(d.kind==='hold'?'They get there because custom-chip economics failed, not because GPU-led won outright.':'Try a weaker economics result or different risk inputs to see what would change it.');
    v.className='verdict good';
  }else{
    $('vText').textContent=`With these inputs the gates point to ${NAMES[d.policy]} rather than your starting point, ${NAMES[state.pick]}. ${flipText(sim.g1.s,sim.g1.R)}`;
    v.className='verdict mixed';
  }
}

// ---------- Cash-flow timing chart ----------
// Expected annual free cash flow ($B, synthetic), read from the team's chart; 2026 = initial investment.
const CF_YEARS=[2026,2027,2028,2029,2030,2031];
const CF={A:[-3.14,1.90,1.88,2.18,2.62,3.57],B:[-3.71,1.23,2.12,2.51,3.05,4.09],C:[-3.48,1.37,2.01,2.59,3.11,4.15]};
const CF_COL={A:'#ff8a00',B:'#7c5cff',C:'#2474ff'};
let cfMode='annual';
function renderCF(){
  const svg=$('cfChart'); if(!svg)return;
  const series={};
  for(const k of 'ABC'){let c=0;series[k]=CF[k].map(v=>cfMode==='cum'?(c+=v):v);}
  const all=Object.values(series).flat(), lo=Math.min(-4,Math.floor(Math.min(...all))), hi=Math.max(4,Math.ceil(Math.max(...all)));
  const X=i=>70+i*(640/5), Y=v=>20+(hi-v)/(hi-lo)*240;
  const step=hi-lo>10?2:1;
  let out='';
  for(let v=lo;v<=hi;v+=step){out+=`<line x1="60" x2="720" y1="${Y(v)}" y2="${Y(v)}" stroke="${v===0?'#9aa7ba':'#e6ebf2'}" stroke-width="${v===0?1.5:1}"/><text x="52" y="${Y(v)+4}" text-anchor="end" font-size="11" fill="#697386">${v}</text>`;}
  CF_YEARS.forEach((yr,i)=>{out+=`<text x="${X(i)}" y="286" text-anchor="middle" font-size="11" fill="#697386">${yr}</text>`;});
  for(const k of 'ABC'){
    const pts=series[k].map((v,i)=>`${X(i)},${Y(v)}`).join(' ');
    out+=`<polyline points="${pts}" fill="none" stroke="${CF_COL[k]}" stroke-width="2.5"/>`;
    series[k].forEach((v,i)=>{out+=`<circle cx="${X(i)}" cy="${Y(v)}" r="4.5" fill="${CF_COL[k]}"><title>${NAMES[k]} · ${CF_YEARS[i]}: ${fmtB(v,true)}${cfMode==='cum'?' cumulative':''}</title></circle>`;});
  }
  if(cfMode==='cum'){
    const pay={};
    for(const k of 'ABC'){let c=0;for(let i=0;i<6;i++){const prev=c;c+=CF[k][i];if(i>0&&prev<0&&c>=0){pay[k]=(i-1)+(-prev)/CF[k][i];break;}}}
    $('cfNote').textContent=`Cumulative cash turns positive after about ${pay.A.toFixed(1)} years for A, ${pay.B.toFixed(1)} for B and ${pay.C.toFixed(1)} for C, matching the payback row. By 2031, C has generated the most cash (${fmtB(series.C[5])}).`;
  }else{
    $('cfNote').textContent='A invests least in 2026 and gets its money back first, which lifts its IRR. B and C invest more but earn more in later years, which is what NPV rewards.';
  }
  svg.innerHTML=out;
  document.querySelectorAll('[data-cf]').forEach(b=>b.classList.toggle('active',b.dataset.cf===cfMode));
}
document.querySelectorAll('[data-cf]').forEach(b=>b.addEventListener('click',()=>{cfMode=b.dataset.cf;renderCF();}));
renderCF();

// ---------- Initial render ----------
updateSensitivity();updateRisk();renderPriority();renderRule();renderPick(false);renderSim();renderVerdict();

// ---------- Active nav link ----------
const sections=[...document.querySelectorAll('main section')];
const links=[...document.querySelectorAll('.nav-link')];
const observer=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting){const id=entry.target.id;links.forEach(l=>l.classList.toggle('active',(l.dataset.group||'').split(' ').includes(id)))}})},{rootMargin:'-35% 0px -55% 0px'});
sections.forEach(s=>observer.observe(s));

// ---------- Plain-English glossary (first use of each term gets a tooltip) ----------
const GLOSSARY=[
  ['GPUs','Graphics processing units: the chips most AI is trained and run on. Nvidia makes most of them.'],
  ['Trainium','Amazon\'s own AI chip for training models, designed by its Annapurna Labs team.'],
  ['Inferentia','Amazon\'s own AI chip for running (serving) trained models.'],
  ['CUDA','Nvidia\'s software platform. Most AI code is written for it, which makes switching to other chips costly.'],
  ['NPV','Net present value: future cash flows minus the investment, discounted to today\'s dollars. Higher is better.'],
  ['EBITDA','Earnings before interest, taxes, depreciation and amortization: an operating-profit measure, not cash flow.'],
  ['IRR','Internal rate of return: the annual return an investment earns. It ignores how big the investment is.'],
  ['ROI','Return on investment: here, five-year net cash profit divided by total capital spent.'],
  ['payback','How long until cumulative cash flow repays the initial investment.'],
  ['hyperscalers','The largest cloud providers: AWS, Microsoft Azure and Google Cloud.'],
  ['anchor customer','One large, committed customer whose demand guarantees enough volume for a product to pay off.'],
  ['ring-fenced','Modeled as a separate business, with its own costs and revenue, apart from the rest of AWS.'],
  ['Monte Carlo','Running the model thousands of times with random conditions to see the spread of possible outcomes.'],
  ['10th percentile','The outcome that only 10% of simulated runs did worse than: a bad-but-plausible case.'],
  ['certainty equivalent','The sure amount the committee would accept instead of taking a risky bet.'],
  ['EVPI','Expected value of perfect information: the most it could be worth to know the future before deciding.'],
  ['Bayes\' rule','The formula for updating how likely each future is after seeing new evidence, such as a pilot result.'],
  ['TSMC','Taiwan Semiconductor Manufacturing Company, which makes both Nvidia\'s chips and Amazon\'s.'],
  ['real option','The right, but not the obligation, to change course later, for example after a pilot.'],
  ['discount rate','The annual rate used to convert future dollars into today\'s dollars (10% here).'],
  ['capex','Capital expenditure: spending on long-lived assets such as chips and data centers.']
];
(function addGlossary(){
  const root=document.querySelector('main'); const done=new Set();
  const skip=el=>el.closest('button,input,label,svg,script,style,a,.term,summary,.map-grid,h1,h2,h3,thead,.legend,output');
  const esc=t=>t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  for(let pass=0;pass<8;pass++){
    let changed=0;
    const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.nodeValue.trim()&&!skip(n.parentElement)?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT});
    const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
    for(const node of nodes){
      for(const [term,def] of GLOSSARY){
        if(done.has(term))continue;
        const m=node.nodeValue.match(new RegExp(`(^|[^A-Za-z])(${esc(term)})(?![A-Za-z])`)); if(!m)continue;
        const after=node.splitText(m.index+m[1].length); after.splitText(term.length);
        const span=document.createElement('span'); span.className='term'; span.tabIndex=0; span.dataset.def=def; span.textContent=after.nodeValue;
        after.parentNode.replaceChild(span,after); done.add(term); changed++; break;
      }
    }
    if(!changed)break;
  }
})();

// ---------- Policy color dots in tables and charts (A orange, B purple, C blue everywhere) ----------
document.querySelectorAll('table th, table td, .ev-row[data-policy] > span, .pr-values small').forEach(el=>{
  const m=el.textContent.trim().match(/^([ABC]) [·,]/); if(!m||el.querySelector('.pdot'))return;
  el.insertAdjacentHTML('afterbegin',`<i class="pdot p${m[1]}" aria-hidden="true"></i>`);
});

// ---------- Floating "Run the decision" button ----------
const cta=$('topCta'), seen={context:true,plan:false};
const ctaObs=new IntersectionObserver(entries=>{entries.forEach(e=>{seen[e.target.id]=e.isIntersecting;});cta.hidden=seen.context||seen.plan;},{threshold:0.05});
ctaObs.observe($('context'));ctaObs.observe($('plan'));

// Keep glossary tooltips on screen
document.querySelectorAll('.term').forEach(t=>{const f=()=>t.classList.toggle('flip',t.getBoundingClientRect().left>innerWidth-300);t.addEventListener('mouseenter',f);t.addEventListener('focus',f);});


// ---------- Risk tabs ----------
const tabBtns=[...document.querySelectorAll('[data-tab]')], panels=[...document.querySelectorAll('[data-panel]')];
function showTab(i){
  tabBtns.forEach((b,j)=>{b.classList.toggle('active',j===i);b.setAttribute('aria-selected',j===i);b.tabIndex=j===i?0:-1;});
  panels.forEach((p,j)=>p.classList.toggle('active',j===i));
}
tabBtns.forEach((b,i)=>{
  b.addEventListener('click',()=>showTab(i));
  b.addEventListener('keydown',e=>{const k={ArrowRight:1,ArrowLeft:-1}[e.key]; if(!k)return; e.preventDefault(); const n=(i+k+tabBtns.length)%tabBtns.length; showTab(n); tabBtns[n].focus();});
});
// Links that point into a hidden tab open it first
document.querySelectorAll('a[href^="#"]').forEach(a=>a.addEventListener('click',()=>{
  const t=document.querySelector(a.getAttribute('href')); const p=t&&t.closest('[data-panel]'); if(p)showTab(+p.dataset.panel);
}));
