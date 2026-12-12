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

