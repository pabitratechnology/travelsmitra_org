import type { Metadata } from 'next';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.hoteltravelmitra.com';

export const metadata: Metadata = {
  title: 'Terms & Conditions',
  description:
    'Official Hotel Travel Mitra terms of service for hotel reservations, destination wedding quotations, banquet enquiries, and partner listings.',
  alternates: { canonical: `${siteUrl}/terms` },
};

export default function TermsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
