import type { Metadata } from 'next';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.hoteltravelmitra.com';

export const metadata: Metadata = {
  title: 'Hotels & Resorts in India & Odisha | Book Online — Hotel Travel Mitra',
  description:
    'Browse 290+ verified 3-star, 4-star, and 5-star hotels, beachfront resorts, heritage stays, and boutique accommodations across Puri, Bhubaneswar, Konark, Chilika, Goa, Udaipur & Pan-India.',
  keywords: [
    'hotels in India',
    'best hotels in Odisha',
    'hotels in Bhubaneswar',
    'hotels in Puri',
    'luxury resorts in Puri',
    'beachfront hotels India',
    'online hotel booking India',
    'book hotels online',
    'Hotel Travel Mitra hotels',
  ],
  alternates: { canonical: `${siteUrl}/hotels` },
  openGraph: {
    title: 'Hotels & Resorts in India & Odisha | Hotel Travel Mitra',
    description: 'Verified luxury hotels, beach resorts, and boutique stays across India with live availability quotes.',
    url: `${siteUrl}/hotels`,
    type: 'website',
  },
};

export default function HotelsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
