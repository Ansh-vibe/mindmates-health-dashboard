'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { api,ApiError,setSession } from '@/lib/api';
import type { User } from '@/lib/types';
export function AuthForm({mode}:{mode:'login'|'register'}){
 const router=useRouter(); const [error,setError]=useState(''); const [busy,setBusy]=useState(false);
 async function submit(e:React.FormEvent<HTMLFormElement>){
  e.preventDefault(); setBusy(true); setError('');
  const fd=new FormData(e.currentTarget);
  const body=mode==='register'?{name:fd.get('name'),email:fd.get('email'),password:fd.get('password')}:{email:fd.get('email'),password:fd.get('password')};
  try{const r=await api<{user:User;accessToken:string}>(`/api/auth/${mode}`,{method:'POST',body,auth:false});
   setSession(r.accessToken,r.user); router.push('/dashboard');
  }catch(err){setError(err instanceof ApiError?err.message:'Something went wrong');}finally{setBusy(false);}
 }
 return(<main className="mx-auto max-w-md px-4 py-14"><form onSubmit={submit} className="card space-y-4 p-7">
  <h1 className="text-2xl font-bold">{mode==='register'?'Create your account':'Welcome back'}</h1>
  {mode==='register'&&<div><label htmlFor="name">Name</label><input id="name" name="name" required minLength={2} className="input mt-1"/></div>}
  <div><label htmlFor="email">Email</label><input id="email" name="email" type="email" required className="input mt-1"/></div>
  <div><label htmlFor="password">Password</label><input id="password" name="password" type="password" required minLength={mode==='register'?8:1} className="input mt-1"/></div>
  {error&&<p role="alert" className="text-sm text-red-600">{error}</p>}
  <button disabled={busy} className="btn w-full justify-center">{busy?'Please wait…':mode==='register'?'Register':'Log in'}</button>
  <p className="text-sm text-muted">{mode==='register'?<>Already registered? <Link className="font-semibold text-teal-700" href="/login">Log in</Link></>:<>New here? <Link className="font-semibold text-teal-700" href="/register">Register</Link></>}</p>
 </form></main>);
}
