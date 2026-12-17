import type { NextFunction,Request,Response } from 'express';
import { AppError } from '../utils/errors.js';
import { verifyToken } from '../utils/jwt.js';
import { prisma } from '../utils/prisma.js';
export interface AuthedUser{id:string;name:string;email:string;role:'USER'|'COUNSELLOR'|'ADMIN'}
// eslint-disable-next-line @typescript-eslint/no-namespace
declare global{namespace Express{interface Request{user?:AuthedUser}}}
export async function requireAuth(req:Request,_res:Response,next:NextFunction){
 try{
  const h=req.header('authorization'); if(!h?.startsWith('Bearer ')) throw new AppError(401,'UNAUTHORIZED','Sign in required');
  const payload=verifyToken(h.slice(7));
  const user=await prisma.user.findUnique({where:{id:payload.sub},select:{id:true,name:true,email:true,role:true}});
  if(!user) throw new AppError(401,'UNAUTHORIZED','Sign in required');
  req.user=user; next();
 }catch(e){ next(e instanceof AppError?e:new AppError(401,'UNAUTHORIZED','Invalid or expired token')); }
}
export function requireRole(...roles:AuthedUser['role'][]){
 return (req:Request,_res:Response,next:NextFunction)=>{
  if(!req.user) return next(new AppError(401,'UNAUTHORIZED','Sign in required'));
  if(!roles.includes(req.user.role)) return next(new AppError(403,'FORBIDDEN','You do not have access to this resource'));
  next();
 };
}
