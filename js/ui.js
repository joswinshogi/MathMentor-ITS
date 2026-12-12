// Interface layer: renders state and forwards input; no tutoring logic here.
const $=id=>document.getElementById(id),LV=['easy','medium','hard'];
let skill='A',task,hints,wrong,bugs,t0,steps,done;
const tex=s=>s.replace(/−/g,'-').replace(/≤/g,'\\le ').replace(/≥/g,'\\ge ').replace(/f′/g,"f'");
function math(el,s){
    try{katex.render(tex(s),el,{throwOnError:true})}catch(e){el.textContent=s}
}
function bars(){
    $('bars').innerHTML=Object.keys(SK).map(k=>{const p=Student.s.p[k],n=Math.round(p*100);
 return `<button class="bar${k===skill?' on':''}" data-k="${k}"><span>${k}: ${SK[k]}</span><i><b style="width:${n}%"></b></i><em>${n}%${p>=.95?' mastered':''}</em></button>`}).join('')}
const fb=(m,c)=>{$('fb').className=c;$('fb').textContent=m};
function draw(){$('steps').innerHTML=steps.map(s=>`<li>${s.replace(/</g,'&lt;')}</li>`).join('');
 $('next').disabled=!done;$('hc').textContent=`Hints used: ${hints} of 3`;
 ['in','chk','hint','wk'].forEach(i=>$(i).disabled=done);
 if(done){$('in').placeholder='Solved! Click "Next task" to continue.';$('next').focus()}}
function tick(){if(done)return;const s=Math.floor((Date.now()-t0)/1000);
 $('tm').textContent=String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')}
function load(){task=Tutor.next(skill,Student.s.p[skill]);hints=wrong=bugs=0;steps=[];done=false;t0=Date.now();
 $('lab').textContent=`${SK[skill]} · ${LV[task.idx]}`;
 $('pl').textContent=task.kind==='deriv'?'Differentiate:':'Solve for x:';math($('pm'),task.text);
 $('in').placeholder=task.kind==='deriv'?"Your answer for f'(x), e.g. 6x+5":'Your next step, e.g. 3x = 15';$('in').value='';
 fb('Type a step and press Check. Ask for a hint any time.','');bars();draw();tick();$('in').focus()}
function finish(){done=true;const ok=hints<3;Student.update(skill,ok);
 Student.record({skill,task:task.text,secs:Math.round((Date.now()-t0)/1000),hints,wrong,bugs,ok,at:Date.now()});bars();
 const p=Student.s.p[skill];
 fb(`Correct! ${SK[skill]} mastery is now ${Math.round(p*100)}%.`+(p>=.95?' You have mastered this skill!':'')+(task.kind==='deriv'?'':' Check it by substituting back into the original.'),'ok');
 if(!$('dash').hidden)dash()}
function check(){if(done)return;const v=$('in').value.trim();if(!v)return;const r=Tutor.check(task,v);
 if(r.res==='ok'||r.res==='done'){steps.push(v);if(r.res==='done')finish();else fb('Good step. What next?','ok')}
 else{wrong++;if(r.res==='bug')bugs++;fb(r.msg,'err')}
 $('in').value='';draw()}
function give(n){if(done)return;hints=Math.max(hints,n);fb(`Hint ${n} of 3: ${task.hints[n-1]}`,'hint');draw()}
function dash(){const L=Student.s.log,ks=Object.keys(SK),P=Student.s.p,
 rows=ks.map(k=>{const l=L.filter(e=>e.skill===k),n=l.length,sum=f=>l.reduce((a,e)=>a+f(e),0);
  return `<tr><td>${SK[k]}</td><td>${Math.round(P[k]*100)}%</td><td>${n}</td><td>${n?Math.round(100*sum(e=>e.ok?1:0)/n)+'%':'-'}</td><td>${n?Math.round(sum(e=>e.secs)/n)+' s':'-'}</td><td>${sum(e=>e.hints)}</td><td>${sum(e=>e.wrong)}</td><td>${sum(e=>e.bugs||0)}</td></tr>`}).join(''),
 weak=ks.reduce((a,k)=>P[k]<P[a]?k:a,ks[0]);
 $('dash').innerHTML=`<h2>Dashboard and mastery report</h2><table><tr><th>Skill</th><th>Mastery</th><th>Tasks</th><th>Solved w/o worked step</th><th>Avg time</th><th>Hints</th><th>Wrong steps</th><th>Misconceptions</th></tr>${rows}</table><p>${ks.every(k=>P[k]>=.95)?'All three skills are mastered. Well done!':`Next focus: ${SK[weak]} (${Math.round(P[weak]*100)}%). A skill counts as mastered at 95%.`}</p>`}
$('chk').onclick=check;$('in').onkeydown=e=>{if(e.key==='Enter')check()};
$('hint').onclick=()=>give(Math.min(hints+1,3));$('wk').onclick=()=>give(3);
$('next').onclick=load;
$('bars').onclick=e=>{const b=e.target.closest('.bar');if(b){skill=b.dataset.k;load()}};
$('dsh').onclick=()=>{const d=$('dash');d.hidden=!d.hidden;if(!d.hidden)dash()};
$('rst').onclick=()=>{Student.reset();Student.s.name=Student.name;load();Student.save();if(!$('dash').hidden)dash()};
$('exp').onclick=()=>{const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob([JSON.stringify(Student.s,null,2)],{type:'application/json'}));a.download='its-log.json';a.click()};
Student.load();
if(!Student.s.name){Student.s.name=(prompt('Your name?')||'Student').slice(0,30);Student.save()}
Student.name=Student.s.name;
$('who').innerHTML=`Student: ${Student.s.name.replace(/</g,'&lt;')} &middot; Timer: <span id="tm">00:00</span>`;
setInterval(tick,1000);load();
