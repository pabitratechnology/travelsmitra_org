import type { Metadata } from 'next';
import { Sora, DM_Sans } from 'next/font/google';
import '@/styles/globals.css';
import { QueryProvider } from '@/components/QueryProvider';
import { AppChrome } from '@/components/AppChrome';

const cormorant = Sora({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-cormorant',
  display: 'swap',
});

const jakarta = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jakarta',
  display: 'swap',
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.hoteltravelmitra.com';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Hotel Travel Mitra | Luxury Hotel Booking & Destination Weddings in Odisha & India',
    template: '%s | Hotel Travel Mitra',
  },
  description:
    'Discover curated luxury hotels, beachfront resorts in Puri, heritage stays in Bhubaneswar, banquet halls, and destination wedding venues across Odisha and India.',
  keywords: [
    'best hotels in Odisha',
    'luxury resorts in Puri',
    'hotels in Bhubaneswar',
    'destination wedding venues in Odisha',
    'wedding resorts in Puri',
    'banquet halls in Bhubaneswar',
    'corporate event venues in Odisha',
    'MICE conference halls Bhubaneswar',
    'wedding resorts in India',
    'Hotel Travel Mitra',
    'Hotel Travel Mitra',
  ],
  authors: [{ name: 'Hotel Travel Mitra Hospitality' }],
  category: 'travel',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-snippet': -1,
      'max-image-preview': 'large',
      'max-video-preview': -1,
    },
  },
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: siteUrl,
    siteName: 'Hotel Travel Mitra',
    title: 'Hotel Travel Mitra | Luxury Hotels, Resorts & Destination Weddings',
    description:
      'Enquiry-led concierge booking for luxury hotels, resorts, banquet halls, corporate events (MICE), and destination weddings across Odisha and India.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Hotel Travel Mitra | Hotels & Destination Weddings',
    description:
      'Curated hotels, beachfront resorts, banquet halls & destination wedding venues across Odisha and India.',
  },
  alternates: {
    canonical: siteUrl,
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${cormorant.variable} ${jakarta.variable}`}>
      <body className="min-h-screen flex flex-col">
        <QueryProvider>
          <AppChrome>{children}</AppChrome>
        </QueryProvider>
      </body>
    </html>
  );
}
