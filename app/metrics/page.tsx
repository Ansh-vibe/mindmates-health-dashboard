'use client';
import { useEffect,useState } from 'react';
import { Shell,useRequireUser } from '@/components/chrome';
import { api,ApiError } from '@/lib/api';
import type { Metric } from '@/lib/types';
export default function Page(){
 const user=useRequireUser(); const [data,setData]=useState<Metric[]>([]); const [avg,setAvg]=useState<Record<string,number|null>>({}); const [error,setError]=useState('');
 const load=()=>api<{data:Metric[];averages:Record<string,number|null>}>('/api/metrics').then(r=>{setData(r.data);setAvg(r.averages);}).catch(e=>setError(e.message));
 useEffect(()=>{if(user)load();},[user]);
 if(!user)return <main className="p-8">Loading…</main>;
 async function submit(e:React.FormEvent<HTMLFormElement>){
  e.preventDefault(); const fd=new FormData(e.currentTarget); const body:Record<string,number>={};
  for(const k of ['weightKg','sleepHours','steps','heartRateBpm']){const v=fd.get(k); if(v)body[k]=Number(v);}
  try{await api('/api/metrics',{method:'POST',body}); e.currentTarget.reset(); load();}
  catch(err){setError(err instanceof ApiError?err.message:'Something went wrong');}
 }
 const cards:[string,string,string][]=[['weightKg','Avg weight','kg'],['sleepHours','Avg sleep','hrs'],['steps','Avg steps',''],['heartRateBpm','Avg heart rate','bpm']];
 return(<Shell user={user}><h1 className="text-2xl font-bold">Health Metrics</h1>
  {error&&<p role="alert" className="mt-3 text-red-600">{error}</p>}
  <div className="mt-6 grid gap-5 sm:grid-cols-4">{cards.map(([k,label,unit])=>
   <div key={k} className="card p-5"><p className="text-sm text-muted">{label}</p><p className="mt-1 text-2xl font-bold text-teal-700">{avg[k]??'—'} <span className="text-sm">{unit}</span></p></div>)}</div>
  <form onSubmit={submit} className="card mt-6 grid gap-4 p-6 sm:grid-cols-2"><h2 className="font-semibold sm:col-span-2">Log today</h2>
   {[['weightKg','Weight (kg)','0.1'],['sleepHours','Sleep hours','0.1'],['steps','Steps','1'],['heartRateBpm','Heart rate (bpm)','1']].map(([k,label,step])=>(
    <div key={k}><label htmlFor={k}>{label}</label><input id={k} name={k} type="number" step={step} min={0} className="input mt-1"/></div>))}
   <button className="btn w-fit">Save metrics</button></form>
  <section className="card mt-6 p-6"><h2 className="font-semibold">History</h2>
   {data.length===0?<p className="mt-2 text-muted">No metrics logged yet.</p>:
   <ul className="mt-3 space-y-2 text-sm text-muted">{data.map(m=><li key={m.id}>{new Date(m.recordedAt).toLocaleDateString()} — {[
     m.weightKg?`${m.weightKg} kg`:null,m.sleepHours?`${m.sleepHours}h sleep`:null,m.steps?`${m.steps} steps`:null,m.heartRateBpm?`${m.heartRateBpm} bpm`:null].filter(Boolean).join(' · ')}</li>)}</ul>}
  </section></Shell>);
}
