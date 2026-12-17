import { useCallback, useEffect, useState } from 'react';
import { MapPin, Star, Trash2 } from 'lucide-react';

export default function FeedbackManager({ authFetch }) {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [deletingId, setDeletingId] = useState('');

  const loadFeedback = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await authFetch('/api/feedback');
      const payload = await res.json();
      if (!res.ok) throw new Error(payload.error || 'Failed to load customer feedback.');
      setReviews(Array.isArray(payload.data) ? payload.data : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [authFetch]);

  useEffect(() => {
    loadFeedback();
  }, [loadFeedback]);

  const handleDelete = async (review) => {
    if (!window.confirm(`Delete feedback from "${review.name}"? This cannot be undone.`)) return;
    setDeletingId(review._id);
    setError('');
    setStatusMsg('');
    try {
      const res = await authFetch(`/api/feedback/${review._id}`, { method: 'DELETE' });
      const payload = await res.json();
      if (!res.ok || !payload.success) {
        throw new Error(payload.error || 'Delete failed.');
      }
      setReviews((prev) => prev.filter((item) => item._id !== review._id));
      setStatusMsg(`Removed review by ${review.name}.`);
      window.setTimeout(() => setStatusMsg(''), 3500);
    } catch (err) {
      setError(err.message);
    } finally {
      setDeletingId('');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-navy">Customer Feedback</h2>
          <p className="text-sm text-slate-600">
            Moderate customer ratings and reviews displayed in the public homepage marquee.
          </p>
        </div>
        <span className="rounded-full bg-ocean-soft px-3.5 py-1.5 text-xs font-bold text-ocean">
          {reviews.length} Reviews
        </span>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
          {error}
        </div>
      )}
      {statusMsg && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
          {statusMsg}
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl border border-[#DCE8F3] bg-white p-8 text-center text-sm text-slate-500">
          Loading customer reviews…
        </div>
      ) : reviews.length === 0 ? (
        <div className="rounded-2xl border border-[#DCE8F3] bg-white p-8 text-center text-sm text-slate-500">
          No customer reviews in MongoDB yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {reviews.map((review) => (
            <article
              key={review._id}
              className="flex flex-col justify-between rounded-2xl border border-[#DCE8F3] bg-white p-5 shadow-2xs"
            >
              <div>
                <div className="mb-3 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star
                        key={n}
                        className={`h-4 w-4 ${
                          n <= Number(review.rating || 5)
                            ? 'fill-amber-400 text-amber-400'
                            : 'fill-slate-100 text-slate-300'
                        }`}
                      />
                    ))}
                  </div>
                  {review.purifierModel && (
                    <span className="rounded-full bg-ocean-soft px-2.5 py-0.5 text-[11px] font-bold text-ocean">
                      {review.purifierModel}
                    </span>
                  )}
                </div>

                <p className="text-sm leading-relaxed text-slate-700">“{review.comment}”</p>
              </div>

              <div className="mt-4 flex items-center justify-between gap-3 border-t border-[#E6EFF7] pt-3">
                <div className="text-xs">
                  <div className="font-display font-bold text-navy">{review.name}</div>
                  <div className="flex items-center gap-1 text-slate-500">
                    {review.city && (
                      <>
                        <MapPin className="h-3 w-3 text-ocean" />
                        <span>{review.city} · </span>
                      </>
                    )}
                    <span>
                      {review.createdAt
                        ? new Date(review.createdAt).toLocaleDateString('en-IN')
                        : 'Recent'}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={deletingId === review._id}
                  onClick={() => handleDelete(review)}
                  aria-label={`Delete review by ${review.name}`}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  {deletingId === review._id ? 'Removing…' : 'Delete'}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
