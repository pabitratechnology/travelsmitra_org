'use client';

import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, MessageSquare, Send, Star } from 'lucide-react';
import { cn } from '@/lib/utils';

const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

interface ReviewItem {
  id: string;
  authorName: string;
  rating: number;
  title?: string | null;
  comment: string;
  source?: string | null;
  createdAt: string;
}

export function HotelReviewsSection({
  hotelId,
  hotelName,
  slug,
  initialReviews = [],
}: {
  hotelId: string;
  hotelName: string;
  slug: string;
  initialReviews?: ReviewItem[];
}) {
  const qc = useQueryClient();
  const [reviews, setReviews] = useState<ReviewItem[]>(initialReviews);
  const [showForm, setShowForm] = useState(false);

  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [authorName, setAuthorName] = useState('');
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errMsg, setErrMsg] = useState<string | null>(null);

  const totalCount = reviews.length;
  const avgRating =
    totalCount > 0
      ? (reviews.reduce((sum, r) => sum + Number(r.rating || 0), 0) / totalCount).toFixed(1)
      : null;

  const starDistribution = [5, 4, 3, 2, 1].map((s) => {
    const count = reviews.filter((r) => Math.round(Number(r.rating || 0)) === s).length;
    const pct = totalCount > 0 ? Math.round((count / totalCount) * 100) : 0;
    return { star: s, count, pct };
  });

  const submitMut = useMutation({
    mutationFn: async () => {
      const res = await fetch(`${apiUrl}/hotels/${hotelId}/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          authorName: authorName.trim(),
          rating,
          title: title.trim() || undefined,
          comment: comment.trim(),
          source: 'GUEST_SUBMISSION',
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.message || 'Unable to submit review.');
      return json;
    },
    onSuccess: (json) => {
      const created = json?.data as ReviewItem | undefined;
      if (created) setReviews((prev) => [created, ...prev]);
      setFeedback('Thank you! Your rating and review have been published.');
      setErrMsg(null);
      setAuthorName('');
      setTitle('');
      setComment('');
      setRating(5);
      setShowForm(false);
      qc.invalidateQueries({ queryKey: ['hotel', slug] });
      qc.invalidateQueries({ queryKey: ['recent-reviews'] });
    },
    onError: (err) => setErrMsg((err as Error).message),
  });

  return (
    <div id="reviews" className="scroll-mt-36 bg-white border border-ivory-deep rounded-xl p-6 sm:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-semibold text-forest flex items-center gap-2">
            <Star className="h-5 w-5 fill-amber-400 text-amber-400" />
            Guest Ratings &amp; Reviews
          </h2>
          <p className="text-xs text-muted mt-0.5">
            Real feedback submitted by guests — zero fabricated ratings.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setShowForm((v) => !v);
            setFeedback(null);
            setErrMsg(null);
          }}
          className="btn-gold py-2 px-4 text-xs uppercase tracking-wider shrink-0 self-start sm:self-auto"
        >
          <MessageSquare className="h-3.5 w-3.5" />
          {showForm ? 'Cancel Review' : 'Rate & Write Review'}
        </button>
      </div>

      {feedback && (
        <div className="inline-flex items-center gap-2 rounded-lg bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs font-semibold text-emerald-900 w-full">
          <CheckCircle2 className="h-4 w-4 shrink-0" /> {feedback}
        </div>
      )}

      {/* Rating Breakdown Summary */}
      {totalCount > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 rounded-xl bg-[#FAF8F3] border border-ivory-deep p-5">
          <div className="sm:col-span-4 flex flex-col items-center justify-center text-center border-b sm:border-b-0 sm:border-r border-ivory-deep pb-4 sm:pb-0 sm:pr-4">
            <span className="font-serif text-5xl font-bold text-forest leading-none">{avgRating}</span>
            <div className="flex items-center gap-0.5 my-2">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star
                  key={s}
                  className={cn(
                    'h-4 w-4',
                    s <= Math.round(Number(avgRating))
                      ? 'fill-amber-400 text-amber-400'
                      : 'text-ivory-deep',
                  )}
                />
              ))}
            </div>
            <p className="text-xs font-semibold text-muted">
              Based on {totalCount} {totalCount === 1 ? 'review' : 'reviews'}
            </p>
          </div>
          <div className="sm:col-span-8 space-y-2 flex flex-col justify-center">
            {starDistribution.map((row) => (
              <div key={row.star} className="flex items-center gap-3 text-xs">
                <span className="w-8 font-bold text-forest shrink-0">{row.star}★</span>
                <div className="flex-1 h-2.5 rounded-full bg-white border border-ivory-deep overflow-hidden">
                  <div
                    className="h-full rounded-full bg-amber-400 transition-all duration-500"
                    style={{ width: `${row.pct}%` }}
                  />
                </div>
                <span className="w-12 text-right text-muted font-medium shrink-0">
                  {row.count} ({row.pct}%)
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="rounded-xl bg-[#FAF8F3] border border-ivory-deep p-6 text-center">
          <Star className="h-8 w-8 text-gold/70 mx-auto mb-2" />
          <p className="font-semibold text-sm text-forest">
            No guest reviews yet for {hotelName}
          </p>
          <p className="text-xs text-muted mt-1">
            Stayed here recently? Be the first guest to share an honest rating.
          </p>
        </div>
      )}

      {/* Interactive Submit Rating & Review Form */}
      {showForm && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submitMut.mutate();
          }}
          className="rounded-xl border border-gold/40 bg-[#FAF8F3] p-5 space-y-4"
        >
          <h3 className="font-serif text-lg font-bold text-forest">
            Rate Your Experience at {hotelName}
          </h3>

          <div>
            <span className="label-luxury block mb-1.5">Your Rating *</span>
            <div className="inline-flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((s) => {
                const active = (hoverRating || rating) >= s;
                return (
                  <button
                    key={s}
                    type="button"
                    onMouseEnter={() => setHoverRating(s)}
                    onMouseLeave={() => setHoverRating(0)}
                    onClick={() => setRating(s)}
                    aria-label={`Rate ${s} star${s > 1 ? 's' : ''}`}
                    className="p-0.5 focus:outline-none"
                  >
                    <Star
                      className={cn(
                        'h-7 w-7 transition-transform hover:scale-110',
                        active ? 'fill-amber-400 text-amber-400' : 'text-ivory-deep',
                      )}
                    />
                  </button>
                );
              })}
              <span className="ml-2 text-xs font-bold text-forest">{rating} / 5</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="label-luxury">Your Name *</label>
              <input
                required
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="e.g. Rajesh Nayak"
                className="input-luxury h-10 text-xs bg-white"
              />
            </div>
            <div>
              <label className="label-luxury">Review Title (Optional)</label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Clean rooms & helpful staff"
                className="input-luxury h-10 text-xs bg-white"
              />
            </div>
          </div>

          <div>
            <label className="label-luxury">Your Review *</label>
            <textarea
              required
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share details about the room comfort, cleanliness, location, and service..."
              className="input-luxury text-xs bg-white"
            />
          </div>

          {errMsg && (
            <p className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-md px-3 py-2">
              {errMsg}
            </p>
          )}

          <button
            type="submit"
            disabled={submitMut.isPending}
            className="btn-gold h-10 px-6 text-xs uppercase tracking-wider"
          >
            <Send className="h-3.5 w-3.5" />
            {submitMut.isPending ? 'Publishing...' : 'Submit Rating & Review'}
          </button>
        </form>
      )}

      {/* Published Reviews List */}
      {reviews.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          {reviews.map((rev) => (
            <article
              key={rev.id}
              className="rounded-xl border border-ivory-deep bg-[#FAF8F3] p-5 space-y-2.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-bold text-sm text-forest">{rev.authorName}</p>
                  <p className="text-[11px] text-muted">
                    {new Date(rev.createdAt).toLocaleDateString('en-IN', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                    })}
                    {rev.source ? ` · ${rev.source.replace(/_/g, ' ')}` : ''}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-md bg-forest px-2 py-0.5 text-xs font-bold text-white shrink-0">
                  {rev.rating} <Star className="h-3 w-3 fill-amber-300 text-amber-300" />
                </span>
              </div>
              {rev.title && (
                <h4 className="font-semibold text-sm text-charcoal">{rev.title}</h4>
              )}
              <p className="text-xs sm:text-sm text-charcoal leading-relaxed">{rev.comment}</p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
