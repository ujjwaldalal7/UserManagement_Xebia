import { useNavigate } from 'react-router-dom';
import { LogOut, User as UserIcon, ShieldCheck } from 'lucide-react';

const UserDashboard = () => {
  const navigate = useNavigate();
  const userData = JSON.parse(localStorage.getItem('userData') || '{}');

  const handleLogout = () => {
    localStorage.removeItem('userToken');
    localStorage.removeItem('userData');
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      <nav className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
        <div className="font-bold text-xl text-slate-800">Member<span className="text-slate-400">Dashboard</span></div>
        <button onClick={handleLogout} className="flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-red-600 transition-colors">
          <LogOut size={18} /> Logout
        </button>
      </nav>

      <div className="max-w-4xl mx-auto p-6 md:p-12">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 text-center md:text-left flex flex-col md:flex-row items-center gap-8">
          <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-slate-100 shadow-inner shrink-0 bg-slate-50 flex items-center justify-center">
            {userData.profilePic ? (
              <img src={userData.profilePic} alt={userData.name} className="w-full h-full object-cover" />
            ) : (
              <UserIcon size={48} className="text-slate-300" />
            )}
          </div>
          
          <div className="flex-1">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-green-50 text-green-600 mb-4 border border-green-100">
              <ShieldCheck size={14} /> Verified Member
            </div>
            <h1 className="text-3xl font-extrabold text-slate-800 mb-2">Welcome, {userData.name}!</h1>
            <p className="text-slate-500 font-medium mb-1">{userData.email}</p>
            <p className="text-slate-500 font-medium">Your account has been fully approved by the administration.</p>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <h3 className="font-bold text-slate-800 mb-2">Directory Access</h3>
            <p className="text-sm text-slate-500">You now have full access to browse the verified member directory on the homepage.</p>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <h3 className="font-bold text-slate-800 mb-2">Profile Settings</h3>
            <p className="text-sm text-slate-500">Contact an administrator if you need to change your registered email or phone number.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;
