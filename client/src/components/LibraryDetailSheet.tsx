import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, ExternalLink, Pencil, Trash2, X } from 'lucide-react';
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
  const [activeImage, setActiveImage] = useState(0);

  useEffect(() => {
    setActiveImage(0);
  }, [library.id]);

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
          <div className="space-y-2">
            <div className="relative group">
              <img
                src={library.images[Math.min(activeImage, library.images.length - 1)].url}
                alt={`${library.name} (${activeImage + 1} of ${library.images.length})`}
                className="w-full h-44 object-cover rounded-lg border hairline"
              />
              {library.images.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous image"
                    onClick={() =>
                      setActiveImage((i) => (i - 1 + library.images.length) % library.images.length)
                    }
                    className="absolute left-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-surface/90 border hairline text-ink flex items-center justify-center hover:bg-surface transition-colors"
                  >
                    <ChevronLeft size={14} strokeWidth={1.75} />
                  </button>
                  <button
                    type="button"
                    aria-label="Next image"
                    onClick={() => setActiveImage((i) => (i + 1) % library.images.length)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-surface/90 border hairline text-ink flex items-center justify-center hover:bg-surface transition-colors"
                  >
                    <ChevronRight size={14} strokeWidth={1.75} />
                  </button>
                  <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-md bg-surface/90 border hairline text-[11px] font-mono tabular-nums text-ink">
                    {Math.min(activeImage, library.images.length - 1) + 1} / {library.images.length}
                  </span>
                </>
              )}
            </div>
            {library.images.length > 1 && (
              <div className="flex gap-1.5 overflow-x-auto pb-0.5">
                {library.images.map((img, idx) => (
                  <button
                    key={img.filename}
                    type="button"
                    onClick={() => setActiveImage(idx)}
                    aria-label={`View image ${idx + 1}`}
                    className="shrink-0 rounded-md overflow-hidden border transition-colors"
                    style={{
                      borderColor: idx === activeImage ? 'var(--accent)' : 'var(--border)',
                      opacity: idx === activeImage ? 1 : 0.65,
                    }}
                  >
                    <img
                      src={img.thumbnail || img.url}
                      alt=""
                      className="w-12 h-9 object-cover block"
                    />
                  </button>
                ))}
              </div>
            )}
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
