import { SectionHeading } from '@/components/SectionHeading';

export default function CancellationPolicyPage() {
  return (
    <div className="container-luxury py-14 lg:py-20 max-w-4xl space-y-8">
      <SectionHeading eyebrow="Legal" title="Cancellation & Refund Policy" />
      <div className="bg-white border border-ivory-deep rounded-sm p-8 space-y-4 text-sm text-charcoal leading-relaxed">
        <p>Cancellation windows and refund eligibility depend on the individual hotel or wedding venue policy stated on your written quotation and booking confirmation.</p>
        <p>No charges are collected at the enquiry stage. Refunds for eligible cancelled bookings are processed back to the original payment method after partner reconciliation.</p>
        <p>Peak festive dates, long weekends, and destination wedding room blocks may carry non-refundable deposit terms disclosed before payment.</p>
      </div>
    </div>
  );
}
