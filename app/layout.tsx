import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import "./globals.css";

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Fakhare Arjumand | Lead Architect & Full Stack Developer',
  description: 'The digital portfolio of Fakhare Arjumand. Engineering scalable backends, pristine logic, and premium geometric interfaces across mobile and web architectures.',
  keywords: [
    // Core Identity
    'Fakhare Arjumand', 
    'Fakhar Arjumand',
    'Fakhar',
    'Fakhare',
    
    // Brand & Portfolio
    'Arjumand Labs',  
    'Arjumand Labs CEO',
    'Arjumand Labs Founder',
    'Arjumand Labs Lead Architect',
    'Fakhare Arjumand Portfolio',
    'Fakhare Arjumand Website',
    
    // Tech Stack & Role
    'Full Stack Developer', 
    'Software Engineer', 
    'Mobile App Developer',
    'Flutter Developer',
    'Flutter & Firebase Architect', 
    'Next.js Developer', 
    'React TypeScript Developer',
    'UI/UX Designer', 
    
    // Niche & Education (Highly searchable)
    'Cloud Engineering',
    'APU Cloud Engineering',
    'Asia Pacific University Developer',
    'Kuala Lumpur Software Engineer',
    'Malaysia App Developer',
    'Custom Software Solutions'
  ],
  authors: [{ name: 'Fakhare Arjumand' }],
  creator: 'Fakhare Arjumand',
  openGraph: {
    title: 'Fakhare Arjumand | Arjumand Labs',
    description: 'Engineering scalable backends and premium geometric interfaces.',
    url: 'https://ceo.arjumandlabs.com', // ⚠️ UPDATE THIS WHEN YOU BUY YOUR DOMAIN
    siteName: 'Fakhare Arjumand Portfolio',
    images: [
      {
        url: '/profile.jpg', // Ensure this file exists in your /public folder!
        width: 1200,
        height: 630,
        alt: 'Fakhare Arjumand - Arjumand Labs',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Fakhare Arjumand | Lead Architect',
    description: 'Engineering scalable backends and premium geometric interfaces.',
    images: ['/profile.jpg'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>{children}</body>
    </html>
  );
}