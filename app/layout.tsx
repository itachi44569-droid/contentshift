import type { Metadata } from 'next';
import { Space_Grotesk, Inter } from 'next/font/google';
import './globals.css';

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-space-grotesk',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'ContentShift — AI Content Repurposing Tool',
  description:
    'Paste any long-form content. Get platform-optimized posts for Instagram, TikTok, Twitter/X, LinkedIn, and Email instantly — powered by Claude AI.',
  openGraph: {
    title: 'ContentShift — AI Content Repurposing Tool',
    description: 'Transform your content into platform-ready posts in seconds.',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${spaceGrotesk.variable} ${inter.variable}`}>
      <body className="antialiased">{children}</body>
    </html>
  );
}
