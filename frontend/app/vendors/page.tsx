'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { MapPin, Sparkles } from 'lucide-react';
import { catalogService } from '@/services/catalog.service';
import { SectionHeading } from '@/components/SectionHeading';
import { VENDOR_CATEGORY_LABELS, formatInr } from '@/lib/utils';
import Link from 'next/link';

export default function VendorsPage() {
  const [category, setCategory] = useState('');

  const { data: plannersRes } = useQuery({
    queryKey: ['planners'],
    queryFn: () => catalogService.getWeddingPlanners(),
  });

  const { data: vendorsRes } = useQuery({
    queryKey: ['vendors', category],
    queryFn: () => catalogService.getVendors(category || undefined),
  });

  const planners = plannersRes?.data || [];
  const vendors = vendorsRes?.data || [];

  return (
    <div className="bg-[#FAF8F3]">
      <section className="relative bg-forest-dark text-white py-20 overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/luxury-suite.jpg"
          alt="Luxury hospitality suite"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-forest-dark/85 via-forest-dark/70 to-forest-dark/90" />
        <div className="container-luxury relative max-w-3xl">
          <p className="inline-block rounded-full bg-forest-dark/80 border border-gold/60 px-4 py-1 text-xs font-bold uppercase tracking-[0.22em] text-white mb-4">
            Wedding Atelier
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-medium">
            Trusted wedding planners &amp; event specialists.
          </h1>
          <p className="mt-3 text-sm sm:text-base text-ivory">
            Connect with experienced planners, decorators, caterers, photographers, and makeup artists across Odisha and India.
          </p>
        </div>
      </section>
      <div className="container-luxury py-14 lg:py-20 space-y-16">
      <section>
        <SectionHeading
          eyebrow="Featured Planners"
          title="End-to-end celebration architects."
          description="Experienced wedding curation, guest logistics, and vendor management across coastal and heritage venues."
        />

        {planners.length > 0 && (
          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {planners.map((p) => (
              <div key={p.id} className="card-luxury p-6 flex flex-col justify-between">
                <div>
                  <span className="badge-gold mb-3">{p.yearsExperience}+ Years Experience</span>
                  <h3 className="font-serif text-2xl text-forest">{p.name}</h3>
                  <p className="mt-1 text-xs text-muted flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-gold-dark" /> Based in {p.baseCity}
                  </p>
                  <p className="mt-3 text-sm text-charcoal leading-relaxed">{p.bio}</p>
                </div>
                <div className="mt-5 pt-4 border-t border-ivory-deep flex items-center justify-between">
                  <span className="font-serif text-xl text-forest font-semibold">
                    {formatInr(p.startingFeeInr)}
                  </span>
                  <Link href="/weddings" className="btn-outline py-2 px-4 text-xs">
                    Request Planner
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <SectionHeading eyebrow="Vendor Directory" title="Decor, catering, photo & more." />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="input-luxury sm:w-56"
          >
            <option value="">All Categories</option>
            {Object.entries(VENDOR_CATEGORY_LABELS).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
        </div>

        {vendors.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {vendors.map((v) => (
              <div key={v.id} className="card-luxury p-6 flex flex-col justify-between">
                <div>
                  <span className="badge-gold mb-3">{VENDOR_CATEGORY_LABELS[v.category] || v.category}</span>
                  <h3 className="font-serif text-2xl text-forest">{v.businessName}</h3>
                  <p className="mt-1 text-xs text-muted flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-gold-dark" /> {v.baseCity}, {v.state}
                  </p>
                  <p className="mt-3 text-sm text-charcoal">{v.description}</p>
                </div>
                <div className="mt-5 pt-4 border-t border-ivory-deep flex items-center justify-between">
                  <span className="font-serif text-xl text-forest font-semibold">{formatInr(v.startingPrice)}</span>
                  <Link href="/contact" className="btn-outline py-2 px-4 text-xs">Enquire</Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white border border-ivory-deep rounded-sm p-10 text-center">
            <Sparkles className="h-8 w-8 text-gold-dark mx-auto mb-3" />
            <p className="text-sm text-muted">
              No vendors listed for this filter yet. Connect the backend API or register as a vendor partner.
            </p>
            <Link href="/contact" className="btn-primary mt-4 text-xs">Contact Wedding Desk</Link>
          </div>
        )}
      </section>
      </div>
    </div>
  );
}
