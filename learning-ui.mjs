import {questions,quizSummary,sources} from './learning-data.mjs?v=20261113-learn2';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const referenceLinks=refs=>refs.map(key=>`<a href="${esc(sources[key].url)}" target="_blank" rel="noopener">${esc(sources[key].label)}</a>`).join(' · ');

export const LEVELS=['基礎','進階','高階'];
export function initQuiz(){
 const root=document.getElementById('quiz-body');
 document.getElementById('quiz-progress').max=questions.length;
 let answers={},choices={},current=1,filter='all',summaryOpen=false;
 const getList=()=>questions.filter(q=>filter==='all'||filter==='wrong'&&Number.isInteger(answers[q.id])&&answers[q.id]!==q.answer||q.level===filter);
 function go(id){current=id;render();document.getElementById('quiz-question-title')?.focus({preventScroll:true});}
 function renderSummary(){
  const s=quizSummary(answers);
  return `<div class="quiz-summary" role="region" aria-label="作答總結"><h4>${s.remaining?'練習進度':'本輪作答完成'}</h4><p>已答 ${s.answered}／${s.total} 題；答對 ${s.correct} 題；答錯 ${s.wrong.length} 題；未答 ${s.remaining} 題。</p>${s.remaining?'<p class="muted small">尚未完成全卷，以下只整理已提交的答案。</p>':`<p>本輪成績：${s.correct}／${s.total}（${Math.round(s.correct/s.total*100)}%）。此為學習回饋，並非臨床能力認證。</p>`}${s.wrong.length?`<p>回看錯題：</p><div class="actions">${s.wrong.map(id=>`<button type="button" data-review="${id}">第 ${id} 題</button>`).join('')}</div>`:s.answered?'<p>目前已答題目皆正確。</p>':'<p>尚未提交任何答案。</p>'}</div>`;
 }
 function render(){
  const s=quizSummary(answers),list=getList();
  if(!list.some(q=>q.id===current))current=list[0]?.id;
  const q=list.find(q=>q.id===current),position=list.findIndex(q=>q.id===current);
  const locked=q&&Number.isInteger(answers[q.id]),chosen=q?choices[q.id]:undefined;
  document.getElementById('quiz-progress-text').textContent=`已完成 ${s.answered}／${s.total} 題 · 答對 ${s.correct} 題`;
  document.getElementById('quiz-progress').value=s.answered;
  root.innerHTML=`<div class="quiz-toolbar"><label>題目篩選<select id="quiz-filter"><option value="all">全部 ${questions.length} 題</option>${LEVELS.map(l=>`<option value="${l}">${l} ${questions.filter(x=>x.level===l).length} 題</option>`).join('')}<option value="wrong">本輪錯題</option></select></label><div class="actions"><button type="button" id="quiz-summary-toggle">${summaryOpen?'收合作答總結':'查看作答總結'}</button><button type="button" id="quiz-reset">重新開始本輪</button></div></div>
   <div class="quiz-grid" role="group" aria-label="跳至題目">${list.map(item=>{const a=answers[item.id],done=Number.isInteger(a),state=done?(a===item.answer?'答對':'答錯'):'未作答';return `<button type="button" data-question="${item.id}" class="quiz-number ${done?(a===item.answer?'is-correct':'is-wrong'):''}" aria-label="第 ${item.id} 題（${item.level}）：${esc(item.topic)}；${state}" title="${item.level}・${esc(item.topic)}" ${item.id===current?'aria-current="step"':''}>${item.id}${done?`<span aria-hidden="true">${a===item.answer?'✓':'×'}</span>`:''}</button>`;}).join('')}</div>
   ${q?`<article class="quiz-question"><div class="quiz-meta">第 ${q.id} 題／共 ${questions.length} 題 · <span class="level-tag level-${LEVELS.indexOf(q.level)}">${q.level}</span> · ${esc(q.topic)}</div><h4 id="quiz-question-title" tabindex="-1">${esc(q.stem)}</h4><fieldset class="quiz-options"><legend class="sr-only">請選擇一個最佳答案</legend>${q.options.map((option,i)=>`<label class="quiz-option ${locked&&i===q.answer?'answer-correct':''} ${locked&&i===answers[q.id]&&i!==q.answer?'answer-wrong':''}"><input type="radio" name="quiz-answer" value="${i}" ${chosen===i?'checked':''} ${locked?'disabled':''}><span><b>${String.fromCharCode(65+i)}.</b> ${esc(option)}</span>${locked&&i===q.answer?'<span class="answer-label">正確答案</span>':''}</label>`).join('')}</fieldset>
   <button type="button" class="primary" id="quiz-submit" ${locked||!Number.isInteger(chosen)?'disabled':''}>${locked?'本題已提交':'提交答案並看解析'}</button>
   <div id="quiz-feedback" aria-live="polite">${locked?`<div class="alert ${answers[q.id]===q.answer?'outpatient':'caution'}"><h4>${answers[q.id]===q.answer?'答對了':'這題需要再釐清'}：正確答案 ${String.fromCharCode(65+q.answer)}</h4><p>${esc(q.explain)}</p><p><strong>容易混淆：</strong>${esc(q.pitfall)}</p><p class="small">指引依據：${referenceLinks(q.refs)}</p></div>`:''}</div>
   <div class="quiz-navigation"><button type="button" id="quiz-prev" ${position<=0?'disabled':''}>← 上一題</button><span>${position+1}／${list.length}（目前篩選）</span><button type="button" id="quiz-next" ${position>=list.length-1?'disabled':''}>下一題 →</button></div></article>`:'<div class="empty">目前沒有可顯示的錯題。先完成作答，或切換至全部題目。</div>'}
   ${summaryOpen?renderSummary():''}`;
  document.getElementById('quiz-filter').value=filter;
  root.querySelector('#quiz-filter').addEventListener('change',e=>{filter=e.target.value;render();});
  root.querySelector('#quiz-summary-toggle').addEventListener('click',()=>{summaryOpen=!summaryOpen;render();});
  root.querySelector('#quiz-reset').addEventListener('click',()=>{answers={};choices={};current=1;filter='all';summaryOpen=false;render();});
  root.querySelectorAll('[data-question]').forEach(button=>button.addEventListener('click',()=>go(Number(button.dataset.question))));
  root.querySelectorAll('[data-review]').forEach(button=>button.addEventListener('click',()=>{filter='all';go(Number(button.dataset.review));}));
  if(q){
   root.querySelectorAll('[name="quiz-answer"]').forEach(input=>input.addEventListener('change',()=>{choices[q.id]=Number(input.value);document.getElementById('quiz-submit').disabled=false;}));
   root.querySelector('#quiz-submit').addEventListener('click',()=>{if(Number.isInteger(answers[q.id])||!Number.isInteger(choices[q.id]))return;answers[q.id]=choices[q.id];render();document.getElementById('quiz-feedback').scrollIntoView({behavior:'smooth',block:'nearest'});});
   root.querySelector('#quiz-prev').addEventListener('click',()=>{if(position>0)go(list[position-1].id);});
   root.querySelector('#quiz-next').addEventListener('click',()=>{if(position<list.length-1)go(list[position+1].id);});
  }
 }
 render();
 return {goTo(id){filter='all';go(id);}};
}
