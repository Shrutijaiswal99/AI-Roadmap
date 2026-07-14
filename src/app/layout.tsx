import type { Metadata } from 'next';
import { Outfit, Inter } from 'next/font/google';
import './globals.css';
import A11yWidget from '@/components/A11yWidget';
import Footer from '@/components/Footer';

const outfit = Outfit({
  subsets: ['latin'],
  variable: '--font-outfit',
  weight: ['300', '400', '500', '600', '700', '800'],
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  weight: ['300', '400', '500', '600', '700'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'NeuroPath AI | Adaptive AI Roadmap Tracker',
  description: 'An intelligent adaptive learning platform that generates tailored skill roadmaps, assesses knowledge gaps, and dynamically shifts your curriculum in real-time.',
  keywords: ['adaptive learning', 'AI curriculum creator', 'individualized education', 'special education pathing', 'neurodivergent edtech'],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${outfit.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-gray-950 text-gray-100 font-sans relative">
        {/* Glowing Background Overlays */}
        <div className="radial-bg-glow glow-primary"></div>
        <div className="radial-bg-glow glow-secondary"></div>
        <div className="grid-background-overlay"></div>

        {/* Floating Accessibility Control */}
        <A11yWidget />

        {/* Content Wrapper */}
        <div className="flex-1 flex flex-col relative z-10">
          {children}
        </div>
        
        <Footer />
      </body>
    </html>
  );
}
