import { SectionHeading } from '@/components/SectionHeading';

export default function PrivacyPage() {
  return (
    <div className="container-luxury py-14 lg:py-20 max-w-4xl space-y-8">
      <SectionHeading eyebrow="Legal" title="Privacy Policy" />
      <div className="bg-white border border-ivory-deep rounded-sm p-8 space-y-4 text-sm text-charcoal leading-relaxed">
        <p>Hotel Travel Mitra collects only the contact, travel, and business verification details necessary to process hotel enquiries, destination wedding proposals, partner onboarding, and confirmed reservations.</p>
        <p>Passwords and email OTP verification codes are strictly hashed prior to storage. We never sell personal customer or partner data to unauthorized third parties.</p>
        <p>For data access or deletion requests, contact concierge@hoteltravelmitra.com.</p>
      </div>
    </div>
  );
}
