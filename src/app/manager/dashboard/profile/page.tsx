'use client';

import React, { useState, useEffect } from 'react';
import { useSession, signOut } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { authAPI, setAuthToken } from '@/lib/api';
import { 
  Person, 
  Email, 
  Phone, 
  Save,
  Lock
} from '@mui/icons-material';
import { TextField, Button, Avatar, Box, Alert, CircularProgress } from '@mui/material';
import PageSkeleton from '@/components/PageSkeleton';

interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: string;
}

export default function ManagerProfile() {
  const { data: session, status, update } = useSession();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [formData, setFormData] = useState({
    name: '',
    phone: ''
  });

  useEffect(() => {
    if (status === 'loading') return;
    if (status !== 'authenticated') {
      router.push('/login');
      return;
    }
    
    const role = (session?.user as any)?.role;
    if (role !== 'resort_manager') {
      router.push('/');
      return;
    }

    const token = (session as any)?.accessToken;
    if (!token) return;
    setAuthToken(token);

    const fetchProfile = async () => {
      try {
        const res = await authAPI.profile();
        const user = res.data?.data?.user || res.data?.user;
        if (user) {
          setFormData({
            name: user.name || '',
            phone: user.phone || ''
          });
        }
      } catch (err: any) {
        console.error('Failed to fetch profile:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [session, status, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);
    
    if (formData.phone && !/^\d{10}$/.test(formData.phone)) {
      setError('Phone must be exactly 10 digits');
      return;
    }
    
    setSaving(true);

    try {
      const token = (session as any)?.accessToken;
      if (token) setAuthToken(token);
      
      const res = await authAPI.updateProfile(formData);
      if (res.data?.success) {
        setSuccess(true);
        await update({ ...session, user: { ...session?.user, name: formData.name } });
        setTimeout(() => setSuccess(false), 3000);
      } else {
        setError(res.data?.message || 'Failed to update profile');
      }
    } catch (err: any) {
      const errorMsg = err?.response?.data?.message || 'Failed to update profile';
      setError(errorMsg);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <PageSkeleton />;

  const user = session?.user as any;

  return (
    <div className="min-h-screen bg-[#fafafa]">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-black text-[#111827]">Profile</h1>
          <p className="text-[#737373] mt-1">Manage your account settings</p>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <div className="flex items-center gap-4 mb-8 pb-6 border-b border-gray-200">
            <Avatar sx={{ width: 80, height: 80, bgcolor: '#2563eb', fontSize: 32 }}>
              {formData.name?.charAt(0) || 'M'}
            </Avatar>
            <div>
              <h2 className="text-xl font-bold text-[#111827]">{formData.name || 'Manager'}</h2>
              <p className="text-[#737373] capitalize">{user?.role?.replace('_', ' ')}</p>
            </div>
          </div>

          {success && (
            <Alert severity="success" sx={{ mb: 3, borderRadius: '8px' }}>
              Profile updated successfully!
            </Alert>
          )}

          {error && (
            <Alert severity="error" sx={{ mb: 3, borderRadius: '8px' }} onClose={() => setError(null)}>
              {error}
            </Alert>
          )}

          <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <TextField
              label="Full Name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              fullWidth
              required
              InputProps={{
                startAdornment: <Person sx={{ color: '#737373', mr: 1 }} />
              }}
            />

            <TextField
              label="Email"
              value={user?.email || ''}
              disabled
              fullWidth
              InputProps={{
                startAdornment: <Email sx={{ color: '#737373', mr: 1 }} />
              }}
            />

            <TextField
              label="Phone"
              value={formData.phone}
              onChange={(e) => {
                const val = e.target.value.replace(/\D/g, '').slice(0, 10);
                setFormData({ ...formData, phone: val });
              }}
              fullWidth
              placeholder="9876543210"
              InputProps={{
                startAdornment: <Phone sx={{ color: '#737373', mr: 1 }} />
              }}
            />

            <Button
              type="submit"
              variant="contained"
              fullWidth
              disabled={saving}
              startIcon={saving ? <CircularProgress size={20} /> : <Save />}
              sx={{ 
                mt: 2,
                py: 1.5,
                bgcolor: '#2563eb',
                '&:hover': { bgcolor: '#1d4ed8' },
                textTransform: 'none',
                borderRadius: '8px'
              }}
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </Button>
          </Box>
        </div>

        <div className="mt-6 bg-white rounded-2xl border border-gray-200 p-6">
          <div className="flex items-center gap-3 mb-4">
            <Lock sx={{ color: '#737373' }} />
            <h3 className="text-lg font-semibold text-[#111827]">Security</h3>
          </div>
          <p className="text-[#737373] text-sm mb-4">
            To change your password, please use the forgot password option on the login page.
          </p>
          <Button
            variant="outlined"
            fullWidth
            onClick={() => signOut({ callbackUrl: '/login' })}
            sx={{ 
              borderColor: '#e5e7eb',
              color: '#737373',
              textTransform: 'none',
              borderRadius: '8px'
            }}
          >
            Sign Out
          </Button>
        </div>
      </div>
    </div>
  );
}