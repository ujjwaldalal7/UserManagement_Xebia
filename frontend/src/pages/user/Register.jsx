import { useState, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../../api/axios';
import { Camera, ArrowLeft, Loader2, CheckCircle2, ShieldCheck, ImagePlus } from 'lucide-react';

const Register = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
  });
  const [profilePic, setProfilePic] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setProfilePic(file);
      const reader = new FileReader();
      reader.onloadend = () => setPreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const submitData = new FormData();
    submitData.append('name', formData.name);
    submitData.append('email', formData.email);
    submitData.append('phone', formData.phone);
    submitData.append('password', formData.password);
    
    if (profilePic) {
      submitData.append('profilePic', profilePic);
    }

    try {
      await api.post('/users/register', submitData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setSuccess(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit registration request.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full glass-card p-10 rounded-[2.5rem] text-center animate-slide-up">
          <div className="inline-flex items-center justify-center w-24 h-24 bg-green-50 text-green-500 rounded-full mb-8 shadow-inner">
            <CheckCircle2 size={48} strokeWidth={1.5} />
          </div>
          <h2 className="text-3xl font-extrabold text-slate-800 mb-4 tracking-tight">Request Submitted!</h2>
          <p className="text-slate-500 mb-10 font-medium leading-relaxed">
            Your registration request has been submitted successfully. An administrator will review and approve your account shortly.
          </p>
          <Link 
            to="/"
            className="block w-full btn-primary text-center"
          >
            Return to Directory
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white flex flex-col md:flex-row font-sans">
      {/* Left side - Visuals */}
      <div className="hidden md:flex md:w-5/12 bg-slate-900 p-12 text-white flex-col justify-between relative overflow-hidden">
        {/* Dynamic Abstract Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-[#0f172a] to-[#1e1b4b]"></div>
        <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] bg-primary-600/30 rounded-full blur-[100px] animate-pulse-slow"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-accent-600/20 rounded-full blur-[100px] animate-float"></div>
        
        <div className="relative z-10 flex items-center justify-between">
          <Link to="/" className="inline-flex items-center gap-2 text-slate-400 hover:text-white font-medium transition-colors bg-white/5 backdrop-blur-md px-4 py-2 rounded-full border border-white/10">
            <ArrowLeft size={16} /> Back
          </Link>
          <div className="flex items-center gap-2 text-white/50 font-bold tracking-widest text-sm uppercase">
            <ShieldCheck size={18} /> Secure
          </div>
        </div>
        
        <div className="relative z-10 mb-20">
          <h1 className="text-5xl lg:text-6xl font-extrabold mb-6 leading-[1.1] tracking-tight">
            Join the <br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-400 to-accent-400">
              Exclusive Network
            </span>
          </h1>
          <p className="text-lg text-slate-400 max-w-md font-medium leading-relaxed">
            Submit your professional details to request access to the community directory. Admins will review your application before it goes live.
          </p>
          
          <div className="mt-12 flex gap-4">
            <div className="h-1 w-12 bg-primary-500 rounded-full"></div>
            <div className="h-1 w-4 bg-white/20 rounded-full"></div>
            <div className="h-1 w-4 bg-white/20 rounded-full"></div>
          </div>
        </div>
      </div>

      {/* Right side - Form */}
      <div className="w-full md:w-7/12 flex items-center justify-center p-6 sm:p-12 lg:p-20 bg-slate-50 relative overflow-y-auto">
        
        <div className="w-full max-w-lg animate-slide-up">
          <div className="md:hidden mb-10 flex items-center justify-between">
            <Link to="/" className="inline-flex items-center gap-2 text-slate-500 hover:text-slate-900 font-medium transition-colors">
              <ArrowLeft size={18} /> Back
            </Link>
          </div>
          
          <div className="mb-10">
            <h2 className="text-4xl font-extrabold text-slate-800 tracking-tight mb-3">Create Request</h2>
            <p className="text-slate-500 font-medium">Fill in your information to get started.</p>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="bg-red-50 text-red-600 p-4 rounded-2xl text-sm font-medium border border-red-100 flex items-start gap-3">
                <div className="mt-0.5"><ShieldCheck size={16}/></div>
                <p>{error}</p>
              </div>
            )}
            
            {/* Profile Pic Upload */}
            <div className="flex flex-col mb-8">
              <label className="block text-sm font-semibold text-slate-700 mb-3">Profile Photo</label>
              <div className="flex items-center gap-6">
                <div 
                  className="relative w-24 h-24 rounded-2xl border-2 border-dashed border-slate-300 flex items-center justify-center cursor-pointer hover:border-primary-500 hover:bg-primary-50/50 transition-all overflow-hidden group shadow-sm bg-white"
                  onClick={() => fileInputRef.current?.click()}
                >
                  {preview ? (
                    <img src={preview} alt="Preview" className="w-full h-full object-cover" />
                  ) : (
                    <div className="text-center flex flex-col items-center text-slate-400 group-hover:text-primary-500">
                      <ImagePlus size={24} className="mb-1" />
                    </div>
                  )}
                  
                  {preview && (
                    <div className="absolute inset-0 bg-slate-900/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-white text-xs font-bold tracking-wide">
                      CHANGE
                    </div>
                  )}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-slate-700 mb-1">Upload a clear photo</p>
                  <p className="text-xs text-slate-500 mb-3">JPG, PNG or WEBP. Max size 5MB.</p>
                  <button 
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="text-xs font-semibold text-primary-600 bg-primary-50 px-3 py-1.5 rounded-lg hover:bg-primary-100 transition-colors"
                  >
                    Browse Files
                  </button>
                </div>
              </div>
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileChange} 
                accept="image/*" 
                className="hidden" 
              />
            </div>

            <div className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2 ml-1">Full Name</label>
                <input 
                  type="text" 
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="input-premium"
                  placeholder="e.g. Jane Smith"
                />
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2 ml-1">Email Address</label>
                  <input 
                    type="email" 
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className="input-premium"
                    placeholder="jane@example.com"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2 ml-1">Phone Number</label>
                  <input 
                    type="tel" 
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    required
                    pattern="[0-9]{10}"
                    title="Please enter exactly 10 digits"
                    className="input-premium"
                    placeholder="1234567890"
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2 ml-1">Account Password</label>
                <input 
                  type="password" 
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  minLength="6"
                  className="input-premium"
                  placeholder="Create a strong password"
                />
              </div>
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="w-full btn-primary mt-8 flex justify-center items-center gap-2 text-lg"
            >
              {loading ? <Loader2 className="animate-spin" size={22} /> : null}
              {loading ? 'Processing...' : 'Submit Request'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Register;
