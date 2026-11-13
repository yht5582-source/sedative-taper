import assert from 'node:assert/strict';
import {cases,questions,sources,quizSummary} from './learning-data.mjs';
import {evaluate,canPlan} from './core.mjs';
let count=0;
const check=condition=>{assert.ok(condition);count++;};
check(cases.length===16);
check(new Set(cases.map(c=>c.id)).size===16);
for(const c of cases){
 const profile={...c.p,confirmed:true,poly:false};
 check(evaluate(profile).level===c.expected);
 check(Boolean(c.goal&&c.care&&c.follow));
 check(c.refs.every(ref=>Boolean(sources[ref])));
}
check(cases.slice(4,10).length===6);
for(const id of [5,6,7,8,9]){const p={...cases.find(c=>c.id===id).p,confirmed:true,poly:false};check(!canPlan(p,evaluate(p)));}
check(questions.length===40);
check(new Set(questions.map(q=>q.id)).size===40);
check(questions.filter(q=>q.level==='基礎').length===15);
check(questions.filter(q=>q.level==='進階').length===15);
for(const q of questions){
 check(q.options.length===4&&new Set(q.options).size===4);
 check(Number.isInteger(q.answer)&&q.answer>=0&&q.answer<4);
 check(Boolean(q.stem&&q.explain&&q.pitfall));
 check(q.refs.length>0&&q.refs.every(ref=>Boolean(sources[ref])));
}
assert.deepEqual(quizSummary({}),{total:40,answered:0,correct:0,wrong:[],remaining:40});count++;
const right=Object.fromEntries(questions.map(q=>[q.id,q.answer]));
check(quizSummary(right).correct===40&&quizSummary(right).remaining===0);
const wrong=Object.fromEntries(questions.map(q=>[q.id,(q.answer+1)%4]));
check(quizSummary(wrong).wrong.length===40&&quizSummary(wrong).correct===0);
const subset={1:questions[0].answer,2:(questions[1].answer+1)%4,3:9,4:'0',999:0};
assert.deepEqual(quizSummary(subset),{total:40,answered:2,correct:1,wrong:[2],remaining:38});count++;
check(questions.find(q=>q.id===12).options[questions.find(q=>q.id===12).answer]==='8.1 mg／日');
check(questions.filter(q=>q.level==='高階').length===10);
check(questions.every(q=>['基礎','進階','高階'].includes(q.level)));
check(cases.slice(10).length===6);
// 新病例：無一產生數值草案以外的例外 — 只有 15 可規劃
for(const id of [11,12,13,14,16]){const p={...cases.find(c=>c.id===id).p,confirmed:true,poly:false};check(!canPlan(p,evaluate(p)));}
{const p={...cases.find(c=>c.id===15).p,confirmed:true,poly:false};check(canPlan(p,evaluate(p)));}
check(questions.find(q=>q.id===31).options[questions.find(q=>q.id===31).answer]==='1.458 mg／日');
// 答案位置不集中在同一選項
{const pos=[0,1,2,3].map(i=>questions.filter(q=>q.answer===i).length);check(Math.max(...pos)-Math.min(...pos)<=4);}
console.log(`${count} teaching content, case safety and quiz scoring assertions passed`);
