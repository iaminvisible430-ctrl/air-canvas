import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = { title: 'AirCanvas — Creative workspace for humans and AI', description: 'Design visually. Create programmatically. Connect universally.' };
export default function RootLayout({children}:{children:React.ReactNode}) { return <html lang="en"><body>{children}</body></html>; }
