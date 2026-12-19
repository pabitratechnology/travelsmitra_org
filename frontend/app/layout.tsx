import type { Metadata } from 'next';
import Script from 'next/script';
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

const SITE_SCHEMA = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': ['Organization', 'TravelAgency'],
      '@id': `${siteUrl}/#organization`,
      name: 'Hotel Travel Mitra',
      alternateName: ['HotelTravelMitra', 'Travel Mitra', 'Travels Mitra'],
      url: siteUrl,
      logo: `${siteUrl}/images/logo-travel-mitra.jpg`,
      image: `${siteUrl}/images/hero-resort.jpg`,
      description:
        'Pan-India & Odisha hospitality concierge for luxury hotel bookings, beachfront resorts, heritage palaces, banquet halls, corporate MICE, and destination weddings.',
      email: 'hoteltravelmitra@gmail.com',
      telephone: '+91-8926256472',
      areaServed: [
        { '@type': 'Country', name: 'India' },
        { '@type': 'State', name: 'Odisha' },
        'Puri',
        'Bhubaneswar',
        'Konark',
        'Chilika',
        'Gopalpur',
        'Cuttack',
        'Goa',
        'Udaipur',
        'Jaipur',
        'Mumbai',
        'New Delhi',
        'Bengaluru',
        'Hyderabad',
        'Kolkata',
        'Chennai',
        'Kochi',
        'Munnar',
        'Ooty',
        'Shimla',
        'Rishikesh',
        'Varanasi',
      ],
      contactPoint: [
        {
          '@type': 'ContactPoint',
          contactType: 'customer support',
          telephone: '+91-8926256472',
          email: 'hoteltravelmitra@gmail.com',
          availableLanguage: ['English', 'Hindi', 'Odia'],
        },
        {
          '@type': 'ContactPoint',
          contactType: 'sales',
          telephone: '+91-8339015475',
          email: 'hoteltravelmitra@gmail.com',
          availableLanguage: ['English', 'Hindi', 'Odia'],
        },
      ],
    },
    {
      '@type': 'WebSite',
      '@id': `${siteUrl}/#website`,
      url: siteUrl,
      name: 'Hotel Travel Mitra',
      publisher: { '@id': `${siteUrl}/#organization` },
      potentialAction: {
        '@type': 'SearchAction',
        target: `${siteUrl}/hotels?search={search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
    },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  manifest: '/manifest.webmanifest',
  title: {
    default: 'Hotel Travel Mitra | Luxury Hotel Booking & Destination Weddings Across India & Odisha',
    template: '%s | Hotel Travel Mitra',
  },
  description:
    'Book verified luxury hotels, beachfront resorts, heritage palaces, banquet halls, and destination wedding venues across India and Odisha with zero hidden fees.',
  keywords: [
    'Hotel Travel Mitra',
    'hotels near me',
    'hotel booking India',
    'online room booking',
    'best hotel deals today',
    'luxury hotels in India',
    'best hotels in Odisha',
    'cheap hotels in Bhubaneswar',
    'luxury resorts in Puri',
    'best couple friendly hotels in Puri',
    'budget resorts in Puri near sea beach',
    '5 star hotels near Bhubaneswar airport',
    'hotels in Bhubaneswar',
    'marriage mandap in Bhubaneswar',
    'destination wedding venues in India',
    'destination wedding venues in Odisha',
    'wedding resorts in Puri',
    'wedding resorts in Goa',
    'resorts in Udaipur for wedding',
    'banquet halls near me',
    'conference hall booking in Bhubaneswar',
    'honeymoon resorts in Odisha',
    'weekend getaway resorts near Bhubaneswar',
    'family resorts in Chilika',
    'NRI destination wedding India',
    'Hotel Travel Mitra contact number',
  ],
  authors: [{ name: 'Hotel Travel Mitra Hospitality' }],
  creator: 'Hotel Travel Mitra',
  publisher: 'Hotel Travel Mitra',
  category: 'travel',
  verification: {
    google: 'IcylKRwZkoupUvXb9qDmUpdsDSGsudLRB1awNMuCe-U',
  },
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
    title: 'Hotel Travel Mitra | Luxury Hotels, Resorts & Destination Weddings Across India',
    description:
      'Enquiry-led concierge booking for luxury hotels, resorts, banquet halls, corporate events (MICE), and destination weddings across India, Odisha & NRI celebrations.',
    images: [
      {
        url: `${siteUrl}/images/hero-resort.jpg`,
        width: 1200,
        height: 630,
        alt: 'Hotel Travel Mitra Luxury Resorts & Destination Weddings',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Hotel Travel Mitra | Hotels & Destination Weddings Across India',
    description:
      'Curated hotels, beachfront resorts, banquet halls & destination wedding venues across India and Odisha.',
    images: [`${siteUrl}/images/hero-resort.jpg`],
  },
  alternates: {
    canonical: siteUrl,
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${cormorant.variable} ${jakarta.variable}`}>
      <head>
        <link rel="preload" as="image" href="/images/hero-resort.jpg" fetchPriority="high" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(SITE_SCHEMA) }}
        />
      </head>
      <body className="min-h-screen flex flex-col">
        {/* Google Tag Manager (noscript) */}
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-TR9J7WSF"
            height="0"
            width="0"
            style={{ display: 'none', visibility: 'hidden' }}
          />
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-MQQNDR8N"
            height="0"
            width="0"
            style={{ display: 'none', visibility: 'hidden' }}
          />
        </noscript>

        {/* Google Tag Manager & dataLayer */}
        <Script
          id="gtm-tr9j7wsf"
          src="https://www.googletagmanager.com/gtm.js?id=GTM-TR9J7WSF"
          strategy="lazyOnload"
        />
        <Script
          id="gtm-mqqndrn8"
          src="https://www.googletagmanager.com/gtm.js?id=GTM-MQQNDR8N"
          strategy="lazyOnload"
        />
        <Script id="gtag-datalayer-init" strategy="lazyOnload">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
          `}
        </Script>

        {/* Microsoft Clarity */}
        <Script id="ms-clarity-zsysr2ta61" strategy="lazyOnload">
          {`
            (function(c,l,a,r,i,t,y){
                c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
                t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
                y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
            })(window, document, "clarity", "script", "zsysr2ta61");
          `}
        </Script>

        <QueryProvider>
          <AppChrome>{children}</AppChrome>
        </QueryProvider>
      </body>
    </html>
  );
}
