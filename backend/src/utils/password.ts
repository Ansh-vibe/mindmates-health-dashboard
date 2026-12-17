import bcrypt from 'bcryptjs';
export const hashPassword=(p:string)=>bcrypt.hash(p,12);
export const verifyPassword=(p:string,h:string)=>bcrypt.compare(p,h);
export const DECOY_HASH='$2a$12$abcdefghijklmnopqrstuuVzvJkQJkQJkQJkQJkQJkQJkQJkQJkQJkQ';
