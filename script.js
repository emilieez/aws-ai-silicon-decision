const $=(id)=>document.getElementById(id);

// Synthetic NPV matrix ($B) from the team workbook: [Scale, Mixed, Shock]
const NPV={A:[11.54,5.92,-0.53],B:[15.34,4.95,-3.72],C:[14.61,5.00,-1.70]};
const NAMES={A:'A · GPU-led',B:'B · Custom-first',C:'C · Adaptive'};
const P_SCALE=0.32;
const BASE_PROBS=[0.32,0.38,0.30];

const expected=(v,p)=>v.reduce((s,x,i)=>s+x*p[i],0);
const certaintyEquivalent=(v,p,R)=>-R*Math.log(v.reduce((s,x,i)=>s+p[i]*Math.exp(-x/R),0));
const best=(vals)=>Object.keys(vals).reduce((a,b)=>vals[b]>vals[a]?b:a);
const fmtB=(n,sign=false)=>`${n<0?'−':(sign?'+':'')}$${Math.abs(n).toFixed(2)}B`;

// Probability at which B and C have equal expected NPV, holding Scale at 32%
function crossoverBC(){
  const d=k=>NPV.B[k]-NPV.C[k];
  // 0.32 dS + (0.68 - s) dM + s dX = 0  ->  s = (0.32 dS + 0.68 dM) / (dM - dX)
  return (P_SCALE*d(0)+(1-P_SCALE)*d(1))/(d(1)-d(2));
}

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

// Sensitivity lab: P(Shock)
const shock=$('shockProb');
const cross=crossoverBC();
function updateSensitivity(){
  const s=+shock.value/100, m=1-P_SCALE-s, p=[P_SCALE,m,s];
  const ev={A:expected(NPV.A,p),B:expected(NPV.B,p),C:expected(NPV.C,p)};
  const win=drawBars('evChart',ev,9);
  $('shockOut').textContent=`${shock.value}%`;
  $('shockOut2').textContent=`${shock.value}%`;
  $('mixedOut').textContent=`${Math.round(m*100)}%`;
  $('mixedFormula').textContent=m.toFixed(2);
  $('shockFormula').textContent=s.toFixed(2);
  $('evWinner').textContent=NAMES[win];
  $('gapCA').textContent=fmtB(ev.C-ev.A,true);
  $('gapCB').textContent=fmtB(ev.C-ev.B,true);
  $('crossover').textContent=`P(Shock) ≈ ${(cross*100).toFixed(1)}%`;
  const badge=$('crossBadge');
  const above=s>=cross;
  badge.textContent=above?'ABOVE CROSSOVER · C LEADS':'BELOW CROSSOVER · B LEADS';
  badge.className=`status ${above?'positive':'negative'}`;
}
shock.addEventListener('input',updateSensitivity);
$('resetShock').addEventListener('click',()=>{shock.value=30;updateSensitivity()});
updateSensitivity();

// Risk attitude: certainty equivalents under exponential utility
const riskTol=$('riskTol');
const rButtons=[...document.querySelectorAll('[data-r]')];
function updateRisk(){
  const R=+riskTol.value;
  const ce={A:certaintyEquivalent(NPV.A,BASE_PROBS,R),B:certaintyEquivalent(NPV.B,BASE_PROBS,R),C:certaintyEquivalent(NPV.C,BASE_PROBS,R)};
  const win=drawBars('ceChart',ce,9);
  const evWin=best({A:expected(NPV.A,BASE_PROBS),B:expected(NPV.B,BASE_PROBS),C:expected(NPV.C,BASE_PROBS)});
  $('rOut').textContent=`$${R}B`;
  $('ceWinner').textContent=NAMES[win];
  $('ceFormula').textContent=`A ${ce.A.toFixed(2)} · B ${ce.B.toFixed(2)} · C ${ce.C.toFixed(2)}`;
  const badge=$('ceBadge');
  badge.textContent=win===evWin?'MATCHES EXPECTED NPV':'RISK AVERSION FLIPS THE CHOICE';
  badge.className=`status ${win===evWin?'positive':'negative'}`;
  rButtons.forEach(b=>b.classList.toggle('active',+b.dataset.r===R));
}
riskTol.addEventListener('input',updateRisk);
rButtons.forEach(b=>b.addEventListener('click',()=>{riskTol.value=b.dataset.r;updateRisk()}));
updateRisk();

// Policy cards
const strategyData={
  A:{why:'Lowest initial capital ($3.14B), fastest payback (1.7 years) and highest IRR (61.2%). Best policy in the Mixed and Shock futures.',risk:'−$0.53B in Shock',rule:'Preferred if the committee is strongly risk averse (R ≈ $10B)'},
  B:{why:'Largest upside: +$15.34B in the Scale future and the highest 90th-percentile NPV (+$17.10B).',risk:'−$3.72B in Shock',rule:'Leads only if P(Shock) is below about 10%'},
  C:{why:'Highest expected NPV ($6.07B) and five-year EBITDA ($19.47B). Keeps the right, not the obligation, to shift the mix after the 2027 pilot.',risk:'−$1.70B in Shock',rule:'Start at 35%; move to 70% or 10% on the signal'}
};
document.querySelectorAll('.strategy-card').forEach(card=>card.addEventListener('click',()=>{
  document.querySelectorAll('.strategy-card').forEach(c=>c.classList.remove('selected'));
  card.classList.add('selected');
  const d=strategyData[card.dataset.strategy], detail=$('strategyDetail');
  detail.children[0].querySelector('p').textContent=d.why;
  detail.children[1].querySelector('strong').textContent=d.risk;
  detail.children[2].querySelector('strong').textContent=d.rule;
}));

// Real option reveal
$('optionToggle').addEventListener('click',()=>{
  const open=$('flexibleView').classList.toggle('revealed');
  $('optionToggle').querySelector('strong').textContent=open?'HIDE FLEXIBILITY':'REVEAL FLEXIBILITY';
});

// 90-day gates
document.querySelectorAll('.gates button').forEach(button=>button.addEventListener('click',()=>{
  const on=button.classList.toggle('checked');
  const span=button.closest('article').querySelector(':scope > span');
  span.textContent=on?'Passed':'Open';
  span.style.color=on?'#63d2a1':'#9aa7ba';
}));

// Active nav link
const sections=[...document.querySelectorAll('main section')];
const links=[...document.querySelectorAll('.nav-link')];
const observer=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting){links.forEach(l=>l.classList.toggle('active',l.getAttribute('href')===`#${entry.target.id}`))}})},{rootMargin:'-35% 0px -55% 0px'});
sections.forEach(s=>observer.observe(s));
