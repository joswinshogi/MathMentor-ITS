// Student model: Bayesian Knowledge Tracing per skill, saved in localStorage.
const P0={A:.3,B:.1,C:.2},PT=.15,PS=.1,PG=.2,KEY='mathITS.v1';
const Student={s:null,
 load(){try{this.s=JSON.parse(localStorage.getItem(KEY))}catch(e){}
  if(!this.s)this.s={p:{...P0},log:[]};return this},
 save(){try{localStorage.setItem(KEY,JSON.stringify(this.s))}catch(e){}},
 update(k,ok){const p=this.s.p[k],
  q=ok?p*(1-PS)/(p*(1-PS)+(1-p)*PG):p*PS/(p*PS+(1-p)*(1-PG));this.s.p[k]=q+(1-q)*PT},
 record(e){this.s.log.push(e);this.save()},
 reset(){try{localStorage.removeItem(KEY)}catch(e){}this.s=null;this.load()}};
