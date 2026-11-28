const $=(id)=>document.getElementById(id);

// ---------- Model data (synthetic team workbook values) ----------
const NPV={A:[11.54,5.92,-0.53],B:[15.34,4.95,-3.72],C:[14.61,5.00,-1.70]};  // [Scale, Mixed, Shock], $B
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

// ---------- Your call (hero) ----------
const pickButtons=[...document.querySelectorAll('[data-pick]')];
const PICK_MSG={
  A:'<b>The safest bet in a downturn.</b> At base-case assumptions our analysis prefers C, but A wins for a cautious committee. Lab 1 in the Risk section shows exactly where.',
  B:'<b>The biggest upside.</b> B wins only if a Shock is unlikely (below about 10%). Lab 2 in the Risk section shows the threshold.',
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
  $('callKicker').textContent='LOCKED IN · PICK ANOTHER TO CHANGE';
  $('callTitle').textContent=`You'd fund ${NAMES[k]}`;
  $('callSub').textContent='We mark it as "you" in every chart below and test it at the end.';
  $('callMsg').innerHTML=PICK_MSG[k];
  $('callFeedback').hidden=false;
  chip.hidden=false; $('pickChipName').textContent=NAMES[k];
  if(animate){box.classList.remove('pulse');void box.offsetWidth;box.classList.add('pulse');chip.classList.remove('pulse');void chip.offsetWidth;chip.classList.add('pulse');}
}
pickButtons.forEach(b=>b.addEventListener('click',()=>{state.pick=b.dataset.pick;store.set('silicon-pick',state.pick);renderPick(true);renderVerdict();}));

// ---------- Frame sorter ----------
const chips=[...document.querySelectorAll('#frameChips button')];
chips.forEach(c=>c.addEventListener('click',()=>{
  if(c.classList.contains('revealed'))return;
  c.classList.add('revealed',c.dataset.kind);
  c.insertAdjacentHTML('beforeend',`<em>${c.dataset.kind==='control'?'We control':'Uncertain'}</em>`);
  $('sortScore').textContent=`${chips.filter(x=>x.classList.contains('revealed')).length} / ${chips.length} revealed`;
}));

// ---------- Policy cards + per-future bars + matrix highlight ----------
const strategyData={
  A:{why:'Lowest initial capital ($3.14B), fastest payback (1.7 years) and highest IRR (61.2%). Best policy in the Mixed and Shock futures.',rule:'Preferred if the committee is risk-averse (R below about $33B)'},
  B:{why:'Largest upside: +$15.34B in the Scale future and the highest 90th-percentile NPV (+$17.10B).',rule:'Leads only if P(Shock) is below about 10%'},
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

// ---------- Lab 1: risk tolerance ----------
const riskTol=$('riskTol');
const rButtons=[...document.querySelectorAll('[data-r]')];
function flipR(p){ // smallest R (5..100) where C's CE >= A's CE
  for(let R=5;R<=100;R+=0.5){if(ce(NPV.C,p,R)>=ce(NPV.A,p,R))return R;}
  return null;
}
const baseFlip=flipR(BASE_PROBS);
placeTicks('rTicks',riskTol,[{v:10,label:'$10B'},{v:baseFlip,label:`flip ≈ $${Math.round(baseFlip)}B`,cls:'mark'},{v:50,label:'$50B'}]);
function updateRisk(){
  const R=state.R=+riskTol.value;
  const ev={},c={};
  for(const k of 'ABC'){ev[k]=expected(NPV[k],BASE_PROBS);c[k]=ce(NPV[k],BASE_PROBS,R);}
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
  $('riskCostA').textContent=fmtB(ev.A-c.A);
  $('rFlip').textContent=`R ≈ $${Math.round(baseFlip)}B`;
  const badge=$('ceBadge');
  badge.textContent=win===evWin?'MATCHES EXPECTED NPV':'RISK AVERSION FLIPS THE CHOICE';
  badge.className=`status ${win===evWin?'positive':'negative'}`;
  rButtons.forEach(b=>b.classList.toggle('active',+b.dataset.r===R));
  renderMap();renderRule();renderVerdict();
}
riskTol.addEventListener('input',updateRisk);
rButtons.forEach(b=>b.addEventListener('click',()=>{riskTol.value=b.dataset.r;updateRisk()}));

// ---------- Lab 2: P(Shock) sensitivity ----------
const shock=$('shockProb');
function crossoverBC(){
  const d=k=>NPV.B[k]-NPV.C[k];
  return (P_SCALE*d(0)+(1-P_SCALE)*d(1))/(d(1)-d(2));
}
const cross=crossoverBC();
placeTicks('sTicks',shock,[{v:cross*100,label:`B↔C ≈ ${(cross*100).toFixed(1)}%`,cls:'mark'},{v:30,label:'base 30%'}]);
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
  $('crossover').textContent=`P(Shock) ≈ ${(cross*100).toFixed(1)}%`;
  const badge=$('crossBadge'), above=s>=cross;
  badge.textContent=above?'ABOVE CROSSOVER · C LEADS':'BELOW CROSSOVER · B LEADS';
  badge.className=`status ${above?'positive':'negative'}`;
  renderMap();renderVerdict();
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
    return `<div class="cell ${w}" data-s="${s}" data-r="${r}" title="P(Shock) ${s}%, R ${r>=1e6?'risk-neutral':'$'+r+'B'}: ${NAMES[w]}">${w}</div>`;
  }).join('')).join('');
const near=(arr,v)=>arr.reduce((a,b)=>Math.abs(b-v)<Math.abs(a-v)?b:a);
function renderMap(){
  const s=state.shock, R=state.R, p=probsFor(s);
  const w=best({A:ce(NPV.A,p,R),B:ce(NPV.B,p,R),C:ce(NPV.C,p,R)});
  const ns=near(MAP_S,s*100), nr=near(MAP_R.slice(0,-1),R);
  map.querySelectorAll('.cell').forEach(c=>c.classList.toggle('here',+c.dataset.s===ns&&+c.dataset.r===nr));
  $('mapWinner').textContent=NAMES[w];
  $('mapWhere').textContent=`P(Shock) ${Math.round(s*100)}% · R $${R}B`;
}
map.addEventListener('click',e=>{
  const c=e.target.closest('.cell'); if(!c)return;
  shock.value=c.dataset.s; if(+c.dataset.r<1e6) riskTol.value=c.dataset.r;
  updateSensitivity(); updateRisk();
});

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
  const R=state.R, c={A:ce(NPV.A,BASE_PROBS,R),B:ce(NPV.B,BASE_PROBS,R),C:ce(NPV.C,BASE_PROBS,R)}, w=best(c);
  const bodies=[
    `<strong>Describe what could happen, and how likely it is.</strong><p>Three futures: Scale 32%, Mixed 38%, Shock 30%. Each policy gets an NPV in each future (the payoff table).</p>`,
    `<strong>Rank the outcomes from best to worst.</strong><p>Best: B in Scale (+$15.34B). Worst: B in Shock (−$3.72B). Every other outcome sits between them.</p>`,
    `<strong>Find the sure amount that feels as good as each gamble.</strong><p>This needs the committee's own risk preference. We illustrate it with exponential utility at the risk tolerance set in Lab 1 (currently <b>$${R}B</b>). It has not been elicited from Amazon.</p>`,
    `<strong>Replace each policy's gamble with its certainty equivalent.</strong><p>At R = $${R}B: A ${fmtB(c.A)} · B ${fmtB(c.B)} · C ${fmtB(c.C)}.</p>`,
    `<strong>Choose the highest.</strong><p>At R = $${R}B the choice is <b>${NAMES[w]}</b>. Change R in Lab 1 and this step updates. Financial arithmetic covers rules 1–2; rules 3–5 need the committee's preferences.</p>`
  ];
  $('ruleBody').innerHTML=bodies[rule];
  ruleButtons.forEach((b,i)=>{b.classList.toggle('active',i===rule);b.classList.toggle('done',i<rule);});
  $('rulePrev').disabled=rule===0; $('ruleNext').disabled=rule===4;
}
ruleButtons.forEach((b,i)=>b.addEventListener('click',()=>{rule=i;renderRule()}));
$('rulePrev').addEventListener('click',()=>{rule=Math.max(0,rule-1);renderRule()});
$('ruleNext').addEventListener('click',()=>{rule=Math.min(4,rule+1);renderRule()});

// ---------- Decision-quality spider ----------
const DQ=[['Appropriate frame',85],['Creative, doable alternatives',80],['Meaningful, reliable information',55],['Clear values and trade-offs',70],['Logically correct reasoning',75],['Commitment to action',55]];
const dqVals=DQ.map(d=>d[1]);
$('dqSliders').innerHTML=DQ.map((d,i)=>`<label for="dq${i}"><span>${d[0]}</span><output id="dqo${i}">${d[1]}</output></label><input id="dq${i}" type="range" min="0" max="100" step="5" value="${d[1]}">`).join('');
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
  $('dqWeak').textContent=`${weak.map(i=>DQ[i][0]).join(' & ')} · ${minV}/100`;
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

// ---------- 90-day gates (sequential) ----------
const gates=[...document.querySelectorAll('.plan-gates article')];
const STATUS=['Validation not started · $0 released','Inputs validated · economics test under way','Economics tested · release decision pending','All gates passed · committee may release capital in stages'];
function renderGates(){
  const passed=gates.filter(g=>g.querySelector('button').classList.contains('checked')).length;
  gates.forEach((g,i)=>{
    const btn=g.querySelector('button'), span=g.querySelector(':scope > span');
    const isPassed=btn.classList.contains('checked'), unlocked=i<=passed;
    btn.disabled=!unlocked&&!isPassed;
    g.classList.toggle('locked',!unlocked&&!isPassed);
    span.textContent=isPassed?'Passed':(unlocked?'Open':'Locked');
    span.style.color=isPassed?'#63d2a1':'#9aa7ba';
  });
  const rs=$('releaseStatus');
  rs.querySelector('strong').textContent=STATUS[passed];
  rs.querySelector('i').style.width=`${passed/3*100}%`;
  rs.classList.toggle('done',passed===3);
}
gates.forEach((g,i)=>g.querySelector('button').addEventListener('click',()=>{
  const btn=g.querySelector('button');
  if(btn.classList.contains('checked')){gates.slice(i).forEach(x=>x.querySelector('button').classList.remove('checked'));}
  else btn.classList.add('checked');
  renderGates();
}));
renderGates();

// ---------- Your call vs the analysis ----------
function renderVerdict(){
  if(!$('vPick'))return;
  const p=probsFor(state.shock);
  const ev={A:expected(NPV.A,p),B:expected(NPV.B,p),C:expected(NPV.C,p)};
  const c={A:ce(NPV.A,p,state.R),B:ce(NPV.B,p,state.R),C:ce(NPV.C,p,state.R)};
  const evW=best(ev), ceW=best(c), prW=PRIORITY[state.priority].w;
  $('vPick').textContent=state.pick?NAMES[state.pick]:'—';
  $('vEv').textContent=`${NAMES[evW]} (${Math.round(state.shock*100)}%)`;
  $('vCe').textContent=`${NAMES[ceW]} ($${state.R}B)`;
  $('vPr').textContent=`${NAMES[prW]} · ${PRIORITY[state.priority].label.toLowerCase()}`;
  const v=$('verdict');
  if(!state.pick){$('vText').textContent='Pick a policy at the top of the page to compare your call with the analysis.';v.className='verdict';return;}
  const agree=[evW,ceW,prW].filter(x=>x===state.pick).length;
  $('vText').textContent=agree===3?`Your call holds up on all three tests at your settings.`:
    agree===0?`At your settings none of the three tests favors your pick. Try moving the Risk labs or changing your priority to see when it would.`:
    `Your call wins ${agree} of 3 tests at your settings. That's the point of this case: the answer depends on the committee's assumptions and priorities.`;
  v.className=`verdict ${agree===3?'good':agree===0?'bad':'mixed'}`;
}

// ---------- Initial render ----------
updateSensitivity();updateRisk();renderPriority();renderRule();renderPick(false);renderVerdict();

// ---------- Active nav link ----------
const sections=[...document.querySelectorAll('main section')];
const links=[...document.querySelectorAll('.nav-link')];
const observer=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting){const id=entry.target.id==='tradeoffs'?'quality':entry.target.id;links.forEach(l=>l.classList.toggle('active',l.getAttribute('href')===`#${id}`))}})},{rootMargin:'-35% 0px -55% 0px'});
sections.forEach(s=>observer.observe(s));
