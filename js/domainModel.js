// Domain model: skills, task templates, misconceptions, answer checking.
const R=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),cx=c=>c===1?'':c;
const SK={A:'Linear equations',B:'Derivatives',C:'Linear inequalities'};
const sy={lt:'<',le:'≤',gt:'>',ge:'≥'},fl={lt:'gt',gt:'lt',le:'ge',ge:'le'};
const opDir={'<':'lt','<=':'le','>':'gt','>=':'ge'},O=['lt','le','gt','ge'];
const norm=s=>s.replace(/−/g,'-').replace(/≤/g,'<=').replace(/≥/g,'>=').replace(/\s+/g,'');

function toFn(s){
    s=norm(s);
    if(!/^[0-9x+\-*\/^().]+$/.test(s))return null;
    s=s.replace(/(\d|\))(?=x|\()/g,'$1*').replace(/x(?=\(|x)/g,'x*').replace(/\)(?=\d)/g,')*').replace(/\^/g,'**');
    try{const f=new Function('x','return '+s);f(1);
    return f}catch(e){return null}
}

function lin(l,r){
    const a=toFn(l),b=toFn(r);
    if(!a||!b)return null;
    const c=a(0)-b(0),m=a(1)-b(1)-c;
    return Math.abs(m)<1e-9?null:{root:-c/m,m}
}

function parseRel(s){
    const m=norm(s).match(/^(.+?)(<=|>=|<|>|=)(.+)$/);
    return m?{l:m[1],op:m[2],r:m[3]}:null
}
const close=(a,b)=>Math.abs(a-b)<1e-6,isX=l=>norm(l)==='x';
const sameFn=(f,g)=>[-2.3,-.7,.9,1.7,3.1].every(x=>close(f(x),g(x)));
const T={
    
A:[
()=>{const b=R(2,9),r=R(3,12);return{kind:'eq',text:`x + ${b} = ${r+b}`,root:r,
 bugs:[{root:r+2*b,msg:`You added ${b} instead of subtracting it. Undo +${b} by subtracting ${b} from both sides.`}],
 hints:[`What operation undoes +${b}?`,`Subtract ${b} from both sides.`,`x = ${r+b} − ${b}, so x = ${r}.`]}},
()=>{const a=R(2,5),r=R(3,8),b=R(1,5),c=a*r-b;return{kind:'eq',text:`${a}x − ${b} = ${c}`,root:r,
 bugs:[{root:(c-b)/a,msg:`Moving −${b} across the equals sign makes it +${b}. Try adding ${b} to both sides.`}],
 hints:[`Undo the subtraction first. What do you do to both sides?`,`Add ${b} to both sides, then divide by ${a}.`,`${a}x = ${c+b}, so x = ${r}.`]}},
()=>{const d=R(1,3),a=d+R(1,3),b=R(1,9),r=R(-8,6),e=(a-d)*r+b;return{kind:'eq',
 text:`${cx(a)}x + ${b} = ${cx(d)}x ${e<0?'−':'+'} ${Math.abs(e)}`,root:r,
 bugs:[{root:(b+e)/(a-d),msg:`Check the constants: moving +${b} to the other side makes it −${b}. Put x terms on one side, numbers on the other.`}],
 hints:[`Get all the x terms on one side first.`,`Subtract ${cx(d)}x from both sides, then subtract ${b}.`,`${cx(a-d)}x = ${e-b}, so x = ${r}.`]}}],
B:[
()=>{const n=R(3,6);return{kind:'deriv',text:`f(x) = x^${n}`,ans:x=>n*x**(n-1),
 bugs:[{f:x=>n*x**n,msg:`You multiplied by the exponent but did not reduce it. The new exponent is ${n} − 1.`}],
 hints:[`Power rule: bring the exponent down, then reduce it by 1.`,`Multiply by ${n} and make the exponent ${n-1}.`,`f′(x) = ${n}x^${n-1}`]}},
()=>{const a=R(2,5),b=R(2,9),c=R(1,9);return{kind:'deriv',text:`f(x) = ${a}x^2 + ${b}x − ${c}`,ans:x=>2*a*x+b,
 bugs:[{f:x=>2*a*x+b-c,msg:`The derivative of a constant is 0, so −${c} disappears.`}],
 hints:[`Differentiate term by term.`,`${a}x² → ${2*a}x, ${b}x → ${b}, constant → 0.`,`f′(x) = ${2*a}x + ${b}`]}},
()=>{const a=R(2,4),b=R(1,5);return{kind:'deriv',text:`f(x) = (${a}x + ${b})^3`,ans:x=>3*a*(a*x+b)**2,
 bugs:[{f:x=>3*(a*x+b)**2,msg:`You differentiated the outside only. The chain rule also multiplies by the derivative of the inside, ${a}.`}],
 hints:[`Chain rule: outer derivative times inner derivative.`,`Outer: 3(${a}x + ${b})². Inner derivative: ${a}.`,`f′(x) = ${3*a}(${a}x + ${b})²`]}}],
C:[
()=>{const b=R(2,9),c=R(2,9),o=O[R(0,3)];return{kind:'ineq',text:`x − ${b} ${sy[o]} ${c}`,root:c+b,dir:o,
 bugs:[{root:c-b,msg:`Undo −${b} by adding ${b} to both sides, not subtracting.`}],
 hints:[`What undoes −${b}?`,`Add ${b} to both sides. The sign stays the same.`,`x ${sy[o]} ${c+b}`]}},
()=>{const a=R(2,5),b=R(1,9),r=R(-4,6),o=O[R(0,3)],c=a*r+b;return{kind:'ineq',text:`${a}x + ${b} ${sy[o]} ${c}`,root:r,dir:o,
 bugs:[{root:(c+b)/a,msg:`Subtract ${b} from both sides first (it becomes −${b} on the other side).`}],
 hints:[`Undo the addition first, then the multiplication.`,`Subtract ${b}, then divide by ${a} (positive, so the sign stays).`,`${a}x ${sy[o]} ${c-b}, so x ${sy[o]} ${r}`]}},
()=>{const a=R(2,5),b=R(1,9),r=R(-6,5),o=O[R(0,3)],c=-a*r+b;return{kind:'ineq',text:`−${a}x + ${b} ${sy[o]} ${c}`,root:r,dir:fl[o],flip:1,
 flipMsg:`Dividing by a negative number reverses the inequality sign. What should ${sy[o]} become?`,bugs:[],
 hints:[`Move ${b} first. What happens to the sign when you divide by a negative number?`,`−${a}x ${sy[o]} ${c-b}. Now divide by −${a} and reverse the sign.`,`x ${sy[fl[o]]} ${r}`]}}]};
const newTask=(k,i)=>({skill:k,idx:i,...T[k][i]()});
function checkStep(t,inp){
 if(t.kind==='deriv'){const s=norm(inp),f=toFn(s.includes('=')?s.slice(s.lastIndexOf('=')+1):s);
  if(!f)return{res:'bad',msg:"I couldn't read that. Use x, + - * ^ and brackets, e.g. 6x+5."};
  if(sameFn(f,t.ans))return{res:'done'};
  const b=t.bugs.find(b=>sameFn(f,b.f));
  return b?{res:'bug',msg:b.msg}:{res:'wrong',msg:'Not quite. Re-check which rule applies, then try again.'}}
 const p=parseRel(inp);if(!p)return{res:'bad',msg:'Enter an equation or inequality, e.g. 3x = 15.'};
 const L=lin(p.l,p.r);if(!L)return{res:'bad',msg:"I couldn't read that step."};
 const hit=()=>t.bugs.find(b=>close(b.root,L.root)),fin=isX(p.l)?'done':'ok';
 if(t.kind==='eq'){
  if(p.op!=='=')return{res:'wrong',msg:'Use = in an equation.'};
  if(close(L.root,t.root))return{res:fin};
  const b=hit();return b?{res:'bug',msg:b.msg}:{res:'wrong',msg:'That step changes the solution. Check each operation on both sides.'}}
 if(p.op==='=')return{res:'wrong',msg:'This is an inequality: keep <, ≤, > or ≥.'};
 const d=L.m>0?opDir[p.op]:fl[opDir[p.op]];
 if(close(L.root,t.root)){
  if(d===t.dir)return{res:fin};
  if(t.flip&&d===fl[t.dir])return{res:'bug',msg:t.flipMsg};
  return{res:'wrong',msg:'Right boundary, wrong direction. Test a value from your answer in the original inequality.'}}
 const b=hit();return b?{res:'bug',msg:b.msg}:{res:'wrong',msg:'That step changes the solution set. Check each operation on both sides.'}}
