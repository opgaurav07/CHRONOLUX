import { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { ChevronRight, MapPin, CreditCard, CheckCircle, Truck } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import axios from '../api/axios';
import toast from 'react-hot-toast';

const STEPS = ['Shipping', 'Payment', 'Review'];

export default function CheckoutPage() {
  const { cartItems, cartTotal, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { discount = 0, couponCode = '', shipping = 199 } = location.state || {};

  const [step, setStep] = useState(0);
  const [address, setAddress] = useState({
    name: user?.name || '', phone: user?.phone || '',
    street: '', city: '', state: '', pincode: '', country: 'India',
  });
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [loading, setLoading] = useState(false);

  const finalTotal = cartTotal - discount + (cartTotal >= 10000 ? 0 : shipping);

  const handleAddressSubmit = (e) => {
    e.preventDefault();
    const { name, phone, street, city, state, pincode } = address;
    if (!name || !phone || !street || !city || !state || !pincode) {
      toast.error('Please fill all address fields'); return;
    }
    setStep(1);
  };

  const loadRazorpay = () =>
    new Promise(resolve => {
      if (window.Razorpay) return resolve(true);
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });

  const handlePlaceOrder = async () => {
    setLoading(true);
    try {
      const orderData = {
        items: cartItems.map(item => ({
          product: item._id || item.product,
          name: item.name,
          price: item.price || item.discountPrice,
          quantity: item.quantity,
          image: item.image || item.images?.[0] || '',
        })),
        shippingAddress: address,
        paymentMethod,
        itemsPrice: cartTotal,
        shippingPrice: cartTotal >= 10000 ? 0 : shipping,
        discountAmount: discount,
        totalPrice: finalTotal,
        couponCode,
      };

      if (paymentMethod === 'cod') {
        const res = await axios.post('/orders', { ...orderData, isPaid: false });
        clearCart();
        navigate(`/order-confirmation/${res.data.data._id}`);
      } else {
        // Razorpay
        const loaded = await loadRazorpay();
        if (!loaded) { toast.error('Payment gateway failed to load'); setLoading(false); return; }

        const rzpRes = await axios.post('/payment/create-order', { amount: finalTotal });
        const { orderId, currency, amount: rzpAmount } = rzpRes.data.data;

        const options = {
          key: import.meta.env.VITE_RAZORPAY_KEY_ID || 'rzp_test_placeholder',
          amount: rzpAmount,
          currency,
          name: 'ChronoLux',
          description: 'Premium Timepieces',
          order_id: orderId,
          handler: async (response) => {
            const verifyRes = await axios.post('/payment/verify', {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            if (verifyRes.data.success) {
              const orderRes = await axios.post('/orders', {
                ...orderData,
                isPaid: true,
                paidAt: new Date().toISOString(),
                paymentResult: { id: response.razorpay_payment_id, status: 'paid' },
              });
              clearCart();
              navigate(`/order-confirmation/${orderRes.data.data._id}`);
            }
          },
          prefill: { name: address.name, contact: address.phone, email: user?.email || '' },
          theme: { color: '#C9A84C' },
        };
        const rzp = new window.Razorpay(options);
        rzp.open();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="bg-[#1a1a1a] text-white py-8">
        <div className="max-w-5xl mx-auto px-4">
          <h1 className="font-serif text-2xl font-bold mb-1">Checkout</h1>
          <div className="flex items-center gap-2 text-sm text-gray-400">
            <Link to="/" className="hover:text-[#C9A84C]">Home</Link>
            <ChevronRight size={14} />
            <Link to="/cart" className="hover:text-[#C9A84C]">Cart</Link>
            <ChevronRight size={14} />
            <span className="text-[#C9A84C]">Checkout</span>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-8">
        {/* Step indicator */}
        <div className="flex items-center justify-center mb-10">
          {STEPS.map((s, i) => (
            <div key={s} className="flex items-center">
              <div className="flex flex-col items-center">
                <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm transition-all ${i < step ? 'bg-green-500 text-white' : i === step ? 'bg-[#C9A84C] text-white' : 'bg-gray-200 text-gray-400'}`}>
                  {i < step ? <CheckCircle size={18} /> : i + 1}
                </div>
                <span className={`text-xs mt-1 font-medium ${i === step ? 'text-[#C9A84C]' : 'text-gray-400'}`}>{s}</span>
              </div>
              {i < STEPS.length - 1 && (
                <div className={`w-16 sm:w-24 h-0.5 mx-2 mb-4 ${i < step ? 'bg-green-500' : 'bg-gray-200'}`} />
              )}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            {/* Step 0: Shipping */}
            {step === 0 && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <h2 className="font-serif text-xl font-bold mb-5 flex items-center gap-2"><MapPin className="text-[#C9A84C]" size={20} /> Shipping Address</h2>
                <form onSubmit={handleAddressSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium text-gray-700 mb-1 block">Full Name *</label>
                      <input type="text" value={address.name} onChange={e => setAddress(a => ({ ...a, name: e.target.value }))}
                        className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A84C]" required placeholder="Rahul Sharma" />
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-700 mb-1 block">Phone Number *</label>
                      <input type="tel" value={address.phone} onChange={e => setAddress(a => ({ ...a, phone: e.target.value }))}
                        className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A84C]" required placeholder="+91 9876543210" />
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-1 block">Street Address *</label>
                    <textarea rows={2} value={address.street} onChange={e => setAddress(a => ({ ...a, street: e.target.value }))}
                      className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A84C] resize-none" required placeholder="House No, Street, Area" />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="text-sm font-medium text-gray-700 mb-1 block">City *</label>
                      <input type="text" value={address.city} onChange={e => setAddress(a => ({ ...a, city: e.target.value }))}
                        className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A84C]" required placeholder="Mumbai" />
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-700 mb-1 block">State *</label>
                      <input type="text" value={address.state} onChange={e => setAddress(a => ({ ...a, state: e.target.value }))}
                        className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A84C]" required placeholder="Maharashtra" />
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-700 mb-1 block">Pincode *</label>
                      <input type="text" value={address.pincode} onChange={e => setAddress(a => ({ ...a, pincode: e.target.value }))}
                        className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A84C]" required placeholder="400001" />
                    </div>
                  </div>
                  <button type="submit" className="w-full bg-[#C9A84C] text-white py-3 rounded-xl font-semibold hover:bg-[#8B6914] transition-colors">
                    Continue to Payment
                  </button>
                </form>
              </div>
            )}

            {/* Step 1: Payment */}
            {step === 1 && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <h2 className="font-serif text-xl font-bold mb-5 flex items-center gap-2"><CreditCard className="text-[#C9A84C]" size={20} /> Payment Method</h2>
                <div className="space-y-3 mb-6">
                  {[
                    { value: 'cod', label: 'Cash on Delivery', icon: '💵', desc: 'Pay when your order arrives' },
                    { value: 'razorpay', label: 'Pay Online', icon: '💳', desc: 'Cards, UPI, Net Banking via Razorpay' },
                  ].map(opt => (
                    <label key={opt.value} className={`flex items-center gap-4 p-4 border-2 rounded-xl cursor-pointer transition-all ${paymentMethod === opt.value ? 'border-[#C9A84C] bg-amber-50' : 'border-gray-200 hover:border-gray-300'}`}>
                      <input type="radio" name="payment" value={opt.value} checked={paymentMethod === opt.value}
                        onChange={e => setPaymentMethod(e.target.value)} className="accent-[#C9A84C]" />
                      <span className="text-2xl">{opt.icon}</span>
                      <div>
                        <p className="font-semibold text-gray-800">{opt.label}</p>
                        <p className="text-xs text-gray-500">{opt.desc}</p>
                      </div>
                    </label>
                  ))}
                </div>
                <div className="flex gap-4">
                  <button onClick={() => setStep(0)} className="flex-1 border-2 border-gray-200 py-3 rounded-xl font-semibold text-gray-600 hover:border-gray-300 transition-colors">
                    Back
                  </button>
                  <button onClick={() => setStep(2)} className="flex-1 bg-[#C9A84C] text-white py-3 rounded-xl font-semibold hover:bg-[#8B6914] transition-colors">
                    Review Order
                  </button>
                </div>
              </div>
            )}

            {/* Step 2: Review */}
            {step === 2 && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <h2 className="font-serif text-xl font-bold mb-5">Review Order</h2>
                <div className="mb-5 p-4 bg-gray-50 rounded-xl">
                  <h3 className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2"><MapPin size={14} /> Shipping to</h3>
                  <p className="text-sm text-gray-600">{address.name} · {address.phone}</p>
                  <p className="text-sm text-gray-600">{address.street}, {address.city}, {address.state} - {address.pincode}</p>
                </div>
                <div className="mb-5 p-4 bg-gray-50 rounded-xl">
                  <h3 className="text-sm font-semibold text-gray-700 mb-2">Payment</h3>
                  <p className="text-sm text-gray-600">{paymentMethod === 'cod' ? '💵 Cash on Delivery' : '💳 Online Payment (Razorpay)'}</p>
                </div>
                <div className="mb-5 space-y-3">
                  {cartItems.map((item, i) => (
                    <div key={i} className="flex items-center gap-3 py-2 border-b border-gray-100 last:border-0">
                      <img src={item.image || item.images?.[0] || `https://placehold.co/48x48/F5F0E8/C9A84C?text=C`}
                        className="w-12 h-12 rounded-lg object-cover bg-[#F5F0E8]"
                        onError={e => e.target.src = `https://placehold.co/48x48/F5F0E8/C9A84C?text=C`} alt="" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-800">{item.name}</p>
                        <p className="text-xs text-gray-400">Qty: {item.quantity}</p>
                      </div>
                      <span className="text-sm font-semibold">₹{((item.price || item.discountPrice) * item.quantity).toLocaleString('en-IN')}</span>
                    </div>
                  ))}
                </div>
                <div className="flex gap-4">
                  <button onClick={() => setStep(1)} className="flex-1 border-2 border-gray-200 py-3 rounded-xl font-semibold text-gray-600 hover:border-gray-300">Back</button>
                  <button
                    onClick={handlePlaceOrder}
                    disabled={loading}
                    className="flex-1 bg-[#C9A84C] text-white py-3 rounded-xl font-semibold hover:bg-[#8B6914] transition-colors disabled:opacity-50"
                  >
                    {loading ? 'Placing Order...' : `Place Order · ₹${finalTotal.toLocaleString('en-IN')}`}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Order Summary */}
          <div>
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 sticky top-24">
              <h3 className="font-serif text-lg font-bold mb-4">Order Summary</h3>
              <div className="space-y-2 mb-4 text-sm">
                <div className="flex justify-between"><span className="text-gray-500">Subtotal</span><span>₹{cartTotal.toLocaleString('en-IN')}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Shipping</span><span className={cartTotal >= 10000 ? 'text-green-600' : ''}>{cartTotal >= 10000 ? 'FREE' : `₹${shipping}`}</span></div>
                {discount > 0 && <div className="flex justify-between"><span className="text-green-600">Discount</span><span className="text-green-600">-₹{discount.toLocaleString('en-IN')}</span></div>}
              </div>
              <div className="border-t pt-3 flex justify-between font-bold text-lg">
                <span>Total</span><span className="text-[#C9A84C]">₹{finalTotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="mt-4 flex items-center gap-2 text-xs text-gray-400">
                <Truck size={12} /> Estimated delivery: 3-5 business days
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
