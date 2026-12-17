'use client';
import Link from 'next/link';
import { useEffect,useState } from 'react';
import { Shell,TrendChart,useRequireUser } from '@/components/chrome';
import { api } from '@/lib/api';
import { firstName,statusDot,statusLabel,type HealthQuery,type QueryStatus } from '@/lib/types';
interface Dash{latestScore:number|null;latestBand:string|null;checkInCount:number;trend:{date:string;score:number}[];queryCounts:Record<QueryStatus,number>;averages:Record<string,number|null>}
export default function Page(){
 const user=useRequireUser(); const [dash,setDash]=useState<Dash|null>(null); const [queries,setQueries]=useState<HealthQuery[]>([]); const [error,setError]=useState('');
 useEffect(()=>{if(!user)return;
  api<Dash>('/api/dashboard').then(setDash).catch(e=>setError(e.message));
  api<{data:HealthQuery[]}>('/api/queries/me').then(r=>setQueries(r.data)).catch(()=>{});
 },[user]);
 if(!user)return <main className="p-8">Loading…</main>;
 return(<Shell user={user}>
  <h1 className="text-2xl font-bold">Hello {firstName(user.name)},</h1>
  {error&&<p role="alert" className="mt-3 text-red-600">{error}</p>}
  <div className="mt-6 grid gap-5 sm:grid-cols-3">
   <div className="card p-5"><p className="text-sm text-muted">Wellness score</p><p className="mt-1 text-3xl font-bold text-teal-700">{dash?.latestScore??'—'}</p><p className="text-sm capitalize text-muted">{dash?.latestBand??'No check-in yet'}</p></div>
   <div className="card p-5"><p className="text-sm text-muted">Check-ins</p><p className="mt-1 text-3xl font-bold">{dash?.checkInCount??0}</p><Link href="/questionnaire" className="text-sm font-semibold text-teal-700">New questionnaire →</Link></div>
   <div className="card p-5"><p className="text-sm text-muted">Open queries</p><p className="mt-1 text-3xl font-bold">{(dash?.queryCounts.PENDING??0)+(dash?.queryCounts.ONGOING??0)}</p><Link href="/queries" className="text-sm font-semibold text-teal-700">View query status →</Link></div>
  </div>
  <section className="card mt-6 p-6"><h2 className="font-semibold">Wellness trend</h2><div className="mt-4"><TrendChart points={dash?.trend??[]}/></div></section>
  <section className="mt-8"><h2 className="text-xl font-semibold">Queries</h2>
   {queries.length===0?<p className="mt-3 text-muted">No queries yet. <Link className="font-semibold text-teal-700" href="/queries">Raise your first query</Link>.</p>:
   <div className="mt-4 space-y-4">{queries.slice(0,5).map(q=>(
    <article key={q.id} className="card p-5"><div className="flex items-start justify-between gap-3">
     <div><h3 className="font-semibold">{q.title}</h3><p className="mt-1 text-sm text-muted">{q.message}</p></div>
     <span className="flex shrink-0 items-center gap-2 text-sm"><span className="h-2.5 w-2.5 rounded-full" style={{background:statusDot[q.status]}}/>{statusLabel[q.status]}</span>
    </div></article>))}</div>}
  </section>
 </Shell>);
}
