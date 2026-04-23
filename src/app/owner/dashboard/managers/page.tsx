'use client';

import React, { useState, useEffect } from 'react';
import { useSession, signOut } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { managerAPI, resortAPI, setAuthToken } from '@/lib/api';
import { 
  SupervisorAccount, 
  Hotel, 
  Email, 
  Phone, 
  CheckCircle,
  ArrowForward,
  Person,
  Search,
  Add,
  Close
} from '@mui/icons-material';
import { Chip, Dialog, DialogTitle, DialogContent, DialogActions, Button, IconButton } from '@mui/material';
import Link from 'next/link';
import Image from 'next/image';
import PageSkeleton from '@/components/PageSkeleton';
import dayjs from 'dayjs';

interface Manager {
  id: string;
  _id?: string;
  name: string;
  email: string;
  phone?: string;
  avatar?: string;
  role?: string;
  assignedResorts?: {
    resortId: string;
    resortName: string;
    assignedAt: string;
  }[];
  createdAt?: string;
}

export default function OwnerManagersPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [managers, setManagers] = useState<Manager[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [resorts, setResorts] = useState<any[]>([]);
  const [addManagerOpen, setAddManagerOpen] = useState(false);
  const [assignLoading, setAssignLoading] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  const [foundUser, setFoundUser] = useState<any>(null);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [managerForm, setManagerForm] = useState({
    searchQuery: '',
    resortId: ''
  });

  useEffect(() => {
    if (status === 'loading') return;
    if (status !== 'authenticated') {
      router.push('/login');
      return;
    }

    const role = (session?.user as any)?.role;
    const allowedRoles = ['resort_owner', 'superadmin'];
    
    if (!allowedRoles.includes(role)) {
      router.push('/');
      return;
    }

    const token = (session as any)?.accessToken;
    if (!token) return;
    setAuthToken(token);

    const fetchData = async () => {
      try {
        setLoading(true);
        const ownerId = (session?.user as any)?.id;
        const [managersRes, resortsRes] = await Promise.all([
          managerAPI.getOwnerManagers(),
          resortAPI.getAll({ ownerId })
        ]);
        setManagers(managersRes.data?.data || managersRes.data || []);
        const resortData = resortsRes.data?.data || resortsRes.data || [];
        setResorts(Array.isArray(resortData) ? resortData : []);
      } catch (err: any) {
        console.error('Failed to fetch data:', err);
        if (err?.response?.status === 401) {
          signOut({ callbackUrl: '/login' });
        }
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [session, status, router]);

  const handleSearchUser = async () => {
    if (!managerForm.searchQuery) {
      setSearchError('Please enter email or phone number');
      return;
    }
    try {
      setSearchLoading(true);
      setSearchError(null);
      setFoundUser(null);
      
      const query = managerForm.searchQuery.trim();
      const isEmail = query.includes('@');
      
      const res = await managerAPI.searchUser(query);
      const user = res.data?.data || res.data;
      
      if (user && user.id) {
        setFoundUser(user);
      } else {
        setSearchError(isEmail ? 'No user found with this email' : 'No user found with this phone number');
      }
    } catch (err: any) {
      setSearchError(err?.response?.data?.message || 'User not found');
    } finally {
      setSearchLoading(false);
    }
  };

  const handleAssignManager = async () => {
    if (!foundUser || !managerForm.resortId) {
      alert('Please search for a user and select a resort');
      return;
    }
    try {
      setAssignLoading(true);
      const managerId = foundUser.id || foundUser._id;
      await managerAPI.assignManager({
        userId: managerId,
        userEmail: foundUser.email,
        resortId: managerForm.resortId
      });
      setAddManagerOpen(false);
      setManagerForm({ searchQuery: '', resortId: '' });
      setFoundUser(null);
      const res = await managerAPI.getOwnerManagers();
      setManagers(res.data?.data || res.data || []);
      alert('Manager assigned successfully!');
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Failed to assign manager');
    } finally {
      setAssignLoading(false);
    }
  };

  const filteredManagers = managers.filter(m => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    return (
      m.name?.toLowerCase().includes(term) ||
      m.email?.toLowerCase().includes(term) ||
      m.assignedResorts?.some(r => r.resortName?.toLowerCase().includes(term))
    );
  });

  const handleAccessManagerDashboard = (manager: Manager) => {
    router.push(`/manager/dashboard?viewAs=${manager.id}`);
  };

  if (loading) return <PageSkeleton />;

  return (
    <div className="max-w-[1400px] mx-auto px-6 py-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
        <div>
          <h1 className="text-[36px] font-black text-[#111827] tracking-tighter">Manager Access</h1>
          <p className="text-text-muted text-[16px] mt-1 font-medium italic">View and access managers assigned to your properties</p>
        </div>
        <div className="flex gap-4">
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" sx={{ fontSize: 20 }} />
            <input 
              type="text" 
              placeholder="Search managers..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 shadow-sm"
            />
          </div>
          <button
            onClick={() => setAddManagerOpen(true)}
            className="bg-black text-white px-6 py-3 rounded-2xl font-bold hover:bg-gray-800 transition-all flex items-center gap-2 shadow-lg"
          >
            <Add sx={{ fontSize: 20 }} />
            Add Manager
          </button>
        </div>
      </div>

      {filteredManagers.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredManagers.map((manager) => {
            const id = manager.id || manager._id;
            return (
              <div key={id} className="bg-white border-2 border-border-light rounded-[32px] overflow-hidden hover:border-orange-200 hover:shadow-xl transition-all group">
                <div className="p-8">
                  <div className="flex items-start gap-4 mb-6">
                    <div className="relative">
                      {manager.avatar ? (
                        <Image 
                          src={manager.avatar} 
                          alt={manager.name}
                          width={64}
                          height={64}
                          className="rounded-2xl object-cover"
                        />
                      ) : (
                        <div className="w-16 h-16 bg-orange-100 rounded-2xl flex items-center justify-center">
                          <Person sx={{ fontSize: 32, color: '#f97316' }} />
                        </div>
                      )}
                      <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 rounded-full border-2 border-white"></div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-[18px] font-bold text-text-main truncate">{manager.name}</h3>
                      <p className="text-[13px] text-text-muted truncate">{manager.email}</p>
                      <Chip 
                        size="small"
                        label="Active"
                        sx={{ 
                          mt: 1,
                          bgcolor: '#dcfce7', 
                          color: '#166534',
                          fontSize: '10px',
                          fontWeight: 700,
                          height: 22
                        }}
                        icon={<CheckCircle sx={{ fontSize: 12, color: '#166534 !important' }} />}
                      />
                    </div>
                  </div>

                  <div className="space-y-3 mb-6">
                    <div className="flex items-center gap-3 text-[13px] text-text-muted">
                      <Email sx={{ fontSize: 16 }} />
                      <span className="truncate">{manager.email}</span>
                    </div>
                    {manager.phone && (
                      <div className="flex items-center gap-3 text-[13px] text-text-muted">
                        <Phone sx={{ fontSize: 16 }} />
                        <span>{manager.phone}</span>
                      </div>
                    )}
                  </div>

                  <div className="bg-bg-offset rounded-2xl p-4 mb-6">
                    <div className="flex items-center gap-2 mb-3">
                      <Hotel sx={{ fontSize: 16, color: '#f97316' }} />
                      <span className="text-[12px] font-bold text-text-muted uppercase tracking-wider">Assigned Resorts</span>
                    </div>
                    <div className="space-y-2">
                      {manager.assignedResorts?.slice(0, 3).map((assign, idx) => (
                        <div key={idx} className="flex items-center justify-between text-[13px]">
                          <span className="text-text-main font-medium truncate flex-1">{assign.resortName}</span>
                          <span className="text-[10px] text-text-muted">
                            {dayjs(assign.assignedAt).format('MMM D, YYYY')}
                          </span>
                        </div>
                      ))}
                      {(!manager.assignedResorts || manager.assignedResorts.length === 0) && (
                        <p className="text-[12px] text-text-muted italic">No resorts assigned</p>
                      )}
                      {manager.assignedResorts && manager.assignedResorts.length > 3 && (
                        <p className="text-[11px] text-orange-600 font-medium">+{manager.assignedResorts.length - 3} more</p>
                      )}
                    </div>
                  </div>

                  <button
                    onClick={() => handleAccessManagerDashboard(manager)}
                    className="w-full bg-[#111827] text-white px-6 py-3 rounded-2xl font-bold hover:bg-gray-800 transition-all flex items-center justify-center gap-2 group/btn"
                  >
                    <ArrowForward sx={{ fontSize: 18 }} className="transition-transform group-hover/btn:translate-x-1" />
                    Access Dashboard
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white border-2 border-dashed border-border-light rounded-[32px] p-16 text-center">
          <SupervisorAccount sx={{ fontSize: 64, color: '#d1d5db', mb: 4 }} />
          <h3 className="text-[20px] font-bold text-text-main mb-2">No Managers Assigned</h3>
          <p className="text-text-muted mb-8 max-w-md mx-auto">
            You haven't assigned any managers to your properties yet. Add managers from the resort management section.
          </p>
          <Link 
            href="/owner/dashboard/resorts"
            className="inline-flex items-center gap-2 bg-black text-white px-8 py-3 rounded-2xl font-bold hover:bg-gray-800 transition-all"
          >
            <Hotel sx={{ fontSize: 20 }} />
            Go to Resorts
          </Link>
        </div>
      )}

      <Dialog 
        open={addManagerOpen} 
        onClose={() => setAddManagerOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{ sx: { borderRadius: '24px', p: 2 } }}
      >
        <DialogTitle className="flex items-center justify-between pb-2">
          <div>
            <h2 className="text-[20px] font-bold text-[#111827]">Assign Manager</h2>
            <p className="text-[13px] text-text-muted font-medium">Add a manager to your property</p>
          </div>
          <IconButton onClick={() => setAddManagerOpen(false)} size="small">
            <Close />
          </IconButton>
        </DialogTitle>
        <DialogContent className="py-4">
          <div className="space-y-4">
            <div>
              <label className="block text-[13px] font-semibold text-text-main mb-2">Select Resort *</label>
              <select
                value={managerForm.resortId}
                onChange={(e) => setManagerForm(prev => ({ ...prev, resortId: e.target.value }))}
                className="w-full p-4 border border-gray-200 rounded-xl text-[14px] focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 bg-white"
              >
                <option value="">Select a resort</option>
                {resorts.map((resort) => (
                  <option key={resort.id || resort._id} value={resort.id || resort._id}>
                    {resort.name} - {resort.location}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[13px] font-semibold text-text-main mb-2">Search User (Email or Phone) *</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={managerForm.searchQuery}
                  onChange={(e) => setManagerForm(prev => ({ ...prev, searchQuery: e.target.value }))}
                  placeholder="email@example.com or 9876543210"
                  className="flex-1 p-4 border border-gray-200 rounded-xl text-[14px] focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                />
                <button
                  onClick={handleSearchUser}
                  disabled={searchLoading}
                  className="px-4 py-2 bg-[#111827] text-white rounded-xl font-medium hover:bg-gray-800 disabled:opacity-50"
                >
                  {searchLoading ? 'Searching...' : 'Search'}
                </button>
              </div>
              <p className="text-[11px] text-text-muted mt-2">
                Search by email or phone number to find an existing user.
              </p>
              {searchError && (
                <p className="text-[12px] text-red-500 mt-2">{searchError}</p>
              )}
            </div>
            
            {foundUser && (
              <div className="bg-green-50 border border-green-200 rounded-xl p-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                    <Person className="text-green-600" />
                  </div>
                  <div className="flex-1">
                    <p className="text-[14px] font-bold text-green-800">{foundUser.name}</p>
                    <p className="text-[12px] text-green-600">{foundUser.email}</p>
                    {foundUser.phone && <p className="text-[12px] text-green-600">{foundUser.phone}</p>}
                  </div>
                  <CheckCircle className="text-green-600" />
                </div>
                <p className="text-[12px] text-green-700 mt-2">User found! Click Assign to make them a manager.</p>
              </div>
            )}
          </div>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button 
            onClick={() => setAddManagerOpen(false)}
            sx={{ borderRadius: '12px', textTransform: 'none' }}
          >
            Cancel
          </Button>
          <Button 
            onClick={handleAssignManager}
            variant="contained"
            disabled={assignLoading}
            sx={{ borderRadius: '12px', textTransform: 'none', bgcolor: '#111827', '&:hover': { bgcolor: '#333' } }}
          >
            {assignLoading ? 'Assigning...' : 'Assign Manager'}
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}
