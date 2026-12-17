'use client';
import { useEffect,useState } from 'react';
import { Shell,useRequireUser } from '@/components/chrome';
import { QueryCard } from '@/components/query-card';
import { api } from '@/lib/api';
import type { HealthQuery,QueryStatus } from '@/lib/types';
export default function Page(){
 const user=useRequireUser(); const [queries,setQueries]=useState<HealthQuery[]>([]); const [filter,setFilter]=useState(''); const [error,setError]=useState('');
 useEffect(()=>{if(!user||user.role==='USER')return;
  api<{data:HealthQuery[]}>(`/api/queries${filter?`?status=${filter}`:''}`).then(r=>setQueries(r.data)).catch(e=>setError(e.message));
 },[user,filter]);
 if(!user)return <main className="p-8">Loading…</main>;
 if(user.role==='USER')return(<Shell user={user}><div className="card p-8"><h1 className="text-xl font-bold">Access denied</h1><p className="mt-2 text-muted">The counsellor console is only for counsellors and admins.</p></div></Shell>);
 const counts=(s:QueryStatus)=>queries.filter(q=>q.status===s).length;
 return(<Shell user={user}><h1 className="text-2xl font-bold">Counsellor Console</h1>
  <div className="mt-6 grid gap-5 sm:grid-cols-4">{(['PENDING','ONGOING','RESOLVED','CLOSED'] as QueryStatus[]).map(s=>
   <button key={s} onClick={()=>setFilter(filter===s?'':s)} className={`card p-5 text-left ${filter===s?'ring-2 ring-teal-500':''}`}>
    <p className="text-sm text-muted">{s}</p><p className="mt-1 text-2xl font-bold">{counts(s)}</p></button>)}</div>
  {error&&<p role="alert" className="mt-3 text-red-600">{error}</p>}
  <div className="mt-6 space-y-4">{queries.length===0&&<p className="text-muted">No queries in this view.</p>}
   {queries.map(q=><QueryCard key={q.id} query={q} user={user} onChange={u=>setQueries(qs=>qs.map(x=>x.id===u.id?u:x))}/>)}</div>
 </Shell>);
}
