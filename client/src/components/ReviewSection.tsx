import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import type { Library } from '../types/library';
import { StarRating } from './StarRating';

interface ReviewSectionProps {
  library: Library;
  onUpdated: () => void;
}

export function ReviewSection({ library, onUpdated }: ReviewSectionProps) {
  const { user } = useAuth();
  const [rating, setRating] = useState(5);
  const [body, setBody] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!body.trim()) return;
    setError('');
    setSubmitting(true);
    try {
      await api.reviews.create(library.id, { rating, body: body.trim() });
      setBody('');
      setRating(5);
      onUpdated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not post review');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (reviewId: string) => {
    try {
      await api.reviews.remove(library.id, reviewId);
      onUpdated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete review');
    }
  };

  return (
    <div className="space-y-3 pt-3 border-t hairline">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-semibold text-ink">Reviews ({library.reviewCount})</h3>
      </div>

      {user ? (
        <form onSubmit={handleSubmit} className="space-y-2 p-3 rounded-lg bg-raised border hairline">
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="review-rating" className="text-ink-2">
              Rating
            </label>
            <select
              id="review-rating"
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
              className="h-7 px-2 rounded-md bg-surface border hairline-strong text-xs text-ink font-mono"
            >
              {[5, 4, 3, 2, 1].map((v) => (
                <option key={v} value={v}>
                  {v} {v === 1 ? 'star' : 'stars'}
                </option>
              ))}
            </select>
          </div>
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Share study tips, seating, or hours"
            rows={2}
            required
            minLength={3}
            className="w-full p-2 rounded-md bg-surface border hairline-strong text-xs text-ink resize-none focus:outline-none focus:border-accent"
          />
          {error && <p className="text-xs text-closed">{error}</p>}
          <button
            type="submit"
            disabled={submitting}
            className="w-full h-8 rounded-md bg-accent text-accent-fg text-xs font-medium hover:bg-accent-hover disabled:opacity-60 transition-colors"
          >
            {submitting ? 'Posting...' : 'Post review'}
          </button>
        </form>
      ) : (
        <p className="text-xs text-ink-3">
          <Link to="/login" className="text-accent hover:underline">
            Log in
          </Link>{' '}
          to leave a rating and review.
        </p>
      )}

      <div className="space-y-2">
        {library.reviews.length === 0 ? (
          <p className="text-xs text-ink-3">No reviews yet.</p>
        ) : (
          library.reviews.map((review) => {
            const canDelete = user && user.id === review.author.id;
            return (
              <div key={review.id} className="p-3 rounded-lg bg-raised border hairline space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-ink">{review.author.username}</span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-ink-3">
                      {new Date(review.createdAt).toLocaleDateString('en-PH', {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </span>
                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => handleDelete(review.id)}
                        aria-label="Delete review"
                        className="text-ink-3 hover:text-closed transition-colors"
                      >
                        <Trash2 size={13} strokeWidth={1.5} />
                      </button>
                    )}
                  </div>
                </div>
                <StarRating rating={review.rating} size={12} />
                <p className="text-xs text-ink-2 leading-relaxed">{review.body}</p>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
