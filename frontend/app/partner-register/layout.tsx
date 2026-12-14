import type { Metadata } from 'next';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.hoteltravelmitra.com';

export const metadata: Metadata = {
  title: 'List Your Hotel, Resort or Banquet Hall | Partner Registration — Hotel Travel Mitra',
  description:
    'Register your hotel, boutique resort, villa, or wedding banquet venue on Hotel Travel Mitra with OTP verification and full room, venue & package management.',
  alternates: { canonical: `${siteUrl}/partner-register` },
};

export default function PartnerRegisterLayout({ children }: { children: React.ReactNode }) {
  return children;
}
