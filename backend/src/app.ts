import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import { getEnv } from './config/env.js';
import { errorHandler,notFoundHandler } from './middleware/error-handler.js';
import { apiRoutes,authRoutes,healthRoutes } from './routes/routes.js';
export function createApp(){
 const env=getEnv(); const app=express();
 app.set('trust proxy',env.NODE_ENV==='production'?1:false);
 app.use((helmet as unknown as ()=>express.RequestHandler)());
 app.use(cors({origin:env.CORS_ORIGINS,methods:['GET','POST','PATCH','PUT','DELETE'],allowedHeaders:['Content-Type','Authorization']}));
 app.use(express.json({limit:'16kb'}));
 app.use('/api',healthRoutes);
 app.use('/api/auth',rateLimit({windowMs:15*60*1000,limit:30,standardHeaders:'draft-8',legacyHeaders:false,handler:(_req,res)=>res.status(429).json({error:{code:'RATE_LIMITED',message:'Too many attempts. Try again later.'}})}),authRoutes);
 app.use('/api',apiRoutes);
 app.use(notFoundHandler); app.use(errorHandler);
 return app;
}
