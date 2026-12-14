import type { Metadata } from 'next';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.hoteltravelmitra.com';

export const metadata: Metadata = {
  title: 'Destination Weddings & Luxury Wedding Resorts in India & Odisha | Hotel Travel Mitra',
  description:
    'Discover beachfront wedding resorts in Puri, heritage palace venues in Udaipur & Goa, banquet halls, mandaps, per-plate catering, and multi-day wedding packages across India.',
  keywords: [
    'destination wedding venues in India',
    'destination wedding venues in Odisha',
    'wedding resorts in Puri',
    'wedding hotels in Bhubaneswar',
    'beach destination wedding India',
    'luxury wedding venues India',
    'wedding venue price per plate',
  ],
  alternates: { canonical: `${siteUrl}/weddings` },
  openGraph: {
    title: 'Destination Weddings & Luxury Venues | Hotel Travel Mitra',
    description: 'Curated wedding resorts, beach lawns, banquet halls & all-inclusive packages across India.',
    url: `${siteUrl}/weddings`,
    type: 'website',
  },
};

export default function WeddingsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
