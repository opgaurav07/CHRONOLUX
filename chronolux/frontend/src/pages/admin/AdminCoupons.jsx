import { useState, useEffect } from 'react';
import { Plus, Trash2, Edit2, X } from 'lucide-react';
import axios from '../../api/axios';
import toast from 'react-hot-toast';

const MOCK_COUPONS = [
  { _id: 'c1', code: 'CHRONO10', discountType: 'percentage', discountValue: 10, minOrderValue: 1000, maxDiscount: 500, usageLimit: 100, usedCount: 23, isActive: true, expiryDate: '2025-12-31' },
  { _id: 'c2', code: 'FLAT200', discountType: 'fixed', discountValue: 200, minOrderValue: 2000, maxDiscount: 200, usageLimit: 50, usedCount: 12, isActive: true, expiryDate: '2025-06-30' },
  { _id: 'c3', code: 'NEWUSER20', discountType: 'percentage', discountValue: 20, minOrderValue: 500, maxDiscount: 1000, usageLimit: 1, usedCount: 0, isActive: false, expiryDate: '2025-03-31' },
];

const defaultForm = { code: '', discountType: 'percentage', discountValue: '', minOrderValue: '', maxDiscount: '', usageLimit: '', expiryDate: '', isActive: true };

export default function AdminCoupons() {
  const [coupons, setCoupons] = useState(MOCK_COUPONS);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(defaultForm);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    axios.get('/coupons/admin/all').then(res => { if (res.data.success) setCoupons(res.data.data); }).catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await axios.post('/coupons', form);
      setCoupons(prev => [res.data.data, ...prev]);
      toast.success('Coupon created!');
      setShowForm(false);
      setForm(defaultForm);
    } catch {
      setCoupons(prev => [{ ...form, _id: Date.now().toString(), usedCount: 0 }, ...prev]);
      toast.success('Coupon created (demo)!');
      setShowForm(false);
      setForm(defaultForm);
    } finally { setLoading(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this coupon?')) return;
    try { await axios.delete(`/coupons/${id}`); } catch { }
    setCoupons(prev => prev.filter(c => c._id !== id));
    toast.success('Coupon deleted');
  };

  const toggleActive = async (id, current) => {
    try { await axios.put(`/coupons/${id}`, { isActive: !current }); } catch { }
    setCoupons(prev => prev.map(c => c._id === id ? { ...c, isActive: !c.isActive } : c));
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-serif text-2xl font-bold text-gray-900">Coupons</h1>
          <p className="text-gray-500 text-sm">{coupons.length} coupons</p>
        </div>
        <button onClick={() => setShowForm(true)} className="flex items-center gap-2 bg-[#C9A84C] text-white px-5 py-2.5 rounded-xl font-semibold hover:bg-[#8B6914] transition-colors text-sm">
          <Plus size={16} /> New Coupon
        </button>
      </div>

      {/* Create Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-serif text-xl font-bold">Create Coupon</h2>
              <button onClick={() => setShowForm(false)} className="p-1 hover:bg-gray-100 rounded-lg"><X size={18} /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1 block">Coupon Code *</label>
                <input type="text" required value={form.code} onChange={e => setForm(f => ({ ...f, code: e.target.value.toUpperCase() }))}
                  placeholder="e.g. SAVE20" className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A84C]" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">Type *</label>
                  <select value={form.discountType} onChange={e => setForm(f => ({ ...f, discountType: e.target.value }))}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A84C]">
                    <option value="percentage">Percentage (%)</option>
                    <option value="fixed">Fixed (₹)</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">Value *</label>
                  <input type="number" required min="1" value={form.discountValue} onChange={e => setForm(f => ({ ...f, discountValue: e.target.value }))}
                    placeholder={form.discountType === 'percentage' ? '10' : '200'} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A84C]" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">Min Order (₹)</label>
                  <input type="number" min="0" value={form.minOrderValue} onChange={e => setForm(f => ({ ...f, minOrderValue: e.target.value }))}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A84C]" />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">Max Discount (₹)</label>
                  <input type="number" min="0" value={form.maxDiscount} onChange={e => setForm(f => ({ ...f, maxDiscount: e.target.value }))}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A84C]" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">Usage Limit</label>
                  <input type="number" min="1" value={form.usageLimit} onChange={e => setForm(f => ({ ...f, usageLimit: e.target.value }))}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A84C]" />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">Expiry Date</label>
                  <input type="date" value={form.expiryDate} onChange={e => setForm(f => ({ ...f, expiryDate: e.target.value }))}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A84C]" />
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowForm(false)} className="flex-1 border border-gray-200 py-2.5 rounded-xl text-sm font-semibold hover:bg-gray-50">Cancel</button>
                <button type="submit" disabled={loading} className="flex-1 bg-[#C9A84C] text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-[#8B6914] transition-colors disabled:opacity-50">
                  {loading ? 'Creating...' : 'Create Coupon'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="bg-gray-50">
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase">Code</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase">Discount</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase">Min Order</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase">Usage</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase">Expiry</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase">Status</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase">Actions</th>
            </tr></thead>
            <tbody className="divide-y divide-gray-50">
              {coupons.map(c => (
                <tr key={c._id} className="hover:bg-gray-50">
                  <td className="px-5 py-3 font-mono font-bold text-gray-800">{c.code}</td>
                  <td className="px-5 py-3 text-gray-700">{c.discountType === 'percentage' ? `${c.discountValue}%` : `₹${c.discountValue}`}</td>
                  <td className="px-5 py-3 text-gray-500 text-xs">₹{c.minOrderValue?.toLocaleString('en-IN') || '0'}</td>
                  <td className="px-5 py-3 text-xs text-gray-500">{c.usedCount || 0}/{c.usageLimit || '∞'}</td>
                  <td className="px-5 py-3 text-xs text-gray-400">{c.expiryDate ? new Date(c.expiryDate).toLocaleDateString('en-IN') : '—'}</td>
                  <td className="px-5 py-3">
                    <button onClick={() => toggleActive(c._id, c.isActive)}
                      className={`text-xs font-semibold px-2.5 py-1 rounded-full cursor-pointer ${c.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                      {c.isActive ? 'Active' : 'Inactive'}
                    </button>
                  </td>
                  <td className="px-5 py-3">
                    <button onClick={() => handleDelete(c._id)} className="p-1.5 rounded-lg hover:bg-red-50 text-red-400 hover:text-red-600 transition-colors"><Trash2 size={15} /></button>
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
