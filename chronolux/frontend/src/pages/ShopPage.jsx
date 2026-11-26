import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Filter, X, ChevronDown, SlidersHorizontal } from 'lucide-react';
import axios from '../api/axios';
import ProductCard from '../components/ui/ProductCard';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import Pagination from '../components/ui/Pagination';

const CATEGORIES = [
  { label: 'Wall Clocks', value: 'wall-clocks' },
  { label: 'Digital Clocks', value: 'digital-clocks' },
  { label: 'Analog Clocks', value: 'analog-clocks' },
  { label: 'Table Clocks', value: 'table-clocks' },
  { label: 'Luxury Watches', value: 'luxury-watches' },
  { label: 'Smart Clocks', value: 'smart-clocks' },
  { label: 'Vintage Clocks', value: 'vintage-clocks' },
  { label: 'Wooden Clocks', value: 'wooden-clocks' },
];

const SORT_OPTIONS = [
  { label: 'Featured', value: 'featured' },
  { label: 'Price: Low to High', value: 'price_asc' },
  { label: 'Price: High to Low', value: 'price_desc' },
  { label: 'Most Popular', value: 'popular' },
  { label: 'Newest', value: 'newest' },
  { label: 'Highest Rated', value: 'rating' },
];

const MOCK_PRODUCTS = Array.from({ length: 24 }, (_, i) => ({
  _id: `p${i + 1}`,
  name: [
    'Royal Oak Wall Clock', 'Prestige Digital Timer', 'Heritage Analog', 'Executive Table Clock',
    'Titan Luxury Watch', 'Smart Echo Clock', 'Victorian Vintage', 'Walnut Wood Clock',
    'Modern Minimalist', 'LED Digital Alarm', 'Classic Pendulum', 'Marble Desk Clock',
    'Rose Gold Watch', 'Alexa Smart Clock', 'Antique Brass', 'Teak Wood Round',
    'Nordic Wall Art', 'Digital Weather Station', 'Swiss Analog', 'Crystal Table',
    'Sapphire Luxury', 'WiFi Smart Display', 'Art Deco Vintage', 'Bamboo Eco Clock',
  ][i],
  brand: ['Ajanta', 'Casio', 'Titan', 'Howard Miller', 'Titan Raga', 'Noise', 'Heritage', 'WoodArt'][i % 8],
  slug: `product-${i + 1}`,
  price: [2499, 1299, 3499, 8999, 25999, 4999, 6999, 5499, 1899, 999, 7499, 12999, 35999, 6499, 9999, 4299, 2199, 2999, 15999, 11499, 85000, 7999, 8499, 3899][i],
  discountPrice: [1999, 999, 2799, 7499, 21999, 3999, 5999, 4799, 1599, 849, 6499, 10999, 29999, 5499, 8499, 3699, 1899, 2499, 13999, 9999, 75000, 6999, 7499, 3299][i],
  rating: 3.5 + Math.round(Math.random() * 15) / 10,
  numReviews: Math.floor(Math.random() * 300) + 10,
  images: [`https://placehold.co/400x400/F5F0E8/C9A84C?text=Clock+${i + 1}`],
  stock: Math.floor(Math.random() * 20) + 1,
  isFeatured: i < 6,
  isBestSeller: i >= 6 && i < 12,
  isNewArrival: i >= 12,
  category: { name: CATEGORIES[i % 8].label },
}));

export default function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState(MOCK_PRODUCTS);
  const [loading, setLoading] = useState(false);
  const [totalPages, setTotalPages] = useState(3);
  const [showFilters, setShowFilters] = useState(false);
  const [priceRange, setPriceRange] = useState([0, 100000]);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [sortBy, setSortBy] = useState('featured');
  const [currentPage, setCurrentPage] = useState(1);

  const category = searchParams.get('category') || '';
  const search = searchParams.get('search') || '';

  useEffect(() => {
    if (category) setSelectedCategories([category]);
  }, [category]);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams({
          page: currentPage,
          sort: sortBy,
          minPrice: priceRange[0],
          maxPrice: priceRange[1],
          ...(selectedCategories.length > 0 && { category: selectedCategories.join(',') }),
          ...(search && { search }),
        });
        const res = await axios.get(`/products?${params}`);
        if (res.data.success) {
          setProducts(res.data.data);
          setTotalPages(res.data.pages || 1);
        }
      } catch {
        // use mock data
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [currentPage, sortBy, selectedCategories, priceRange, search]);

  const toggleCategory = (val) => {
    setSelectedCategories(prev =>
      prev.includes(val) ? prev.filter(c => c !== val) : [...prev, val]
    );
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setSelectedCategories([]);
    setPriceRange([0, 100000]);
    setSortBy('featured');
    setCurrentPage(1);
    setSearchParams({});
  };

  const FilterSidebar = () => (
    <div className="bg-white rounded-xl border border-gray-100 p-6 sticky top-24">
      <div className="flex items-center justify-between mb-6">
        <h3 className="font-serif text-lg font-bold text-gray-900">Filters</h3>
        <button onClick={clearFilters} className="text-xs text-[#C9A84C] hover:underline flex items-center gap-1">
          <X size={12} /> Clear All
        </button>
      </div>

      {/* Categories */}
      <div className="mb-6">
        <h4 className="font-semibold text-gray-800 mb-3 text-sm uppercase tracking-wide">Categories</h4>
        <div className="space-y-2">
          {CATEGORIES.map(cat => (
            <label key={cat.value} className="flex items-center gap-3 cursor-pointer group">
              <input
                type="checkbox"
                checked={selectedCategories.includes(cat.value)}
                onChange={() => toggleCategory(cat.value)}
                className="w-4 h-4 accent-[#C9A84C] rounded"
              />
              <span className="text-sm text-gray-600 group-hover:text-gray-900 transition-colors">{cat.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div className="mb-6">
        <h4 className="font-semibold text-gray-800 mb-3 text-sm uppercase tracking-wide">Price Range</h4>
        <div className="space-y-3">
          <input
            type="range" min="0" max="100000" step="500"
            value={priceRange[1]}
            onChange={e => setPriceRange([priceRange[0], Number(e.target.value)])}
            className="w-full accent-[#C9A84C]"
          />
          <div className="flex justify-between text-sm text-gray-500">
            <span>₹{priceRange[0].toLocaleString('en-IN')}</span>
            <span>₹{priceRange[1].toLocaleString('en-IN')}</span>
          </div>
        </div>
      </div>

      {/* Rating Filter */}
      <div>
        <h4 className="font-semibold text-gray-800 mb-3 text-sm uppercase tracking-wide">Rating</h4>
        {[4, 3, 2, 1].map(r => (
          <label key={r} className="flex items-center gap-2 mb-2 cursor-pointer">
            <input type="radio" name="rating" className="accent-[#C9A84C]" />
            <span className="text-yellow-400">{'★'.repeat(r)}{'☆'.repeat(5 - r)}</span>
            <span className="text-sm text-gray-500">& up</span>
          </label>
        ))}
      </div>
    </div>
  );

  return (
    <div className="bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="bg-[#1a1a1a] text-white py-10">
        <div className="max-w-7xl mx-auto px-4">
          <h1 className="font-serif text-3xl font-bold mb-2">Shop All Timepieces</h1>
          <div className="flex items-center gap-2 text-sm text-gray-400">
            <Link to="/" className="hover:text-[#C9A84C]">Home</Link>
            <span>/</span>
            <span className="text-[#C9A84C]">Shop</span>
          </div>
          {search && <p className="mt-2 text-gray-300">Results for: <span className="text-[#C9A84C] font-semibold">"{search}"</span></p>}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Mobile filter toggle */}
        <div className="flex items-center justify-between mb-6 lg:hidden">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 bg-white border border-gray-200 rounded-lg px-4 py-2 text-sm font-medium"
          >
            <SlidersHorizontal size={16} /> Filters
          </button>
          <select
            value={sortBy}
            onChange={e => setSortBy(e.target.value)}
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white"
          >
            {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>

        <div className="flex gap-8">
          {/* Sidebar */}
          <aside className={`w-64 flex-shrink-0 ${showFilters ? 'block' : 'hidden'} lg:block`}>
            <FilterSidebar />
          </aside>

          {/* Product Grid */}
          <main className="flex-1">
            {/* Sort bar */}
            <div className="hidden lg:flex items-center justify-between mb-6 bg-white rounded-xl border border-gray-100 px-5 py-3">
              <p className="text-sm text-gray-500">
                Showing <span className="font-semibold text-gray-800">{products.length}</span> products
              </p>
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-500">Sort by:</span>
                <select
                  value={sortBy}
                  onChange={e => setSortBy(e.target.value)}
                  className="border-0 text-sm font-medium text-gray-800 focus:ring-0 cursor-pointer"
                >
                  {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
                <ChevronDown size={14} className="text-gray-400" />
              </div>
            </div>

            {loading ? (
              <div className="flex justify-center py-20"><LoadingSpinner /></div>
            ) : products.length === 0 ? (
              <div className="text-center py-20">
                <div className="text-6xl mb-4">🕐</div>
                <h3 className="font-serif text-xl font-bold text-gray-700 mb-2">No products found</h3>
                <p className="text-gray-500 mb-4">Try adjusting your filters</p>
                <button onClick={clearFilters} className="bg-[#C9A84C] text-white px-6 py-2 rounded-lg hover:bg-[#8B6914] transition-colors">
                  Clear Filters
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                  {products.map(product => (
                    <ProductCard key={product._id} product={product} />
                  ))}
                </div>
                <div className="mt-8">
                  <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
                </div>
              </>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
