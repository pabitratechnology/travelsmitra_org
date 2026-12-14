import type { Metadata } from 'next';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.hoteltravelmitra.com';

export const metadata: Metadata = {
  title: 'Contact Hospitality Concierge & Partner Support | Hotel Travel Mitra',
  description:
    'Reach the Hotel Travel Mitra guest concierge or partner support desk for custom hotel quotes, wedding room blocks, corporate MICE bookings, and property onboarding.',
  alternates: { canonical: `${siteUrl}/contact` },
};

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children;
}
