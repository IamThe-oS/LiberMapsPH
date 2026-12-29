import { Star } from 'lucide-react';

interface StarRatingProps {
  rating: number;
  size?: number;
}

export function StarRating({ rating, size = 13 }: StarRatingProps) {
  const filled = Math.round(rating);
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`Rated ${rating} out of 5`}>
      {[1, 2, 3, 4, 5].map((value) => (
        <Star
          key={value}
          size={size}
          strokeWidth={1.5}
          className="text-star"
          fill={value <= filled ? 'currentColor' : 'none'}
        />
      ))}
    </span>
  );
}
