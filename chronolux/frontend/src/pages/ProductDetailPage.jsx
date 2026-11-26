import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Heart, ShoppingCart, Star, ChevronRight, ArrowLeft, Package, Shield, RotateCcw, Truck } from 'lucide-react';
import axios from '../api/axios';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import ProductCard from '../components/ui/ProductCard';
import StarRating from '../components/ui/StarRating';
import QuantitySelector from '../components/ui/QuantitySelector';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import toast from 'react-hot-toast';

const MOCK_PRODUCT = {
  _id: 'mock1', name: 'Royal Heritage Wall Clock', brand: 'Ajanta',
  slug: 'royal-heritage-wall-clock', price: 4999, discountPrice: 3799,
  rating: 4.6, numReviews: 128, stock: 15,
  images: [
    'https://placehold.co/600x600/F5F0E8/C9A84C?text=Clock+Main',
    'https://placehold.co/600x600/F0E8D5/8B6914?text=Clock+Side',
    'https://placehold.co/600x600/E8E0D0/C9A84C?text=Clock+Back',
  ],
  description: 'The Royal Heritage Wall Clock is a masterpiece of horological craftsmanship. Featuring a solid brass mechanism with precision quartz movement, this stunning timepiece brings timeless elegance to any room. The intricate hand-carved wooden frame is finished in rich mahogany with gold leaf accents.',
  category: { name: 'Wall Clocks', slug: 'wall-clocks' },
  specifications: { Movement: 'Quartz', Material: 'Solid Wood & Brass', Diameter: '45cm', Color: 'Mahogany Gold', Warranty: '2 Years', 'Battery': 'AA x1' },
  isFeatured: true, isBestSeller: true,
};

const MOCK_REVIEWS = [
  { _id: 'r1', name: 'Rahul S.', rating: 5, comment: 'Absolutely stunning! Exactly as described. Premium quality and arrived well-packaged.', createdAt: '2024-11-10' },
  { _id: 'r2', name: 'Priya M.', rating: 4, comment: 'Beautiful clock. The gold accents look even better in person. Very satisfied!', createdAt: '2024-11-05' },
  { _id: 'r3', name: 'Arjun K.', rating: 5, comment: 'Perfect gift for my parents. They loved it. Fast delivery and great packaging.', createdAt: '2024-10-28' },
];

const RELATED = Array.from({ length: 4 }, (_, i) => ({
  _id: `r${i}`, name: [`Marble Desk Clock`, `Digital LED Wall`, `Vintage Brass`, `Smart Echo Display`][i],
  brand: 'ChronoLux', slug: `related-${i + 1}`,
  price: [8999, 1999, 5999, 4999][i], discountPrice: [7499, 1699, 4999, 3999][i],
  rating: 4.3 + i * 0.1, numReviews: 45 + i * 20,
  images: [`https://placehold.co/400x400/F5F0E8/C9A84C?text=Related+${i + 1}`], stock: 10,
}));

export default function ProductDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { user } = useAuth();

  const [product, setProduct] = useState(MOCK_PRODUCT);
  const [reviews, setReviews] = useState(MOCK_REVIEWS);
  const [loading, setLoading] = useState(false);
  const [activeImage, setActiveImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('description');
  const [addingToCart, setAddingToCart] = useState(false);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      try {
        const res = await axios.get(`/products/slug/${slug}`);
        if (res.data.success) {
          setProduct(res.data.data);
          const reviewRes = await axios.get(`/reviews/product/${res.data.data._id}`);
          if (reviewRes.data.success) setReviews(reviewRes.data.data);
        }
      } catch {
        // use mock
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
    // Add to recently viewed
    const viewed = JSON.parse(localStorage.getItem('recentlyViewed') || '[]');
    const updated = [slug, ...viewed.filter(s => s !== slug)].slice(0, 10);
    localStorage.setItem('recentlyViewed', JSON.stringify(updated));
  }, [slug]);

  const handleAddToCart = async () => {
    setAddingToCart(true);
    await addToCart(product, quantity);
    setAddingToCart(false);
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user) { toast.error('Please login to submit a review'); return; }
    setSubmittingReview(true);
    try {
      await axios.post('/reviews', { productId: product._id, ...reviewForm });
      toast.success('Review submitted!');
      setReviewForm({ rating: 5, comment: '' });
      const res = await axios.get(`/reviews/product/${product._id}`);
      if (res.data.success) setReviews(res.data.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  const discount = product.discountPrice
    ? Math.round(((product.price - product.discountPrice) / product.price) * 100)
    : 0;

  if (loading) return <div className="flex justify-center py-32"><LoadingSpinner /></div>;

  return (
    <div className="bg-white min-h-screen">
      {/* Breadcrumb */}
      <div className="max-w-7xl mx-auto px-4 py-4">
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <Link to="/" className="hover:text-[#C9A84C]">Home</Link>
          <ChevronRight size={14} />
          <Link to="/shop" className="hover:text-[#C9A84C]">Shop</Link>
          <ChevronRight size={14} />
          <span className="text-gray-800 font-medium truncate">{product.name}</span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Image Gallery */}
          <div>
            <div className="relative overflow-hidden rounded-2xl bg-[#F5F0E8] mb-4 group">
              <img
                src={product.images?.[activeImage] || product.images?.[0]}
                alt={product.name}
                className="w-full aspect-square object-cover transition-transform duration-500 group-hover:scale-105"
                onError={e => e.target.src = `https://placehold.co/600x600/F5F0E8/C9A84C?text=${encodeURIComponent(product.name)}`}
              />
              {discount > 0 && (
                <div className="absolute top-4 left-4 bg-red-500 text-white text-sm font-bold px-3 py-1 rounded-full">
                  -{discount}% OFF
                </div>
              )}
            </div>
            {product.images?.length > 1 && (
              <div className="flex gap-3">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImage(idx)}
                    className={`w-20 h-20 rounded-xl overflow-hidden border-2 transition-all ${activeImage === idx ? 'border-[#C9A84C]' : 'border-transparent opacity-60 hover:opacity-100'}`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" onError={e => e.target.src = `https://placehold.co/80x80/F5F0E8/C9A84C?text=${idx + 1}`} />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div>
            <div className="mb-2">
              <span className="text-sm text-[#C9A84C] font-semibold uppercase tracking-wide">{product.brand}</span>
            </div>
            <h1 className="font-serif text-3xl font-bold text-gray-900 mb-3">{product.name}</h1>

            {/* Rating */}
            <div className="flex items-center gap-3 mb-4">
              <div className="flex text-yellow-400">
                {[1,2,3,4,5].map(s => <Star key={s} size={18} fill={s <= Math.round(product.rating) ? '#FBBF24' : 'none'} className={s <= Math.round(product.rating) ? 'text-yellow-400' : 'text-gray-300'} />)}
              </div>
              <span className="text-sm text-gray-500">({product.numReviews} reviews)</span>
            </div>

            {/* Price */}
            <div className="flex items-baseline gap-3 mb-6">
              <span className="text-3xl font-bold text-[#C9A84C]">
                ₹{(product.discountPrice || product.price).toLocaleString('en-IN')}
              </span>
              {product.discountPrice && product.discountPrice < product.price && (
                <>
                  <span className="text-xl text-gray-400 line-through">₹{product.price.toLocaleString('en-IN')}</span>
                  <span className="bg-green-100 text-green-700 text-sm font-semibold px-2 py-0.5 rounded">Save {discount}%</span>
                </>
              )}
            </div>

            {/* Stock */}
            <div className="flex items-center gap-2 mb-6">
              <Package size={16} className={product.stock > 0 ? 'text-green-500' : 'text-red-500'} />
              <span className={`text-sm font-medium ${product.stock > 0 ? 'text-green-600' : 'text-red-600'}`}>
                {product.stock > 0 ? `In Stock (${product.stock} available)` : 'Out of Stock'}
              </span>
            </div>

            {/* Quantity & Add to Cart */}
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
              <QuantitySelector
                quantity={quantity}
                onIncrease={() => setQuantity(q => Math.min(q + 1, product.stock))}
                onDecrease={() => setQuantity(q => Math.max(q - 1, 1))}
                max={product.stock}
              />
              <button
                onClick={handleAddToCart}
                disabled={product.stock === 0 || addingToCart}
                className="flex-1 flex items-center justify-center gap-2 bg-[#1a1a1a] text-white py-3 px-6 rounded-xl font-semibold hover:bg-[#C9A84C] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ShoppingCart size={18} />
                {addingToCart ? 'Adding...' : 'Add to Cart'}
              </button>
              <button
                onClick={() => toggleWishlist(product)}
                className={`p-3 rounded-xl border-2 transition-all ${isInWishlist(product._id) ? 'border-red-400 bg-red-50 text-red-500' : 'border-gray-200 hover:border-[#C9A84C] text-gray-400 hover:text-[#C9A84C]'}`}
              >
                <Heart size={20} fill={isInWishlist(product._id) ? 'currentColor' : 'none'} />
              </button>
            </div>

            {/* Buy Now */}
            <button
              onClick={async () => { await handleAddToCart(); navigate('/checkout'); }}
              className="w-full bg-[#C9A84C] text-white py-3 px-6 rounded-xl font-semibold hover:bg-[#8B6914] transition-colors mb-6"
            >
              Buy Now
            </button>

            {/* Trust badges */}
            <div className="grid grid-cols-3 gap-3 p-4 bg-[#F5F0E8] rounded-xl">
              {[
                { icon: Shield, text: '2 Year Warranty' },
                { icon: RotateCcw, text: '30-Day Returns' },
                { icon: Truck, text: 'Free Shipping' },
              ].map(({ icon: Icon, text }) => (
                <div key={text} className="flex flex-col items-center gap-1 text-center">
                  <Icon size={20} className="text-[#C9A84C]" />
                  <span className="text-xs text-gray-600 font-medium">{text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="mt-16">
          <div className="border-b border-gray-200 flex gap-8">
            {['description', 'specifications', 'reviews'].map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`pb-3 text-sm font-semibold capitalize transition-colors border-b-2 ${activeTab === tab ? 'border-[#C9A84C] text-[#C9A84C]' : 'border-transparent text-gray-500 hover:text-gray-800'}`}
              >
                {tab} {tab === 'reviews' && `(${reviews.length})`}
              </button>
            ))}
          </div>

          <div className="py-8">
            {activeTab === 'description' && (
              <div className="prose max-w-none text-gray-600 leading-relaxed">
                <p>{product.description}</p>
              </div>
            )}

            {activeTab === 'specifications' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {product.specifications && Object.entries(
                  product.specifications instanceof Map
                    ? Object.fromEntries(product.specifications)
                    : product.specifications
                ).map(([key, val]) => (
                  <div key={key} className="flex gap-4 py-3 border-b border-gray-100">
                    <span className="text-sm font-semibold text-gray-700 w-32 flex-shrink-0">{key}</span>
                    <span className="text-sm text-gray-600">{val}</span>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'reviews' && (
              <div className="space-y-6">
                {reviews.map(review => (
                  <div key={review._id} className="bg-gray-50 rounded-xl p-5">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-[#C9A84C] text-white flex items-center justify-center font-bold text-sm">
                          {review.name?.[0] || 'U'}
                        </div>
                        <div>
                          <p className="font-semibold text-sm text-gray-800">{review.name || review.user?.name}</p>
                          <p className="text-xs text-gray-400">{new Date(review.createdAt).toLocaleDateString('en-IN')}</p>
                        </div>
                      </div>
                      <div className="flex text-yellow-400">
                        {[1,2,3,4,5].map(s => <Star key={s} size={14} fill={s <= review.rating ? '#FBBF24' : 'none'} className={s <= review.rating ? 'text-yellow-400' : 'text-gray-200'} />)}
                      </div>
                    </div>
                    <p className="text-sm text-gray-600">{review.comment}</p>
                  </div>
                ))}

                {/* Review Form */}
                {user && (
                  <div className="mt-8 bg-[#F5F0E8] rounded-xl p-6">
                    <h4 className="font-serif text-lg font-bold mb-4">Write a Review</h4>
                    <form onSubmit={handleReviewSubmit} className="space-y-4">
                      <div>
                        <label className="text-sm font-medium text-gray-700 mb-2 block">Rating</label>
                        <StarRating
                          interactive
                          rating={reviewForm.rating}
                          onChange={r => setReviewForm(f => ({ ...f, rating: r }))}
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-700 mb-2 block">Your Review</label>
                        <textarea
                          rows={4}
                          value={reviewForm.comment}
                          onChange={e => setReviewForm(f => ({ ...f, comment: e.target.value }))}
                          placeholder="Share your experience with this product..."
                          className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A84C] resize-none"
                          required
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={submittingReview}
                        className="bg-[#C9A84C] text-white px-6 py-2.5 rounded-xl font-semibold hover:bg-[#8B6914] transition-colors disabled:opacity-50"
                      >
                        {submittingReview ? 'Submitting...' : 'Submit Review'}
                      </button>
                    </form>
                  </div>
                )}

                {!user && (
                  <div className="text-center py-6 bg-gray-50 rounded-xl">
                    <p className="text-gray-500 text-sm">
                      <Link to="/login" className="text-[#C9A84C] font-semibold hover:underline">Login</Link> to write a review
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Related Products */}
        <div className="mt-12">
          <h2 className="font-serif text-2xl font-bold text-gray-900 mb-6">You May Also Like</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {RELATED.map(p => <ProductCard key={p._id} product={p} />)}
          </div>
        </div>
      </div>
    </div>
  );
}
