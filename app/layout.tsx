import type { Metadata, Viewport } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import { CyberCursor } from '@/components/CyberCursor';
import './globals.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const viewport: Viewport = {
  themeColor: '#060608',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  metadataBase: new URL('https://web-portfolio-nu-five.vercel.app'),
  title: 'Sinjini Ghosh | Frontend Developer & Graphic Designer',
  description:
    'Portfolio of Sinjini Ghosh (Dr-Ghost7). Final year B.Tech CSE student crafting web applications with React 19, Next.js 16, 3D WebGL, alongside graphic design in Canva and digital illustration.',
  openGraph: {
    title: 'Sinjini Ghosh | Frontend Developer & Graphic Designer',
    description:
      'Final year B.Tech CSE student building responsive web applications with React 19, Next.js 16, 3D WebGL, alongside graphic design in Canva and digital illustration.',
    siteName: 'Sinjini Ghosh Portfolio',
    images: [
      {
        url: '/og-image.svg',
        width: 1200,
        height: 630,
        alt: 'Sinjini Ghosh Portfolio Social Preview',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Sinjini Ghosh | Portfolio',
    description:
      'Frontend Development with React.js, Next.js, JavaScript, and Graphic Design.',
    images: ['/og-image.svg'],
  },
  keywords: [
    'Frontend Developer',
    'React.js',
    'Next.js',
    'JavaScript',
    'Graphic Designer',
    'Canva',
    'Sinjini Ghosh',
    'Dr-Ghost7',
    'Portfolio',
  ],
  authors: [{ name: 'Sinjini Ghosh', url: 'https://github.com/Dr-Ghost7' }],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} dark`}>
      <body className="min-h-screen bg-[#060608] text-[#f5f6fa] font-mono selection:bg-[#fcee0a] selection:text-black">
        {/* Subtle Scanlines overlay */}
        <div className="fixed inset-0 pointer-events-none z-50 scanline-overlay opacity-30" />
        {/* Custom Cyberpunk Tactical Reticle Cursor */}
        <CyberCursor />
        {children}
      </body>
    </html>
  );
}
