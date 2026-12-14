import { SectionHeading } from '@/components/SectionHeading';

export default function TermsPage() {
  return (
    <div className="container-luxury py-14 lg:py-20 max-w-4xl space-y-8">
      <SectionHeading eyebrow="Legal" title="Terms & Conditions" />
      <div className="bg-white border border-ivory-deep rounded-sm p-8 space-y-4 text-sm text-charcoal leading-relaxed">
        <p>All room rates and wedding package estimates displayed on Hotel Travel Mitra are indicative until verified by the partnered property and issued in a formal written quotation.</p>
        <p>A booking is deemed confirmed only upon receipt of written confirmation from Hotel Travel Mitra and verified payment of the required advance or full tariff.</p>
        <p>Hotel partners remain responsible for accurate property information, licensing, and honoring confirmed guest reservations.</p>
      </div>
    </div>
  );
}
