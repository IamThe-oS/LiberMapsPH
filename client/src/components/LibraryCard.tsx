import type { Library } from '../types/library';
import { StarRating } from './StarRating';

interface LibraryCardProps {
  library: Library;
  selected: boolean;
  onSelect: (library: Library) => void;
}

export function LibraryCard({ library, selected, onSelect }: LibraryCardProps) {
  return (
    <button
      type="button"
      onClick={() => onSelect(library)}
      className="w-full text-left px-4 py-3.5 transition-colors block border-l-2"
      style={{
        backgroundColor: selected ? 'var(--accent-soft)' : 'transparent',
        borderLeftColor: selected ? 'var(--accent)' : 'transparent',
      }}
    >
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="flex items-center gap-1.5 font-medium text-ink-2 min-w-0 truncate">
          <span className="w-1.5 h-1.5 rounded-full bg-accent shrink-0" />
          {library.type}
          {library.city ? ` · ${library.city}` : ''}
        </span>
        <span className={`font-mono shrink-0 ${library.openNow ? 'text-open' : 'text-closed'}`}>
          {library.openNow ? 'Open' : 'Closed'}
        </span>
      </div>

      <div className="text-sm font-medium text-ink mt-1 leading-snug">{library.name}</div>

      <div className="flex items-center justify-between gap-2 mt-1.5 text-xs">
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
    </button>
  );
}
