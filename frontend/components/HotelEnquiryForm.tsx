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

interface SelectedRoomOption {
  id: string;
  name: string;
  category: string;
  weekdayPrice: number;
  weekendPrice: number;
}

interface HotelEnquiryFormProps {
  hotelId?: string;
  hotelName?: string;
  destinationText?: string;
  selectedRoom?: SelectedRoomOption | null;
  onClearRoom?: () => void;
}

export function HotelEnquiryForm({
  hotelId,
  hotelName,
  destinationText,
  selectedRoom,
  onClearRoom,
}: HotelEnquiryFormProps) {
  const [referenceCode, setReferenceCode] = useState<string | null>(null);
  const [acceptedSummary, setAcceptedSummary] = useState<{
    contactName: string;
    contactEmail: string;
    checkInDate: string;
    checkOutDate: string;
    adults: number;
    roomsRequested: number;
  } | null>(null);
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
      const roomLine = selectedRoom
        ? `Selected Room: ${selectedRoom.name} (${selectedRoom.category} · Weekday ₹${selectedRoom.weekdayPrice.toLocaleString('en-IN')}/night)`
        : '';
      const combinedReq = [roomLine, values.specialRequirements?.trim()].filter(Boolean).join('\n');
      const res = await enquiryService.submitHotelEnquiry({
        ...values,
        specialRequirements: combinedReq || undefined,
        hotelId,
        destinationText: destinationText || hotelName,
      });
      setReferenceCode(res.data.referenceCode);
      setAcceptedSummary({
        contactName: values.contactName,
        contactEmail: values.contactEmail,
        checkInDate: values.checkInDate,
        checkOutDate: values.checkOutDate,
        adults: values.adults,
        roomsRequested: values.roomsRequested,
      });
      reset();
    } catch (err) {
      setServerError((err as Error).message || 'Could not submit enquiry. Please try again.');
    }
  };

  if (referenceCode) {
    return (
      <div className="bg-ivory border border-gold/60 rounded-xl p-6 space-y-4 shadow-sm">
        <div className="text-center space-y-2">
          <div className="h-12 w-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
            <CheckCircle2 className="h-7 w-7" />
          </div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-emerald-700">
            Booking Enquiry Accepted
          </p>
          <h4 className="font-serif text-2xl text-forest">Request Confirmed &amp; Logged</h4>
          <p className="text-sm text-charcoal">
            Reference ID: <strong className="font-mono text-forest">{referenceCode}</strong>
          </p>
        </div>

        {acceptedSummary && (
          <div className="rounded-lg bg-white border border-ivory-deep p-3.5 text-xs space-y-1.5 text-charcoal">
            <div className="flex justify-between">
              <span className="text-muted">Guest:</span>
              <span className="font-bold text-forest">{acceptedSummary.contactName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted">Property:</span>
              <span className="font-bold text-forest">{hotelName || destinationText || 'Selected Stay'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted">Dates:</span>
              <span className="font-semibold">{acceptedSummary.checkInDate} → {acceptedSummary.checkOutDate}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted">Occupancy:</span>
              <span className="font-semibold">{acceptedSummary.adults} Guests · {acceptedSummary.roomsRequested} Room(s)</span>
            </div>
          </div>
        )}

        <p className="text-xs text-muted leading-relaxed text-center">
          A copy has been emailed to <strong>{acceptedSummary?.contactEmail || 'your inbox'}</strong> and our booking desk (<strong>hoteltravelmitra@gmail.com</strong>). For urgent confirmation, call{' '}
          <a href="tel:+918926256472" className="font-bold text-forest hover:underline">+91 89262 56472</a> or{' '}
          <a href="tel:+918339015475" className="font-bold text-forest hover:underline">+91 83390 15475</a>.
        </p>

        <button
          type="button"
          onClick={() => {
            setReferenceCode(null);
            setAcceptedSummary(null);
          }}
          className="btn-gold w-full py-2.5 text-xs font-bold uppercase tracking-wider"
        >
          Accept &amp; Submit Another Enquiry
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

      {selectedRoom && (
        <div className="rounded-lg border border-[#006CE4]/30 bg-[#EFF6FF] px-3 py-2 flex items-center justify-between gap-2 text-xs">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#006CE4]">
              Selected Room Category
            </p>
            <p className="font-bold text-[#10253A]">
              {selectedRoom.name} · ₹{selectedRoom.weekdayPrice.toLocaleString('en-IN')}/night
            </p>
          </div>
          {onClearRoom && (
            <button
              type="button"
              onClick={onClearRoom}
              className="text-[11px] font-bold text-[#475467] hover:text-rose-600 shrink-0"
            >
              Change
            </button>
          )}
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
