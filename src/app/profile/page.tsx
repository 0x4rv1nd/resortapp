'use client';

import React, { useEffect, useState } from 'react';
import { useSession, signOut } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { authAPI, bookingAPI, setAuthToken } from '@/lib/api';
import { formatRupee } from '@/lib/formatRupee';
import { 
  Person, 
  BookOnline, 
  Favorite, 
  Settings, 
  Edit, 
  Save, 
  Close,
  Logout,
  CameraAlt,
  Star,
  CalendarMonth,
  Home
} from '@mui/icons-material';
import Lock from '@mui/icons-material/Lock';
import ArrowForward from '@mui/icons-material/ArrowForward';
import { CircularProgress, Avatar, Button, TextField, Switch, Alert } from '@mui/material';
import Image from 'next/image';
import Link from 'next/link';
import dayjs from 'dayjs';
import PageSkeleton from '@/components/PageSkeleton';
import { useWishlist } from '@/context/WishlistContext';
import ResortCard from '@/components/ResortCard';

interface Profile {
  _id?: string;
  id?: string;
  name?: string;
  email?: string;
  phone?: string;
  avatar?: string;
  role?: string;
  createdAt?: string;
}

export default function ProfilePage() {
  const { data: session, status, update } = useSession();
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState(0);
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({ name: '', phone: '' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  
  // Wishlist state
  const { wishlist, loading: wishlistLoading } = useWishlist();
  
  // Bookings state
  const [bookings, setBookings] = useState<any[]>([]);
  const [bookingsLoading, setBookingsLoading] = useState(false);
  
  // Password change state
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmNewPassword: '' });
  const [changingPassword, setChangingPassword] = useState(false);

  useEffect(() => {
    if (status === 'loading') return;
    if (status !== 'authenticated' || !session) {
      router.push('/login?callbackUrl=/profile');
      return;
    }
    setAuthToken((session as any).accessToken);

    const fetchProfile = async () => {
      try {
        setLoading(true);
        const res = await authAPI.profile();
        const payload = (res.data as any)?.data ?? res.data;
        const user: Profile = (payload?.user as Profile) ?? (payload as Profile);
        setProfile(user);
        setEditForm({ name: user?.name || '', phone: user?.phone || '' });
      } catch (err: any) {
        if (err.response?.status === 401) {
          signOut({ callbackUrl: '/login' });
          return;
        }
        setError('Failed to load profile');
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [session, status, router]);

  useEffect(() => {
    if (activeTab === 1 && session) {
      setBookingsLoading(true);
      bookingAPI.getAll()
        .then(res => {
          const data = res.data?.data || res.data;
          setBookings(Array.isArray(data) ? data : []);
        })
        .catch(() => setBookings([]))
        .finally(() => setBookingsLoading(false));
    }
  }, [activeTab, session]);

  const handleSaveProfile = async () => {
    try {
      setSaving(true);
      setError(null);
      await authAPI.updateProfile?.({ name: editForm.name, phone: editForm.phone });
      setProfile(prev => prev ? { ...prev, name: editForm.name, phone: editForm.phone } : null);
      await update({ ...session, user: { ...session?.user, name: editForm.name } });
      setEditing(false);
      setSuccess('Profile updated successfully');
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmNewPassword) {
      setError('New passwords do not match');
      return;
    }
    
    try {
      setChangingPassword(true);
      setError(null);
      await authAPI.changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword
      });
      setSuccess('Password changed successfully. A confirmation email has been sent.');
      setPasswordForm({ currentPassword: '', newPassword: '', confirmNewPassword: '' });
      setTimeout(() => setSuccess(null), 5000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to change password');
    } finally {
      setChangingPassword(false);
    }
  };

  if (loading) return <PageSkeleton />;

  const initials = (profile?.name || session?.user?.name || 'U')
    .split(' ')
    .map(part => part.charAt(0).toUpperCase())
    .slice(0, 2)
    .join('');

  const tabs = [
    { icon: Person, label: 'Profile', tab: 0 },
    { icon: BookOnline, label: 'Bookings', tab: 1 },
    { icon: Favorite, label: 'Wishlist', tab: 2 },
    { icon: Settings, label: 'Settings', tab: 3 },
  ];

  return (
    <div className="min-h-screen bg-[#fafafa]">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14 md:h-16">
            <div className="flex items-center gap-3">
              <div className="relative">
                <Avatar
                  sx={{
                    width: { xs: 36, md: 44 },
                    height: { xs: 36, md: 44 },
                    bgcolor: '#0a0a0a',
                    fontWeight: 600,
                    fontSize: { xs: '0.85rem', md: '1rem' },
                  }}
                >
                  {initials}
                </Avatar>
                {profile?.role === 'superadmin' && (
                  <div className="absolute -bottom-1 -right-1 bg-[#0a0a0a] rounded-full p-0.5">
                    <Star sx={{ fontSize: 10, color: '#fff' }} />
                  </div>
                )}
              </div>
              <div className="min-w-0">
                <h1 className="text-base md:text-lg font-semibold text-[#0a0a0a] truncate">
                  {profile?.name || session?.user?.name}
                </h1>
                <p className="text-xs md:text-sm text-[#737373] truncate">{profile?.email || session?.user?.email}</p>
              </div>
            </div>
            <Button
              startIcon={<Logout />}
              onClick={() => signOut({ callbackUrl: '/' })}
              sx={{ 
                color: '#737373', 
                textTransform: 'none',
                fontSize: { xs: '0.75rem', md: '0.875rem' },
                minWidth: 'auto',
                px: { xs: 1, md: 2 },
              }}
            >
              <span className="hidden sm:inline">Sign out</span>
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 md:py-8">
        {error && (
          <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }} onClose={() => setError(null)}>
            {error}
          </Alert>
        )}
        {success && (
          <Alert severity="success" sx={{ mb: 2, borderRadius: 2 }} onClose={() => setSuccess(null)}>
            {success}
          </Alert>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 md:gap-6">
          {/* Sidebar - Desktop: vertical, Mobile: horizontal scroll tabs */}
          <div className="lg:col-span-1">
            {/* Mobile horizontal tabs */}
            <div className="lg:hidden mb-4">
              <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
                {tabs.map((item) => (
                  <button
                    key={item.label}
                    onClick={() => setActiveTab(item.tab)}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-medium whitespace-nowrap transition-all active:scale-95 ${
                      activeTab === item.tab
                        ? 'bg-[#0a0a0a] text-white shadow-md'
                        : 'bg-white text-[#737373] border border-gray-200'
                    }`}
                  >
                    <item.icon sx={{ fontSize: 18 }} />
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Desktop sidebar */}
            <div className="hidden lg:block bg-white rounded-2xl border border-gray-200 p-6 sticky top-24">
              <div className="text-center mb-6">
                <div className="relative inline-block mb-4">
                  <Avatar
                    sx={{
                      width: 80,
                      height: 80,
                      bgcolor: '#0a0a0a',
                      fontWeight: 600,
                      fontSize: '1.5rem',
                    }}
                  >
                    {initials}
                  </Avatar>
                  <button className="absolute bottom-0 right-0 bg-gray-100 p-1.5 rounded-full border-2 border-white">
                    <CameraAlt sx={{ fontSize: 16 }} />
                  </button>
                </div>
                <h2 className="text-xl font-semibold text-[#0a0a0a]">{profile?.name}</h2>
                <p className="text-sm text-[#737373]">{profile?.email}</p>
                <div className="mt-3 flex justify-center">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                    profile?.role === 'superadmin' ? 'bg-purple-100 text-purple-700' :
                    profile?.role === 'resort_owner' ? 'bg-blue-100 text-blue-700' :
                    profile?.role === 'resort_manager' ? 'bg-green-100 text-green-700' :
                    'bg-gray-100 text-gray-700'
                  }`}>
                    {profile?.role?.replace('_', ' ') || 'Guest'}
                  </span>
                </div>
              </div>

              <nav className="space-y-1">
                {tabs.map((item) => (
                  <button
                    key={item.label}
                    onClick={() => setActiveTab(item.tab)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-all ${
                      activeTab === item.tab
                        ? 'bg-[#0a0a0a] text-white'
                        : 'text-[#737373] hover:bg-gray-50'
                    }`}
                  >
                    <item.icon sx={{ fontSize: 20 }} />
                    <span className="font-medium">{item.label}</span>
                  </button>
                ))}
              </nav>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {/* Profile Tab */}
            {activeTab === 0 && (
              <div className="bg-white rounded-2xl border border-gray-200 p-4 md:p-6">
                <div className="flex items-center justify-between mb-4 md:mb-6">
                  <h3 className="text-lg md:text-xl font-semibold text-[#0a0a0a]">Personal Information</h3>
                  {!editing && (
                    <Button
                      startIcon={<Edit />}
                      onClick={() => setEditing(true)}
                      sx={{ textTransform: 'none', fontSize: { xs: '0.8rem', md: '0.875rem' } }}
                    >
                      Edit
                    </Button>
                  )}
                </div>

                {editing ? (
                  <div className="space-y-4">
                    <TextField
                      fullWidth
                      label="Full Name"
                      value={editForm.name}
                      onChange={(e) => setEditForm(prev => ({ ...prev, name: e.target.value }))}
                      sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                    />
                    <TextField
                      fullWidth
                      label="Phone Number"
                      value={editForm.phone}
                      onChange={(e) => setEditForm(prev => ({ ...prev, phone: e.target.value }))}
                      sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                    />
                    <div className="flex gap-2">
                      <Button
                        variant="contained"
                        startIcon={<Save />}
                        onClick={handleSaveProfile}
                        disabled={saving}
                        sx={{ bgcolor: '#0a0a0a', borderRadius: 2, textTransform: 'none' }}
                      >
                        {saving ? 'Saving...' : 'Save'}
                      </Button>
                      <Button
                        startIcon={<Close />}
                        onClick={() => { setEditing(false); setEditForm({ name: profile?.name || '', phone: profile?.phone || '' }); }}
                        sx={{ textTransform: 'none' }}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6">
                    <div>
                      <p className="text-xs md:text-sm text-[#737373] mb-1">Full Name</p>
                      <p className="font-medium text-[#0a0a0a] text-sm md:text-base">{profile?.name || 'Not set'}</p>
                    </div>
                    <div>
                      <p className="text-xs md:text-sm text-[#737373] mb-1">Email</p>
                      <p className="font-medium text-[#0a0a0a] text-sm md:text-base truncate">{profile?.email}</p>
                    </div>
                    <div>
                      <p className="text-xs md:text-sm text-[#737373] mb-1">Phone</p>
                      <p className="font-medium text-[#0a0a0a] text-sm md:text-base">{profile?.phone || 'Not set'}</p>
                    </div>
                    <div>
                      <p className="text-xs md:text-sm text-[#737373] mb-1">Member Since</p>
                      <p className="font-medium text-[#0a0a0a] text-sm md:text-base">
                        {profile?.createdAt ? dayjs(profile.createdAt).format('MMMM YYYY') : 'Unknown'}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs md:text-sm text-[#737373] mb-1">Account Type</p>
                      <p className="font-medium text-[#0a0a0a] capitalize text-sm md:text-base">{profile?.role?.replace('_', ' ') || 'Guest'}</p>
                    </div>
                    <div>
                      <p className="text-xs md:text-sm text-[#737373] mb-1">User ID</p>
                      <p className="font-medium text-[#0a0a0a] text-xs break-all">{profile?._id || profile?.id}</p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Bookings Tab */}
            {activeTab === 1 && (
              <div className="bg-white rounded-2xl border border-gray-200 p-4 md:p-6">
                <h3 className="text-lg md:text-xl font-semibold text-[#0a0a0a] mb-4 md:mb-6">My Bookings</h3>
                {bookingsLoading ? (
                  <div className="flex justify-center py-12"><CircularProgress /></div>
                ) : bookings.length > 0 ? (
                  <div className="space-y-3 md:space-y-4">
                    {bookings.map((booking) => (
                      <div key={booking.id || booking._id} className="flex gap-3 md:gap-4 p-3 md:p-4 border border-gray-200 rounded-xl hover:border-gray-300 transition-colors">
                        <div className="w-16 h-16 md:w-24 md:h-24 bg-gray-100 rounded-lg overflow-hidden relative flex-shrink-0">
                          {booking.resortImage ? (
                            <Image src={booking.resortImage} alt={booking.resortName} fill className="object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <Home sx={{ color: '#9ca3af' }} />
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-semibold text-[#0a0a0a] truncate text-sm md:text-base">{booking.resortName}</h4>
                          <div className="flex items-center gap-1.5 text-xs md:text-sm text-[#737373] mt-0.5 md:mt-1">
                            <CalendarMonth sx={{ fontSize: { xs: 12, md: 14 } }} />
                            <span>{booking.checkInDate ? dayjs(booking.checkInDate).format('MMM D') : '-'} - {booking.checkOutDate ? dayjs(booking.checkOutDate).format('MMM D, YYYY') : '-'}</span>
                          </div>
                          <div className="flex items-center justify-between mt-1 md:mt-2">
                            <p className="font-semibold text-[#0a0a0a] text-sm md:text-base">{formatRupee(booking.totalPrice || booking.price)}</p>
                            <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] md:text-xs font-medium ${
                              booking.status === 'confirmed' ? 'bg-green-100 text-green-700' :
                              booking.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                              booking.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                              'bg-gray-100 text-gray-700'
                            }`}>
                              {booking.status || 'Unknown'}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <BookOnline sx={{ fontSize: 48, color: '#d1d5db', mb: 2 }} />
                    <p className="text-[#737373] mb-4">No bookings yet</p>
                    <Link href="/resorts" className="text-[#0a0a0a] font-medium hover:underline">
                      Browse resorts
                    </Link>
                  </div>
                )}
              </div>
            )}

            {/* Wishlist Tab */}
            {activeTab === 2 && (
              <div className="bg-white rounded-2xl border border-gray-200 p-4 md:p-6">
                <div className="flex items-center justify-between mb-4 md:mb-6">
                  <h3 className="text-lg md:text-xl font-semibold text-[#0a0a0a]">Wishlist</h3>
                  {wishlist.length > 0 && (
                    <span className="text-xs md:text-sm text-[#737373]">{wishlist.length} saved</span>
                  )}
                </div>
                
                {wishlistLoading ? (
                  <div className="flex justify-center py-12"><CircularProgress /></div>
                ) : wishlist.length > 0 ? (
                  <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-6">
                    {wishlist.map((resort) => (
                      <ResortCard key={resort.id || resort._id} resort={resort} />
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Favorite sx={{ fontSize: 48, color: '#d1d5db', mb: 2 }} />
                    <p className="text-[#737373] mb-4">Your wishlist is empty</p>
                    <Link href="/resorts" className="text-[#0a0a0a] font-medium hover:underline">
                      Save your favorite resorts
                    </Link>
                  </div>
                )}
              </div>
            )}

            {/* Settings Tab */}
            {activeTab === 3 && (
              <div className="space-y-4 md:space-y-6">
                <div className="bg-white rounded-2xl border border-gray-200 p-4 md:p-6">
                  <h3 className="text-lg md:text-xl font-semibold text-[#0a0a0a] mb-4 md:mb-6">Settings</h3>
                  <div className="space-y-4 md:space-y-6">
                    <div className="flex items-center justify-between p-3 md:p-4 border border-gray-200 rounded-xl">
                      <div className="min-w-0 mr-3">
                        <p className="font-medium text-[#0a0a0a] text-sm md:text-base">Email Notifications</p>
                        <p className="text-xs md:text-sm text-[#737373]">Receive booking updates via email</p>
                      </div>
                      <Switch defaultChecked />
                    </div>
                    {/* ... (keep existing switches) */}
                    <div className="flex items-center justify-between p-3 md:p-4 border border-gray-200 rounded-xl">
                      <div className="min-w-0 mr-3">
                        <p className="font-medium text-[#0a0a0a] text-sm md:text-base">SMS Notifications</p>
                        <p className="text-xs md:text-sm text-[#737373]">Receive updates via SMS</p>
                      </div>
                      <Switch />
                    </div>
                    <div className="flex items-center justify-between p-3 md:p-4 border border-gray-200 rounded-xl">
                      <div className="min-w-0 mr-3">
                        <p className="font-medium text-[#0a0a0a] text-sm md:text-base">Marketing Emails</p>
                        <p className="text-xs md:text-sm text-[#737373]">Receive promotional offers</p>
                      </div>
                      <Switch />
                    </div>

                    <div className="pt-4 md:pt-6 border-t border-gray-100">
                      <h4 className="text-base md:text-lg font-semibold text-[#0a0a0a] mb-4 flex items-center gap-2">
                        <Lock sx={{ fontSize: 20 }} /> Security & Password
                      </h4>
                      <form onSubmit={handleChangePassword} className="space-y-3 md:space-y-4 max-w-md">
                        <TextField
                          fullWidth
                          type="password"
                          label="Current Password"
                          required
                          value={passwordForm.currentPassword}
                          onChange={(e) => setPasswordForm(prev => ({ ...prev, currentPassword: e.target.value }))}
                          sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
                          size="small"
                        />
                        <TextField
                          fullWidth
                          type="password"
                          label="New Password"
                          required
                          value={passwordForm.newPassword}
                          onChange={(e) => setPasswordForm(prev => ({ ...prev, newPassword: e.target.value }))}
                          sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
                          size="small"
                        />
                        <TextField
                          fullWidth
                          type="password"
                          label="Confirm New Password"
                          required
                          value={passwordForm.confirmNewPassword}
                          onChange={(e) => setPasswordForm(prev => ({ ...prev, confirmNewPassword: e.target.value }))}
                          sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
                          size="small"
                        />
                        <Button
                          type="submit"
                          variant="contained"
                          disabled={changingPassword}
                          sx={{ 
                            bgcolor: '#0a0a0a', 
                            borderRadius: 3, 
                            textTransform: 'none',
                            py: 1.2,
                            px: 4,
                            '&:hover': { bgcolor: '#262626' }
                          }}
                        >
                          {changingPassword ? 'Updating...' : 'Update Password'}
                        </Button>
                      </form>
                    </div>
                  </div>
                </div>

                {/* Mobile Support & Legal Section */}
                <div className="lg:hidden space-y-4">
                   <div className="bg-white rounded-2xl border border-gray-200 p-4">
                      <h3 className="text-base font-semibold text-[#0a0a0a] mb-4">Support</h3>
                      <div className="space-y-1">
                         {[
                            { label: 'Help Center', path: '/help' },
                            { label: 'Safety Information', path: '/safety' },
                            { label: 'Cancellation options', path: '/cancellation' },
                            { label: 'Contact Support', path: '/contact' },
                         ].map((item) => (
                            <Link key={item.label} href={item.path} className="flex items-center justify-between py-3 border-b border-gray-50 last:border-0 active:bg-gray-50 px-1">
                               <span className="text-sm text-gray-700">{item.label}</span>
                               <ArrowForward sx={{ fontSize: 16, color: '#9ca3af' }} />
                            </Link>
                         ))}
                      </div>
                   </div>

                   <div className="bg-white rounded-2xl border border-gray-200 p-4">
                      <h3 className="text-base font-semibold text-[#0a0a0a] mb-4">Legal</h3>
                      <div className="space-y-1">
                         {[
                            { label: 'Terms of Service', path: '/terms' },
                            { label: 'Privacy Policy', path: '/privacy' },
                            { label: 'Cookie Policy', path: '/cookies' },
                         ].map((item) => (
                            <Link key={item.label} href={item.path} className="flex items-center justify-between py-3 border-b border-gray-50 last:border-0 active:bg-gray-50 px-1">
                               <span className="text-sm text-gray-700">{item.label}</span>
                               <ArrowForward sx={{ fontSize: 16, color: '#9ca3af' }} />
                            </Link>
                         ))}
                      </div>
                   </div>

                   <div className="py-6 text-center">
                      <p className="text-[12px] text-gray-400">Version 2.4.0 (Build 892)</p>
                      <p className="text-[12px] text-gray-400 mt-1">© {new Date().getFullYear()} resortss.in</p>
                   </div>
                </div>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}