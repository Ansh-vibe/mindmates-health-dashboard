'use client';
import { useEffect,useState } from 'react';
import { Shell,TrendChart,useRequireUser } from '@/components/chrome';
import { api,ApiError } from '@/lib/api';
import type { CheckIn } from '@/lib/types';
const fields=[['mood','Mood','How is your mood today?'],['sleepQuality','Sleep quality','How well did you sleep?'],['stress','Stress','How stressed do you feel? (10 = very stressed)'],['energy','Energy','How energetic do you feel?']] as const;
export default function Page(){
 const user=useRequireUser(); const [step,setStep]=useState(0);
 const [values,setValues]=useState({mood:5,sleepQuality:5,stress:5,energy:5});
 const [notes,setNotes]=useState(''); const [history,setHistory]=useState<CheckIn[]>([]);
 const [result,setResult]=useState<CheckIn|null>(null); const [error,setError]=useState('');
 const load=()=>api<{data:CheckIn[]}>('/api/check-ins').then(r=>setHistory(r.data)).catch(()=>{});
 useEffect(()=>{if(user)load();},[user]);
 if(!user)return <main className="p-8">Loading…</main>;
 const field=fields[step];
 async function submit(){
  try{const r=await api<{checkIn:CheckIn}>('/api/check-ins',{method:'POST',body:{...values,notes:notes||undefined}});
   setResult(r.checkIn); load();
  }catch(e){setError(e instanceof ApiError?e.message:'Something went wrong');}
 }
 return(<Shell user={user}><h1 className="text-2xl font-bold">Questionnaire</h1>
  <p className="mt-1 text-sm text-muted">A 1-minute self check-in. This is not a medical diagnosis.</p>
  <section className="card mt-6 p-6">
   {result?(<div><p className="text-lg font-semibold">Your wellness score: <span className="text-teal-700">{result.wellnessScore}/100</span> ({result.band})</p>
    <button className="btn mt-4" onClick={()=>{setResult(null);setStep(0);}}>Check in again</button></div>)
   :field?(<div>
     <p className="text-sm text-muted">Step {step+1} of {fields.length+1}</p>
     <h2 className="mt-2 text-xl font-semibold">{field[1]}</h2><p className="text-muted">{field[2]}</p>
     <div className="mt-5 flex items-center gap-4"><input aria-label={field[1]} type="range" min={1} max={10} value={values[field[0]]}
       onChange={e=>setValues(v=>({...v,[field[0]]:Number(e.target.value)}))} className="w-full accent-teal-600"/>
      <span className="text-2xl font-bold text-teal-700">{values[field[0]]}</span></div>
     <div className="mt-6 flex gap-3">{step>0&&<button className="btn btn-ghost" onClick={()=>setStep(step-1)}>Back</button>}
      <button className="btn" onClick={()=>setStep(step+1)}>Next</button></div>
    </div>)
   :(<div><h2 className="text-xl font-semibold">Anything you want to note?</h2>
     <textarea aria-label="Notes" value={notes} onChange={e=>setNotes(e.target.value)} maxLength={1000} rows={4} className="input mt-4" placeholder="Optional notes…"/>
     {error&&<p role="alert" className="mt-3 text-red-600">{error}</p>}
     <div className="mt-5 flex gap-3"><button className="btn btn-ghost" onClick={()=>setStep(fields.length-1)}>Back</button>
     <button className="btn" onClick={submit}>Save check-in</button></div></div>)}
  </section>
  <section className="card mt-6 p-6"><h2 className="font-semibold">Your trend</h2>
   <div className="mt-4"><TrendChart points={[...history].reverse().map(c=>({date:c.createdAt,score:c.wellnessScore}))}/></div>
   <ul className="mt-4 space-y-2 text-sm text-muted">{history.slice(0,7).map(c=><li key={c.id}>{new Date(c.createdAt).toLocaleDateString()} — score {c.wellnessScore} ({c.band}) · mood {c.mood} · sleep {c.sleepQuality} · stress {c.stress} · energy {c.energy}</li>)}</ul>
  </section></Shell>);
}
