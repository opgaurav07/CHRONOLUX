import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Shield, Truck, RotateCcw, Headphones, ChevronLeft, ChevronRight } from 'lucide-react';
import { useProducts } from '../hooks/useProducts';
import ProductCard from '../components/ui/ProductCard';
import StarRating from '../components/ui/StarRating';
import LoadingSpinner from '../components/ui/LoadingSpinner';

// --- MOCK DATA for when backend not available ---
const MOCK_PRODUCTS = Array.from({ length: 8 }, (_, i) => ({
  _id: `prod-${i + 1}`,
  name: ['Royal Oak Prestige', 'Submariner Elite', 'Pilot Pro 500', 'Dress Watch Gold', 'Chronograph Sport', 'Classic Leather', 'Aviator Carbon', 'Moonphase Diamond'][i],
  brand: ['Audemars', 'ChronoLux', 'Breitling', 'Patek', 'TAG Heuer', 'Longines', 'IWC', 'Vacheron'][i],
  slug: `product-${i + 1}`,
  price: [125000, 85000, 220000, 345000, 65000, 45000, 185000, 420000][i],
  originalPrice: [150000, 100000, 250000, 400000, 80000, 55000, 200000, 500000][i],
  rating: [4.8, 4.5, 4.9, 4.7, 4.3, 4.6, 4.8, 5.0][i],
  reviewCount: [124, 89, 203, 67, 156, 234, 98, 45][i],
  images: [`https://placehold.co/400x400/F5F0E8/C9A84C?text=Watch+${i + 1}`],
  badge: ['BESTSELLER', 'NEW', 'SALE', '', 'BESTSELLER', 'NEW', '', 'SALE'][i],
  stock: [10, 5, 2, 8, 15, 20, 3, 1][i],
}));

const CATEGORIES = [
  { name: 'Luxury Watches', count: 48, icon: '⌚', color: 'from-amber-50 to-amber-100' },
  { name: 'Sports Watches', count: 32, icon: '🏃', color: 'from-blue-50 to-blue-100' },
  { name: 'Smart Watches', count: 24, icon: '📱', color: 'from-green-50 to-green-100' },
  { name: 'Dress Watches', count: 36, icon: '👔', color: 'from-purple-50 to-purple-100' },
  { name: 'Pilot Watches', count: 18, icon: '✈️', color: 'from-gray-50 to-gray-100' },
  { name: 'Diving Watches', count: 22, icon: '🤿', color: 'from-cyan-50 to-cyan-100' },
  { name: 'Wall Clocks', count: 56, icon: '🕐', color: 'from-red-50 to-red-100' },
  { name: 'Desk Clocks', count: 29, icon: '🗓️', color: 'from-orange-50 to-orange-100' },
];

const TESTIMONIALS = [
  { name: 'Rahul Sharma', city: 'Mumbai', rating: 5, text: 'Absolutely stunning timepieces! My Submariner Elite arrived in perfect condition. The quality is exceptional and delivery was lightning fast. ChronoLux exceeded all expectations.', avatar: 'RS' },
  { name: 'Priya Patel', city: 'Bengaluru', rating: 5, text: 'I gifted a Royal Oak Prestige to my husband and he was speechless. The packaging was luxurious and the watch is even more beautiful in person. Highly recommend ChronoLux!', avatar: 'PP' },
  { name: 'Arjun Mehta', city: 'Delhi', rating: 5, text: 'Third purchase from ChronoLux and they never disappoint. Authentic products, competitive pricing, and outstanding customer service. My go-to watch store!', avatar: 'AM' },
];

const WHY_US = [
  { icon: Shield, title: 'Authentic Products', desc: '100% genuine timepieces with manufacturer warranty and certificate of authenticity.' },
  { icon: Truck, title: 'Free Shipping', desc: 'Complimentary insured shipping on all orders above ₹10,000 across India.' },
  { icon: RotateCcw, title: 'Easy Returns', desc: '30-day hassle-free return policy. No questions asked.' },
  { icon: Headphones, title: '24/7 Support', desc: 'Expert watch consultants available round-the-clock to assist you.' },
];

// Hero Section
const HeroSection = () => {
  const navigate = useNavigate();
  return (
    <section className="relative min-h-[90vh] flex items-center overflow-hidden" style={{ background: 'linear-gradient(135deg, #0f0f0f 0%, #1a1a1a 40%, #2d2010 70%, #1a1a1a 100%)' }}>
      {/* Decorative circles */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-20 right-20 w-96 h-96 rounded-full border border-[#C9A84C]/10" />
        <div className="absolute top-32 right-32 w-72 h-72 rounded-full border border-[#C9A84C]/15" />
        <div className="absolute top-44 right-44 w-48 h-48 rounded-full border border-[#C9A84C]/20" />
        <div className="absolute -bottom-20 -left-20 w-80 h-80 rounded-full bg-[#C9A84C]/5" />
        {/* SVG Clock */}
        <div className="absolute right-10 top-1/2 -translate-y-1/2 opacity-10 hidden lg:block">
          <svg width="400" height="400" viewBox="0 0 200 200" fill="none">
            <circle cx="100" cy="100" r="90" stroke="#C9A84C" strokeWidth="3"/>
            <circle cx="100" cy="100" r="80" stroke="#C9A84C" strokeWidth="1"/>
            <circle cx="100" cy="100" r="5" fill="#C9A84C"/>
            {/* Hour markers */}
            {Array.from({ length: 12 }).map((_, i) => {
              const angle = (i * 30 - 90) * (Math.PI / 180);
              const x1 = 100 + 72 * Math.cos(angle);
              const y1 = 100 + 72 * Math.sin(angle);
              const x2 = 100 + 80 * Math.cos(angle);
              const y2 = 100 + 80 * Math.sin(angle);
              return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#C9A84C" strokeWidth="2"/>;
            })}
            {/* Hour hand */}
            <line x1="100" y1="100" x2="100" y2="40" stroke="#C9A84C" strokeWidth="3" strokeLinecap="round"/>
            {/* Minute hand */}
            <line x1="100" y1="100" x2="140" y2="100" stroke="#C9A84C" strokeWidth="2" strokeLinecap="round"/>
          </svg>
        </div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-20">
        <div className="max-w-2xl animate-fadeInUp">
          <span className="inline-block bg-[#C9A84C]/20 text-[#C9A84C] text-xs font-semibold uppercase tracking-widest px-4 py-2 rounded-full mb-6 border border-[#C9A84C]/30">
            Premium Timepiece Collection 2024
          </span>
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-white leading-tight mb-6 font-serif">
            Timeless <span className="text-[#C9A84C]">Elegance</span>,<br />
            Modern Precision
          </h1>
          <p className="text-lg sm:text-xl text-gray-300 leading-relaxed mb-10 max-w-xl">
            Discover our curated collection of the world's finest timepieces. Each watch tells a story of craftsmanship, heritage, and uncompromising quality.
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <button
              onClick={() => navigate('/shop')}
              className="inline-flex items-center justify-center gap-2 bg-[#C9A84C] hover:bg-[#8B6914] text-white font-semibold px-8 py-4 rounded-xl text-base transition-all duration-300 hover:shadow-[0_0_30px_rgba(201,168,76,0.4)] hover:-translate-y-0.5"
            >
              Shop Now <ArrowRight className="w-5 h-5" />
            </button>
            <button
              onClick={() => navigate('/collections')}
              className="inline-flex items-center justify-center gap-2 border-2 border-white/30 text-white font-semibold px-8 py-4 rounded-xl text-base hover:border-[#C9A84C] hover:text-[#C9A84C] transition-all duration-300"
            >
              View Collections
            </button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-6 mt-16 pt-8 border-t border-white/10">
            {[
              { value: '500+', label: 'Timepieces' },
              { value: '50+', label: 'Brands' },
              { value: '10K+', label: 'Happy Customers' },
            ].map(({ value, label }) => (
              <div key={label} className="text-center">
                <div className="text-2xl sm:text-3xl font-bold text-[#C9A84C] font-serif">{value}</div>
                <div className="text-xs text-gray-400 mt-1">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

// Section Header
const SectionHeader = ({ title, subtitle, viewAll, viewAllLink }) => (
  <div className="flex items-end justify-between mb-10">
    <div>
      <h2 className="text-3xl sm:text-4xl font-bold text-[#1a1a1a] font-serif mb-2">{title}</h2>
      {subtitle && <p className="text-gray-500 text-sm">{subtitle}</p>}
    </div>
    {viewAll && viewAllLink && (
      <Link to={viewAllLink} className="flex items-center gap-1 text-sm font-medium text-[#C9A84C] hover:text-[#8B6914] transition-colors">
        View All <ArrowRight className="w-4 h-4" />
      </Link>
    )}
  </div>
);

// Products Grid
const ProductsGrid = ({ products, loading }) => {
  if (loading) return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="bg-gray-100 rounded-xl aspect-square animate-pulse" />
      ))}
    </div>
  );
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {(products.length > 0 ? products : MOCK_PRODUCTS.slice(0, 4)).map((p) => (
        <ProductCard key={p._id} product={p} />
      ))}
    </div>
  );
};

// Shop By Category
const ShopByCategory = () => {
  const navigate = useNavigate();
  return (
    <section className="py-20 bg-[#F5F0E8]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <SectionHeader title="Shop by Category" subtitle="Find your perfect timepiece by category" />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.name}
              onClick={() => navigate(`/shop?category=${encodeURIComponent(cat.name)}`)}
              className={`bg-gradient-to-br ${cat.color} rounded-2xl p-6 text-left hover:shadow-lg transition-all duration-300 hover:-translate-y-1 border border-white group`}
            >
              <span className="text-3xl mb-3 block">{cat.icon}</span>
              <h3 className="font-semibold text-[#1a1a1a] text-sm mb-1 group-hover:text-[#C9A84C] transition-colors font-serif">{cat.name}</h3>
              <p className="text-xs text-gray-500">{cat.count} products</p>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};

// Why Choose Us
const WhyChooseUs = () => (
  <section className="py-20 bg-white">
    <div className="max-w-7xl mx-auto px-4 sm:px-6">
      <SectionHeader title="Why Choose ChronoLux?" subtitle="Your trusted destination for premium timepieces" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {WHY_US.map(({ icon: Icon, title, desc }) => (
          <div key={title} className="text-center group">
            <div className="w-16 h-16 rounded-2xl bg-[#F5F0E8] flex items-center justify-center mx-auto mb-4 group-hover:bg-[#C9A84C] transition-colors duration-300">
              <Icon className="w-7 h-7 text-[#C9A84C] group-hover:text-white transition-colors" />
            </div>
            <h3 className="font-semibold text-[#1a1a1a] mb-2 font-serif">{title}</h3>
            <p className="text-sm text-gray-500 leading-relaxed">{desc}</p>
          </div>
        ))}
      </div>
    </div>
  </section>
);

// Testimonials
const Testimonials = () => {
  const [current, setCurrent] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setCurrent((c) => (c + 1) % TESTIMONIALS.length), 4000);
    return () => clearInterval(timer);
  }, []);

  const t = TESTIMONIALS[current];
  return (
    <section className="py-20 bg-[#1a1a1a]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-white font-serif mb-3">What Our Customers Say</h2>
          <p className="text-gray-400">Trusted by thousands of watch enthusiasts across India</p>
        </div>

        {/* Desktop: 3 cards */}
        <div className="hidden md:grid grid-cols-3 gap-6">
          {TESTIMONIALS.map((t, i) => (
            <div key={i} className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6 hover:border-[#C9A84C]/40 transition-colors">
              <StarRating rating={t.rating} />
              <p className="text-gray-300 text-sm leading-relaxed mt-4 mb-6">"{t.text}"</p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#C9A84C] flex items-center justify-center text-white font-bold text-sm">{t.avatar}</div>
                <div>
                  <p className="text-white font-semibold text-sm">{t.name}</p>
                  <p className="text-gray-400 text-xs">{t.city}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Mobile: carousel */}
        <div className="md:hidden">
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
            <StarRating rating={t.rating} />
            <p className="text-gray-300 text-sm leading-relaxed mt-4 mb-6">"{t.text}"</p>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#C9A84C] flex items-center justify-center text-white font-bold text-sm">{t.avatar}</div>
              <div>
                <p className="text-white font-semibold text-sm">{t.name}</p>
                <p className="text-gray-400 text-xs">{t.city}</p>
              </div>
            </div>
          </div>
          <div className="flex items-center justify-center gap-2 mt-4">
            {TESTIMONIALS.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrent(i)}
                className={`w-2 h-2 rounded-full transition-colors ${i === current ? 'bg-[#C9A84C]' : 'bg-white/30'}`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

// Newsletter
const NewsletterSection = () => {
  const [email, setEmail] = useState('');
  const handleSubmit = (e) => {
    e.preventDefault();
    if (email) {
      alert(`Subscribed with ${email}! Welcome to ChronoLux.`);
      setEmail('');
    }
  };

  return (
    <section className="py-20 bg-gradient-to-r from-[#C9A84C] to-[#8B6914]">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 text-center">
        <h2 className="text-3xl sm:text-4xl font-bold text-white font-serif mb-3">Stay in the Loop</h2>
        <p className="text-white/80 mb-8 leading-relaxed">
          Subscribe for exclusive offers, new arrivals, limited editions, and expert watch advice delivered to your inbox.
        </p>
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email address"
            required
            className="flex-1 px-5 py-3.5 rounded-xl bg-white/90 text-[#1a1a1a] placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-white text-sm"
          />
          <button
            type="submit"
            className="bg-[#1a1a1a] hover:bg-black text-white font-semibold px-6 py-3.5 rounded-xl text-sm transition-colors whitespace-nowrap"
          >
            Subscribe
          </button>
        </form>
        <p className="text-white/60 text-xs mt-4">No spam, unsubscribe anytime.</p>
      </div>
    </section>
  );
};

// Main HomePage
const HomePage = () => {
  const { products: featured, loading: fLoading, fetchProducts: fetchFeatured } = useProducts();
  const { products: bestSellers, loading: bLoading, fetchProducts: fetchBest } = useProducts();
  const { products: newArrivals, loading: nLoading, fetchProducts: fetchNew } = useProducts();

  useEffect(() => {
    fetchFeatured({ featured: true, limit: 4 });
    fetchBest({ bestSeller: true, limit: 4 });
    fetchNew({ newArrival: true, limit: 4 });
  }, []);

  return (
    <div>
      <HeroSection />

      {/* Featured Products */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <SectionHeader title="Featured Timepieces" subtitle="Handpicked by our expert curators" viewAll viewAllLink="/shop?featured=true" />
          <ProductsGrid products={featured} loading={fLoading} />
        </div>
      </section>

      <ShopByCategory />

      {/* Best Sellers */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <SectionHeader title="Best Sellers" subtitle="Most loved timepieces by our customers" viewAll viewAllLink="/shop?bestSeller=true" />
          <ProductsGrid products={bestSellers} loading={bLoading} />
        </div>
      </section>

      <WhyChooseUs />

      {/* New Arrivals */}
      <section className="py-20 bg-[#F5F0E8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <SectionHeader title="New Arrivals" subtitle="Fresh additions to our collection" viewAll viewAllLink="/shop?newArrival=true" />
          <ProductsGrid products={newArrivals} loading={nLoading} />
        </div>
      </section>

      <Testimonials />
      <NewsletterSection />
    </div>
  );
};

export default HomePage;
