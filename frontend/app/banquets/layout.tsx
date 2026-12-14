import type { Metadata } from 'next';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.hoteltravelmitra.com';

export const metadata: Metadata = {
  title: 'Banquet Halls & Corporate MICE Venues in India & Odisha | Hotel Travel Mitra',
  description:
    'Book AC banquet halls, marriage halls, conference rooms, and corporate event venues with accommodation, catering, and GST invoicing in Bhubaneswar, Puri & across India.',
  keywords: [
    'banquet halls in Bhubaneswar',
    'banquet halls in Puri',
    'wedding banquet halls Odisha',
    'corporate event venues India',
    'conference halls Bhubaneswar',
    'MICE venues India',
  ],
  alternates: { canonical: `${siteUrl}/banquets` },
  openGraph: {
    title: 'Banquet Halls & Corporate Event Venues | Hotel Travel Mitra',
    description: 'Verified indoor banquet halls, lawns, and corporate MICE spaces across India.',
    url: `${siteUrl}/banquets`,
    type: 'website',
  },
};

export default function BanquetsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
