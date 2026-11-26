import { Link } from 'react-router-dom';
import ShopPage from './ShopPage';

// CollectionsPage reuses ShopPage but with curated header
export default function CollectionsPage() {
  return (
    <div>
      <div className="bg-gradient-to-r from-[#1a1a1a] to-[#2d2416] text-white py-16 text-center mb-0">
        <span className="text-[#C9A84C] text-sm font-semibold uppercase tracking-widest">Handpicked For You</span>
        <h1 className="font-serif text-4xl font-bold mt-2 mb-3">Our Curated Collections</h1>
        <p className="text-gray-300 max-w-xl mx-auto">
          Explore our expertly curated collections of premium timepieces, from minimalist modern to ornate vintage.
        </p>
      </div>
      <ShopPage embedded />
    </div>
  );
}
