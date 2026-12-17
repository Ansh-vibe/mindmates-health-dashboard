import Link from 'next/link';
export default function NotFound(){return(<main className="mx-auto max-w-md px-4 py-20 text-center">
 <h1 className="text-4xl font-bold">Page not found</h1><p className="mt-3 text-muted">This page does not exist.</p>
 <Link href="/" className="btn mt-6">Go home</Link></main>);}
