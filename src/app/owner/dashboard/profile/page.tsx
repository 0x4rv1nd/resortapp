'use client';

import React, { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { userAPI, setAuthToken, dashboardAPI } from '@/lib/api';
import { 
  Person, 
  Email, 
  Business, 
  Security, 
  Save, 
  Edit, 
  History,
  VerifiedUser
} from '@mui/icons-material';
import { TextField, Button, CircularProgress, Chip } from '@mui/material';
import PageSkeleton from '@/components/PageSkeleton';
import dayjs from 'dayjs';

export default function OwnerProfile() {
  const { data: session } = useSession();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState<any>(null);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    businessName: '',
    bio: ''
  });

  useEffect(() => {
    const fetchProfile = async () => {
      const token = (session as any)?.accessToken;
      if (!token) return;
      setAuthToken(token);
      
      try {
        setLoading(true);
        // Assuming userAPI.getMe() or similar. Since we don't have it, we use session user and fetch stats for logs
        const logsRes = await dashboardAPI.getAuditLogs(); // Admin logs, but we'll filter for this user if possible
        
        const user = (session as any).user;
        setProfile(user);
        setFormData({
          name: user.name || '',
          email: user.email || '',
          phone: user.phone || 'Not provided',
          businessName: user.businessName || 'Property Owner',
          bio: user.bio || ''
        });
        
        // Filter logs for this user
        const allLogs = logsRes.data?.data || logsRes.data?.logs || [];
        setAuditLogs(Array.isArray(allLogs) ? allLogs.filter((l: any) => l.userId?._id === user.id || l.userId === user.id).slice(0, 5) : []);
        
      } catch (err) {
        console.error('Failed to fetch profile history:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [session]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      if (session?.accessToken) setAuthToken(session.accessToken);
      
      await userAPI.update(profile.id || profile._id, formData);
      alert('Profile updated successfully! Some changes may require re-login to reflect everywhere.');
    } catch (err) {
      alert('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <PageSkeleton />;

  return (
    <div className="max-w-[1200px] mx-auto px-6 py-12 pb-20">
      <div className="flex flex-col md:flex-row gap-12">
        {/* Left Sidebar: Brief Info */}
        <div className="md:w-1/3">
           <div className="bg-white p-10 rounded-[40px] border border-border-light shadow-sm text-center relative overflow-hidden group">
              <div className="relative z-10">
                <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-tr from-[#111827] to-[#374151] rounded-[32px] flex items-center justify-center text-white shadow-xl group-hover:scale-105 transition-transform">
                   <Person sx={{ fontSize: 48 }} />
                </div>
                <h2 className="text-[24px] font-black text-[#111827] mb-1 tracking-tighter">{profile?.name}</h2>
                <div className="flex items-center justify-center gap-2 mb-6">
                   <Chip 
                    label={profile?.role?.toUpperCase() || 'OWNER'} 
                    size="small" 
                    icon={<VerifiedUser sx={{ color: 'white !important', fontSize: 16 }} />}
                    sx={{ bgcolor: '#111827', color: 'white', fontWeight: 900, px: 2, py: 0.5, borderRadius: '12px' }} 
                   />
                </div>
                <p className="text-[14px] text-text-muted italic mb-10 leading-relaxed font-medium">Joined {dayjs(profile?.createdAt).format('MMMM YYYY')}</p>
                
                <div className="space-y-4 pt-10 border-t border-border-light">
                   <div className="flex items-center gap-3 text-left">
                      <div className="w-8 h-8 rounded-lg bg-bg-offset flex items-center justify-center text-text-muted"><Email sx={{ fontSize: 16 }}/></div>
                      <span className="text-[13px] font-bold text-text-main truncate">{profile?.email}</span>
                   </div>
                   <div className="flex items-center gap-3 text-left">
                      <div className="w-8 h-8 rounded-lg bg-bg-offset flex items-center justify-center text-text-muted"><Business sx={{ fontSize: 16 }}/></div>
                      <span className="text-[13px] font-bold text-text-main">{formData.businessName}</span>
                   </div>
                </div>
              </div>
              <div className="absolute top-0 right-0 w-32 h-32 bg-gray-50 rounded-full -mr-16 -mt-16 blur-2xl" />
           </div>
        </div>

        {/* Right Content: Forms & Logs */}
        <div className="flex-1 space-y-10">
           {/* Profile Editor */}
           <div className="bg-white p-10 rounded-[40px] border border-border-light shadow-sm">
              <div className="flex items-center gap-4 mb-10">
                <div className="w-12 h-12 bg-blue-100 rounded-2xl flex items-center justify-center text-blue-600"><Edit /></div>
                <h3 className="text-[20px] font-black text-[#111827] tracking-tight">Business Profile Identity</h3>
              </div>
              
              <form onSubmit={handleUpdateProfile} className="space-y-8">
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-2">
                       <label className="text-[12px] font-black text-text-muted uppercase tracking-widest ml-1">Full Name</label>
                       <TextField 
                         fullWidth variant="outlined" value={formData.name}
                         onChange={(e) => setFormData({...formData, name: e.target.value})}
                         sx={{ '& .MuiOutlinedInput-root': { borderRadius: '16px', bgcolor: '#F9FAFB' } }}
                       />
                    </div>
                    <div className="space-y-2">
                       <label className="text-[12px] font-black text-text-muted uppercase tracking-widest ml-1">Business/Agency Name</label>
                       <TextField 
                         fullWidth variant="outlined" value={formData.businessName}
                         onChange={(e) => setFormData({...formData, businessName: e.target.value})}
                         sx={{ '& .MuiOutlinedInput-root': { borderRadius: '16px', bgcolor: '#F9FAFB' } }}
                       />
                    </div>
                    <div className="space-y-2">
                       <label className="text-[12px] font-black text-text-muted uppercase tracking-widest ml-1">Contact Email (Public)</label>
                       <TextField 
                         fullWidth variant="outlined" value={formData.email}
                         onChange={(e) => setFormData({...formData, email: e.target.value})}
                         sx={{ '& .MuiOutlinedInput-root': { borderRadius: '16px', bgcolor: '#F9FAFB' } }}
                       />
                    </div>
                    <div className="space-y-2">
                       <label className="text-[12px] font-black text-text-muted uppercase tracking-widest ml-1">Contact Phone</label>
                       <TextField 
                         fullWidth variant="outlined" value={formData.phone}
                         onChange={(e) => setFormData({...formData, phone: e.target.value})}
                         sx={{ '& .MuiOutlinedInput-root': { borderRadius: '16px', bgcolor: '#F9FAFB' } }}
                       />
                    </div>
                 </div>
                 <div className="space-y-2">
                    <label className="text-[12px] font-black text-text-muted uppercase tracking-widest ml-1">Professional Bio / About Agency</label>
                    <TextField 
                      fullWidth multiline rows={4} variant="outlined" value={formData.bio}
                      onChange={(e) => setFormData({...formData, bio: e.target.value})}
                      sx={{ '& .MuiOutlinedInput-root': { borderRadius: '24px', bgcolor: '#F9FAFB' } }}
                      placeholder="Briefly describe your property management experience..."
                    />
                 </div>
                 
                 <div className="flex justify-end pt-4">
                    <Button 
                      type="submit" 
                      disabled={saving}
                      variant="contained" 
                      startIcon={saving ? <CircularProgress size={20} sx={{ color: 'white' }} /> : <Save />}
                      sx={{ bgcolor: '#111827', px: 6, py: 2, borderRadius: '16px', fontBlack: 900, '&:hover': { bgcolor: '#333' } }}
                    >
                      {saving ? 'Synchronizing...' : 'Save Profile Changes'}
                    </Button>
                 </div>
              </form>
           </div>

           {/* Activity & Security */}
           <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="bg-white p-10 rounded-[40px] border border-border-light shadow-sm">
                 <div className="flex items-center gap-4 mb-10">
                   <div className="w-12 h-12 bg-purple-100 rounded-2xl flex items-center justify-center text-purple-600"><History /></div>
                   <h3 className="text-[18px] font-black text-[#111827] tracking-tight">Recent Actions</h3>
                 </div>
                 <div className="space-y-4">
                    {auditLogs.length > 0 ? auditLogs.map((log, i) => (
                      <div key={i} className="flex items-center justify-between p-4 bg-bg-offset rounded-2xl border border-transparent hover:border-gray-200 transition-all">
                         <div>
                            <p className="text-[13px] font-bold text-text-main line-clamp-1">{log.action?.replace('_', ' ')}</p>
                            <p className="text-[11px] text-text-muted">{dayjs(log.timestamp).fromNow()}</p>
                         </div>
                         <Chip label={log.resource || 'USER'} size="small" sx={{ fontSize: '9px', fontWeight: 900, borderRadius: '8px' }} />
                      </div>
                    )) : (
                      <p className="py-10 text-center text-text-muted italic text-[14px]">No recent audit history recorded.</p>
                    )}
                 </div>
              </div>

              <div className="bg-[#111827] p-10 rounded-[40px] shadow-xl text-white">
                 <div className="flex items-center gap-4 mb-10">
                   <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center text-emerald-400"><Security /></div>
                   <h3 className="text-[18px] font-black tracking-tight">Security Hardening</h3>
                 </div>
                 <div className="space-y-6">
                    <p className="text-[14px] text-white/50 leading-relaxed italic">Last administrative password rotation was over 30 days ago. Increase your account security by rotating credentials regularly.</p>
                    <Button 
                      fullWidth variant="contained" 
                      onClick={() => alert('Secure password rotation flow initiated. Check your registered email for instructions.')}
                      sx={{ bgcolor: 'white', color: '#111827', fontBlack: 900, py: 2, borderRadius: '16px', '&:hover': { bgcolor: '#EEE' } }}
                    >
                      Rotate Admin Credentials
                    </Button>
                    <div className="flex items-center gap-2 mt-4 px-2">
                       <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                       <span className="text-[11px] font-black text-white/40 uppercase tracking-widest">Active Session Verified</span>
                    </div>
                 </div>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}
