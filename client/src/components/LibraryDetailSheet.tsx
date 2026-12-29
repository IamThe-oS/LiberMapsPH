import { Link } from 'react-router-dom';
import { ExternalLink, Pencil, Trash2, X } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import type { Library } from '../types/library';
import { StarRating } from './StarRating';
import { ReviewSection } from './ReviewSection';

interface LibraryDetailSheetProps {
  library: Library;
  onClose: () => void;
  onDeleted: () => void;
  onUpdated: () => void;
}

export function LibraryDetailSheet({
  library,
  onClose,
  onDeleted,
  onUpdated,
}: LibraryDetailSheetProps) {
  const { user } = useAuth();
  const isAuthor = Boolean(user && user.id === library.author.id);
  const [lng, lat] = library.geometry.coordinates;

  const handleDelete = async () => {
    if (!window.confirm(`Delete "${library.name}"? This cannot be undone.`)) return;
    await api.libraries.remove(library.id);
    onDeleted();
  };

  return (
    <aside className="absolute top-3 right-3 bottom-3 w-[360px] max-w-[calc(100%-1.5rem)] z-[400] bg-surface border hairline rounded-2xl shadow-float flex flex-col overflow-hidden">
      <div className="p-4 border-b hairline space-y-2">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="flex items-center gap-1.5 font-medium text-ink-2">
            <span className="w-2 h-2 rounded-full bg-accent" />
            {library.type}
            {library.city ? ` · ${library.city}` : ''}
          </span>
          <div className="flex items-center gap-2">
            <span className={`font-mono ${library.openNow ? 'text-open' : 'text-closed'}`}>
              {library.openNow ? 'Open now' : 'Closed'}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close details"
              className="p-1 rounded-md text-ink-3 hover:text-ink hover:bg-raised transition-colors"
            >
              <X size={15} strokeWidth={1.5} />
            </button>
          </div>
        </div>

        <h2 className="text-base font-semibold text-ink leading-snug">{library.name}</h2>
        <p className="text-xs text-ink-2">{library.location}</p>

        <div className="flex items-center justify-between text-xs pt-0.5">
          <span className="flex items-center gap-1.5">
            <StarRating rating={library.avgRating} />
            <span className="font-mono font-medium text-ink tabular-nums">
              {library.avgRating.toFixed(1)}
            </span>
            <span className="text-ink-3">({library.reviewCount})</span>
          </span>
          <span className="font-mono text-ink-3 tabular-nums">
            {library.openTime}–{library.closeTime}
          </span>
        </div>

        {isAuthor && (
          <div className="flex items-center gap-2 pt-2">
            <Link
              to={`/libraries/${library.id}/edit`}
              className="h-8 px-3 rounded-lg bg-raised border hairline text-xs font-medium text-ink flex items-center gap-1.5 hover:border-[var(--border-strong)] transition-colors"
            >
              <Pencil size={12} strokeWidth={1.5} />
              Edit
            </Link>
            <button
              type="button"
              onClick={handleDelete}
              className="h-8 px-3 rounded-lg border hairline text-xs font-medium text-closed flex items-center gap-1.5 hover:bg-raised transition-colors"
            >
              <Trash2 size={12} strokeWidth={1.5} />
              Delete
            </button>
          </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {library.images.length > 0 && (
          <div className="grid grid-cols-1 gap-2">
            <img
              src={library.images[0].url}
              alt={library.name}
              className="w-full h-40 object-cover rounded-lg border hairline"
            />
          </div>
        )}

        <p className="text-xs text-ink-2 leading-relaxed">{library.description}</p>

        {library.amenities.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {library.amenities.map((amenity) => (
              <span
                key={amenity}
                className="text-xs px-2 py-1 rounded-md bg-raised border hairline text-ink-2"
              >
                {amenity}
              </span>
            ))}
          </div>
        )}

        <div className="text-xs space-y-1.5 pt-2 border-t hairline text-ink-3">
          <div className="flex items-center justify-between">
            <span>Days open</span>
            <span className="text-ink-2">
              {library.operatingDays.map((d) => d.slice(0, 3)).join(', ')}
            </span>
          </div>
          {library.librarianAndStaff && (
            <div className="flex items-center justify-between">
              <span>Staff</span>
              <span className="text-ink-2">{library.librarianAndStaff}</span>
            </div>
          )}
          <div className="flex items-center justify-between font-mono tabular-nums">
            <span>Coordinates</span>
            <span>
              {lat.toFixed(4)}° N, {lng.toFixed(4)}° E
            </span>
          </div>
          {library.website && (
            <a
              href={library.website}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-accent hover:underline pt-1"
            >
              Visit website
              <ExternalLink size={12} strokeWidth={1.5} />
            </a>
          )}
        </div>

        <ReviewSection library={library} onUpdated={onUpdated} />
      </div>
    </aside>
  );
}
