// Tutor model: adaptive task selection and step evaluation.
const Tutor={
 level:p=>p<.4?0:p<.75?1:2,
 next(k,p){return newTask(k,this.level(p))},
 check:(t,v)=>checkStep(t,v)};
