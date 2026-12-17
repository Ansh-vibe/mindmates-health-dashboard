'use client';
import Link from 'next/link';
import { usePathname,useRouter } from 'next/navigation';
import { useEffect,useState } from 'react';
import { clearSession,getStoredUser } from '@/lib/api';
import type { User } from '@/lib/types';
export function Logo(){return(<Link href="/" className="flex items-center gap-2 font-bold text-lg"><span aria-hidden className="grid h-9 w-9 place-items-center rounded-full bg-teal-600 text-white">◐</span>MindMates</Link>);}
export function Header(){
 const [user,setUser]=useState<User|null>(null); const router=useRouter();
 useEffect(()=>{queueMicrotask(()=>setUser(getStoredUser<User>()));},[]);
 return(<header className="sticky top-0 z-20 border-b border-line bg-white/85 backdrop-blur">
  <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
   <Logo/>
   <nav className="hidden items-center gap-7 text-sm font-medium md:flex">
    <Link href="/">Home</Link><Link href="/#services">Services</Link><Link href="/#contact">Contact</Link><Link href="/#about">About Us</Link>
   </nav>
   <div className="flex items-center gap-3">
    {user?(<><Link href="/dashboard" className="text-sm font-semibold text-teal-700">Dashboard</Link>
     <button className="btn btn-ghost !py-2" onClick={()=>{clearSession();setUser(null);router.push('/');}}>Logout</button></>)
    :(<><Link href="/login" className="text-sm font-semibold">Log in</Link><Link href="/register" className="btn !py-2">Register</Link></>)}
   </div>
  </div></header>);
}
export function Footer(){return(<footer id="contact" className="border-t border-line bg-white/70">
 <div className="mx-auto max-w-6xl px-4 py-8 text-sm text-muted">
  <p className="font-semibold text-ink">MindMates</p>
  <p className="mt-2">MindMates supports self-reflection and counsellor communication. It does not provide medical diagnosis or emergency care. If you are in crisis, please contact local emergency services or a trusted professional immediately.</p>
 </div></footer>);}
const links=[['/dashboard','Dashboard','▦'],['/questionnaire','Questionnaire','☰'],['/queries','Query Status','✉'],['/metrics','Health Metrics','♥']];
export function Sidebar({user}:{user:User}){
 const path=usePathname(); const router=useRouter();
 const initials=user.name.split(/\s+/).map(s=>s[0]).slice(0,2).join('').toUpperCase();
 const all=user.role==='USER'?links:[...links,['/admin','Counsellor Console','✚']];
 return(<aside className="card flex flex-col p-5 md:min-h-[70vh]">
  <div className="flex flex-col items-center gap-2 border-b border-line pb-5">
   <div aria-hidden className="grid h-20 w-20 place-items-center rounded-full bg-mint-2 text-2xl font-bold text-teal-700">{initials}</div>
   <p className="font-semibold">{user.name}</p><p className="text-xs uppercase tracking-wide text-muted">{user.role}</p>
  </div>
  <nav className="mt-5 flex flex-col gap-1">
   {all.map(([href,label,icon])=>{const active=path===href;return(
    <Link key={href} href={href} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium ${active?'bg-mint-2 text-teal-800':'text-muted hover:bg-mint'}`}>
     <span aria-hidden>{icon}</span>{label}{active&&<span className="ml-auto h-2 w-2 rounded-full bg-teal-600"/>}
    </Link>);})}
  </nav>
  <button className="mt-auto flex items-center gap-3 px-3 py-2.5 text-left text-sm font-medium text-muted" onClick={()=>{clearSession();router.push('/');}}>⎋ Logout</button>
 </aside>);
}
export function Shell({user,children}:{user:User;children:React.ReactNode}){
 return(<div className="mx-auto grid max-w-6xl gap-6 px-4 py-6 md:grid-cols-[240px_1fr]"><Sidebar user={user}/><main>{children}</main></div>);
}
export function useRequireUser(){
 const [user,setUser]=useState<User|null>(null); const router=useRouter();
 useEffect(()=>{queueMicrotask(()=>{const u=getStoredUser<User>(); if(!u){router.push('/login');} else setUser(u);});},[router]);
 return user;
}
export function TrendChart({points}:{points:{date:string;score:number}[]}){
 if(points.length<2)return <p className="text-sm text-muted">Complete at least two check-ins to see your wellness trend.</p>;
 const w=560,h=160,pad=24;
 const coords=points.map((p,i)=>[pad+(i*(w-2*pad))/(points.length-1),h-pad-(p.score/100)*(h-2*pad)] as const);
 const d=coords.map((c,i)=>`${i?'L':'M'}${c[0].toFixed(1)},${c[1].toFixed(1)}`).join(' ');
 return(<svg viewBox={`0 0 ${w} ${h}`} className="w-full" role="img" aria-label="Wellness score trend">
  {[0,50,100].map(v=><g key={v}><line x1={pad} x2={w-pad} y1={h-pad-(v/100)*(h-2*pad)} y2={h-pad-(v/100)*(h-2*pad)} stroke="#d7ece4"/><text x={2} y={h-pad-(v/100)*(h-2*pad)+4} fontSize="10" fill="#5f7a73">{v}</text></g>)}
  <path d={d} fill="none" stroke="#0d9488" strokeWidth="3" strokeLinecap="round"/>
  {coords.map((c,i)=><circle key={i} cx={c[0]} cy={c[1]} r="4" fill="#14b8a6"/>)}
 </svg>);
}
