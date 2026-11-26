import { Link } from 'react-router-dom';
import { Clock, ArrowLeft } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1a1a1a] to-[#2d2416] flex flex-col items-center justify-center px-4 text-center">
      <div className="relative mb-8">
        <div className="text-[120px] font-serif font-bold text-[#C9A84C] opacity-20 leading-none select-none">404</div>
        <Clock size={80} className="text-[#C9A84C] absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-spin" style={{ animationDuration: '10s' }} />
      </div>
      <h1 className="font-serif text-3xl font-bold text-white mb-3">Time Has Run Out on This Page</h1>
      <p className="text-gray-400 max-w-sm mb-8">
        The page you're looking for doesn't exist or has been moved. Let's get you back on track.
      </p>
      <div className="flex gap-4">
        <Link to="/" className="flex items-center gap-2 bg-[#C9A84C] text-white px-6 py-3 rounded-xl font-semibold hover:bg-[#8B6914] transition-colors">
          <ArrowLeft size={18} /> Go Home
        </Link>
        <Link to="/shop" className="flex items-center gap-2 border-2 border-[#C9A84C] text-[#C9A84C] px-6 py-3 rounded-xl font-semibold hover:bg-[#C9A84C] hover:text-white transition-colors">
          Browse Shop
        </Link>
      </div>
    </div>
  );
}
