import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, ShoppingCart, Star } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { formatPrice, discountPercent } from '../../utils/formatPrice';

const badgeColors = {
  SALE: 'bg-red-500',
  NEW: 'bg-green-500',
  BESTSELLER: 'bg-[#C9A84C]',
};

const ProductCard = ({ product }) => {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const [adding, setAdding] = useState(false);

  if (!product) return null;

  const {
    _id,
    name = 'Unnamed Product',
    brand = '',
    slug,
    images = [],
    price = 0,
    originalPrice,
    rating = 0,
    reviewCount = 0,
    badge,
    stock = 0,
  } = product;

  const inWishlist = isInWishlist(_id);
  const discount = discountPercent(originalPrice, price);
  const imageUrl = images[0]?.url || images[0] || 'https://placehold.co/400x400/F5F0E8/C9A84C?text=ChronoLux';

  const handleAddToCart = async (e) => {
    e.stopPropagation();
    setAdding(true);
    await addToCart(product, 1);
    setAdding(false);
  };

  const handleWishlist = (e) => {
    e.stopPropagation();
    toggleWishlist(product);
  };

  const handleClick = () => {
    navigate(`/product/${slug || _id}`);
  };

  return (
    <div
      className="group bg-white rounded-xl overflow-hidden border border-gray-100 hover:border-[#C9A84C]/30 hover:shadow-xl transition-all duration-300 cursor-pointer"
      onClick={handleClick}
    >
      {/* Image */}
      <div className="relative overflow-hidden bg-[#F5F0E8] aspect-square">
        <img
          src={imageUrl}
          alt={name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          onError={(e) => { e.target.src = 'https://placehold.co/400x400/F5F0E8/C9A84C?text=ChronoLux'; }}
        />
        {/* Badge */}
        {badge && (
          <span className={`absolute top-3 left-3 ${badgeColors[badge] || 'bg-gray-700'} text-white text-xs font-bold px-2 py-1 rounded-full`}>
            {badge}
          </span>
        )}
        {/* Discount */}
        {discount > 0 && !badge && (
          <span className="absolute top-3 left-3 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">
            -{discount}%
          </span>
        )}
        {/* Wishlist */}
        <button
          onClick={handleWishlist}
          className={`absolute top-3 right-3 p-2 rounded-full shadow-md transition-all duration-200 ${
            inWishlist ? 'bg-red-50 text-red-500' : 'bg-white text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100'
          }`}
        >
          <Heart className={`w-4 h-4 ${inWishlist ? 'fill-red-500' : ''}`} />
        </button>
        {/* Out of stock overlay */}
        {stock === 0 && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
            <span className="bg-white text-[#1a1a1a] text-sm font-semibold px-3 py-1 rounded-full">Out of Stock</span>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-4">
        {brand && <p className="text-xs text-[#C9A84C] font-semibold uppercase tracking-wider mb-1">{brand}</p>}
        <h3 className="font-semibold text-[#1a1a1a] text-sm leading-tight mb-2 line-clamp-2 font-serif">{name}</h3>

        {/* Rating */}
        <div className="flex items-center gap-1.5 mb-3">
          <div className="flex items-center gap-0.5">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                className={`w-3.5 h-3.5 ${i < Math.floor(rating) ? 'fill-[#C9A84C] text-[#C9A84C]' : 'fill-gray-200 text-gray-200'}`}
              />
            ))}
          </div>
          <span className="text-xs text-gray-500">({reviewCount})</span>
        </div>

        {/* Price */}
        <div className="flex items-center gap-2 mb-3">
          <span className="text-base font-bold text-[#C9A84C]">{formatPrice(price)}</span>
          {originalPrice && originalPrice > price && (
            <span className="text-sm text-gray-400 line-through">{formatPrice(originalPrice)}</span>
          )}
        </div>

        {/* Add to Cart */}
        <button
          onClick={handleAddToCart}
          disabled={adding || stock === 0}
          className="w-full flex items-center justify-center gap-2 bg-[#1a1a1a] hover:bg-[#C9A84C] text-white text-sm font-semibold py-2.5 rounded-lg transition-colors duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          <ShoppingCart className="w-4 h-4" />
          {adding ? 'Adding...' : stock === 0 ? 'Out of Stock' : 'Add to Cart'}
        </button>
      </div>
    </div>
  );
};

export default ProductCard;
