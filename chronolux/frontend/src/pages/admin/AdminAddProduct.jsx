import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Upload, Plus, X } from 'lucide-react';
import axios from '../../api/axios';
import toast from 'react-hot-toast';

const CATEGORIES_LIST = ['Wall Clocks','Digital Clocks','Analog Clocks','Table Clocks','Luxury Watches','Smart Clocks','Vintage Clocks','Wooden Clocks'];

function ProductForm({ initialData, onSubmit, loading, title }) {
  const [form, setForm] = useState({
    name: '', description: '', price: '', discountPrice: '', brand: '',
    stock: '', category: '', isFeatured: false, isBestSeller: false, isNewArrival: false,
    images: [''], specifications: [{ key: '', value: '' }],
    ...initialData,
  });

  const setField = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSpecChange = (i, field, val) => {
    const specs = [...form.specifications];
    specs[i] = { ...specs[i], [field]: val };
    setField('specifications', specs);
  };

  const handleImageChange = (i, val) => {
    const imgs = [...form.images];
    imgs[i] = val;
    setField('images', imgs);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const specsObj = {};
    form.specifications.forEach(({ key, value }) => { if (key) specsObj[key] = value; });
    onSubmit({ ...form, specifications: specsObj, price: Number(form.price), discountPrice: Number(form.discountPrice), stock: Number(form.stock), images: form.images.filter(Boolean) });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label className="text-sm font-medium text-gray-700 mb-1 block">Product Name *</label>
          <input type="text" required value={form.name} onChange={e => setField('name', e.target.value)}
            className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A84C]" placeholder="Royal Heritage Wall Clock" />
        </div>
        <div>
          <label className="text-sm font-medium text-gray-700 mb-1 block">Brand *</label>
          <input type="text" required value={form.brand} onChange={e => setField('brand', e.target.value)}
            className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A84C]" placeholder="Ajanta" />
        </div>
        <div>
          <label className="text-sm font-medium text-gray-700 mb-1 block">Category *</label>
          <select required value={form.category} onChange={e => setField('category', e.target.value)}
            className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A84C]">
            <option value="">Select category</option>
            {CATEGORIES_LIST.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="text-sm font-medium text-gray-700 mb-1 block">Stock Quantity *</label>
          <input type="number" required min="0" value={form.stock} onChange={e => setField('stock', e.target.value)}
            className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A84C]" />
        </div>
        <div>
          <label className="text-sm font-medium text-gray-700 mb-1 block">Original Price (₹) *</label>
          <input type="number" required min="0" value={form.price} onChange={e => setField('price', e.target.value)}
            className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A84C]" />
        </div>
        <div>
          <label className="text-sm font-medium text-gray-700 mb-1 block">Discount Price (₹)</label>
          <input type="number" min="0" value={form.discountPrice} onChange={e => setField('discountPrice', e.target.value)}
            className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A84C]" />
        </div>
      </div>

      <div>
        <label className="text-sm font-medium text-gray-700 mb-1 block">Description *</label>
        <textarea required rows={4} value={form.description} onChange={e => setField('description', e.target.value)}
          className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A84C] resize-none" />
      </div>

      {/* Images */}
      <div>
        <label className="text-sm font-medium text-gray-700 mb-2 block flex items-center gap-2"><Upload size={14} /> Product Image URLs</label>
        {form.images.map((img, i) => (
          <div key={i} className="flex gap-2 mb-2">
            <input type="url" value={img} placeholder="https://..." onChange={e => handleImageChange(i, e.target.value)}
              className="flex-1 border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A84C]" />
            {img && <img src={img} alt="" className="w-10 h-10 rounded-lg object-cover bg-[#F5F0E8]" onError={e => e.target.style.display='none'} />}
            {form.images.length > 1 && (
              <button type="button" onClick={() => setField('images', form.images.filter((_, j) => j !== i))} className="p-2 text-red-400 hover:text-red-600"><X size={16} /></button>
            )}
          </div>
        ))}
        <button type="button" onClick={() => setField('images', [...form.images, ''])} className="text-sm text-[#C9A84C] hover:underline flex items-center gap-1 mt-1">
          <Plus size={14} /> Add Image URL
        </button>
      </div>

      {/* Specifications */}
      <div>
        <label className="text-sm font-medium text-gray-700 mb-2 block">Specifications</label>
        {form.specifications.map((spec, i) => (
          <div key={i} className="flex gap-3 mb-2">
            <input value={spec.key} onChange={e => handleSpecChange(i, 'key', e.target.value)} placeholder="Key (e.g. Movement)"
              className="flex-1 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A84C]" />
            <input value={spec.value} onChange={e => handleSpecChange(i, 'value', e.target.value)} placeholder="Value (e.g. Quartz)"
              className="flex-1 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A84C]" />
            {form.specifications.length > 1 && (
              <button type="button" onClick={() => setField('specifications', form.specifications.filter((_, j) => j !== i))} className="p-2 text-red-400"><X size={14} /></button>
            )}
          </div>
        ))}
        <button type="button" onClick={() => setField('specifications', [...form.specifications, { key: '', value: '' }])} className="text-sm text-[#C9A84C] hover:underline flex items-center gap-1 mt-1">
          <Plus size={14} /> Add Specification
        </button>
      </div>

      {/* Flags */}
      <div className="flex flex-wrap gap-6">
        {[['isFeatured', 'Featured Product'], ['isBestSeller', 'Best Seller'], ['isNewArrival', 'New Arrival']].map(([key, label]) => (
          <label key={key} className="flex items-center gap-2 cursor-pointer text-sm text-gray-700">
            <input type="checkbox" checked={form[key]} onChange={e => setField(key, e.target.checked)} className="w-4 h-4 accent-[#C9A84C]" />
            {label}
          </label>
        ))}
      </div>

      <button type="submit" disabled={loading}
        className="bg-[#C9A84C] text-white px-8 py-3 rounded-xl font-semibold hover:bg-[#8B6914] transition-colors disabled:opacity-50">
        {loading ? 'Saving...' : title}
      </button>
    </form>
  );
}

export function AdminAddProduct() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (data) => {
    setLoading(true);
    try {
      // Generate slug from name
      const slug = data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') + '-' + Date.now();
      await axios.post('/products', { ...data, slug });
      toast.success('Product created!');
      navigate('/admin/products');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create product');
    } finally { setLoading(false); }
  };

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => navigate('/admin/products')} className="p-2 hover:bg-gray-100 rounded-lg transition-colors"><ArrowLeft size={18} /></button>
        <div><h1 className="font-serif text-2xl font-bold text-gray-900">Add Product</h1></div>
      </div>
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
        <ProductForm onSubmit={handleSubmit} loading={loading} title="Create Product" />
      </div>
    </div>
  );
}

export function AdminEditProduct() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [product, setProduct] = useState(null);

  useEffect(() => {
    axios.get(`/products/${id}`).then(res => {
      if (res.data.success) {
        const p = res.data.data;
        const specs = p.specifications
          ? Object.entries(p.specifications instanceof Map ? Object.fromEntries(p.specifications) : p.specifications).map(([key, value]) => ({ key, value }))
          : [{ key: '', value: '' }];
        setProduct({ ...p, category: p.category?.name || p.category, specifications: specs });
      }
    }).catch(() => toast.error('Failed to load product'));
  }, [id]);

  const handleSubmit = async (data) => {
    setLoading(true);
    try {
      await axios.put(`/products/${id}`, data);
      toast.success('Product updated!');
      navigate('/admin/products');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update');
    } finally { setLoading(false); }
  };

  if (!product) return <div className="text-center py-16 text-gray-400">Loading...</div>;

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => navigate('/admin/products')} className="p-2 hover:bg-gray-100 rounded-lg"><ArrowLeft size={18} /></button>
        <div><h1 className="font-serif text-2xl font-bold text-gray-900">Edit Product</h1><p className="text-gray-400 text-sm">{product.name}</p></div>
      </div>
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
        <ProductForm initialData={product} onSubmit={handleSubmit} loading={loading} title="Update Product" />
      </div>
    </div>
  );
}

export default AdminAddProduct;
