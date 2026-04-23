import type { Metadata, Viewport } from 'next';
import './globals.css';
import Providers from '@/components/Providers';
import Layout from '@/components/Layout';
import Script from 'next/script';

export const metadata: Metadata = {
  title: 'resortss.in | Discover & Book Premium Resorts Anywhere',
  description: 'Find your next luxury getaway on resortss.in. Choose from handpicked resorts, homestays, and unique stays around the world.',
  keywords: 'resorts, resort booking, luxury travel, vacation rentals, hotels, resortss.in',
  openGraph: {
    title: 'resortss.in | Discover & Book Premium Resorts Anywhere',
    description: 'Find your next luxury getaway on resortss.in. Premium resorts, homestays and unique stays.',
    images: ['/og-image.jpg'], // Should be added to public/ later
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'resortss.in',
  },
  formatDetection: {
    telephone: false,
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
  themeColor: '#ffffff',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
      </head>
      <body>
        <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="beforeInteractive" />
        <Providers>
          <Layout>{children}</Layout>
        </Providers>
      </body>
    </html>
  );
}
