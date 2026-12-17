import type { Metadata } from 'next';
import { Poppins } from 'next/font/google';
import { Footer,Header } from '@/components/chrome';
import './globals.css';
const poppins=Poppins({subsets:['latin'],weight:['400','500','600','700'],variable:'--font-poppins'});
export const metadata:Metadata={title:'MindMates — Health Monitoring Dashboard',description:'Check in with your mind, track wellness, and talk to a counsellor.'};
export default function RootLayout({children}:{children:React.ReactNode}){
 return(<html lang="en" className={poppins.variable}><body><Header/>{children}<Footer/></body></html>);
}
