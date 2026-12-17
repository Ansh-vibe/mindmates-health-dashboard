'use client';
import { useEffect,useState } from 'react';
import { Shell,useRequireUser } from '@/components/chrome';
import { QueryCard } from '@/components/query-card';
import { api,ApiError } from '@/lib/api';
import { firstName,type HealthQuery } from '@/lib/types';
export default function Page(){
 const user=useRequireUser(); const [queries,setQueries]=useState<HealthQuery[]>([]); const [error,setError]=useState('');
 const load=()=>api<{data:HealthQuery[]}>('/api/queries/me').then(r=>setQueries(r.data)).catch(e=>setError(e.message));
 useEffect(()=>{if(user)load();},[user]);
 if(!user)return <main className="p-8">Loading…</main>;
 async function submit(e:React.FormEvent<HTMLFormElement>){
  e.preventDefault(); const fd=new FormData(e.currentTarget);
  try{await api('/api/queries',{method:'POST',body:{title:fd.get('title'),category:fd.get('category'),message:fd.get('message')}});
   e.currentTarget.reset(); load();
  }catch(err){setError(err instanceof ApiError?err.message:'Something went wrong');}
 }
 return(<Shell user={user}><h1 className="text-2xl font-bold">Hello {firstName(user.name)},</h1>
  <h2 className="mt-1 text-xl text-muted">Queries</h2>
  {error&&<p role="alert" className="mt-3 text-red-600">{error}</p>}
  <div className="mt-5 space-y-4">
   {queries.length===0&&<p className="text-muted">No queries yet — raise one below.</p>}
   {queries.map(q=><QueryCard key={q.id} query={q} user={user} onChange={u=>setQueries(qs=>qs.map(x=>x.id===u.id?u:x))}/>)}
  </div>
  <form onSubmit={submit} className="card mt-8 space-y-4 p-6"><h2 className="font-semibold">Raise a new query</h2>
   <div><label htmlFor="title">Title</label><input id="title" name="title" required minLength={3} maxLength={160} className="input mt-1"/></div>
   <div><label htmlFor="category">Category</label><select id="category" name="category" className="input mt-1">
    {['STRESS','SLEEP','MOOD','ANXIETY','GENERAL','OTHER'].map(c=><option key={c}>{c}</option>)}</select></div>
   <div><label htmlFor="message">Message</label><textarea id="message" name="message" required minLength={5} maxLength={3000} rows={4} className="input mt-1"/></div>
   <button className="btn">Submit query</button>
  </form></Shell>);
}
