export type Role='USER'|'COUNSELLOR'|'ADMIN';
export interface User{id:string;name:string;email:string;role:Role;createdAt?:string}
export type QueryStatus='PENDING'|'ONGOING'|'RESOLVED'|'CLOSED';
export interface QueryReply{id:string;message:string;createdAt:string;author:{id:string;name:string;role:Role}}
export interface HealthQuery{id:string;title:string;category:string;message:string;status:QueryStatus;createdAt:string;updatedAt:string;user?:{id:string;name:string;email:string};replies:QueryReply[]}
export interface CheckIn{id:string;mood:number;sleepQuality:number;stress:number;energy:number;notes?:string|null;wellnessScore:number;band:string;createdAt:string}
export interface Metric{id:string;weightKg?:number|null;sleepHours?:number|null;steps?:number|null;heartRateBpm?:number|null;recordedAt:string}
export const statusLabel:Record<QueryStatus,string>={PENDING:'Pending',ONGOING:'Ongoing',RESOLVED:'Successful',CLOSED:'Closed'};
export const statusDot:Record<QueryStatus,string>={PENDING:'#ef4444',ONGOING:'#eab308',RESOLVED:'#22c55e',CLOSED:'#94a3b8'};
export function firstName(name:string){return name.trim().split(/\s+/)[0]??name;}
