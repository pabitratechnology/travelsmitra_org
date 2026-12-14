import type { Metadata } from 'next';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.hoteltravelmitra.com';

export const metadata: Metadata = {
  title: 'Wedding Planners, Decorators & Event Vendors | Hotel Travel Mitra',
  description:
    'Connect with verified wedding planners, floral decorators, caterers, photographers, and entertainment teams across Odisha and Pan-India destinations.',
  alternates: { canonical: `${siteUrl}/vendors` },
};

export default function VendorsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
