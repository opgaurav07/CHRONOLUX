import { useState, useEffect } from 'react';
import { User, Mail, Phone, MapPin, Plus, Edit2, Trash2, Check } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import axios from '../api/axios';
import toast from 'react-hot-toast';

const TABS = ['Profile', 'Addresses'];

export default function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const [activeTab, setActiveTab] = useState('Profile');
  const [form, setForm] = useState({ name: user?.name || '', email: user?.email || '', phone: user?.phone || '' });
  const [addresses, setAddresses] = useState(user?.addresses || []);
  const [loading, setLoading] = useState(false);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [newAddress, setNewAddress] = useState({ street: '', city: '', state: '', pincode: '', country: 'India', isDefault: false });

  useEffect(() => {
    if (user) {
      setForm({ name: user.name, email: user.email, phone: user.phone || '' });
      setAddresses(user.addresses || []);
    }
  }, [user]);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    await updateProfile(form);
    setLoading(false);
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('/auth/address', newAddress);
      setAddresses(res.data.data);
      setShowAddressForm(false);
      setNewAddress({ street: '', city: '', state: '', pincode: '', country: 'India', isDefault: false });
      toast.success('Address added!');
    } catch { toast.error('Failed to add address'); }
  };

  const handleDeleteAddress = async (id) => {
    try {
      const res = await axios.delete(`/auth/address/${id}`);
      setAddresses(res.data.data);
      toast.success('Address removed');
    } catch { toast.error('Failed to remove address'); }
  };

  const handleSetDefault = async (id) => {
    try {
      const res = await axios.put(`/auth/address/${id}/default`);
      setAddresses(res.data.data);
      toast.success('Default address updated');
    } catch { toast.error('Failed to update'); }
  };

  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="bg-[#1a1a1a] text-white py-8">
        <div className="max-w-4xl mx-auto px-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-[#C9A84C] flex items-center justify-center text-white font-bold text-xl">
              {user?.name?.[0]?.toUpperCase() || 'U'}
            </div>
            <div>
              <h1 className="font-serif text-2xl font-bold">{user?.name}</h1>
              <p className="text-gray-400 text-sm">{user?.email}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex gap-2 mb-6 border-b border-gray-200">
          {TABS.map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={`pb-3 px-4 text-sm font-semibold transition-colors border-b-2 ${activeTab === tab ? 'border-[#C9A84C] text-[#C9A84C]' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
              {tab}
            </button>
          ))}
        </div>

        {activeTab === 'Profile' && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 max-w-lg">
            <h2 className="font-serif text-xl font-bold mb-5">Personal Information</h2>
            <form onSubmit={handleProfileSave} className="space-y-4">
              {[
                { name: 'name', label: 'Full Name', icon: User, type: 'text' },
                { name: 'email', label: 'Email', icon: Mail, type: 'email' },
                { name: 'phone', label: 'Phone', icon: Phone, type: 'tel' },
              ].map(({ name, label, icon: Icon, type }) => (
                <div key={name}>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">{label}</label>
                  <div className="relative">
                    <Icon size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input type={type} value={form[name]} onChange={e => setForm(f => ({ ...f, [name]: e.target.value }))}
                      className="w-full border border-gray-200 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A84C]" />
                  </div>
                </div>
              ))}
              <button type="submit" disabled={loading}
                className="bg-[#C9A84C] text-white px-6 py-2.5 rounded-xl font-semibold hover:bg-[#8B6914] transition-colors disabled:opacity-50">
                {loading ? 'Saving...' : 'Save Changes'}
              </button>
            </form>
          </div>
        )}

        {activeTab === 'Addresses' && (
          <div>
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-serif text-xl font-bold">Saved Addresses</h2>
              <button onClick={() => setShowAddressForm(true)}
                className="flex items-center gap-2 bg-[#C9A84C] text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-[#8B6914] transition-colors">
                <Plus size={16} /> Add Address
              </button>
            </div>

            {showAddressForm && (
              <div className="bg-white rounded-xl border border-[#C9A84C] border-dashed p-6 mb-5">
                <h3 className="font-semibold text-gray-800 mb-4">New Address</h3>
                <form onSubmit={handleAddAddress} className="space-y-3">
                  <input placeholder="Street Address *" value={newAddress.street} required
                    onChange={e => setNewAddress(a => ({ ...a, street: e.target.value }))}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A84C]" />
                  <div className="grid grid-cols-3 gap-3">
                    {['city', 'state', 'pincode'].map(f => (
                      <input key={f} placeholder={f.charAt(0).toUpperCase() + f.slice(1) + ' *'} value={newAddress[f]} required
                        onChange={e => setNewAddress(a => ({ ...a, [f]: e.target.value }))}
                        className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A84C]" />
                    ))}
                  </div>
                  <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
                    <input type="checkbox" checked={newAddress.isDefault}
                      onChange={e => setNewAddress(a => ({ ...a, isDefault: e.target.checked }))} className="accent-[#C9A84C]" />
                    Set as default address
                  </label>
                  <div className="flex gap-3">
                    <button type="submit" className="bg-[#C9A84C] text-white px-5 py-2 rounded-xl text-sm font-semibold hover:bg-[#8B6914] transition-colors">Save</button>
                    <button type="button" onClick={() => setShowAddressForm(false)} className="border border-gray-200 px-5 py-2 rounded-xl text-sm font-semibold hover:bg-gray-50">Cancel</button>
                  </div>
                </form>
              </div>
            )}

            {addresses.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-xl border border-gray-100">
                <MapPin size={40} className="text-gray-200 mx-auto mb-3" />
                <p className="text-gray-500">No addresses saved yet</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {addresses.map(addr => (
                  <div key={addr._id} className={`bg-white rounded-xl border-2 p-4 ${addr.isDefault ? 'border-[#C9A84C]' : 'border-gray-100'}`}>
                    {addr.isDefault && <span className="text-xs bg-[#C9A84C] text-white px-2 py-0.5 rounded-full mb-2 inline-block">Default</span>}
                    <p className="text-sm text-gray-700 leading-relaxed">{addr.street}, {addr.city}, {addr.state} - {addr.pincode}</p>
                    <p className="text-xs text-gray-400 mt-1">{addr.country}</p>
                    <div className="flex gap-3 mt-3">
                      {!addr.isDefault && (
                        <button onClick={() => handleSetDefault(addr._id)} className="text-xs text-[#C9A84C] hover:underline flex items-center gap-1">
                          <Check size={12} /> Set Default
                        </button>
                      )}
                      <button onClick={() => handleDeleteAddress(addr._id)} className="text-xs text-red-500 hover:underline flex items-center gap-1 ml-auto">
                        <Trash2 size={12} /> Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
