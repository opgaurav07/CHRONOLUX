import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Search, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import axios from '../../api/axios';
import toast from 'react-hot-toast';

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`/products?search=${search}&page=${currentPage}&limit=10`);
      if (res.data.success) setProducts(res.data.data);
    } catch { toast.error('Failed to load products'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchProducts(); }, [search, currentPage]);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"?`)) return;
    try {
      await axios.delete(`/products/${id}`);
      toast.success('Product deleted');
      fetchProducts();
    } catch { toast.error('Failed to delete'); }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-serif text-2xl font-bold text-gray-900">Products</h1>
          <p className="text-gray-500 text-sm">{products.length} products total</p>
        </div>
        <Link to="/admin/products/add" className="flex items-center gap-2 bg-[#C9A84C] text-white px-5 py-2.5 rounded-xl font-semibold hover:bg-[#8B6914] transition-colors text-sm">
          <Plus size={16} /> Add Product
        </Link>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-gray-100">
          <div className="relative max-w-sm">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input type="text" value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search products..."
              className="w-full border border-gray-200 rounded-xl pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A84C]" />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="bg-gray-50">
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase">Product</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase">Category</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase">Price</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase">Stock</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase">Rating</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase">Actions</th>
            </tr></thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                <tr><td colSpan={6} className="text-center py-10 text-gray-400">Loading...</td></tr>
              ) : products.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-10 text-gray-400">No products found</td></tr>
              ) : products.map(p => (
                <tr key={p._id} className="hover:bg-gray-50">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <img src={p.images?.[0] || `https://placehold.co/40x40/F5F0E8/C9A84C?text=C`}
                        className="w-10 h-10 rounded-lg object-cover bg-[#F5F0E8]"
                        onError={e => e.target.src = `https://placehold.co/40x40/F5F0E8/C9A84C?text=C`} alt="" />
                      <div>
                        <p className="font-medium text-gray-800 max-w-[180px] truncate">{p.name}</p>
                        <p className="text-xs text-gray-400">{p.brand}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-gray-500 text-xs">{p.category?.name || '—'}</td>
                  <td className="px-5 py-3">
                    <div>
                      <span className="font-semibold text-gray-900">₹{(p.discountPrice || p.price)?.toLocaleString('en-IN')}</span>
                      {p.discountPrice && p.discountPrice < p.price && <span className="text-xs text-gray-400 line-through ml-1">₹{p.price?.toLocaleString('en-IN')}</span>}
                    </div>
                  </td>
                  <td className="px-5 py-3">
                    <span className={`text-xs font-semibold ${p.stock > 10 ? 'text-green-600' : p.stock > 0 ? 'text-yellow-600' : 'text-red-600'}`}>
                      {p.stock > 0 ? p.stock : 'Out of Stock'}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <span className="flex items-center gap-1 text-yellow-500 text-xs font-semibold">
                      <Star size={12} fill="currentColor" /> {p.rating?.toFixed(1)}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2">
                      <Link to={`/admin/products/edit/${p._id}`} className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-500 transition-colors"><Edit2 size={15} /></Link>
                      <button onClick={() => handleDelete(p._id, p.name)} className="p-1.5 rounded-lg hover:bg-red-50 text-red-500 transition-colors"><Trash2 size={15} /></button>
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
