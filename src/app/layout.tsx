import type { Metadata, Viewport } from 'next';
import { Manrope, Space_Grotesk, IBM_Plex_Mono } from 'next/font/google';
import type { ReactNode } from 'react';
import './globals.css';
import { assetPath } from '@/lib/config';
const manrope = Manrope({ subsets: ['latin'], variable: '--font-ui', display: 'swap' });
const space = Space_Grotesk({ subsets: ['latin'], variable: '--font-display', display: 'swap' });
const mono = IBM_Plex_Mono({ subsets: ['latin'], weight: ['400', '500'], variable: '--font-mono', display: 'swap' });
export const metadata: Metadata = { metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'), title: 'ORBITAL — Beyond Earth. Beyond Imagination.', description: 'Leave the known behind. An immersive 3D expedition through a mysterious living world. A fictional concept experience by VERTIGRADE.', applicationName: 'ORBITAL', openGraph: { title: 'ORBITAL — Beyond the known', description: 'A world is waiting. Follow the signal.', images: [assetPath('/images/orbital-arrival.jpg')] }, icons: { icon: assetPath('/icon.svg') } };
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#060e1b' };
export default function RootLayout({ children }: { children: ReactNode }) { return <html lang="en" className={`${manrope.variable} ${space.variable} ${mono.variable}`}><body>{children}</body></html>; }