import type { Request,Response } from 'express';
import { checkInSchema,idParam,loginSchema,metricSchema,querySchema,registerSchema,replySchema,statusSchema } from '../schemas/schemas.js';
import { average,canTransition,computeWellnessScore,scoreBand,type QueryStatus } from '../services/wellness.js';
import { AppError } from '../utils/errors.js';
import { signToken } from '../utils/jwt.js';
import { DECOY_HASH,hashPassword,verifyPassword } from '../utils/password.js';
import { prisma } from '../utils/prisma.js';

const publicUser=(u:{id:string;name:string;email:string;role:string;createdAt:Date})=>({id:u.id,name:u.name,email:u.email,role:u.role,createdAt:u.createdAt});
export async function register(req:Request,res:Response){
 const input=registerSchema.parse(req.body); // role in body is stripped: no self-assign ADMIN
 const existing=await prisma.user.findUnique({where:{email:input.email}});
 if(existing) throw new AppError(409,'EMAIL_TAKEN','An account with this email already exists');
 const user=await prisma.user.create({data:{name:input.name,email:input.email,passwordHash:await hashPassword(input.password)}});
 res.status(201).json({user:publicUser(user),accessToken:signToken({sub:user.id,role:user.role})});
}
export async function login(req:Request,res:Response){
 const input=loginSchema.parse(req.body);
 const user=await prisma.user.findUnique({where:{email:input.email}});
 const ok=await verifyPassword(input.password,user?.passwordHash??DECOY_HASH);
 if(!user||!ok) throw new AppError(401,'INVALID_CREDENTIALS','Email or password is incorrect');
 res.json({user:publicUser(user),accessToken:signToken({sub:user.id,role:user.role})});
}
export async function me(req:Request,res:Response){res.json({user:req.user});}

export async function dashboard(req:Request,res:Response){
 const userId=req.user!.id;
 const [checkIns,queries,metrics]=await Promise.all([
  prisma.checkIn.findMany({where:{userId},orderBy:{createdAt:'desc'},take:30}),
  prisma.query.groupBy({by:['status'],where:{userId},_count:true}),
  prisma.healthMetric.findMany({where:{userId},orderBy:{recordedAt:'desc'},take:30}),
 ]);
 const counts:Record<string,number>={PENDING:0,ONGOING:0,RESOLVED:0,CLOSED:0};
 for(const q of queries) counts[q.status]=q._count;
 res.json({
  latestScore:checkIns[0]?.wellnessScore??null,
  latestBand:checkIns[0]?scoreBand(checkIns[0].wellnessScore):null,
  checkInCount:checkIns.length,
  trend:[...checkIns].reverse().map(c=>({date:c.createdAt,score:c.wellnessScore})),
  queryCounts:counts,
  averages:{weightKg:average(metrics.map(m=>m.weightKg)),sleepHours:average(metrics.map(m=>m.sleepHours)),steps:average(metrics.map(m=>m.steps)),heartRateBpm:average(metrics.map(m=>m.heartRateBpm))},
 });
}
export async function createCheckIn(req:Request,res:Response){
 const input=checkInSchema.parse(req.body);
 const checkIn=await prisma.checkIn.create({data:{...input,userId:req.user!.id,wellnessScore:computeWellnessScore(input)}});
 res.status(201).json({checkIn:{...checkIn,band:scoreBand(checkIn.wellnessScore)}});
}
export async function listCheckIns(req:Request,res:Response){
 const data=await prisma.checkIn.findMany({where:{userId:req.user!.id},orderBy:{createdAt:'desc'},take:60});
 res.json({data:data.map(c=>({...c,band:scoreBand(c.wellnessScore)}))});
}
const queryInclude={replies:{include:{author:{select:{id:true,name:true,role:true}}},orderBy:{createdAt:'asc' as const}},user:{select:{id:true,name:true,email:true}}} as const;
export async function createQuery(req:Request,res:Response){
 const input=querySchema.parse(req.body);
 const query=await prisma.query.create({data:{...input,userId:req.user!.id},include:queryInclude});
 res.status(201).json({query});
}
export async function listMyQueries(req:Request,res:Response){
 const data=await prisma.query.findMany({where:{userId:req.user!.id},include:queryInclude,orderBy:{updatedAt:'desc'}});
 res.json({data});
}
async function getAccessibleQuery(req:Request){
 const {id}=idParam.parse(req.params);
 const query=await prisma.query.findUnique({where:{id},include:queryInclude});
 if(!query) throw new AppError(404,'QUERY_NOT_FOUND','Query not found');
 if(req.user!.role==='USER'&&query.userId!==req.user!.id) throw new AppError(403,'FORBIDDEN','You do not have access to this query');
 return query;
}
export async function getQuery(req:Request,res:Response){res.json({query:await getAccessibleQuery(req)});}
export async function replyQuery(req:Request,res:Response){
 const query=await getAccessibleQuery(req);
 if(query.status==='CLOSED') throw new AppError(409,'QUERY_CLOSED','This query is closed');
 const input=replySchema.parse(req.body);
 await prisma.queryReply.create({data:{queryId:query.id,authorId:req.user!.id,message:input.message}});
 // Counsellor/admin first reply moves PENDING -> ONGOING
 if(req.user!.role!=='USER'&&query.status==='PENDING') await prisma.query.update({where:{id:query.id},data:{status:'ONGOING'}});
 else await prisma.query.update({where:{id:query.id},data:{}});
 res.status(201).json({query:await prisma.query.findUnique({where:{id:query.id},include:queryInclude})});
}
export async function updateQueryStatus(req:Request,res:Response){
 const query=await getAccessibleQuery(req);
 const {status}=statusSchema.parse(req.body);
 const isStaff=req.user!.role!=='USER';
 if(!isStaff&&status!=='CLOSED') throw new AppError(403,'FORBIDDEN','You can only close your own query');
 if(!canTransition(query.status as QueryStatus,status)) throw new AppError(409,'INVALID_TRANSITION',`Cannot move a ${query.status} query to ${status}`);
 const updated=await prisma.query.update({where:{id:query.id},data:{status},include:queryInclude});
 res.json({query:updated});
}
export async function listAllQueries(req:Request,res:Response){
 const status=typeof req.query.status==='string'?req.query.status:undefined;
 const data=await prisma.query.findMany({where:status?{status:status as QueryStatus}:{},include:queryInclude,orderBy:{updatedAt:'desc'},take:100});
 res.json({data});
}
export async function createMetric(req:Request,res:Response){
 const input=metricSchema.parse(req.body);
 const metric=await prisma.healthMetric.create({data:{...input,userId:req.user!.id}});
 res.status(201).json({metric});
}
export async function listMetrics(req:Request,res:Response){
 const data=await prisma.healthMetric.findMany({where:{userId:req.user!.id},orderBy:{recordedAt:'desc'},take:60});
 res.json({data,averages:{weightKg:average(data.map(m=>m.weightKg)),sleepHours:average(data.map(m=>m.sleepHours)),steps:average(data.map(m=>m.steps)),heartRateBpm:average(data.map(m=>m.heartRateBpm))}});
}
