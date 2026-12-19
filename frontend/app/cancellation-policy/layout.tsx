import type { Metadata } from 'next';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.hoteltravelmitra.com';

export const metadata: Metadata = {
  title: 'Cancellation & Refund Policy',
  description:
    'Transparent cancellation, date modification, and refund guidelines for Hotel Travel Mitra hotel bookings and wedding event blocks.',
  alternates: { canonical: `${siteUrl}/cancellation-policy` },
};

export default function CancellationLayout({ children }: { children: React.ReactNode }) {
  return children;
}
