import { useState, useEffect } from 'react';
import { Package, ChevronRight, Eye, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';
import axios from '../api/axios';

const STATUS_COLORS = {
  pending: 'bg-yellow-100 text-yellow-700',
  confirmed: 'bg-blue-100 text-blue-700',
  processing: 'bg-purple-100 text-purple-700',
  shipped: 'bg-indigo-100 text-indigo-700',
  delivered: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
};

const MOCK_ORDERS = [
  { _id: 'ORD001', createdAt: '2024-11-20', orderStatus: 'delivered', totalPrice: 7499, items: [{ name: 'Royal Heritage Wall Clock', quantity: 1, image: '' }] },
  { _id: 'ORD002', createdAt: '2024-11-15', orderStatus: 'shipped', totalPrice: 21999, items: [{ name: 'Titan Luxury Watch', quantity: 1, image: '' }] },
  { _id: 'ORD003', createdAt: '2024-11-10', orderStatus: 'pending', totalPrice: 2499, items: [{ name: 'Smart Echo Clock', quantity: 2, image: '' }] },
];

export default function OrdersPage() {
  const [orders, setOrders] = useState(MOCK_ORDERS);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchOrders = async () => {
      setLoading(true);
      try {
        const res = await axios.get('/orders/my');
        if (res.data.success) setOrders(res.data.data);
      } catch { /* use mock */ } finally { setLoading(false); }
    };
    fetchOrders();
  }, []);

  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="bg-[#1a1a1a] text-white py-8">
        <div className="max-w-4xl mx-auto px-4">
          <h1 className="font-serif text-2xl font-bold">My Orders</h1>
          <div className="flex items-center gap-2 text-sm text-gray-400 mt-1">
            <Link to="/" className="hover:text-[#C9A84C]">Home</Link>
            <ChevronRight size={14} /> <span className="text-[#C9A84C]">Orders</span>
          </div>
        </div>
      </div>
      <div className="max-w-4xl mx-auto px-4 py-8">
        {orders.length === 0 ? (
          <div className="text-center py-16">
            <Package size={48} className="text-gray-200 mx-auto mb-4" />
            <h2 className="font-serif text-xl font-bold text-gray-700 mb-2">No orders yet</h2>
            <Link to="/shop" className="text-[#C9A84C] font-semibold hover:underline">Start Shopping</Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map(order => (
              <div key={order._id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="text-xs text-gray-400 font-mono">#{order._id}</p>
                    <p className="text-xs text-gray-400 flex items-center gap-1 mt-0.5">
                      <Clock size={10} /> {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`text-xs font-semibold px-3 py-1 rounded-full capitalize ${STATUS_COLORS[order.orderStatus] || 'bg-gray-100 text-gray-600'}`}>
                      {order.orderStatus}
                    </span>
                    <span className="font-bold text-gray-900">₹{order.totalPrice?.toLocaleString('en-IN')}</span>
                  </div>
                </div>
                <div className="space-y-2">
                  {order.items?.map((item, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-[#F5F0E8] flex-shrink-0 overflow-hidden">
                        {item.image ? <img src={item.image} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-xs text-[#C9A84C]">🕐</div>}
                      </div>
                      <div className="text-sm text-gray-700">{item.name} <span className="text-gray-400">× {item.quantity}</span></div>
                    </div>
                  ))}
                </div>
                <div className="mt-3 pt-3 border-t border-gray-100 flex justify-between items-center">
                  <span className="text-xs text-gray-400">{order.paymentMethod === 'cod' ? '💵 Cash on Delivery' : '💳 Online Payment'}</span>
                  <button className="text-sm text-[#C9A84C] hover:underline flex items-center gap-1 font-medium">
                    <Eye size={14} /> View Details
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
