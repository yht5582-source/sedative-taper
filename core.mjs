export const drugs = [
 ['diazepam','Diazepam','BZD',15],['lorazepam','Lorazepam','BZD',3],['alprazolam','Alprazolam','BZD',2],['clonazepam','Clonazepam','BZD',1.5],
 ['estazolam','Estazolam','BZD'],['brotizolam','Brotizolam','BZD'],['flunitrazepam','Flunitrazepam','BZD'],['bromazepam','Bromazepam','BZD'],['triazolam','Triazolam','BZD'],['oxazepam','Oxazepam','BZD'],
 ['zolpidem','Zolpidem','Z'],['zopiclone','Zopiclone','Z'],['eszopiclone','Eszopiclone','Z'],['zaleplon','Zaleplon','Z'],['other','其他／不確定','other']
].map(([id,name,type,high])=>({id,name,type,high}));
export const risks = [
 ['emergency','目前呼吸變慢、難以喚醒、抽搐、嚴重混亂或幻覺','急症'],
 ['unsafe','目前有立即自傷風險或無法維持自身安全','急症'],
 ['seizure','曾有戒斷性癲癇、譫妄或未控制的癲癇','優先專科'],
 ['alcohol','經常大量飲酒、酒精依賴或近期突然停酒','優先專科'],
 ['opioid','併用 opioid（含止痛藥、methadone、buprenorphine）','優先專科'],
 ['overuse','超過原處方、來源不明或劑量忽高忽低','優先專科'],
 ['pregnant','懷孕、備孕或哺乳','優先專科'],
 ['liver','嚴重肝病或肝性腦病','優先專科'],
 ['unstable','躁期、精神病症狀或其他未穩定疾病','優先專科'],
 ['falls','嗜睡、認知變差、近期跌倒或交通事故','加強監測'],
 ['osa','睡眠呼吸中止、COPD 或其他呼吸疾病','加強監測'],
 ['renal','CKD G4–G5／透析','加強監測'],
 ['failed','先前減量出現明顯戒斷或反覆失敗','加強監測']
];
export const criteria = [
 '使用量或時間超過原先打算', '多次想減少或停止，卻無法做到', '花很多時間取得、使用或恢復', '強烈渴求或難以壓抑的使用衝動',
 '反覆使用，影響工作、家庭或學業責任', '即使導致人際問題仍繼續使用', '減少或放棄重要活動', '在駕車等危險情境反覆使用',
 '明知造成身心問題仍繼續使用', '耐受性：需要更大劑量才有相同效果', '戒斷症狀，或為避免戒斷而使用'
];
export function sudScore(answers,supervised){
 const n=answers.reduce((n,x,i)=>n+(x===true&&!(supervised&&i>=9)?1:0),0);
 return {n,label:n>=6?'重度疑似':n>=4?'中度疑似':n>=2?'輕度疑似':'目前未達症狀數門檻'};
}
export function evaluate(p){
 const known=drugs.find(d=>d.id===p.drug);
 if(!Number.isFinite(p.age)||p.age<1||p.age>120||!Number.isFinite(p.months)||p.months<0||p.months>1200||!Number.isInteger(p.days)||p.days<1||p.days>7||!known||!Number.isFinite(p.dose)||p.dose<=0||p.dose>10000||!p.indication||!p.confirmed) return {level:'incomplete',title:'請完成必填資料與風險確認',blocked:true,reasons:[]};
 const reasons=[];
 if(p.risks.some(x=>['emergency','unsafe'].includes(x))) return {level:'emergency',title:'立即就醫／撥打 119',blocked:true,reasons:['可能有中毒、嚴重戒斷或立即安全危機。由他人陪同，勿自行駕車；暫停所有網頁減量計算，交由急診處理。']};
 if(p.age<18) reasons.push('未滿 18 歲：需兒少精神科與原處方醫師共同處理。');
 p.risks.filter(x=>risks.find(r=>r[0]===x)?.[2]==='優先專科').forEach(x=>reasons.push(risks.find(r=>r[0]===x)[1]));
 if(known.high&&p.dose>known.high) reasons.push('屬 ASAM 所列高劑量範圍：先確認劑量、戒斷風險及照護層級。');
 if(p.indication==='seizure') reasons.push('抗癲癇適應症：先由神經科確認替代治療，不能直接套用安眠藥減量。');
 if(p.indication==='other') reasons.push('用藥適應症尚未釐清：先由原處方團隊確認。');
 if(p.poly) reasons.push('同時使用多種鎮靜藥：先完成全藥物核對、決定順序。');
 if(known.type==='other') reasons.push('藥品／來源不明：先由藥師辨識，不能以本工具推估劑量。');
 if(reasons.length) return {level:'specialist',title:'先安排專科共同評估',blocked:true,reasons};
 const watch=p.age>=65||p.months>=12||p.risks.length>0;
 return {level:watch?'caution':'outpatient',title:watch?'可討論門診減量，需加強監測':'可與醫師討論門診減量',blocked:false,reasons:[p.months>=3&&p.days>=4?'規律使用已達 3 個月：有生理依賴與戒斷風險，勿突然停藥。':'依賴風險仍受劑量、頻率與個人反應影響；不可僅依使用時間排除。',...(p.age>=65?['高齡者評估跌倒、認知與藥物累積；不例行轉成長效 BZD。']:[]),...p.risks.map(x=>risks.find(r=>r[0]===x)?.[1]).filter(Boolean)]};
}
export function taperSteps(dose,percent,weeks,date){
 if(!Number.isFinite(dose)||dose<=0||![5,10].includes(percent)||![2,4,6,8].includes(weeks)||!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error('減量參數無效');
 const start=new Date(date+'T12:00:00'); if(Number.isNaN(+start)) throw new Error('日期無效');
 let current=dose;
 return Array.from({length:4},(_,i)=>{const next=current*(1-percent/100);const when=new Date(+start);when.setDate(when.getDate()+weeks*7*i);const r={stage:i+1,date:[when.getFullYear(),String(when.getMonth()+1).padStart(2,'0'),String(when.getDate()).padStart(2,'0')].join('-'),from:current,to:next};current=next;return r;});
}
export function canPlan(p,a){
 return Boolean(p&&a&&!a.blocked&&p.days===7&&p.months>=1&&drugs.find(d=>d.id===p.drug)?.high);
}
export function followAdvice(symptom,emergency,daysMissed){
 if(emergency) return {level:'emergency',text:'立即急診／119：目前可能為嚴重戒斷或中毒。勿自行駕車，也不要依網頁調藥。'};
 if(daysMissed>0) return {level:'caution',text:'出現漏服或供藥中斷：今天聯絡處方團隊確認處理。不要自行補倍量或突然停藥；長效藥戒斷可能延遲出現。'};
 if(symptom>=2) return {level:'caution',text:'先暫緩下一次減量，聯絡醫師評估戒斷、疾病復發或新疾病。由團隊決定延長間隔、縮小幅度，必要時調回先前可耐受劑量。'};
 return {level:'outpatient',text:'目前可耐受：先維持已核定劑量，於下次回診共同決定下一階段。症狀穩定不代表可以提前減量。'};
}
