'use client';

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, MessageSquarePlus, Star } from 'lucide-react';
import Link from 'next/link';
import { catalogService } from '@/services/catalog.service';
import { cn } from '@/lib/utils';

export function GuestReviewsSection() {
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [hotelId, setHotelId] = useState('');
  const [authorName, setAuthorName] = useState('');
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [submittedMsg, setSubmittedMsg] = useState<string | null>(null);
  const [errMsg, setErrMsg] = useState<string | null>(null);

  const { data: reviewsRes } = useQuery({
    queryKey: ['recent-reviews'],
    queryFn: () => catalogService.getRecentReviews(),
  });

  const { data: hotelsRes } = useQuery({
    queryKey: ['hotels-for-review'],
    queryFn: () => catalogService.getHotels({ limit: 20 }),
  });

  const submitMut = useMutation({
    mutationFn: () =>
      catalogService.submitReview(hotelId, {
        authorName,
        rating,
        title: title || undefined,
        comment,
      }),
    onSuccess: (res) => {
      setSubmittedMsg(res.message);
      setErrMsg(null);
      setAuthorName('');
      setTitle('');
      setComment('');
      setRating(5);
      qc.invalidateQueries({ queryKey: ['recent-reviews'] });
    },
    onError: (err) => setErrMsg((err as Error).message),
  });

  const reviews = reviewsRes?.data || [];
  const hotels = hotelsRes?.data || [];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrMsg(null);
    if (!hotelId) {
      setErrMsg('Please select the property you visited.');
      return;
    }
    submitMut.mutate();
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <p className="text-xs text-muted">
          Reviews are submitted by real guests and clearly attributed to their source.
        </p>
        <button
          type="button"
          onClick={() => {
            setShowForm((v) => !v);
            setSubmittedMsg(null);
          }}
          className="btn-outline py-2 px-4 text-xs uppercase tracking-wider self-start"
        >
          <MessageSquarePlus className="h-4 w-4" />
          {showForm ? 'Close Review Form' : 'Write a Guest Review'}
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-gold/40 rounded-xl p-6 shadow-card space-y-4 max-w-2xl"
        >
          <h3 className="font-serif text-2xl text-forest">Share Your Experience</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label-luxury">Property</label>
              <select
                value={hotelId}
                onChange={(e) => setHotelId(e.target.value)}
                required
                className="input-luxury"
              >
                <option value="">Select hotel or resort...</option>
                {hotels.map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.name} ({h.city})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label-luxury">Your Name</label>
              <input
                type="text"
                required
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="e.g. Ananya Mohanty"
                className="input-luxury"
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="label-luxury mb-0">Rating:</span>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className="p-0.5"
                  aria-label={`Rate ${star} stars`}
                >
                  <Star
                    className={cn(
                      'h-5 w-5 transition-colors',
                      star <= rating ? 'fill-gold text-gold' : 'text-ivory-deep',
                    )}
                  />
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="label-luxury">Headline (Optional)</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Memorable beachfront family stay"
              className="input-luxury"
            />
          </div>

          <div>
            <label className="label-luxury">Your Review</label>
            <textarea
              rows={3}
              required
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Tell future travelers about the hospitality, location, rooms, or event facilities..."
              className="input-luxury"
            />
          </div>

          {errMsg && <p className="text-xs text-red-700">{errMsg}</p>}
          {submittedMsg && (
            <p className="inline-flex items-center gap-1.5 text-xs text-forest font-medium">
              <CheckCircle2 className="h-4 w-4 text-gold" /> {submittedMsg}
            </p>
          )}

          <button type="submit" disabled={submitMut.isPending} className="btn-primary">
            {submitMut.isPending ? 'Publishing...' : 'Submit Review'}
          </button>
        </form>
      )}

      {reviews.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {reviews.map((rev) => (
            <article
              key={rev.id}
              className="bg-white border border-ivory-deep rounded-xl p-6 shadow-card flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: rev.rating }).map((_, i) => (
                      <Star key={i} className="h-3.5 w-3.5 fill-gold text-gold" />
                    ))}
                  </div>
                  <span className="text-[10px] uppercase tracking-widest text-muted">
                    {rev.source.replace(/_/g, ' ')}
                  </span>
                </div>
                {rev.title && (
                  <h4 className="font-serif text-xl text-forest font-medium mb-1.5">{rev.title}</h4>
                )}
                <p className="text-sm text-charcoal leading-relaxed">&ldquo;{rev.comment}&rdquo;</p>
              </div>
              <div className="mt-5 pt-4 border-t border-ivory-deep flex items-center justify-between text-xs">
                <span className="font-semibold text-forest">{rev.authorName}</span>
                <Link
                  href={`/hotels/${rev.hotel.slug}`}
                  className="text-gold-dark hover:underline truncate max-w-[160px]"
                >
                  {rev.hotel.name}
                </Link>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="bg-white border border-ivory-deep rounded-xl p-10 text-center">
          <p className="font-serif text-2xl text-forest">Be the first guest to share a review</p>
          <p className="mt-2 text-sm text-muted max-w-md mx-auto">
            Hotel Travel Mitra never publishes fabricated ratings. Stayed at one of our listed properties? Share honest feedback above to help fellow travelers.
          </p>
        </div>
      )}
    </div>
  );
}
