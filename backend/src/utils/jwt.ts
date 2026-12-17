import jwt from 'jsonwebtoken';
import { getEnv } from '../config/env.js';
export interface TokenPayload{sub:string;role:string}
export function signToken(p:TokenPayload):string{return jwt.sign(p,getEnv().JWT_SECRET,{expiresIn:getEnv().JWT_EXPIRES_IN as jwt.SignOptions['expiresIn']});}
export function verifyToken(t:string):TokenPayload{return jwt.verify(t,getEnv().JWT_SECRET) as TokenPayload;}
