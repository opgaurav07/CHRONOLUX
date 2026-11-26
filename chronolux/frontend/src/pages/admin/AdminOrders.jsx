import { useState, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';
import axios from '../../api/axios';
import toast from 'react-hot-toast';

const STATUS_COLORS = { pending: 'bg-yellow-100 text-yellow-700', confirmed: 'bg-blue-100 text-blue-700', processing: 'bg-purple-100 text-purple-700', shipped: 'bg-indigo-100 text-indigo-700', delivered: 'bg-green-100 text-green-700', cancelled: 'bg-red-100 text-red-700' };
const STATUSES = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];

const MOCK_ORDERS = Array.from({ length: 8 }, (_, i) => ({
  _id: `ORD00${i + 1}`, createdAt: new Date(Date.now() - i * 86400000).toISOString(),
  user: { name: ['Rahul Sharma', 'Priya Patel', 'Arjun Mehta', 'Sneha K', 'Vikram S', 'Anika R', 'Dev M', 'Riya T'][i] },
  totalPrice: [7499, 21999, 2499, 85000, 4999, 12999, 35000, 1999][i],
  orderStatus: STATUSES[i % 6],
  paymentMethod: i % 2 === 0 ? 'cod' : 'razorpay',
  items: [{ name: 'ChronoLux Timepiece', quantity: 1 }],
}));

export default function AdminOrders() {
  const [orders, setOrders] = useState(MOCK_ORDERS);
  const [filterStatus, setFilterStatus] = useState('all');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchOrders = async () => {
      setLoading(true);
      try {
        const res = await axios.get('/orders/admin/all');
        if (res.data.success) setOrders(res.data.data);
      } catch { /* use mock */ } finally { setLoading(false); }
    };
    fetchOrders();
  }, []);

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await axios.put(`/orders/${orderId}/status`, { orderStatus: newStatus });
      setOrders(prev => prev.map(o => o._id === orderId ? { ...o, orderStatus: newStatus } : o));
      toast.success('Order status updated');
    } catch {
      // Update locally for demo
      setOrders(prev => prev.map(o => o._id === orderId ? { ...o, orderStatus: newStatus } : o));
      toast.success('Order status updated (demo)');
    }
  };

  const filtered = filterStatus === 'all' ? orders : orders.filter(o => o.orderStatus === filterStatus);

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-serif text-2xl font-bold text-gray-900">Orders</h1>
        <p className="text-gray-500 text-sm">{orders.length} total orders</p>
      </div>

      <div className="flex gap-2 mb-5 flex-wrap">
        {['all', ...STATUSES].map(s => (
          <button key={s} onClick={() => setFilterStatus(s)}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold capitalize transition-all ${filterStatus === s ? 'bg-[#1a1a1a] text-white' : 'bg-white border border-gray-200 text-gray-500 hover:border-gray-300'}`}>
            {s}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="bg-gray-50">
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase">Order ID</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase">Customer</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase">Amount</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase">Payment</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase">Date</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase">Status</th>
            </tr></thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map(order => (
                <tr key={order._id} className="hover:bg-gray-50">
                  <td className="px-5 py-3 font-mono text-xs text-gray-500">#{order._id?.slice(-6)}</td>
                  <td className="px-5 py-3 font-medium text-gray-800">{order.user?.name || 'N/A'}</td>
                  <td className="px-5 py-3 font-semibold">₹{order.totalPrice?.toLocaleString('en-IN')}</td>
                  <td className="px-5 py-3 text-xs text-gray-500">{order.paymentMethod === 'cod' ? '💵 COD' : '💳 Online'}</td>
                  <td className="px-5 py-3 text-xs text-gray-400">{new Date(order.createdAt).toLocaleDateString('en-IN')}</td>
                  <td className="px-5 py-3">
                    <div className="relative">
                      <select
                        value={order.orderStatus}
                        onChange={e => handleStatusChange(order._id, e.target.value)}
                        className={`text-xs font-semibold px-3 py-1.5 rounded-full border-0 cursor-pointer focus:ring-2 focus:ring-[#C9A84C] capitalize appearance-none pr-6 ${STATUS_COLORS[order.orderStatus] || 'bg-gray-100 text-gray-600'}`}
                      >
                        {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                      <ChevronDown size={10} className="absolute right-1.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
