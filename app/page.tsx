import Link from 'next/link';
const services=[['Daily Check-In','Rate mood, sleep, stress and energy in under a minute and see your wellness score trend.'],['Counsellor Queries','Raise a query and follow replies and status — Pending, Ongoing, Successful — in one thread.'],['Health Metrics','Log weight, sleep hours, steps and heart rate, with simple averages over time.']];
const faqs=[['Is MindMates a medical service?','No. MindMates supports self-reflection and counsellor communication. It does not diagnose conditions or replace professional or emergency care.'],['Who can see my queries?','Only you and MindMates counsellors/admins. Other users cannot access your queries.'],['How is the wellness score calculated?','From your mood, sleep quality, energy and inverted stress ratings (each 1–10), scaled to 0–100. It is a reflection aid, not a diagnosis.']];
export default function Home(){return(<main>
 <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 md:grid-cols-2">
  <div><p className="font-semibold text-teal-700">Health Monitoring Dashboard</p>
   <h1 className="mt-3 text-4xl font-bold leading-tight md:text-5xl">Check in with your mind, every day.</h1>
   <p className="mt-4 text-muted">Track mood, sleep, stress and energy, raise queries to a counsellor, and watch your wellness trend — all in one calm dashboard.</p>
   <div className="mt-7 flex gap-3"><Link href="/register" className="btn">Register</Link><Link href="/login" className="btn btn-ghost">Log in</Link></div>
  </div>
  <div className="card p-6" aria-hidden>
   <p className="text-lg font-semibold">Hello, friend,</p><p className="text-muted">Queries</p>
   {[['Your Well Wisher','The query raised by you was took up by the MindMate, and was successfully resolved!','#22c55e','Successful'],['Helping Hands','The query you raised was took up by our MindMate, and is currently ongoing.','#eab308','Ongoing'],['Smily','Your query is still waiting to be took up by our MindMate.','#ef4444','Pending']].map(([n,m,c,s])=>(
    <div key={n} className="mt-4 rounded-2xl border border-line bg-mint p-4"><p className="font-semibold">{n}</p><p className="text-sm text-muted">{m}</p>
    <p className="mt-2 flex items-center gap-2 text-sm"><span className="h-2.5 w-2.5 rounded-full" style={{background:c}}/>{s}</p></div>))}
  </div>
 </section>
 <section id="services" className="mx-auto max-w-6xl px-4 py-10"><h2 className="text-2xl font-bold">Services</h2>
  <div className="mt-6 grid gap-5 md:grid-cols-3">{services.map(([t,d])=><div key={t} className="card p-6"><h3 className="font-semibold">{t}</h3><p className="mt-2 text-sm text-muted">{d}</p></div>)}</div></section>
 <section id="about" className="mx-auto max-w-6xl px-4 py-10"><h2 className="text-2xl font-bold">How it works</h2>
  <ol className="mt-6 grid gap-5 md:grid-cols-3">{['Register and complete a 1-minute questionnaire.','Raise a query whenever you need support.','Follow counsellor replies and your wellness trend.'].map((s,i)=><li key={s} className="card p-6"><span className="text-3xl font-bold text-teal-600">{i+1}</span><p className="mt-2 text-sm text-muted">{s}</p></li>)}</ol></section>
 <section className="mx-auto max-w-6xl px-4 py-10"><h2 className="text-2xl font-bold">FAQ</h2>
  <div className="mt-6 space-y-4">{faqs.map(([q,a])=><details key={q} className="card p-5"><summary className="cursor-pointer font-semibold">{q}</summary><p className="mt-2 text-sm text-muted">{a}</p></details>)}</div></section>
</main>);}
