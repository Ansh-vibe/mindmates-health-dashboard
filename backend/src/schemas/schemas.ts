import { z } from 'zod';
const scale=z.number().int().min(1).max(10);
export const registerSchema=z.object({name:z.string().trim().min(2).max(120),email:z.string().trim().toLowerCase().email().max(254),password:z.string().min(8).max(128)});
export const loginSchema=z.object({email:z.string().trim().toLowerCase().email(),password:z.string().min(1).max(128)});
export const checkInSchema=z.object({mood:scale,sleepQuality:scale,stress:scale,energy:scale,notes:z.string().trim().max(1000).optional()});
export const querySchema=z.object({title:z.string().trim().min(3).max(160),category:z.enum(['STRESS','SLEEP','MOOD','ANXIETY','GENERAL','OTHER']),message:z.string().trim().min(5).max(3000)});
export const replySchema=z.object({message:z.string().trim().min(1).max(3000)});
export const statusSchema=z.object({status:z.enum(['PENDING','ONGOING','RESOLVED','CLOSED'])});
export const metricSchema=z.object({
 weightKg:z.number().min(20).max(400).optional(),
 sleepHours:z.number().min(0).max(24).optional(),
 steps:z.number().int().min(0).max(200000).optional(),
 heartRateBpm:z.number().int().min(30).max(220).optional(),
}).refine(v=>Object.values(v).some(x=>x!==undefined),'At least one metric is required');
export const idParam=z.object({id:z.string().uuid()});
