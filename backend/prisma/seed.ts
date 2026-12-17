import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
const prisma=new PrismaClient();
async function upsertUser(email:string|undefined,password:string|undefined,name:string,role:'ADMIN'|'COUNSELLOR'|'USER'){
 if(!email||!password){console.log(`[seed] ${role} env not set; skipped`);return null;}
 if(password.length<10) throw new Error(`${role} password must be at least 10 characters`);
 return prisma.user.upsert({where:{email:email.toLowerCase()},update:{role,name,passwordHash:await bcrypt.hash(password,12)},create:{email:email.toLowerCase(),name,role,passwordHash:await bcrypt.hash(password,12)}});
}
async function main(){
 await upsertUser(process.env.ADMIN_EMAIL,process.env.ADMIN_PASSWORD,'MindMates Admin','ADMIN');
 const counsellor=await upsertUser(process.env.COUNSELLOR_EMAIL,process.env.COUNSELLOR_PASSWORD,'Your Well Wisher','COUNSELLOR');
 if(process.env.SEED_DEMO_DATA==='true'){
  // Demo data only, attached to a clearly-labelled demo user. Never real user data.
  const demo=await upsertUser(process.env.DEMO_EMAIL??'demo@mindmates.local',process.env.DEMO_PASSWORD??'demo-password-123','Demo User','USER');
  if(demo&&counsellor){
   const existing=await prisma.query.count({where:{userId:demo.id}});
   if(existing===0){
    await prisma.query.create({data:{userId:demo.id,title:'Feeling stressed before exams',category:'STRESS',message:'Demo query: I feel stressed and my sleep is disturbed.',status:'RESOLVED',replies:{create:{authorId:counsellor.id,message:'Demo reply: try a wind-down routine and tell us how this week goes.'}}}});
    await prisma.query.create({data:{userId:demo.id,title:'Sleep routine help',category:'SLEEP',message:'Demo query: I sleep very late and wake up tired.',status:'ONGOING'}});
    await prisma.query.create({data:{userId:demo.id,title:'Low mood some days',category:'MOOD',message:'Demo query: some days I feel low without a clear reason.',status:'PENDING'}});
   }
  }
 }
 console.log('[seed] done');
}
main().finally(()=>prisma.$disconnect());
