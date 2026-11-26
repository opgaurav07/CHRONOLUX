import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { useWishlist } from '../context/WishlistContext';
import ProductCard from '../components/ui/ProductCard';

export default function WishlistPage() {
  const { wishlistItems, removeFromWishlist } = useWishlist();

  if (wishlistItems.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center px-4">
        <Heart size={64} className="text-gray-200 mb-6" />
        <h2 className="font-serif text-2xl font-bold text-gray-800 mb-2">Your wishlist is empty</h2>
        <p className="text-gray-500 mb-8">Save your favourite timepieces here.</p>
        <Link to="/shop" className="inline-flex items-center gap-2 bg-[#C9A84C] text-white px-8 py-3 rounded-xl font-semibold hover:bg-[#8B6914] transition-colors">
          <ShoppingBag size={18} /> Browse Collection
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="bg-[#1a1a1a] text-white py-8">
        <div className="max-w-7xl mx-auto px-4">
          <h1 className="font-serif text-2xl font-bold">My Wishlist</h1>
          <p className="text-gray-400 text-sm mt-1">{wishlistItems.length} saved item{wishlistItems.length > 1 ? 's' : ''}</p>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {wishlistItems.map(product => <ProductCard key={product._id} product={product} />)}
        </div>
      </div>
    </div>
  );
}
