import type { Metadata } from 'next';
import {Header,Footer} from '@/components/site';
import { MotionSystem } from '@/components/motion-system';
import './globals.css';
import './stories.css';
import './refine.css';
export const metadata:Metadata={title:{default:'Cogriss — Digital products from idea to scale',template:'%s | Cogriss'},description:'Cogriss connects product design, web and mobile development, AI, cloud and QA to build digital products from idea to scale.',icons:{icon:'/favicon.svg'}};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en" suppressHydrationWarning><body suppressHydrationWarning><a href="#content" className="skip-link">Skip to content</a><Header/><div id="content">{children}</div><Footer/><MotionSystem/></body></html>}
