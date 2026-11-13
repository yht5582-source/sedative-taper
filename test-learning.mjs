import assert from 'node:assert/strict';
import {cases,questions,sources,quizSummary} from './learning-data.mjs';
import {evaluate,canPlan} from './core.mjs';
let count=0;
const check=condition=>{assert.ok(condition);count++;};
check(cases.length===10);
check(new Set(cases.map(c=>c.id)).size===10);
for(const c of cases){
 const profile={...c.p,confirmed:true,poly:false};
 check(evaluate(profile).level===c.expected);
 check(Boolean(c.goal&&c.care&&c.follow));
 check(c.refs.every(ref=>Boolean(sources[ref])));
}
check(cases.slice(4).length===6);
for(const id of [5,6,7,8,9]){const p={...cases.find(c=>c.id===id).p,confirmed:true,poly:false};check(!canPlan(p,evaluate(p)));}
check(questions.length===20);
check(new Set(questions.map(q=>q.id)).size===20);
check(questions.filter(q=>q.level==='基礎').length===10);
check(questions.filter(q=>q.level==='進階').length===10);
for(const q of questions){
 check(q.options.length===4&&new Set(q.options).size===4);
 check(Number.isInteger(q.answer)&&q.answer>=0&&q.answer<4);
 check(Boolean(q.stem&&q.explain&&q.pitfall));
 check(q.refs.length>0&&q.refs.every(ref=>Boolean(sources[ref])));
}
assert.deepEqual(quizSummary({}),{total:20,answered:0,correct:0,wrong:[],remaining:20});count++;
const right=Object.fromEntries(questions.map(q=>[q.id,q.answer]));
check(quizSummary(right).correct===20&&quizSummary(right).remaining===0);
const wrong=Object.fromEntries(questions.map(q=>[q.id,(q.answer+1)%4]));
check(quizSummary(wrong).wrong.length===20&&quizSummary(wrong).correct===0);
const subset={1:questions[0].answer,2:(questions[1].answer+1)%4,3:9,4:'0',999:0};
assert.deepEqual(quizSummary(subset),{total:20,answered:2,correct:1,wrong:[2],remaining:18});count++;
check(questions.find(q=>q.id===12).options[questions.find(q=>q.id===12).answer]==='8.1 mg／日');
console.log(`${count} teaching content, case safety and quiz scoring assertions passed`);
