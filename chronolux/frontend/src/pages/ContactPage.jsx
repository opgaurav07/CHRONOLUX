import { useState } from 'react';
import { Mail, Phone, MapPin, Clock, Send } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    await new Promise(r => setTimeout(r, 1000));
    toast.success("Message sent! We'll respond within 24 hours.");
    setForm({ name: '', email: '', subject: '', message: '' });
    setLoading(false);
  };

  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="bg-[#1a1a1a] text-white py-12">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <h1 className="font-serif text-3xl font-bold">Get in Touch</h1>
          <p className="text-gray-400 mt-2">We'd love to hear from you</p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Info */}
          <div className="space-y-6">
            {[
              { icon: MapPin, title: 'Visit Us', info: ['ChronoLux Pvt. Ltd.', '12 Horological Way, Linking Road', 'Mumbai, Maharashtra 400050'] },
              { icon: Phone, title: 'Call Us', info: ['+91 (22) 4567-8901', 'Mon–Sat: 10AM – 8PM IST'] },
              { icon: Mail, title: 'Email Us', info: ['hello@chronolux.in', 'support@chronolux.in'] },
              { icon: Clock, title: 'Business Hours', info: ['Monday – Saturday', '10:00 AM – 8:00 PM IST', 'Sunday: 11:00 AM – 6:00 PM'] },
            ].map(({ icon: Icon, title, info }) => (
              <div key={title} className="bg-white rounded-xl border border-gray-100 p-5">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-8 h-8 bg-[#F5F0E8] rounded-lg flex items-center justify-center">
                    <Icon size={16} className="text-[#C9A84C]" />
                  </div>
                  <h3 className="font-semibold text-gray-800">{title}</h3>
                </div>
                {info.map((line, i) => <p key={i} className="text-sm text-gray-500 ml-11">{line}</p>)}
              </div>
            ))}
          </div>

          {/* Form */}
          <div className="lg:col-span-2 bg-white rounded-xl border border-gray-100 p-8">
            <h2 className="font-serif text-2xl font-bold text-gray-900 mb-6">Send a Message</h2>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">Your Name</label>
                  <input type="text" required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                    placeholder="Rahul Sharma"
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A84C]" />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">Email Address</label>
                  <input type="email" required value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                    placeholder="rahul@example.com"
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A84C]" />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1 block">Subject</label>
                <input type="text" required value={form.subject} onChange={e => setForm(f => ({ ...f, subject: e.target.value }))}
                  placeholder="e.g. Product inquiry, Order issue..."
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A84C]" />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1 block">Message</label>
                <textarea rows={6} required value={form.message} onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
                  placeholder="Tell us how we can help you..."
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A84C] resize-none" />
              </div>
              <button type="submit" disabled={loading}
                className="flex items-center gap-2 bg-[#C9A84C] text-white px-8 py-3 rounded-xl font-semibold hover:bg-[#8B6914] transition-colors disabled:opacity-50">
                <Send size={16} /> {loading ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
