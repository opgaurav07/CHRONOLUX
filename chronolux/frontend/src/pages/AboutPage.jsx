import { Link } from 'react-router-dom';
import { Clock, Award, Users, Heart } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="bg-white">
      {/* Hero */}
      <div className="relative bg-[#1a1a1a] text-white py-20 overflow-hidden">
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 50% 50%, #C9A84C 0%, transparent 60%)' }} />
        <div className="max-w-4xl mx-auto px-4 text-center relative">
          <span className="text-[#C9A84C] text-sm font-semibold uppercase tracking-widest">Our Story</span>
          <h1 className="font-serif text-4xl md:text-5xl font-bold mt-3 mb-4">Crafting Time, <br />Creating Memories</h1>
          <p className="text-gray-300 text-lg max-w-2xl mx-auto">
            Since 2015, ChronoLux has been India's premier destination for premium timepieces — from vintage wall clocks to modern smart displays.
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="bg-[#C9A84C] text-white py-12">
        <div className="max-w-4xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {[['10K+', 'Happy Customers'], ['500+', 'Products'], ['8', 'Categories'], ['9+', 'Years Experience']].map(([num, label]) => (
            <div key={label}>
              <div className="font-serif text-3xl font-bold">{num}</div>
              <div className="text-amber-100 text-sm mt-1">{label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Mission */}
      <div className="max-w-4xl mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div>
            <span className="text-[#C9A84C] text-sm font-semibold uppercase tracking-widest">Our Mission</span>
            <h2 className="font-serif text-3xl font-bold text-gray-900 mt-2 mb-4">More Than Just Telling Time</h2>
            <p className="text-gray-600 leading-relaxed mb-4">
              At ChronoLux, we believe every timepiece tells a story. We curate the finest clocks and watches from across India and the world — ensuring each piece combines precision engineering with artistic design.
            </p>
            <p className="text-gray-600 leading-relaxed">
              Whether you're looking for a statement wall clock, a heirloom table piece, or a smart modern display, we have the perfect timepiece for every home and lifestyle.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {[
              { icon: Clock, title: 'Precision', desc: 'Every clock is tested for accuracy' },
              { icon: Award, title: 'Quality', desc: 'Only authentic, certified products' },
              { icon: Users, title: 'Community', desc: '10,000+ satisfied customers' },
              { icon: Heart, title: 'Passion', desc: 'Horological excellence since 2015' },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="bg-[#F5F0E8] rounded-xl p-5">
                <Icon size={24} className="text-[#C9A84C] mb-2" />
                <h3 className="font-semibold text-gray-800 text-sm">{title}</h3>
                <p className="text-gray-500 text-xs mt-1">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className="bg-[#1a1a1a] text-white py-16 text-center">
        <h2 className="font-serif text-3xl font-bold mb-4">Find Your Perfect Timepiece</h2>
        <p className="text-gray-400 mb-8">Browse our curated collection of 500+ premium clocks</p>
        <Link to="/shop" className="inline-block bg-[#C9A84C] text-white px-10 py-3.5 rounded-xl font-semibold hover:bg-[#8B6914] transition-colors">
          Shop Now
        </Link>
      </div>
    </div>
  );
}
