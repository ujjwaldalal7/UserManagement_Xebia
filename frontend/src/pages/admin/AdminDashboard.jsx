import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios.js';
import { 
  Search, Users, Filter, Plus, 
  Edit2, Trash2, CheckCircle, XCircle, ShieldCheck, LogOut
} from 'lucide-react';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  // Modals
  const [editingUser, setEditingUser] = useState(null);
  const [editFormData, setEditFormData] = useState({ name: '', email: '', phone: '', profilePic: null });
  
  const [isAddAdminOpen, setIsAddAdminOpen] = useState(false);
  const [addAdminData, setAddAdminData] = useState({ name: '', email: '', password: '' });

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [usersRes, adminsRes] = await Promise.all([
        api.get('/admin/users'),
        api.get('/admin/admins')
      ]);
      
      const mappedUsers = usersRes.data.users.map(u => ({ ...u, role: 'User' }));
      const mappedAdmins = adminsRes.data.admins.map(a => ({ 
        ...a, 
        role: 'Admin', 
        status: a.isActive ? 'enabled' : 'disabled',
        phone: 'N/A'
      }));
      
      setData([...mappedAdmins, ...mappedUsers]);
    } catch (error) {
      console.error('Failed to fetch', error);
      if (error.response?.status === 401) {
        localStorage.removeItem('adminToken');
        navigate('/admin/login');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    navigate('/admin/login');
  };

  const updateUserStatus = async (user) => {
    if (user.role === 'Admin') return alert("Cannot change status of another Admin from here.");
    try {
      const newStatus = user.status === 'enabled' ? 'disabled' : 'enabled';
      await api.patch(`/admin/users/${user._id}/status`, { status: newStatus });
      fetchDashboardData(); 
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to update status');
    }
  };

  const deleteUser = async (user) => {
    if (user.role === 'Admin') return alert("Cannot delete an Admin from here.");
    if (window.confirm(`Are you sure you want to permanently delete this user?`)) {
      try {
        await api.delete(`/admin/users/${user._id}`);
        fetchDashboardData();
      } catch (error) {
        alert(error.response?.data?.message || 'Failed to delete user');
      }
    }
  };

  const handleEditClick = (user) => {
    if (user.role === 'Admin') return alert("Cannot edit Admin details from here.");
    setEditingUser(user);
    setEditFormData({ name: user.name, email: user.email, phone: user.phone, profilePic: null });
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      const formData = new FormData();
      formData.append('name', editFormData.name);
      formData.append('email', editFormData.email);
      formData.append('phone', editFormData.phone);
      if (editFormData.profilePic) {
        formData.append('profilePic', editFormData.profilePic);
      }

      await api.put(`/admin/users/${editingUser._id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setEditingUser(null);
      fetchDashboardData();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to update user');
    }
  };

  const handleAddAdminSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/create-admin', addAdminData);
      setIsAddAdminOpen(false);
      setAddAdminData({ name: '', email: '', password: '' });
      fetchDashboardData();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to create admin');
    }
  };

  const getStatusBadge = (status) => {
    switch(status) {
      case 'enabled': return <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#22c55e] text-white tracking-wide">Active</span>;
      case 'disabled': return <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#ef4444] text-white tracking-wide">Banned</span>;
      case 'pending': return <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#1e1b4b] text-white tracking-wide">Pending</span>;
      default: return <span className="px-3 py-1 rounded-full text-xs font-semibold bg-gray-400 text-white tracking-wide">{status}</span>;
    }
  };

  const filteredData = data.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          item.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === 'All' || item.role === roleFilter;
    let mappedStatusFilter = statusFilter;
    if(statusFilter === 'Active') mappedStatusFilter = 'enabled';
    if(statusFilter === 'Banned') mappedStatusFilter = 'disabled';
    if(statusFilter === 'Pending') mappedStatusFilter = 'pending';
    const matchesStatus = statusFilter === 'All' || item.status === mappedStatusFilter;
    
    return matchesSearch && matchesRole && matchesStatus;
  });

  return (
    <div className="min-h-screen bg-[#fafafa] font-sans pb-12">
      {/* Edit User Modal */}
      {editingUser && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6">
            <h3 className="text-xl font-bold text-slate-800 mb-4">Edit User</h3>
            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Name</label>
                <input 
                  type="text" 
                  required
                  value={editFormData.name}
                  onChange={e => setEditFormData({...editFormData, name: e.target.value})}
                  className="w-full px-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-slate-800"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                <input 
                  type="email" 
                  required
                  value={editFormData.email}
                  onChange={e => setEditFormData({...editFormData, email: e.target.value})}
                  className="w-full px-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-slate-800"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Phone</label>
                <input 
                  type="tel" 
                  required
                  value={editFormData.phone}
                  onChange={e => setEditFormData({...editFormData, phone: e.target.value})}
                  className="w-full px-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-slate-800"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Profile Picture (Optional)</label>
                <input 
                  type="file" 
                  accept="image/*"
                  onChange={e => setEditFormData({...editFormData, profilePic: e.target.files[0]})}
                  className="w-full px-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-slate-800 text-sm"
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => setEditingUser(null)} className="flex-1 py-2 bg-slate-100 font-medium rounded-lg">Cancel</button>
                <button type="submit" className="flex-1 py-2 bg-slate-800 text-white font-medium rounded-lg">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Admin Modal */}
      {isAddAdminOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6">
            <h3 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
              <ShieldCheck className="text-blue-600" /> Create New Admin
            </h3>
            <form onSubmit={handleAddAdminSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Name</label>
                <input 
                  type="text" 
                  required
                  value={addAdminData.name}
                  onChange={e => setAddAdminData({...addAdminData, name: e.target.value})}
                  className="w-full px-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-slate-800"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                <input 
                  type="email" 
                  required
                  value={addAdminData.email}
                  onChange={e => setAddAdminData({...addAdminData, email: e.target.value})}
                  className="w-full px-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-slate-800"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
                <input 
                  type="password" 
                  required
                  minLength={6}
                  value={addAdminData.password}
                  onChange={e => setAddAdminData({...addAdminData, password: e.target.value})}
                  className="w-full px-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-slate-800"
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => setIsAddAdminOpen(false)} className="flex-1 py-2 bg-slate-100 font-medium rounded-lg hover:bg-slate-200">Cancel</button>
                <button type="submit" className="flex-1 py-2 bg-[#2d3748] text-white font-medium rounded-lg hover:bg-[#1a202c]">Create Admin</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Header Section */}
      <div className="max-w-7xl mx-auto pt-16 px-6 text-center mb-10">
        <h1 className="text-[2.5rem] font-bold text-[#1e293b] mb-3 tracking-tight">User Management</h1>
        <p className="text-slate-500 text-sm md:text-base max-w-2xl mx-auto">
          Manage all users in one place. Control access, assign roles, and monitor activity across your platform.
        </p>
      </div>

      <div className="max-w-[1200px] mx-auto px-6">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          
          {/* Controls Bar */}
          <div className="p-4 flex flex-wrap gap-4 items-center justify-between bg-white border-b border-slate-100">
            <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
              <div className="relative">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input 
                  type="text" 
                  placeholder="Search name or email" 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 pr-4 py-2 border border-slate-200 rounded-full text-sm outline-none w-[240px] focus:border-slate-400" 
                />
              </div>
              
              <div className="relative flex items-center border border-slate-200 rounded-full bg-white px-3 py-1.5 focus-within:border-slate-400">
                <Users size={16} className="text-slate-500 mr-2" />
                <select 
                  value={roleFilter} 
                  onChange={(e) => setRoleFilter(e.target.value)}
                  className="bg-transparent text-sm font-medium text-slate-600 outline-none cursor-pointer appearance-none pr-4"
                >
                  <option value="All">All Roles</option>
                  <option value="Admin">Admin</option>
                  <option value="User">User</option>
                </select>
              </div>

              <div className="relative flex items-center border border-slate-200 rounded-full bg-white px-3 py-1.5 focus-within:border-slate-400">
                <Filter size={16} className="text-slate-500 mr-2" />
                <select 
                  value={statusFilter} 
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="bg-transparent text-sm font-medium text-slate-600 outline-none cursor-pointer appearance-none pr-4"
                >
                  <option value="All">All Statuses</option>
                  <option value="Active">Active</option>
                  <option value="Pending">Pending</option>
                  <option value="Banned">Banned</option>
                </select>
              </div>
            </div>
            
            <div className="flex items-center gap-3 ml-auto">
              <button 
                onClick={() => setIsAddAdminOpen(true)}
                className="flex items-center gap-2 px-5 py-2 bg-[#2d3748] text-white rounded-full text-sm font-medium hover:bg-[#1a202c] shadow-sm transition-colors"
              >
                <Plus size={16} /> Add Admin
              </button>
              <button 
                onClick={handleLogout}
                className="flex items-center gap-2 px-5 py-2 border border-slate-200 text-slate-600 rounded-full text-sm font-medium hover:bg-red-50 hover:text-red-600 hover:border-red-100 transition-colors"
              >
                <LogOut size={16} /> Logout
              </button>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="bg-[#1f2937] text-white text-xs font-semibold uppercase tracking-wider">
                <tr>
                  <th className="p-4 w-12"><input type="checkbox" className="rounded border-slate-600" /></th>
                  <th className="p-4 whitespace-nowrap">Full Name</th>
                  <th className="p-4 whitespace-nowrap">Email</th>
                  <th className="p-4 whitespace-nowrap">Status</th>
                  <th className="p-4 whitespace-nowrap">Role</th>
                  <th className="p-4 whitespace-nowrap">Joined Date</th>
                  <th className="p-4 whitespace-nowrap text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredData.map((user) => (
                  <tr key={user._id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="p-4"><input type="checkbox" className="rounded border-slate-300 text-slate-800 focus:ring-slate-800" /></td>
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        {user.profilePic ? (
                          <img src={user.profilePic} alt={user.name} className="w-8 h-8 rounded-full object-cover border border-slate-200 shadow-sm" />
                        ) : (
                          <div className="w-8 h-8 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center font-bold text-xs uppercase shadow-sm">
                            {user.name.charAt(0)}
                          </div>
                        )}
                        <span className="font-medium text-[#1e293b]">{user.name}</span>
                      </div>
                    </td>
                    <td className="p-4 text-slate-500">{user.email}</td>
                    <td className="p-4">
                      {getStatusBadge(user.status)}
                    </td>
                    <td className="p-4 font-medium text-slate-600">{user.role}</td>
                    <td className="p-4 text-slate-500">
                      {new Date(user.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                    </td>
                    <td className="p-4">
                      {user.role === 'User' ? (
                        <div className="flex items-center justify-center gap-2">
                          <button 
                            onClick={() => updateUserStatus(user)} 
                            title={user.status === 'enabled' ? "Disable User" : "Enable User"}
                            className={`p-1.5 rounded-full transition-colors ${user.status === 'enabled' ? 'bg-orange-50 text-orange-600 hover:bg-orange-100' : 'bg-green-50 text-green-600 hover:bg-green-100'}`}
                          >
                            {user.status === 'enabled' ? <XCircle size={15}/> : <CheckCircle size={15}/>}
                          </button>
                          <button 
                            onClick={() => handleEditClick(user)} 
                            title="Edit User"
                            className="p-1.5 rounded-full bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors"
                          >
                            <Edit2 size={15} />
                          </button>
                          <button 
                            onClick={() => deleteUser(user)} 
                            title="Delete User"
                            className="p-1.5 rounded-full bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      ) : (
                        <div className="flex justify-center">
                          <span className="text-xs font-semibold text-slate-400 bg-slate-100 px-2 py-1 rounded">Protected</span>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
                {filteredData.length === 0 && !loading && (
                  <tr>
                    <td colSpan="7" className="p-8 text-center text-slate-500">No records found matching your filters.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
