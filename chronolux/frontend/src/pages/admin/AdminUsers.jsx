import { useState, useEffect } from 'react';
import { Shield, ShieldOff } from 'lucide-react';
import axios from '../../api/axios';
import toast from 'react-hot-toast';

const MOCK_USERS = Array.from({ length: 8 }, (_, i) => ({
  _id: `u${i}`, name: ['Rahul Sharma', 'Priya Patel', 'Arjun Mehta', 'Sneha K', 'Vikram S', 'Anika R', 'Dev M', 'Admin User'][i],
  email: [`user${i}@example.com`], role: i === 7 ? 'admin' : 'user',
  createdAt: new Date(Date.now() - i * 7 * 86400000).toISOString(), phone: '+91 98765432' + i,
}));

export default function AdminUsers() {
  const [users, setUsers] = useState(MOCK_USERS);

  useEffect(() => {
    axios.get('/admin/users').then(res => { if (res.data.success) setUsers(res.data.data); }).catch(() => {});
  }, []);

  const handleRoleToggle = async (id, currentRole) => {
    const newRole = currentRole === 'admin' ? 'user' : 'admin';
    if (!window.confirm(`Change role to ${newRole}?`)) return;
    try {
      await axios.put(`/admin/users/${id}/role`, { role: newRole });
      setUsers(prev => prev.map(u => u._id === id ? { ...u, role: newRole } : u));
      toast.success(`Role updated to ${newRole}`);
    } catch {
      setUsers(prev => prev.map(u => u._id === id ? { ...u, role: newRole } : u));
      toast.success(`Role updated (demo)`);
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-serif text-2xl font-bold text-gray-900">Customers</h1>
        <p className="text-gray-500 text-sm">{users.length} registered users</p>
      </div>
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="bg-gray-50">
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase">User</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase">Email</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase">Phone</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase">Role</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase">Joined</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase">Actions</th>
            </tr></thead>
            <tbody className="divide-y divide-gray-50">
              {users.map(u => (
                <tr key={u._id} className="hover:bg-gray-50">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-[#C9A84C] text-white text-xs font-bold flex items-center justify-center">{u.name?.[0]}</div>
                      <span className="font-medium text-gray-800">{u.name}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-gray-500 text-xs">{u.email}</td>
                  <td className="px-5 py-3 text-gray-500 text-xs">{u.phone || '—'}</td>
                  <td className="px-5 py-3">
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${u.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-600'}`}>{u.role}</span>
                  </td>
                  <td className="px-5 py-3 text-xs text-gray-400">{new Date(u.createdAt).toLocaleDateString('en-IN')}</td>
                  <td className="px-5 py-3">
                    <button onClick={() => handleRoleToggle(u._id, u.role)} title={u.role === 'admin' ? 'Revoke Admin' : 'Make Admin'}
                      className={`p-1.5 rounded-lg transition-colors ${u.role === 'admin' ? 'hover:bg-red-50 text-red-400 hover:text-red-600' : 'hover:bg-purple-50 text-gray-400 hover:text-purple-600'}`}>
                      {u.role === 'admin' ? <ShieldOff size={15} /> : <Shield size={15} />}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
