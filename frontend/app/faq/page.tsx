import type { Metadata } from 'next';
import { SectionHeading } from '@/components/SectionHeading';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.hoteltravelmitra.com';

export const metadata: Metadata = {
  title: 'Frequently Asked Questions | Hotel Booking & Weddings — Hotel Travel Mitra',
  description:
    'Answers to common questions about Hotel Travel Mitra enquiry-led hotel reservations, wedding room blocks, GST invoicing, and partner registration.',
  alternates: { canonical: `${siteUrl}/faq` },
};

const FAQS = [
  {
    q: 'Is my room confirmed immediately after submitting an enquiry?',
    a: 'No. Hotel Travel Mitra operates an enquiry-led confirmation process. Our team verifies real-time room availability directly with the hotel, prepares a clear quotation, and confirms your booking only after approval and payment.',
  },
  {
    q: 'Can you negotiate group or destination wedding room-block rates?',
    a: 'Yes. For group bookings, corporate stays, and destination weddings, our hospitality desk negotiates custom tariffs and room-block terms directly with partnered resorts.',
  },
  {
    q: 'How do hotel partners register on Hotel Travel Mitra?',
    a: 'Hotels and resorts submit their business details via the Partner Registration page, verify their email with a secure 6-digit OTP, and undergo administrative review before properties go live publicly.',
  },
  {
    q: 'Do you cover destinations outside Odisha?',
    a: 'Odisha (Puri, Bhubaneswar, Konark, Chilika, Gopalpur) is our primary launch market, and our platform supports pan-India destinations including Goa, Udaipur, Jaipur, and Kerala.',
  },
];

export default function FaqPage() {
  return (
    <div className="container-luxury py-14 lg:py-20 max-w-4xl space-y-10">
      <SectionHeading eyebrow="Help Centre" title="Frequently Asked Questions" />
      <div className="space-y-4">
        {FAQS.map((item) => (
          <div key={item.q} className="bg-white border border-ivory-deep rounded-sm p-6">
            <h2 className="font-serif text-2xl text-forest">{item.q}</h2>
            <p className="mt-2.5 text-sm text-charcoal leading-relaxed">{item.a}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
