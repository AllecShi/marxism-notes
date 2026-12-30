const $ = id => document.getElementById(id);
const groups = ['导论','第一章 · 唯物辩证法与唯物论','第二章 · 认识与实践','第三章 · 唯物史观','第四章 · 商品与资本','第五章 · 资本主义的发展','第六章 · 科学社会主义','第七章 · 共产主义','多选专项'];
const items = [...short,...essays,...bank];
const ids = items.map((_,i)=>i);
const key = 'marx-final-26271-v1';
const letters = 'ABCDE';
const pad = n => String(n).padStart(2,'0');
let record;
try { record = JSON.parse(localStorage.getItem(key)); } catch {}
record ||= {marks:{},positions:[0,12,16]};
const {marks,positions} = record;
function save(){
  try { localStorage.setItem(key,JSON.stringify(record)); }
  catch { $('warning').textContent='浏览器未允许存储，关闭页面后进度将丢失。'; }
}
const later = ()=>ids.filter(i=>marks[i]===-1);
let tab=0, current=positions[0], pool=[], picked='', graded=false, hidden=false;
const isTest=i=>i>=16;
function section(i){
  if(i<12) return '问答题 '+pad(i+1);
  if(i<16) return '论述题 '+pad(i-11);
  const [group,n]=items[i];
  return (group===8?'多选':groups[group].split(' ·')[0]+'单选')+' '+pad(n);
}
function sample(source,n){
  const remaining=source.slice(), result=[];
  while(result.length<n){
    const i=remaining.splice(Math.floor(Math.random()*remaining.length),1)[0];
    // 多选 1/9 与 11/20 考点重复，同一轮只收一道。
    const pair=items[i][0]===8&&[[1,9],[11,20]].find(x=>x.includes(items[i][1]));
    if(!pair||!result.some(j=>pair.includes(items[j][1])))result.push(i);
  }
  return result;
}
function startRound(){
  const all=ids.filter(isTest);
  record.round={questions:[...sample(all.filter(i=>items[i][0]!==8),15),
    ...sample(all.filter(i=>items[i][0]===8),5)],answers:{}};
  go(record.round.questions[0]);
}
const inRound=()=>tab===2&&record.round;
function roundScore(){
  return pool.reduce((sum,i)=>sum+(record.round.answers[i]===items[i][4]?(items[i][0]===8?2:1):0),0);
}
function getPool(){
  if(inRound())return record.round.questions;
  if(tab===0) return ids.slice(0,12);
  if(tab===1) return ids.slice(12,16);
  if(tab===2) return ids.filter(i=>isTest(i)&&items[i][0]===items[current][0]);
  return later();
}
function go(i,scroll=true){
  current=i;
  if(tab!==3) positions[tab]=current;
  picked=inRound()?record.round.answers[current]||'':'';
  graded=!!picked;
  pool=getPool();
  save(); render();
  if(scroll) $('tabs').scrollIntoView({block:'start'});
}
function change(t){
  tab=t;
  go(t===3?later()[0]:positions[t],false);
}
function render(){
  const size=later().length;
  $('tabs').innerHTML=['问答题','论述题','选择题','待复习'].map((s,t)=>
    `<button data-tab="${t}" aria-pressed="${t===tab}">${s}<small>${[12,4,183,size][t]}</small></button>`).join('');
  if(current===undefined){
    $('list').innerHTML='';
    $('card').innerHTML='<div class="empty"><h2>暂无待复习题目</h2><p>标记“再背一次”的题和做错的选择题会出现在这里。</p><button class="main" data-tab="0">回到问答题</button></div>';
    return;
  }
  drawList();
  const i=current, x=items[i];

  const weight=i<12?'每题 10 分 · 要点 7 分，分析 3 分':i<16?'25 分 · 约 600 字':x[0]===8?'每题 2 分 · 少选或多选均不得分':'每题 1 分 · 选出一项';
  $('card').innerHTML=`<div class="meta"><span>${section(i)}</span>${weight}</div>
    <h2 class="${isTest(i)?'question':''}">${x[isTest(i)?2:1]}</h2>
    ${isTest(i)?quiz(x):note(x)}
    ${inRound()&&Object.keys(record.round.answers).length===20?`<div class="summary">本轮结束　得分 ${roundScore()} / 25　<button data-tab="3">查看待复习</button></div>`:''}
    <div class="actions">${actions()}</div>`;
}
function drawList(){
  const round=inRound();
  const status=i=>round?(round.answers[i]?(round.answers[i]===items[i][4]?1:-1):0):marks[i];
  const count=pool.filter(i=>status(i)===1).length;
  const completed=round?Object.keys(round.answers).length:0;
  const score=round?roundScore():0;
  const name=round?'本轮得分':tab===3?'待复习':tab===2?'本组答对':'已掌握';
  const info=round?score+' / 25':tab===3?later().length+' 题':count+' / '+pool.length;
  const group=round?-1:tab===2?items[current][0]:-1;
  const select=tab===2?`<select id="group" aria-label="选择章节或多选专项"><option value="mix" ${round?'selected':''}>随机小测 · 15 单选 + 5 多选</option>${groups.map((g,j)=>`<option value="${j}" ${group===j?'selected':''}>${g}（${bank.filter(x=>x[0]===j).length}）</option>`).join('')}</select>`:'';
  const buttons=pool.map((i,j)=>{
    const mark=status(i);
    const cls=(i===current?'active ':'')+(mark===1?'done':mark===-1?'wrong':'');
    const state=mark===1?'已掌握':mark===-1?'待复习':'未标记';
    const title=isTest(i)?section(i):items[i][0];
    const label=tab===2?pad(j+1):`<small>${pad(j+1)}</small>${title}<b>${mark===1?'✓':mark===-1?'•':''}</b>`;
    return `<button class="${cls}" data-q="${i}" aria-label="${title}，${state}" ${i===current?'aria-current="true"':''}>${label}</button>`;
  }).join('');
  $('list').innerHTML=`<div class="sideTop"><span>${name}　<strong>${info}</strong></span><button id="expand" aria-expanded="false">题目目录 ▾</button></div>
    ${tab===3?'':`<div class="progress"><div style="width:${(round?completed:count)/pool.length*100}%"></div></div>`}
    ${select}${round?`<p class="rInfo">已答 ${completed} / 20　<button id="redoRound">换一组题</button></p>`:''}<div class="menu ${tab===2?'grid':''}">${buttons}</div>`;
  const active=$('list').querySelector('.active');
  if(active) active.parentElement.scrollTop=Math.max(0,active.offsetTop-180);
}
function note(x){
  const essay=current>=12;
  let html=`<div class="sub"><strong>${essay?'五段提纲':'答题要点'}</strong><button id="cover">${hidden?'显示答案':'遮住答案'}</button></div>`;
  if(hidden) return html+'<div class="cover">先凭记忆说出'+(essay?'五段提纲和例子':'三个要点，再补一句分析')+'。<br>想好后，点击“显示答案”核对。</div>';
  html+=x[2].map(([title,body],j)=>`<div class="point"><span>${j+1}</span><div><h3>${title}</h3><p>${body}</p></div></div>`).join('');
  html+=`<div class="example"><h3>${essay?'答题提醒':'举例分析'}</h3>${x[3]}</div>`;
  if(essay) html+=`<details><summary>展开参考作答 · 约 ${Math.round(x[4].join('').length/10)*10} 字</summary>${x[4].map(s=>'<p>'+s+'</p>').join('')}</details>`;
  if(current===10) html+='<a class="source" href="https://shkx.zzife.edu.cn/2023_03/30_11/content-70733.html" target="_blank" rel="noopener">对照教材修订说明 · 第五章 ↗</a>';
  return html;
}
function quiz(x){
  let html='<div class="options">'+x[3].map((s,j)=>{
    const l=letters[j],chosen=picked.includes(l);
    const cls=graded?(x[4].includes(l)?'correct':chosen?'mistake':''):chosen?'selected':'';
    return `<button data-option="${l}" class="${cls}" aria-pressed="${chosen}" ${graded?'disabled':''}><b>${l}</b>${s}</button>`;
  }).join('')+'</div>';
  if(graded) html+=`<div role="status" class="result ${picked===x[4]?'':'bad'}"><h3>${picked===x[4]?'回答正确':'已加入待复习'}　答案 ${x[4]}　你选了 ${picked}</h3>${x[5]}</div>`;
  return html;
}
function actions(){
  const prev=pool.indexOf(current)>0;
  const before=`<button id="prev" ${prev?'':'disabled'}>上一题</button>`;
  if(!isTest(current))return before+`<button id="more" class="${marks[current]===-1?'flag':''}">再背一次</button><button id="master" class="main">已掌握 →</button>`;
  if(inRound()&&graded){
    const done=Object.keys(record.round.answers).length===pool.length;
    return before+(done?'<button id="newRound" class="main">完成 · 再测一组</button>':'<button id="next" class="main">下一道未答题 →</button>');
  }
  if(!graded)return before+'<button id="skip">跳过</button><button class="main" id="grade" '+(picked?'':'disabled')+'>提交答案</button>';
  return before+'<button id="again">重做</button><button id="next" class="main">下一题 →</button>';
}
function step(delta=1){
  const j=pool.indexOf(current);
  if(tab===3){
    const left=later();
    return go(delta<0?left.filter(i=>i<current).at(-1)??left[0]:left.find(i=>i>current)??left[0]);
  }
  if(inRound()&&delta===1){
    const order=[...pool.slice(j+1),...pool.slice(0,j+1)];
    return go(order.find(i=>!record.round.answers[i]));
  }
  if(j+delta<pool.length) return go(pool[j+delta]);
  if(tab===2) return go(current===items.length-1?16:current+1);
  tab++; go(positions[tab]);
}
document.addEventListener('change',e=>{
  if(e.target.id!=='group') return;
  if(e.target.value==='mix')return startRound();
  delete record.round;
  go(16+bank.findIndex(x=>x[0]===Number(e.target.value)));
});
document.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b||b.disabled)return;
  const d=b.dataset;
  if(d.tab!==undefined)return change(+d.tab);
  if(d.q!==undefined)return go(+d.q);
  if(d.option){
    const l=d.option;
    picked=items[current][0]!==8?l:picked.includes(l)?picked.replace(l,''):[...picked,l].sort().join('');
    $('card').querySelectorAll('[data-option]').forEach(btn=>{
      const yes=picked.includes(btn.dataset.option);
      btn.classList.toggle('selected',yes);btn.setAttribute('aria-pressed',yes);
    });
    $('grade').disabled=!picked; return;
  }
  switch(b.id){
    case 'expand': {
      const open=$('list').classList.toggle('open');
      b.setAttribute('aria-expanded',open);b.textContent=open?'收起目录 ▴':'题目目录 ▾';break;
    }
    case 'cover': hidden=!hidden;render();break;
    case 'newRound': case 'redoRound':
      if([0,20].includes(Object.keys(record.round.answers).length)||confirm('换题会结束当前小测，已收录的错题会保留。确定换题吗？')) startRound();
      break;
    case 'grade':
      if(inRound())record.round.answers[current]=picked;
      graded=true; marks[current]=picked===items[current][4]?1:-1;
      save();render();$('card').querySelector('.result').scrollIntoView({block:'nearest'});break;
    case 'more': case 'master':
      marks[current]=b.id==='master'?1:-1;
      step();break;
    case 'again': go(current);break;
    case 'next': case 'skip': step(); break;
    case 'prev': step(-1);break;
  }
});
change(0);
