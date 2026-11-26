import { useState, useEffect } from 'react';
import { Plus, Trash2, Edit2, X } from 'lucide-react';
import axios from '../../api/axios';
import toast from 'react-hot-toast';

const MOCK_CATEGORIES = [
  { _id: 'cat1', name: 'Wall Clocks', slug: 'wall-clocks', description: 'Elegant wall clocks', image: 'https://placehold.co/80x80/F5F0E8/C9A84C?text=Wall' },
  { _id: 'cat2', name: 'Digital Clocks', slug: 'digital-clocks', description: 'Modern digital displays', image: 'https://placehold.co/80x80/F5F0E8/C9A84C?text=Digital' },
  { _id: 'cat3', name: 'Analog Clocks', slug: 'analog-clocks', description: 'Classic analog precision', image: 'https://placehold.co/80x80/F5F0E8/C9A84C?text=Analog' },
  { _id: 'cat4', name: 'Table Clocks', slug: 'table-clocks', description: 'Sophisticated table pieces', image: 'https://placehold.co/80x80/F5F0E8/C9A84C?text=Table' },
  { _id: 'cat5', name: 'Luxury Watches', slug: 'luxury-watches', description: 'Premium timepieces', image: 'https://placehold.co/80x80/F5F0E8/C9A84C?text=Luxury' },
  { _id: 'cat6', name: 'Smart Clocks', slug: 'smart-clocks', description: 'Connected smart clocks', image: 'https://placehold.co/80x80/F5F0E8/C9A84C?text=Smart' },
  { _id: 'cat7', name: 'Vintage Clocks', slug: 'vintage-clocks', description: 'Antique-inspired pieces', image: 'https://placehold.co/80x80/F5F0E8/C9A84C?text=Vintage' },
  { _id: 'cat8', name: 'Wooden Clocks', slug: 'wooden-clocks', description: 'Natural wood craftsmanship', image: 'https://placehold.co/80x80/F5F0E8/C9A84C?text=Wood' },
];

const defaultForm = { name: '', description: '', image: '' };

export default function AdminCategories() {
  const [categories, setCategories] = useState(MOCK_CATEGORIES);
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState(defaultForm);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    axios.get('/categories').then(res => { if (res.data.success) setCategories(res.data.data); }).catch(() => {});
  }, []);

  const openEdit = (cat) => { setEditItem(cat); setForm({ name: cat.name, description: cat.description, image: cat.image }); setShowForm(true); };
  const openCreate = () => { setEditItem(null); setForm(defaultForm); setShowForm(true); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const slug = form.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    try {
      if (editItem) {
        await axios.put(`/categories/${editItem._id}`, { ...form, slug });
        setCategories(prev => prev.map(c => c._id === editItem._id ? { ...c, ...form, slug } : c));
        toast.success('Category updated!');
      } else {
        const res = await axios.post('/categories', { ...form, slug });
        setCategories(prev => [...prev, res.data.data || { ...form, slug, _id: Date.now().toString() }]);
        toast.success('Category created!');
      }
    } catch {
      if (editItem) setCategories(prev => prev.map(c => c._id === editItem._id ? { ...c, ...form, slug } : c));
      else setCategories(prev => [...prev, { ...form, slug, _id: Date.now().toString() }]);
      toast.success(editItem ? 'Category updated (demo)!' : 'Category created (demo)!');
    } finally {
      setLoading(false);
      setShowForm(false);
      setForm(defaultForm);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this category?')) return;
    try { await axios.delete(`/categories/${id}`); } catch { }
    setCategories(prev => prev.filter(c => c._id !== id));
    toast.success('Category deleted');
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-serif text-2xl font-bold text-gray-900">Categories</h1>
          <p className="text-gray-500 text-sm">{categories.length} categories</p>
        </div>
        <button onClick={openCreate} className="flex items-center gap-2 bg-[#C9A84C] text-white px-5 py-2.5 rounded-xl font-semibold hover:bg-[#8B6914] transition-colors text-sm">
          <Plus size={16} /> Add Category
        </button>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-serif text-xl font-bold">{editItem ? 'Edit' : 'New'} Category</h2>
              <button onClick={() => setShowForm(false)} className="p-1 hover:bg-gray-100 rounded-lg"><X size={18} /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1 block">Category Name *</label>
                <input type="text" required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A84C]" />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1 block">Description</label>
                <textarea rows={3} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A84C] resize-none" />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1 block">Image URL</label>
                <input type="url" value={form.image} onChange={e => setForm(f => ({ ...f, image: e.target.value }))}
                  placeholder="https://..." className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A84C]" />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowForm(false)} className="flex-1 border border-gray-200 py-2.5 rounded-xl text-sm font-semibold hover:bg-gray-50">Cancel</button>
                <button type="submit" disabled={loading} className="flex-1 bg-[#C9A84C] text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-[#8B6914] disabled:opacity-50">
                  {loading ? 'Saving...' : editItem ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {categories.map(cat => (
          <div key={cat._id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 hover:shadow-md transition-shadow">
            <div className="flex items-start gap-3">
              <img src={cat.image || `https://placehold.co/60x60/F5F0E8/C9A84C?text=${cat.name[0]}`}
                className="w-14 h-14 rounded-xl object-cover bg-[#F5F0E8]"
                onError={e => e.target.src = `https://placehold.co/60x60/F5F0E8/C9A84C?text=${cat.name[0]}`} alt="" />
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-gray-800 text-sm">{cat.name}</h3>
                <p className="text-xs text-gray-400 mt-0.5 truncate">{cat.description}</p>
                <p className="text-xs text-gray-300 font-mono mt-1">{cat.slug}</p>
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-4 pt-3 border-t border-gray-100">
              <button onClick={() => openEdit(cat)} className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-500"><Edit2 size={14} /></button>
              <button onClick={() => handleDelete(cat._id)} className="p-1.5 rounded-lg hover:bg-red-50 text-red-400"><Trash2 size={14} /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
