export class ApiError extends Error{constructor(public status:number,public code:string,message:string){super(message);}}
export function getApiBaseUrl():string|null{
 const c=process.env.NEXT_PUBLIC_API_URL?.trim();
 if(c)return c.replace(/\/+$/,'');
 return process.env.NODE_ENV==='development'?'http://localhost:4001':null;
}
export function getToken(){return typeof window==='undefined'?null:localStorage.getItem('mindmates-token');}
export function setSession(token:string,user:unknown){localStorage.setItem('mindmates-token',token);localStorage.setItem('mindmates-user',JSON.stringify(user));}
export function clearSession(){localStorage.removeItem('mindmates-token');localStorage.removeItem('mindmates-user');}
export function getStoredUser<T>():T|null{try{const v=localStorage.getItem('mindmates-user');return v?JSON.parse(v) as T:null;}catch{return null;}}
export async function api<T>(path:string,options:{method?:string;body?:unknown;auth?:boolean}={}):Promise<T>{
 const base=getApiBaseUrl(); if(!base)throw new ApiError(0,'NO_API','API URL is not configured');
 const headers:Record<string,string>={'Content-Type':'application/json'};
 if(options.auth!==false){const t=getToken(); if(t)headers.Authorization=`Bearer ${t}`;}
 const res=await fetch(`${base}${path}`,{method:options.method??'GET',headers,body:options.body?JSON.stringify(options.body):undefined});
 const data=await res.json().catch(()=>({}));
 if(!res.ok)throw new ApiError(res.status,data?.error?.code??'ERROR',data?.error?.message??'Something went wrong');
 return data as T;
}
