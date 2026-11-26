import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Clock, Heart, ShoppingCart, User, Search, Menu, X, ChevronDown, LogOut, Package, Settings } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';

const navLinks = [
  { label: 'Home', href: '/' },
  { label: 'Shop', href: '/shop' },
  { label: 'Collections', href: '/collections' },
  { label: 'About', href: '/about' },
  { label: 'Contact', href: '/contact' },
];

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const { cartCount } = useCart();
  const { wishlistItems } = useWishlist();
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const searchRef = useRef(null);
  const userMenuRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setUserMenuOpen(false);
  }, [location]);

  useEffect(() => {
    if (searchOpen && searchRef.current) searchRef.current.focus();
  }, [searchOpen]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
      setSearchOpen(false);
    }
  };

  const isActive = (href) => location.pathname === href;

  return (
    <>
      <nav className={`fixed top-0 left-0 right-0 z-40 bg-white transition-all duration-300 ${scrolled ? 'shadow-lg' : 'border-b border-[#C9A84C]/20'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2 group">
              <Clock className="w-7 h-7 text-[#C9A84C] group-hover:rotate-12 transition-transform duration-300" />
              <span className="text-xl font-bold font-serif text-[#1a1a1a]">
                Chrono<span className="text-[#C9A84C]">Lux</span>
              </span>
            </Link>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center gap-6">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  to={link.href}
                  className={`text-sm font-medium transition-colors hover:text-[#C9A84C] ${isActive(link.href) ? 'text-[#C9A84C] border-b-2 border-[#C9A84C] pb-0.5' : 'text-[#1a1a1a]'}`}
                >
                  {link.label}
                </Link>
              ))}
            </div>

            {/* Right Icons */}
            <div className="flex items-center gap-2">
              {/* Search */}
              <div className="relative flex items-center">
                {searchOpen && (
                  <form onSubmit={handleSearch} className="flex items-center">
                    <input
                      ref={searchRef}
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search clocks..."
                      className="w-48 sm:w-64 px-3 py-1.5 text-sm border border-[#C9A84C] rounded-l-md focus:outline-none bg-white"
                    />
                    <button type="submit" className="px-3 py-1.5 bg-[#C9A84C] text-white rounded-r-md hover:bg-[#8B6914]">
                      <Search className="w-4 h-4" />
                    </button>
                  </form>
                )}
                <button
                  onClick={() => setSearchOpen(!searchOpen)}
                  className="p-2 text-[#1a1a1a] hover:text-[#C9A84C] transition-colors"
                >
                  {searchOpen ? <X className="w-5 h-5" /> : <Search className="w-5 h-5" />}
                </button>
              </div>

              {/* Wishlist */}
              <Link to="/wishlist" className="relative p-2 text-[#1a1a1a] hover:text-[#C9A84C] transition-colors">
                <Heart className="w-5 h-5" />
                {wishlistItems.length > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
                    {wishlistItems.length > 9 ? '9+' : wishlistItems.length}
                  </span>
                )}
              </Link>

              {/* Cart */}
              <Link to="/cart" className="relative p-2 text-[#1a1a1a] hover:text-[#C9A84C] transition-colors">
                <ShoppingCart className="w-5 h-5" />
                {cartCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-[#C9A84C] text-white text-xs rounded-full flex items-center justify-center font-bold">
                    {cartCount > 9 ? '9+' : cartCount}
                  </span>
                )}
              </Link>

              {/* User */}
              {user ? (
                <div className="relative" ref={userMenuRef}>
                  <button
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="flex items-center gap-1 p-2 text-[#1a1a1a] hover:text-[#C9A84C] transition-colors"
                  >
                    <div className="w-7 h-7 rounded-full bg-[#C9A84C] flex items-center justify-center text-white text-xs font-bold">
                      {user.name?.[0]?.toUpperCase() || 'U'}
                    </div>
                    <ChevronDown className={`w-4 h-4 transition-transform ${userMenuOpen ? 'rotate-180' : ''}`} />
                  </button>
                  {userMenuOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-100 py-1 z-50">
                      <div className="px-4 py-2 border-b border-gray-100">
                        <p className="text-sm font-semibold text-[#1a1a1a]">{user.name}</p>
                        <p className="text-xs text-gray-500 truncate">{user.email}</p>
                      </div>
                      <Link to="/profile" className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-[#F5F0E8] hover:text-[#C9A84C]">
                        <Settings className="w-4 h-4" /> Profile
                      </Link>
                      <Link to="/orders" className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-[#F5F0E8] hover:text-[#C9A84C]">
                        <Package className="w-4 h-4" /> My Orders
                      </Link>
                      {user.role === 'admin' && (
                        <Link to="/admin" className="flex items-center gap-2 px-4 py-2 text-sm text-[#C9A84C] font-medium hover:bg-[#F5F0E8]">
                          <Settings className="w-4 h-4" /> Admin Panel
                        </Link>
                      )}
                      <button
                        onClick={logout}
                        className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                      >
                        <LogOut className="w-4 h-4" /> Logout
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <Link to="/login" className="hidden sm:flex items-center gap-1 p-2 text-[#1a1a1a] hover:text-[#C9A84C] transition-colors">
                  <User className="w-5 h-5" />
                </Link>
              )}

              {/* Mobile menu button */}
              <button
                onClick={() => setMobileOpen(!mobileOpen)}
                className="md:hidden p-2 text-[#1a1a1a] hover:text-[#C9A84C]"
              >
                {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-30 md:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <div className="absolute left-0 top-0 bottom-0 w-72 bg-white shadow-xl flex flex-col">
            <div className="flex items-center justify-between p-4 border-b border-gray-100">
              <Link to="/" className="flex items-center gap-2">
                <Clock className="w-6 h-6 text-[#C9A84C]" />
                <span className="font-bold font-serif text-[#1a1a1a]">Chrono<span className="text-[#C9A84C]">Lux</span></span>
              </Link>
              <button onClick={() => setMobileOpen(false)}>
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto py-4">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  to={link.href}
                  className={`block px-6 py-3 text-sm font-medium transition-colors ${isActive(link.href) ? 'text-[#C9A84C] bg-[#F5F0E8]' : 'text-[#1a1a1a] hover:text-[#C9A84C] hover:bg-[#F5F0E8]'}`}
                >
                  {link.label}
                </Link>
              ))}
              <div className="border-t border-gray-100 mt-4 pt-4">
                {user ? (
                  <>
                    <div className="px-6 py-2">
                      <p className="text-sm font-semibold text-[#1a1a1a]">{user.name}</p>
                      <p className="text-xs text-gray-500">{user.email}</p>
                    </div>
                    <Link to="/profile" className="block px-6 py-3 text-sm text-gray-700 hover:text-[#C9A84C] hover:bg-[#F5F0E8]">Profile</Link>
                    <Link to="/orders" className="block px-6 py-3 text-sm text-gray-700 hover:text-[#C9A84C] hover:bg-[#F5F0E8]">My Orders</Link>
                    {user.role === 'admin' && (
                      <Link to="/admin" className="block px-6 py-3 text-sm text-[#C9A84C] font-medium hover:bg-[#F5F0E8]">Admin Panel</Link>
                    )}
                    <button onClick={logout} className="w-full text-left px-6 py-3 text-sm text-red-600 hover:bg-red-50">Logout</button>
                  </>
                ) : (
                  <Link to="/login" className="block px-6 py-3 text-sm font-medium text-[#C9A84C]">Login / Register</Link>
                )}
              </div>
            </nav>
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;
