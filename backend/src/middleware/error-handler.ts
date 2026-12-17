import type { NextFunction,Request,Response } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../utils/errors.js';
export function notFoundHandler(_req:Request,res:Response){res.status(404).json({error:{code:'NOT_FOUND',message:'Route not found'}});}
export function errorHandler(err:unknown,_req:Request,res:Response,_next:NextFunction){
 if(err instanceof ZodError){res.status(400).json({error:{code:'VALIDATION_ERROR',message:'Invalid input',details:err.issues.map(i=>({path:i.path.join('.'),message:i.message}))}});return;}
 if(err instanceof AppError){res.status(err.status).json({error:{code:err.code,message:err.message}});return;}
 console.error(JSON.stringify({level:'error',message:err instanceof Error?err.message:'unknown'}));
 res.status(500).json({error:{code:'INTERNAL_ERROR',message:'An unexpected error occurred'}});
}
