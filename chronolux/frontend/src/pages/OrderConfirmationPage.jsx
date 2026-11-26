import { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CheckCircle, Package, Truck, Home, ShoppingBag } from 'lucide-react';

export default function OrderConfirmationPage() {
  const { id } = useParams();

  useEffect(() => { window.scrollTo(0, 0); }, []);

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="max-w-lg w-full text-center">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-10">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle size={40} className="text-green-500" />
          </div>
          <h1 className="font-serif text-3xl font-bold text-gray-900 mb-2">Order Confirmed!</h1>
          <p className="text-gray-500 mb-6">
            Thank you for your purchase. Your timepiece is being prepared with the utmost care.
          </p>

          <div className="bg-[#F5F0E8] rounded-xl p-4 mb-6 text-left">
            <p className="text-xs text-gray-500 mb-1">Order ID</p>
            <p className="font-mono font-bold text-gray-800 text-sm">{id}</p>
          </div>

          <div className="flex items-center justify-around mb-8">
            {[
              { icon: Package, label: 'Processing', done: true },
              { icon: Truck, label: 'Shipping', done: false },
              { icon: Home, label: 'Delivered', done: false },
            ].map(({ icon: Icon, label, done }) => (
              <div key={label} className="flex flex-col items-center gap-2">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${done ? 'bg-[#C9A84C] text-white' : 'bg-gray-100 text-gray-400'}`}>
                  <Icon size={18} />
                </div>
                <span className="text-xs font-medium text-gray-500">{label}</span>
              </div>
            ))}
          </div>

          <p className="text-sm text-gray-500 mb-6">
            📦 Estimated delivery: <strong>3–5 business days</strong><br />
            You'll receive tracking info via email.
          </p>

          <div className="flex gap-3">
            <Link to="/orders" className="flex-1 border-2 border-[#C9A84C] text-[#C9A84C] py-3 rounded-xl font-semibold hover:bg-[#C9A84C] hover:text-white transition-colors text-sm">
              View Orders
            </Link>
            <Link to="/shop" className="flex-1 bg-[#1a1a1a] text-white py-3 rounded-xl font-semibold hover:bg-[#C9A84C] transition-colors flex items-center justify-center gap-2 text-sm">
              <ShoppingBag size={16} /> Shop More
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
