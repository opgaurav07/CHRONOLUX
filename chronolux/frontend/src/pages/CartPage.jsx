import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight, Tag, ChevronRight } from 'lucide-react';
import { useCart } from '../context/CartContext';
import toast from 'react-hot-toast';
import axios from '../api/axios';

export default function CartPage() {
  const { cartItems, removeFromCart, updateQuantity, cartTotal, clearCart } = useCart();
  const navigate = useNavigate();
  const [coupon, setCoupon] = useState('');
  const [discount, setDiscount] = useState(0);
  const [couponCode, setCouponCode] = useState('');
  const [applyingCoupon, setApplyingCoupon] = useState(false);

  const shipping = cartTotal >= 10000 ? 0 : 199;
  const finalTotal = cartTotal - discount + shipping;

  const handleApplyCoupon = async () => {
    if (!coupon.trim()) return;
    setApplyingCoupon(true);
    try {
      const res = await axios.post('/coupons/apply', { code: coupon, orderAmount: cartTotal });
      if (res.data.success) {
        setDiscount(res.data.discountAmount);
        setCouponCode(coupon);
        toast.success(`Coupon applied! You saved ₹${res.data.discountAmount.toLocaleString('en-IN')}`);
      }
    } catch (err) {
      // Try demo coupon
      if (coupon.toUpperCase() === 'CHRONO10') {
        const disc = Math.floor(cartTotal * 0.10);
        setDiscount(disc);
        setCouponCode(coupon);
        toast.success(`Coupon applied! You saved ₹${disc.toLocaleString('en-IN')}`);
      } else {
        toast.error(err.response?.data?.message || 'Invalid coupon code');
      }
    } finally {
      setApplyingCoupon(false);
    }
  };

  const removeCoupon = () => { setDiscount(0); setCouponCode(''); setCoupon(''); };

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center px-4">
        <div className="text-8xl mb-6">🛒</div>
        <h2 className="font-serif text-2xl font-bold text-gray-800 mb-2">Your cart is empty</h2>
        <p className="text-gray-500 mb-8 text-center">Looks like you haven't added any timepieces yet.</p>
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 bg-[#C9A84C] text-white px-8 py-3 rounded-xl font-semibold hover:bg-[#8B6914] transition-colors"
        >
          <ShoppingBag size={18} /> Start Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="bg-[#1a1a1a] text-white py-8">
        <div className="max-w-7xl mx-auto px-4">
          <h1 className="font-serif text-2xl font-bold">Shopping Cart</h1>
          <div className="flex items-center gap-2 text-sm text-gray-400 mt-1">
            <Link to="/" className="hover:text-[#C9A84C]">Home</Link>
            <ChevronRight size={14} /> <span className="text-[#C9A84C]">Cart</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                <h2 className="font-semibold text-gray-800">{cartItems.length} Item{cartItems.length > 1 ? 's' : ''}</h2>
                <button onClick={clearCart} className="text-sm text-red-500 hover:underline">Clear Cart</button>
              </div>
              <div className="divide-y divide-gray-100">
                {cartItems.map(item => (
                  <div key={item._id || item.product} className="p-5 flex gap-4">
                    <div className="w-20 h-20 rounded-xl overflow-hidden bg-[#F5F0E8] flex-shrink-0">
                      <img
                        src={item.image || item.images?.[0] || `https://placehold.co/80x80/F5F0E8/C9A84C?text=Clock`}
                        alt={item.name}
                        className="w-full h-full object-cover"
                        onError={e => e.target.src = `https://placehold.co/80x80/F5F0E8/C9A84C?text=Clock`}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-gray-800 text-sm truncate">{item.name}</h3>
                      {item.brand && <p className="text-xs text-gray-400 mt-0.5">{item.brand}</p>}
                      <p className="text-[#C9A84C] font-bold mt-1">₹{(item.price || item.discountPrice).toLocaleString('en-IN')}</p>
                    </div>
                    <div className="flex flex-col items-end justify-between">
                      <button onClick={() => removeFromCart(item._id || item.product)} className="text-gray-300 hover:text-red-500 transition-colors">
                        <Trash2 size={16} />
                      </button>
                      <div className="flex items-center gap-2 border border-gray-200 rounded-lg">
                        <button
                          onClick={() => updateQuantity(item._id || item.product, item.quantity - 1)}
                          className="p-1.5 hover:bg-gray-100 rounded-l-lg transition-colors"
                          disabled={item.quantity <= 1}
                        >
                          <Minus size={14} />
                        </button>
                        <span className="w-8 text-center text-sm font-semibold">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item._id || item.product, item.quantity + 1)}
                          className="p-1.5 hover:bg-gray-100 rounded-r-lg transition-colors"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Coupon */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
              <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2"><Tag size={16} className="text-[#C9A84C]" /> Apply Coupon</h3>
              {couponCode ? (
                <div className="flex items-center gap-3 bg-green-50 border border-green-200 rounded-xl px-4 py-3">
                  <span className="text-green-700 font-semibold text-sm">🎉 "{couponCode}" applied — Saved ₹{discount.toLocaleString('en-IN')}</span>
                  <button onClick={removeCoupon} className="ml-auto text-red-500 text-xs hover:underline">Remove</button>
                </div>
              ) : (
                <div className="flex gap-3">
                  <input
                    type="text"
                    value={coupon}
                    onChange={e => setCoupon(e.target.value.toUpperCase())}
                    placeholder="Enter coupon code (try CHRONO10)"
                    className="flex-1 border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A84C]"
                    onKeyDown={e => e.key === 'Enter' && handleApplyCoupon()}
                  />
                  <button
                    onClick={handleApplyCoupon}
                    disabled={applyingCoupon || !coupon}
                    className="bg-[#1a1a1a] text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-[#C9A84C] transition-colors disabled:opacity-50"
                  >
                    {applyingCoupon ? '...' : 'Apply'}
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 sticky top-24">
              <h2 className="font-serif text-lg font-bold text-gray-900 mb-5">Order Summary</h2>
              <div className="space-y-3 mb-5">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Subtotal ({cartItems.length} items)</span>
                  <span className="font-medium">₹{cartTotal.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Shipping</span>
                  <span className={shipping === 0 ? 'text-green-600 font-medium' : 'font-medium'}>
                    {shipping === 0 ? 'FREE' : `₹${shipping}`}
                  </span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-green-600">Coupon Discount</span>
                    <span className="text-green-600 font-medium">-₹{discount.toLocaleString('en-IN')}</span>
                  </div>
                )}
                {shipping > 0 && (
                  <p className="text-xs text-gray-400 bg-amber-50 px-3 py-2 rounded-lg">
                    Add ₹{(10000 - cartTotal).toLocaleString('en-IN')} more for FREE shipping!
                  </p>
                )}
              </div>
              <div className="border-t border-gray-100 pt-4 mb-5">
                <div className="flex justify-between font-bold text-lg">
                  <span>Total</span>
                  <span className="text-[#C9A84C]">₹{finalTotal.toLocaleString('en-IN')}</span>
                </div>
              </div>
              <button
                onClick={() => navigate('/checkout', { state: { discount, couponCode, shipping } })}
                className="w-full flex items-center justify-center gap-2 bg-[#C9A84C] text-white py-3.5 rounded-xl font-semibold hover:bg-[#8B6914] transition-colors"
              >
                Proceed to Checkout <ArrowRight size={18} />
              </button>
              <Link to="/shop" className="block text-center text-sm text-gray-500 hover:text-[#C9A84C] mt-4 transition-colors">
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
