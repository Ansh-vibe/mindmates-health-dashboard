import { describe,expect,it } from 'vitest';
import { average,canTransition,computeWellnessScore,scoreBand } from '../../src/services/wellness.js';
import { checkInSchema,metricSchema,querySchema,registerSchema } from '../../src/schemas/schemas.js';
describe('computeWellnessScore',()=>{
 it('best day scores 100',()=>expect(computeWellnessScore({mood:10,sleepQuality:10,stress:1,energy:10})).toBe(100));
 it('worst day scores 0',()=>expect(computeWellnessScore({mood:1,sleepQuality:1,stress:10,energy:1})).toBe(0));
 it('mid values score near 50',()=>{const s=computeWellnessScore({mood:5,sleepQuality:5,stress:6,energy:5});expect(s).toBeGreaterThan(40);expect(s).toBeLessThan(60);});
 it('higher stress lowers score',()=>expect(computeWellnessScore({mood:8,sleepQuality:8,stress:9,energy:8})).toBeLessThan(computeWellnessScore({mood:8,sleepQuality:8,stress:2,energy:8})));
 it('bands',()=>{expect(scoreBand(10)).toBe('low');expect(scoreBand(50)).toBe('moderate');expect(scoreBand(70)).toBe('good');expect(scoreBand(90)).toBe('great');});
});
describe('query status transitions',()=>{
 it('pending can go ongoing/resolved/closed',()=>{expect(canTransition('PENDING','ONGOING')).toBe(true);expect(canTransition('PENDING','RESOLVED')).toBe(true);expect(canTransition('PENDING','CLOSED')).toBe(true);});
 it('closed is terminal',()=>{expect(canTransition('CLOSED','ONGOING')).toBe(false);expect(canTransition('CLOSED','PENDING')).toBe(false);});
 it('resolved can reopen to ongoing',()=>expect(canTransition('RESOLVED','ONGOING')).toBe(true));
});
describe('validation',()=>{
 it('register strips role self-assign',()=>{const v=registerSchema.parse({name:'Asha',email:'A@B.com',password:'password123',role:'ADMIN'});expect(v).not.toHaveProperty('role');expect(v.email).toBe('a@b.com');});
 it('check-in scales bounded 1-10',()=>{expect(()=>checkInSchema.parse({mood:11,sleepQuality:5,stress:5,energy:5})).toThrow();expect(()=>checkInSchema.parse({mood:0,sleepQuality:5,stress:5,energy:5})).toThrow();});
 it('query needs title/category/message',()=>expect(()=>querySchema.parse({title:'Hi',category:'STRESS',message:'x'})).toThrow());
 it('metric needs at least one value and sane ranges',()=>{expect(()=>metricSchema.parse({})).toThrow();expect(()=>metricSchema.parse({heartRateBpm:500})).toThrow();expect(metricSchema.parse({steps:8000}).steps).toBe(8000);});
 it('average ignores nulls',()=>{expect(average([2,null,4,undefined])).toBe(3);expect(average([])).toBeNull();});
});
