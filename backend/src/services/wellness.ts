export interface CheckInInput{mood:number;sleepQuality:number;stress:number;energy:number}
// Wellness score 0-100: mood/sleep/energy positive, stress inverted. Self-reflection aid, not diagnosis.
export function computeWellnessScore(i:CheckInInput):number{
 const raw=(i.mood+i.sleepQuality+i.energy+(11-i.stress))/4; // 1..10
 return Math.round(((raw-1)/9)*100);
}
export function scoreBand(score:number):'low'|'moderate'|'good'|'great'{
 if(score<40)return 'low'; if(score<65)return 'moderate'; if(score<85)return 'good'; return 'great';
}
export type QueryStatus='PENDING'|'ONGOING'|'RESOLVED'|'CLOSED';
const transitions:Record<QueryStatus,QueryStatus[]>={PENDING:['ONGOING','RESOLVED','CLOSED'],ONGOING:['RESOLVED','CLOSED','PENDING'],RESOLVED:['CLOSED','ONGOING'],CLOSED:[]};
export function canTransition(from:QueryStatus,to:QueryStatus):boolean{return from===to||transitions[from].includes(to);}
export function average(values:(number|null|undefined)[]):number|null{
 const v=values.filter((x):x is number=>typeof x==='number'&&Number.isFinite(x));
 return v.length?Math.round((v.reduce((a,b)=>a+b,0)/v.length)*100)/100:null;
}
