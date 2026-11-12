import assert from 'node:assert/strict';
import {evaluate,sudScore,taperSteps,followAdvice,risks,canPlan} from './core.mjs';
const base={age:52,months:24,days:7,indication:'insomnia',drug:'lorazepam',dose:1,poly:false,confirmed:true,risks:[]};
let checks=0;
const check=(x)=>{assert.ok(x);checks++};
check(evaluate(base).level==='caution');
for(const k of ['age','dose','months'])check(evaluate({...base,[k]:NaN}).blocked);
check(evaluate({...base,confirmed:false}).level==='incomplete');
for(const [id,,level] of risks){const r=evaluate({...base,risks:[id]});check(level==='急症'?r.level==='emergency':level==='優先專科'?r.blocked:!r.blocked);}
for(const p of [{age:17},{drug:'other'},{poly:true},{indication:'seizure'},{indication:'other'},{dose:4},{drug:'alprazolam',dose:3},{drug:'clonazepam',dose:2},{drug:'diazepam',dose:16}])check(evaluate({...base,...p}).blocked);
const onlyPhysical=Array.from({length:11},(_,i)=>i>=9);
check(sudScore(onlyPhysical,true).n===0);check(sudScore(onlyPhysical,false).n===2);
for(const [n,label] of [[1,'目前未達症狀數門檻'],[2,'輕度疑似'],[4,'中度疑似'],[6,'重度疑似']])check(sudScore(Array.from({length:11},(_,i)=>i<n),false).label===label);
const steps=taperSteps(1,5,4,'2026-11-12');
check(steps.length===4);check(steps[0].to===.95);check(steps[1].to===.9025);check(steps[1].date==='2026-12-10');
check(steps[3].to>0);check(steps.every((s,i)=>i===0||s.from===steps[i-1].to));
check(followAdvice(0,true,0).level==='emergency');check(followAdvice(2,false,0).level==='caution');check(followAdvice(0,false,1).level==='caution');check(followAdvice(0,false,0).level==='outpatient');
assert.throws(()=>taperSteps(1,25,2,'2026-11-12'));checks++;
check(canPlan(base,evaluate(base)));
for(const p of [{months:0.5},{days:3},{days:5},{drug:'brotizolam'},{drug:'zolpidem'},{risks:['emergency']},{dose:5}]){const a={...base,...p};check(!canPlan(a,evaluate(a)));}
check(!canPlan(null,null));
console.log(`${checks} clinical logic assertions passed`);
