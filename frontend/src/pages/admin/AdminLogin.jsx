import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../../api/axios';
import { ShieldCheck, ArrowLeft, Loader2, LockKeyhole } from 'lucide-react';

const AdminLogin = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (localStorage.getItem('adminToken')) {
      navigate('/admin/dashboard');
    }
  }, [navigate]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await api.post('/auth/login', formData);
      localStorage.setItem('adminToken', response.data.token);
      navigate('/admin/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0f172a] flex items-center justify-center p-6 relative overflow-hidden font-sans">
      {/* Mesmerizing Background Orbs */}
      <div className="absolute top-[-10%] left-[-10%] w-[50vw] h-[50vw] max-w-[600px] max-h-[600px] bg-primary-600/30 rounded-full blur-[120px] animate-float pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[50vw] h-[50vw] max-w-[600px] max-h-[600px] bg-accent-600/20 rounded-full blur-[120px] animate-float-delayed pointer-events-none"></div>
      
      {/* Back Button */}
      <div className="absolute top-8 left-8 z-20">
        <Link to="/" className="inline-flex items-center gap-2 text-slate-400 hover:text-white font-medium transition-colors bg-slate-800/50 backdrop-blur-md px-4 py-2 rounded-full border border-slate-700/50">
          <ArrowLeft size={18} /> Back to Portal
        </Link>
      </div>

      <div className="w-full max-w-[420px] relative z-10 animate-slide-up">
        <div className="bg-slate-900/60 backdrop-blur-2xl border border-slate-700/50 rounded-[2.5rem] shadow-2xl p-8 sm:p-12 relative overflow-hidden">
          {/* Subtle shine effect on card */}
          <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-primary-400/50 to-transparent"></div>
          
          <div className="text-center mb-10 relative">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-slate-800/80 rounded-3xl mb-6 border border-slate-700 shadow-inner relative overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-br from-primary-500/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
              <ShieldCheck size={36} className="text-primary-400" strokeWidth={1.5} />
            </div>
            <h2 className="text-3xl font-extrabold text-white mb-2 tracking-tight">Admin Gateway</h2>
            <p className="text-slate-400 font-medium">Secure access to the management portal</p>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-2xl text-sm font-medium flex items-start gap-3 animate-fade-in">
                <div className="mt-0.5"><LockKeyhole size={16}/></div>
                <p>{error}</p>
              </div>
            )}
            
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-slate-300 mb-2 ml-1">Email Address</label>
                <input 
                  type="email" 
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="w-full px-5 py-4 bg-slate-950/50 rounded-2xl border border-slate-700/80 text-white focus:border-primary-500 focus:bg-slate-900 focus:ring-4 focus:ring-primary-500/10 outline-none transition-all duration-300 placeholder:text-slate-600 font-medium"
                  placeholder="admin@xebia.com"
                />
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-slate-300 mb-2 ml-1">Password</label>
                <input 
                  type="password" 
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  className="w-full px-5 py-4 bg-slate-950/50 rounded-2xl border border-slate-700/80 text-white focus:border-primary-500 focus:bg-slate-900 focus:ring-4 focus:ring-primary-500/10 outline-none transition-all duration-300 placeholder:text-slate-600 font-medium"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-gradient-to-r from-primary-600 to-primary-500 text-white font-bold text-lg py-4 rounded-2xl shadow-[0_0_40px_-10px_rgba(20,184,166,0.5)] hover:shadow-[0_0_60px_-15px_rgba(20,184,166,0.7)] hover:-translate-y-1 transition-all duration-300 disabled:opacity-70 flex justify-center items-center gap-2 mt-4"
            >
              {loading ? <Loader2 className="animate-spin" size={22} /> : null}
              {loading ? 'Authenticating...' : 'Authorize Access'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
