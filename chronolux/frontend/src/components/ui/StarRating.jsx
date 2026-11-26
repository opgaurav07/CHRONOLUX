import { Star } from 'lucide-react';

const StarRating = ({ rating = 0, maxStars = 5, size = 'sm', interactive = false, onChange }) => {
  const sizeMap = {
    xs: 'w-3 h-3',
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6',
  };

  const starSize = sizeMap[size] || sizeMap.sm;

  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: maxStars }).map((_, i) => {
        const filled = i < Math.floor(rating);
        const half = !filled && i < rating;
        return (
          <button
            key={i}
            type="button"
            onClick={interactive && onChange ? () => onChange(i + 1) : undefined}
            className={interactive ? 'cursor-pointer hover:scale-110 transition-transform' : 'cursor-default'}
          >
            <Star
              className={`${starSize} ${filled ? 'fill-[#C9A84C] text-[#C9A84C]' : half ? 'fill-[#C9A84C]/50 text-[#C9A84C]' : 'fill-gray-200 text-gray-200'}`}
            />
          </button>
        );
      })}
    </div>
  );
};

export default StarRating;
