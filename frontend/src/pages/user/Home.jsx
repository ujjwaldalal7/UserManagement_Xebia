import { Link } from 'react-router-dom';
import { Users, ShieldCheck, ArrowRight } from 'lucide-react';

const Home = () => {
  return (
    <div className="min-h-screen bg-[#f8fafc] relative overflow-hidden flex flex-col">
      {/* Decorative Background Elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary-300/30 rounded-full blur-[100px] animate-pulse-slow pointer-events-none"></div>
      <div className="absolute top-[20%] right-[-10%] w-[50%] h-[50%] bg-accent-500/10 rounded-full blur-[120px] animate-float pointer-events-none"></div>

      {/* Header */}
      <header className="glass-panel sticky top-0 z-50 transition-all">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-primary-600 to-primary-400 text-white p-2.5 rounded-2xl shadow-lg shadow-primary-500/20">
              <Users size={24} strokeWidth={2.5} />
            </div>
            <h1 className="text-xl md:text-2xl font-extrabold text-slate-800 tracking-tight">
              User Management <span className="text-primary-600">Portal</span>
            </h1>
          </div>
          <nav className="flex items-center gap-4 md:gap-6">
            <Link 
              to="/admin/login" 
              className="hidden sm:flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-slate-900 transition-colors"
            >
              <ShieldCheck size={18} /> Admin
            </Link>
            <Link 
              to="/login" 
              className="text-sm font-bold text-slate-700 hover:text-primary-600 transition-colors"
            >
              Sign In
            </Link>
            <Link 
              to="/register" 
              className="btn-primary text-sm flex items-center gap-2 px-4 py-2"
            >
              Register
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 flex items-center justify-center relative z-10">
        <div className="max-w-4xl mx-auto px-6 py-20 md:py-32 text-center animate-fade-in">
          <h2 className="text-5xl md:text-7xl font-extrabold tracking-tight text-slate-900 mb-6 leading-tight">
            Secure Platform <br/> 
            <span className="text-gradient">Access Control</span>
          </h2>
          <p className="text-lg md:text-xl text-slate-500 max-w-2xl mx-auto mb-10 font-medium">
            Apply to join our platform. Once your registration is reviewed and approved by an administrator, you will gain access to your personalized dashboard.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link 
              to="/register"
              className="w-full sm:w-auto btn-primary flex items-center justify-center gap-2 text-lg px-8 py-4"
            >
              Submit Request <ArrowRight size={20} />
            </Link>
          </div>
        </div>
      </main>
      
      {/* Footer */}
      <footer className="border-t border-slate-200/60 bg-white z-10 relative">
        <div className="max-w-7xl mx-auto px-6 py-8 flex flex-col md:flex-row items-center justify-between text-slate-500 font-medium text-sm">
          <p>© {new Date().getFullYear()} User Management Portal. All rights reserved.</p>
          <div className="flex items-center gap-6 mt-4 md:mt-0">
            <a href="#" className="hover:text-primary-600 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-primary-600 transition-colors">Terms of Service</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;
