'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2, ShieldCheck } from 'lucide-react';
import { enquiryService } from '@/services/catalog.service';

const schema = z.object({
  contactName: z.string().min(2, 'Please enter your full name'),
  contactEmail: z.string().email('Enter a valid email address'),
  contactPhone: z.string().min(8, 'Enter a valid mobile number'),
  checkInDate: z.string().min(1, 'Select check-in date'),
  checkOutDate: z.string().min(1, 'Select check-out date'),
  adults: z.coerce.number().min(1).max(30),
  children: z.coerce.number().min(0).max(20).optional(),
  roomsRequested: z.coerce.number().min(1).max(50),
  specialRequirements: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

interface HotelEnquiryFormProps {
  hotelId?: string;
  hotelName?: string;
  destinationText?: string;
}

export function HotelEnquiryForm({ hotelId, hotelName, destinationText }: HotelEnquiryFormProps) {
  const [referenceCode, setReferenceCode] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { adults: 2, children: 0, roomsRequested: 1 },
  });

  const onSubmit = async (values: FormValues) => {
    setServerError(null);
    try {
      const res = await enquiryService.submitHotelEnquiry({
        ...values,
        hotelId,
        destinationText: destinationText || hotelName,
      });
      setReferenceCode(res.data.referenceCode);
      reset();
    } catch (err) {
      setServerError((err as Error).message || 'Could not submit enquiry. Please try again.');
    }
  };

  if (referenceCode) {
    return (
      <div className="bg-ivory border border-gold/50 rounded-sm p-6 text-center space-y-3">
        <CheckCircle2 className="h-10 w-10 text-forest mx-auto" />
        <h4 className="font-serif text-2xl text-forest">Enquiry Received</h4>
        <p className="text-sm text-charcoal">
          Reference ID: <strong className="font-mono text-forest">{referenceCode}</strong>
        </p>
        <p className="text-xs text-muted leading-relaxed">
          Our hospitality desk is verifying live availability and preparing your tailored quotation. No booking is confirmed until approved in writing.
        </p>
        <button
          type="button"
          onClick={() => setReferenceCode(null)}
          className="btn-outline py-2 px-4 text-xs mt-2"
        >
          Submit Another Enquiry
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {hotelName && (
        <div className="pb-3 border-b border-ivory-deep">
          <p className="text-[11px] uppercase tracking-widest text-gold-dark font-semibold">
            Enquiry-Led Reservation
          </p>
          <p className="font-serif text-xl text-forest">{hotelName}</p>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label-luxury">Check-In</label>
          <input type="date" {...register('checkInDate')} className="input-luxury" />
          {errors.checkInDate && <p className="text-xs text-red-700 mt-1">{errors.checkInDate.message}</p>}
        </div>
        <div>
          <label className="label-luxury">Check-Out</label>
          <input type="date" {...register('checkOutDate')} className="input-luxury" />
          {errors.checkOutDate && <p className="text-xs text-red-700 mt-1">{errors.checkOutDate.message}</p>}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2.5">
        <div>
          <label className="label-luxury">Adults</label>
          <input type="number" min={1} {...register('adults')} className="input-luxury" />
        </div>
        <div>
          <label className="label-luxury">Children</label>
          <input type="number" min={0} {...register('children')} className="input-luxury" />
        </div>
        <div>
          <label className="label-luxury">Rooms</label>
          <input type="number" min={1} {...register('roomsRequested')} className="input-luxury" />
        </div>
      </div>

      <div>
        <label className="label-luxury">Full Name</label>
        <input type="text" placeholder="Your full name" {...register('contactName')} className="input-luxury" />
        {errors.contactName && <p className="text-xs text-red-700 mt-1">{errors.contactName.message}</p>}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="label-luxury">Email</label>
          <input type="email" placeholder="you@example.com" {...register('contactEmail')} className="input-luxury" />
          {errors.contactEmail && <p className="text-xs text-red-700 mt-1">{errors.contactEmail.message}</p>}
        </div>
        <div>
          <label className="label-luxury">Mobile Number</label>
          <input type="tel" placeholder="+91 98XXXXXXXX" {...register('contactPhone')} className="input-luxury" />
          {errors.contactPhone && <p className="text-xs text-red-700 mt-1">{errors.contactPhone.message}</p>}
        </div>
      </div>

      <div>
        <label className="label-luxury">Special Requirements (Optional)</label>
        <textarea
          rows={2}
          placeholder="Room view preference, early check-in, corporate GST billing..."
          {...register('specialRequirements')}
          className="input-luxury"
        />
      </div>

      {serverError && (
        <div className="rounded-sm bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-800">
          {serverError}
        </div>
      )}

      <button type="submit" disabled={isSubmitting} className="btn-primary w-full">
        {isSubmitting ? 'Submitting Enquiry...' : 'Request Availability & Quotation'}
      </button>

      <p className="flex items-start gap-2 text-[11px] text-muted leading-relaxed">
        <ShieldCheck className="h-4 w-4 text-forest shrink-0 mt-0.5" />
        We verify real-time availability directly with the property before issuing your quotation. No charge is made upon enquiry.
      </p>
    </form>
  );
}
