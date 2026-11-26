import { Link } from 'react-router-dom';
import { Clock, Mail, Phone, MapPin } from 'lucide-react';

// Social icon SVGs (lucide doesn't export Instagram/Facebook/Twitter/Youtube in this version)
const SocialIcons = {
  Instagram: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>,
  Facebook: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>,
  Twitter: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"/></svg>,
  Youtube: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><path d="M22.54 6.42a2.78 2.78 0 0 0-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46a2.78 2.78 0 0 0-1.95 1.96A29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58A2.78 2.78 0 0 0 3.41 19.6C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 0 0 1.95-1.95A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58z"/><polygon points="9.75 15.02 15.5 12 9.75 8.98 9.75 15.02"/></svg>,
};

const Footer = () => {
  const handleNewsletter = (e) => {
    e.preventDefault();
    alert('Thank you for subscribing!');
  };

  return (
    <footer className="bg-[#1a1a1a] text-gray-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Col 1: Brand */}
          <div>
            <Link to="/" className="flex items-center gap-2 mb-4">
              <Clock className="w-8 h-8 text-[#C9A84C]" />
              <span className="text-2xl font-bold font-serif text-white">Chrono<span className="text-[#C9A84C]">Lux</span></span>
            </Link>
            <p className="text-sm text-gray-400 leading-relaxed mb-6">
              Timeless elegance meets modern precision. Discover our curated collection of premium timepieces from the world's finest watchmakers.
            </p>
            {/* Social Icons */}
            <div className="flex items-center gap-3">
              {[
                { icon: SocialIcons.Instagram, href: '#', label: 'Instagram' },
                { icon: SocialIcons.Facebook, href: '#', label: 'Facebook' },
                { icon: SocialIcons.Twitter, href: '#', label: 'Twitter' },
                { icon: SocialIcons.Youtube, href: '#', label: 'YouTube' },
              ].map(({ icon: Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  className="w-9 h-9 rounded-full border border-gray-700 flex items-center justify-center hover:border-[#C9A84C] hover:text-[#C9A84C] transition-colors"
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Col 2: Quick Links */}
          <div>
            <h3 className="text-white font-semibold text-sm uppercase tracking-widest mb-5 border-b border-[#C9A84C]/30 pb-2">Quick Links</h3>
            <ul className="space-y-3">
              {[
                { label: 'Home', href: '/' },
                { label: 'Shop All', href: '/shop' },
                { label: 'Collections', href: '/collections' },
                { label: 'About Us', href: '/about' },
                { label: 'Contact', href: '/contact' },
                { label: 'My Orders', href: '/orders' },
                { label: 'Wishlist', href: '/wishlist' },
              ].map(({ label, href }) => (
                <li key={href}>
                  <Link
                    to={href}
                    className="text-sm text-gray-400 hover:text-[#C9A84C] transition-colors hover:translate-x-1 inline-block"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: Categories */}
          <div>
            <h3 className="text-white font-semibold text-sm uppercase tracking-widest mb-5 border-b border-[#C9A84C]/30 pb-2">Categories</h3>
            <ul className="space-y-3">
              {[
                'Luxury Watches',
                'Sports Watches',
                'Smart Watches',
                'Dress Watches',
                'Pilot Watches',
                'Diving Watches',
                'Wall Clocks',
                'Desk Clocks',
              ].map((cat) => (
                <li key={cat}>
                  <Link
                    to={`/shop?category=${encodeURIComponent(cat)}`}
                    className="text-sm text-gray-400 hover:text-[#C9A84C] transition-colors hover:translate-x-1 inline-block"
                  >
                    {cat}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 4: Newsletter */}
          <div>
            <h3 className="text-white font-semibold text-sm uppercase tracking-widest mb-5 border-b border-[#C9A84C]/30 pb-2">Newsletter</h3>
            <p className="text-sm text-gray-400 mb-4 leading-relaxed">
              Subscribe for exclusive offers, new arrivals, and expert watch advice.
            </p>
            <form onSubmit={handleNewsletter} className="flex flex-col gap-3">
              <input
                type="email"
                placeholder="Enter your email"
                required
                className="bg-[#2a2a2a] border border-gray-700 rounded-lg px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-[#C9A84C] transition-colors"
              />
              <button
                type="submit"
                className="bg-[#C9A84C] hover:bg-[#8B6914] text-white text-sm font-semibold py-2.5 px-4 rounded-lg transition-colors"
              >
                Subscribe
              </button>
            </form>

            <div className="mt-6 space-y-2">
              <div className="flex items-center gap-2 text-sm text-gray-400">
                <Phone className="w-4 h-4 text-[#C9A84C]" />
                +91 98765 43210
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-400">
                <Mail className="w-4 h-4 text-[#C9A84C]" />
                support@chronolux.in
              </div>
              <div className="flex items-start gap-2 text-sm text-gray-400">
                <MapPin className="w-4 h-4 text-[#C9A84C] mt-0.5 shrink-0" />
                123 Watch Street, Connaught Place, New Delhi - 110001
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-gray-800 py-5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-gray-500">© 2024 ChronoLux. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <a href="#" className="text-xs text-gray-500 hover:text-[#C9A84C]">Privacy Policy</a>
            <a href="#" className="text-xs text-gray-500 hover:text-[#C9A84C]">Terms of Service</a>
            <a href="#" className="text-xs text-gray-500 hover:text-[#C9A84C]">Refund Policy</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
