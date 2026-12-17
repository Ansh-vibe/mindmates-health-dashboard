'use client';
import { useState } from 'react';
import { api,ApiError } from '@/lib/api';
import { statusDot,statusLabel,type HealthQuery,type QueryStatus,type User } from '@/lib/types';
export function QueryCard({query,user,onChange}:{query:HealthQuery;user:User;onChange:(q:HealthQuery)=>void}){
 const [reply,setReply]=useState(''); const [error,setError]=useState(''); const [open,setOpen]=useState(false);
 const staff=user.role!=='USER';
 async function sendReply(){
  try{const r=await api<{query:HealthQuery}>(`/api/queries/${query.id}/replies`,{method:'POST',body:{message:reply}});
   onChange(r.query); setReply('');
  }catch(e){setError(e instanceof ApiError?e.message:'Something went wrong');}
 }
 async function setStatus(status:QueryStatus){
  try{const r=await api<{query:HealthQuery}>(`/api/queries/${query.id}/status`,{method:'PATCH',body:{status}});onChange(r.query);}
  catch(e){setError(e instanceof ApiError?e.message:'Something went wrong');}
 }
 const counsellor=query.replies.find(r=>r.author.role!=='USER')?.author.name;
 return(<article className="card p-5">
  <div className="flex items-start gap-4">
   <div aria-hidden className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-mint-2 font-bold text-teal-700">{(counsellor??query.title)[0]}</div>
   <div className="min-w-0 flex-1">
    <h3 className="font-semibold">{counsellor??query.title}</h3>
    {counsellor&&<p className="text-sm font-medium">{query.title}</p>}
    <p className="mt-1 text-sm text-muted">{query.message}</p>
    {staff&&query.user&&<p className="mt-1 text-xs text-muted">From {query.user.name} ({query.user.email}) · {query.category}</p>}
    <p className="mt-2 flex items-center gap-2 text-sm"><span className="h-2.5 w-2.5 rounded-full" style={{background:statusDot[query.status]}}/>{statusLabel[query.status]}</p>
   </div>
   <button className="btn btn-ghost !px-4 !py-1.5 text-sm" onClick={()=>setOpen(!open)}>{open?'Hide':'Thread'}</button>
  </div>
  {open&&<div className="mt-4 space-y-3 border-t border-line pt-4">
   {query.replies.length===0&&<p className="text-sm text-muted">No replies yet.</p>}
   {query.replies.map(r=><div key={r.id} className={`max-w-[85%] rounded-2xl p-3 text-sm ${r.author.id===user.id?'ml-auto bg-teal-600 text-white':'bg-mint'}`}>
     <p className="font-semibold">{r.author.name} <span className="font-normal opacity-70">· {r.author.role}</span></p><p>{r.message}</p>
     <p className="mt-1 text-xs opacity-70">{new Date(r.createdAt).toLocaleString()}</p></div>)}
   {query.status!=='CLOSED'&&<div className="flex gap-2">
     <input aria-label="Reply" value={reply} onChange={e=>setReply(e.target.value)} className="input" placeholder="Write a reply…"/>
     <button className="btn shrink-0" disabled={!reply.trim()} onClick={sendReply}>Reply</button></div>}
   <div className="flex flex-wrap gap-2">
    {staff&&query.status!=='ONGOING'&&query.status!=='CLOSED'&&<button className="btn btn-ghost !py-1.5 text-sm" onClick={()=>setStatus('ONGOING')}>Mark Ongoing</button>}
    {staff&&query.status!=='RESOLVED'&&query.status!=='CLOSED'&&<button className="btn btn-ghost !py-1.5 text-sm" onClick={()=>setStatus('RESOLVED')}>Mark Successful</button>}
    {query.status!=='CLOSED'&&<button className="btn btn-ghost !py-1.5 text-sm" onClick={()=>setStatus('CLOSED')}>Close query</button>}
   </div>
   {error&&<p role="alert" className="text-sm text-red-600">{error}</p>}
  </div>}
 </article>);
}
