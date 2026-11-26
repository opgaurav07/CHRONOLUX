import { useState, useEffect } from 'react';
import { DollarSign, ShoppingBag, Users, Package, TrendingUp, Clock } from 'lucide-react';
import axios from '../../api/axios';

const MOCK_STATS = {
  totalRevenue: 2847500, totalOrders: 384, totalProducts: 24, totalUsers: 1247,
  recentOrders: [
    { _id: 'ORD001', user: { name: 'Rahul Sharma' }, totalPrice: 7499, orderStatus: 'delivered', createdAt: '2024-11-26' },
    { _id: 'ORD002', user: { name: 'Priya Patel' }, totalPrice: 21999, orderStatus: 'shipped', createdAt: '2024-11-25' },
    { _id: 'ORD003', user: { name: 'Arjun Mehta' }, totalPrice: 2499, orderStatus: 'processing', createdAt: '2024-11-24' },
    { _id: 'ORD004', user: { name: 'Sneha Kapoor' }, totalPrice: 85000, orderStatus: 'confirmed', createdAt: '2024-11-24' },
    { _id: 'ORD005', user: { name: 'Vikram Singh' }, totalPrice: 4999, orderStatus: 'pending', createdAt: '2024-11-23' },
  ],
  monthlySales: [45000, 72000, 68000, 95000, 112000, 134000, 98000, 145000, 167000, 189000, 212000, 247500],
};

const STATUS_COLORS = { pending: 'bg-yellow-100 text-yellow-700', confirmed: 'bg-blue-100 text-blue-700', processing: 'bg-purple-100 text-purple-700', shipped: 'bg-indigo-100 text-indigo-700', delivered: 'bg-green-100 text-green-700', cancelled: 'bg-red-100 text-red-700' };
const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

export default function AdminDashboard() {
  const [stats, setStats] = useState(MOCK_STATS);

  useEffect(() => {
    axios.get('/admin/dashboard').then(res => { if (res.data.success) setStats(res.data.data); }).catch(() => {});
  }, []);

  const maxSale = Math.max(...stats.monthlySales);
  const cards = [
    { title: 'Total Revenue', value: `₹${(stats.totalRevenue / 100000).toFixed(1)}L`, icon: DollarSign, color: 'from-amber-400 to-amber-600', change: '+12.5%' },
    { title: 'Total Orders', value: stats.totalOrders, icon: ShoppingBag, color: 'from-blue-400 to-blue-600', change: '+8.3%' },
    { title: 'Total Products', value: stats.totalProducts, icon: Package, color: 'from-purple-400 to-purple-600', change: '+2' },
    { title: 'Total Customers', value: stats.totalUsers, icon: Users, color: 'from-green-400 to-green-600', change: '+24' },
  ];

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-serif text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 text-sm">Welcome back! Here's what's happening.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
        {cards.map(({ title, value, icon: Icon, color, change }) => (
          <div key={title} className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center`}>
                <Icon size={20} className="text-white" />
              </div>
              <span className="text-xs font-semibold text-green-600 bg-green-50 px-2 py-0.5 rounded-full flex items-center gap-1">
                <TrendingUp size={10} /> {change}
              </span>
            </div>
            <div className="text-2xl font-bold text-gray-900">{value}</div>
            <div className="text-sm text-gray-500 mt-0.5">{title}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
        {/* Revenue Chart */}
        <div className="xl:col-span-3 bg-white rounded-xl border border-gray-100 p-6 shadow-sm">
          <h2 className="font-semibold text-gray-800 mb-5">Monthly Revenue (2024)</h2>
          <div className="flex items-end gap-2 h-40">
            {stats.monthlySales.map((sale, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-1">
                <div
                  className="w-full rounded-t-md bg-gradient-to-t from-[#8B6914] to-[#C9A84C] transition-all hover:opacity-80"
                  style={{ height: `${(sale / maxSale) * 100}%`, minHeight: '4px' }}
                  title={`₹${sale.toLocaleString('en-IN')}`}
                />
                <span className="text-[9px] text-gray-400">{MONTHS[i]}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Links */}
        <div className="xl:col-span-2 bg-white rounded-xl border border-gray-100 p-6 shadow-sm">
          <h2 className="font-semibold text-gray-800 mb-4">Quick Actions</h2>
          <div className="space-y-2">
            {[
              { label: 'Add New Product', href: '/admin/products/add', emoji: '➕' },
              { label: 'Manage Orders', href: '/admin/orders', emoji: '📦' },
              { label: 'View Customers', href: '/admin/users', emoji: '👥' },
              { label: 'Create Coupon', href: '/admin/coupons', emoji: '🎫' },
              { label: 'Manage Categories', href: '/admin/categories', emoji: '🏷️' },
            ].map(({ label, href, emoji }) => (
              <a key={href} href={href} className="flex items-center gap-3 p-3 rounded-xl hover:bg-[#F5F0E8] transition-colors text-sm text-gray-700 font-medium">
                <span>{emoji}</span> {label}
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="mt-6 bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-800">Recent Orders</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="bg-gray-50">
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Order</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Customer</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Amount</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Date</th>
            </tr></thead>
            <tbody className="divide-y divide-gray-50">
              {stats.recentOrders?.map(order => (
                <tr key={order._id} className="hover:bg-gray-50">
                  <td className="px-5 py-3 font-mono text-xs text-gray-500">#{order._id?.slice(-6)}</td>
                  <td className="px-5 py-3 font-medium text-gray-800">{order.user?.name}</td>
                  <td className="px-5 py-3 font-semibold text-gray-900">₹{order.totalPrice?.toLocaleString('en-IN')}</td>
                  <td className="px-5 py-3"><span className={`text-xs font-semibold px-2.5 py-1 rounded-full capitalize ${STATUS_COLORS[order.orderStatus] || 'bg-gray-100 text-gray-600'}`}>{order.orderStatus}</span></td>
                  <td className="px-5 py-3 text-gray-400 text-xs flex items-center gap-1"><Clock size={10} /> {new Date(order.createdAt).toLocaleDateString('en-IN')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
