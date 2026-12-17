import { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, Loader2, MapPin, MessageSquarePlus, Quote, Star } from 'lucide-react';

const MODEL_OPTIONS = ['Compact', 'Pro IoT', 'Elite Hot & Cold', 'AMS / Service'];

const FALLBACK_FEEDBACK = [
  {
    _id: 'fb-1',
    name: 'Snehal Joshi',
    city: 'Miraj',
    purifierModel: 'Pro IoT',
    rating: 5,
    comment:
      'Borewell TDS used to hit 1,450 ppm every summer. Pro IoT keeps drinking water crisp around 45 ppm and our quarterly AMS filter change happens right on schedule.',
  },
  {
    _id: 'fb-2',
    name: 'Rajendra Patwardhan',
    city: 'Sangli',
    purifierModel: 'AMS / Service',
    rating: 5,
    comment:
      'Booked the Pro Shield plan at 9 AM after noticing low flow. Team Alpha arrived before lunch, replaced the sediment filter cleanly, and verified TDS output.',
  },
  {
    _id: 'fb-3',
    name: 'Pranjal Deshpande',
    city: 'Kolhapur',
    purifierModel: 'Elite Hot & Cold',
    rating: 5,
    comment:
      'The instant hot water tap saves so much time for morning tea and infant feeds. Zero plastic aftertaste thanks to the stainless steel storage tank.',
  },
  {
    _id: 'fb-4',
    name: 'Siddharth Chavan',
    city: 'Pune',
    purifierModel: 'Compact',
    rating: 4,
    comment:
      'Fits neatly beside our sink without crowding the counter. Quiet pump operation and transparent GST invoice with exact installation team details.',
  },
  {
    _id: 'fb-5',
    name: 'Meenal Kulkarni',
    city: 'Miraj',
    purifierModel: 'Pro IoT',
    rating: 5,
    comment:
      'Switched from bottled cans to AquaCore six months ago. Love how the copper mineralizer keeps taste natural while cutting reject water noticeably.',
  },
];

function FeedbackCard({ review }) {
  const filledCount = Math.min(5, Math.max(1, Number(review.rating) || 5));

  return (
    <article className="flex w-[310px] shrink-0 flex-col justify-between rounded-2xl border border-[#DCE8F3] bg-white p-5 text-[#0B192C] shadow-[0_12px_32px_rgba(7,17,31,0.35)] transition-transform duration-200 hover:-translate-y-0.5 sm:w-[360px]">
      <div>
        <div className="mb-3.5 flex items-center justify-between gap-2">
          <div
            className="flex items-center gap-1"
            aria-label={`Rated ${filledCount} out of 5 stars`}
          >
            {[1, 2, 3, 4, 5].map((starValue) => (
              <Star
                key={starValue}
                className={`h-4 w-4 ${
                  starValue <= filledCount
                    ? 'fill-amber-400 text-amber-400'
                    : 'fill-slate-200 text-slate-200'
                }`}
              />
            ))}
          </div>

          {review.purifierModel && (
            <span className="rounded-full border border-[#C2D7EA] bg-[#E6F3FA] px-2.5 py-0.5 text-[11px] font-bold text-[#0077B6]">
              {review.purifierModel}
            </span>
          )}
        </div>

        <p className="text-sm leading-relaxed text-[#1E293B]">“{review.comment}”</p>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3 border-t border-[#E6EFF7] pt-3.5">
        <div className="font-display text-sm font-bold text-[#0B192C]">{review.name}</div>
        {review.city && (
          <div className="inline-flex items-center gap-1 text-xs font-medium text-[#475569]">
            <MapPin className="h-3.5 w-3.5 text-[#0077B6]" />
            <span>{review.city}</span>
          </div>
        )}
      </div>
    </article>
  );
}

export default function FeedbackSection() {
  const [reviews, setReviews] = useState(FALLBACK_FEEDBACK);

  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [purifierModel, setPurifierModel] = useState('Pro IoT');
  const [comment, setComment] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [submittedNotice, setSubmittedNotice] = useState(false);

  const nameInputRef = useRef(null);

  useEffect(() => {
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 3500);

    fetch('/api/feedback', { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((payload) => {
        if (Array.isArray(payload?.data) && payload.data.length > 0) {
          setReviews(payload.data);
        }
      })
      .catch(() => {})
      .finally(() => window.clearTimeout(timeoutId));

    return () => {
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, []);

  const averageRating = useMemo(() => {
    if (!reviews.length) return '5.0';
    const sum = reviews.reduce((acc, item) => acc + Number(item.rating || 5), 0);
    return (sum / reviews.length).toFixed(1);
  }, [reviews]);

  const marqueeReviews = useMemo(() => [...reviews, ...reviews], [reviews]);

  const activeStarPreview = hoverRating || rating;

  const focusFeedbackForm = () => {
    const el = document.getElementById('feedback-form');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    window.setTimeout(() => nameInputRef.current?.focus(), 350);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError('');
    setSubmittedNotice(false);

    const trimmedName = name.trim();
    const trimmedCity = city.trim();
    const trimmedComment = comment.trim();

    if (!trimmedName) {
      setFormError('Please enter your name.');
      return;
    }

    if (rating < 1 || rating > 5) {
      setFormError('Please choose a star rating from 1 to 5.');
      return;
    }

    if (!trimmedComment) {
      setFormError('Please enter a short review or feedback comment.');
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: trimmedName,
          city: trimmedCity,
          purifierModel,
          rating,
          comment: trimmedComment,
        }),
      });

      const payload = await response.json();
      if (!response.ok || !payload.data) {
        throw new Error(payload.error || 'Could not submit feedback.');
      }

      setReviews((prev) => [payload.data, ...prev]);
      setName('');
      setCity('');
      setPurifierModel('Pro IoT');
      setRating(5);
      setHoverRating(0);
      setComment('');
      setSubmittedNotice(true);

      window.setTimeout(() => setSubmittedNotice(false), 5000);
    } catch (err) {
      setFormError(err.message || 'Unable to submit feedback right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="feedback"
      className="border-t border-white/10 bg-[#0B192C] py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mb-10 flex flex-col justify-between gap-5 border-b border-white/10 pb-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-[#00B4D8]/30 bg-[#00B4D8]/10 px-3.5 py-1 text-xs font-bold tracking-wider text-[#00B4D8] uppercase">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              Live Customer Reviews
            </span>
            <h2 className="font-display text-3xl font-extrabold text-white sm:text-4xl">
              Customer Feedback &amp; Star Ratings
            </h2>
            <p className="mt-3 text-base leading-relaxed text-slate-300">
              Unfiltered ratings from AquaCore purifier owners and AMS subscribers across Maharashtra
              and Karnataka. Hover any card to pause the stream.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="rounded-xl border border-white/10 bg-[#07111F]/70 px-4 py-2.5 text-right">
              <div className="flex items-center gap-1.5 font-display text-lg font-extrabold text-white">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                <span>{averageRating} / 5</span>
              </div>
              <div className="text-xs text-slate-400">{reviews.length} published reviews</div>
            </div>

            <button
              type="button"
              onClick={focusFeedbackForm}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#0077B6] px-4 py-3 font-display text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#0096C7] sm:text-sm"
            >
              <MessageSquarePlus className="h-4 w-4" />
              Write a Review
            </button>
          </div>
        </div>
      </div>

      {/* Left-to-Right Seamless Infinite Marquee */}
      <div className="relative mx-auto max-w-[1600px] overflow-hidden py-3">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-[#0B192C] to-transparent sm:w-24"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-[#0B192C] to-transparent sm:w-24"
        />

        <div className="animate-marquee-ltr gap-5 pr-5">
          {marqueeReviews.map((review, index) => (
            <FeedbackCard key={`${review._id || review.name}-${index}`} review={review} />
          ))}
        </div>
      </div>

      {/* Feedback Submission Form Card */}
      <div id="feedback-form" className="mx-auto mt-12 max-w-5xl px-5 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 overflow-hidden rounded-[22px] border border-white/15 bg-white shadow-[0_24px_60px_rgba(0,0,0,0.45)] lg:grid-cols-[0.85fr_1.15fr]">
          {/* Left Accent Panel */}
          <div className="flex flex-col justify-between bg-[#07111F] p-7 text-white sm:p-8">
            <div>
              <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#0077B6]/20 text-[#00B4D8]">
                <Quote className="h-5 w-5" />
              </div>
              <h3 className="font-display text-2xl font-extrabold text-white">
                Rate Your AquaCore Experience
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                Installed an AquaCore RO unit or completed an annual maintenance visit? Leave a
                quick review — it goes live in the marquee immediately.
              </p>
            </div>

            <div className="mt-8 space-y-2.5 border-t border-white/10 pt-5 text-xs text-slate-300">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                <span>Saved directly to AquaCore customer records</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#00B4D8]" />
                <span>Helps local households pick the right TDS system</span>
              </div>
            </div>
          </div>

          {/* Right Crisp White Form */}
          <form onSubmit={handleSubmit} className="p-7 text-[#0B192C] sm:p-8">
            {formError && (
              <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-700">
                {formError}
              </div>
            )}

            {submittedNotice && (
              <div className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800 sm:text-sm">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                <span>Thank you for your feedback! Your review is now live above.</span>
              </div>
            )}

            {/* Interactive 1-5 Star Rating Picker */}
            <div className="mb-4">
              <label className="mb-1.5 block text-xs font-bold tracking-wide text-[#0B192C] uppercase">
                Your Rating *
              </label>
              <div
                className="flex flex-wrap items-center gap-2"
                onMouseLeave={() => setHoverRating(0)}
              >
                {[1, 2, 3, 4, 5].map((starValue) => {
                  const isFilled = starValue <= activeStarPreview;
                  return (
                    <button
                      key={starValue}
                      type="button"
                      onMouseEnter={() => setHoverRating(starValue)}
                      onClick={() => setRating(starValue)}
                      aria-label={`Rate ${starValue} out of 5 stars`}
                      className="cursor-pointer rounded-lg p-1 transition-transform hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0077B6]"
                    >
                      <Star
                        className={`h-7 w-7 transition-colors ${
                          isFilled
                            ? 'fill-amber-400 text-amber-400'
                            : 'fill-slate-100 text-slate-300'
                        }`}
                      />
                    </button>
                  );
                })}
                <span className="ml-1 text-xs font-semibold text-[#0077B6]">
                  {activeStarPreview} / 5 {activeStarPreview === 1 ? 'Star' : 'Stars'}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="feedback-name"
                  className="mb-1 block text-xs font-semibold text-[#0B192C]"
                >
                  Name *
                </label>
                <input
                  ref={nameInputRef}
                  id="feedback-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Rohan Patil"
                  className="h-10 w-full rounded-lg border border-[#C2D7EA] bg-[#F4F9FD] px-3 text-sm text-[#0B192C] placeholder:text-slate-400 focus:border-[#0077B6] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="feedback-city"
                  className="mb-1 block text-xs font-semibold text-[#0B192C]"
                >
                  City <span className="font-normal text-slate-400">(optional)</span>
                </label>
                <input
                  id="feedback-city"
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g., Miraj"
                  className="h-10 w-full rounded-lg border border-[#C2D7EA] bg-[#F4F9FD] px-3 text-sm text-[#0B192C] placeholder:text-slate-400 focus:border-[#0077B6] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-3.5">
              <label
                htmlFor="feedback-model"
                className="mb-1 block text-xs font-semibold text-[#0B192C]"
              >
                Purifier Model / Service
              </label>
              <select
                id="feedback-model"
                value={purifierModel}
                onChange={(e) => setPurifierModel(e.target.value)}
                className="h-10 w-full cursor-pointer rounded-lg border border-[#C2D7EA] bg-[#F4F9FD] px-3 text-sm text-[#0B192C] focus:border-[#0077B6] focus:bg-white focus:outline-none"
              >
                {MODEL_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>

            <div className="mt-3.5">
              <div className="mb-1 flex items-center justify-between text-xs">
                <label htmlFor="feedback-comment" className="font-semibold text-[#0B192C]">
                  Your Feedback *
                </label>
                <span className="font-medium text-slate-500">{comment.length} / 300</span>
              </div>
              <textarea
                id="feedback-comment"
                rows={3}
                maxLength={300}
                required
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share your experience with water taste, TDS output, installation, or AMS service…"
                className="w-full rounded-lg border border-[#C2D7EA] bg-[#F4F9FD] px-3 py-2.5 text-sm text-[#0B192C] placeholder:text-slate-400 focus:border-[#0077B6] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="mt-4 flex justify-end">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#0077B6] px-6 py-2.5 font-display text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#0096C7] disabled:opacity-60"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                {submitting ? 'Submitting…' : 'Submit Feedback'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
