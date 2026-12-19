import type { Metadata } from 'next';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.hoteltravelmitra.com';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description:
    'Read the Hotel Travel Mitra privacy policy covering guest enquiry data protection, partner verification records, and booking confidentiality.',
  alternates: { canonical: `${siteUrl}/privacy` },
};

export default function PrivacyLayout({ children }: { children: React.ReactNode }) {
  return children;
}
