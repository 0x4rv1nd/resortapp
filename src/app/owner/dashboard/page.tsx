'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useSession, signOut } from 'next-auth/react';
import { dashboardAPI, setAuthToken, resortAPI, bookingAPI, notificationAPI } from '@/lib/api';
import { formatRupee } from '@/lib/formatRupee';
import { 
  HomeWork, 
  BookOnline, 
  AccountBalanceWallet,
  TrendingUp,
  Add,
  People,
  Hotel,
  CheckCircle,
  Pending,
  ShowChart,
  History,
  Search,
  Login,
  Logout,
  Close,
  Notifications,
  NotificationsNone,
  Check,
  Warning
} from '@mui/icons-material';
import { Tooltip, Dialog, DialogTitle, DialogContent, DialogActions, Button, IconButton, Badge, Menu, MenuItem, ListItemIcon, ListItemText, Divider } from '@mui/material';
import Link from 'next/link';
import PageSkeleton from '@/components/PageSkeleton';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(relativeTime);

export default function OwnerDashboard() {
  const { data: session } = useSession();
  const [stats, setStats] = useState<any>(null);
  const [resorts, setResorts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<'forbidden' | 'error' | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [confirmDialog, setConfirmDialog] = useState<{
    open: boolean;
    title: string;
    message: string;
    action: 'checkin' | 'checkout' | null;
    bookingId: string | null;
  }>({ open: false, title: '', message: '', action: null, bookingId: null });
  
  // NEW: Notifications
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifAnchor, setNotifAnchor] = useState<null | HTMLElement>(null);

  useEffect(() => {
    const token = session?.accessToken;
    if (!token) return;
    setAuthToken(token);

    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const ownerId = (session?.user as any)?.id;
        const [statsRes, resortsRes, notifRes] = await Promise.all([
          dashboardAPI.getPropertyOwnerStats(),
          resortAPI.getAll({ ownerId }),
          notificationAPI.getAll()
        ]);

        setStats(statsRes.data?.data || statsRes.data);
        setResorts(resortsRes.data?.data || resortsRes.data || []);
        
        // NEW: Set notifications
        const fetchedNotifs = notifRes.data?.data || notifRes.data || [];
        setNotifications(fetchedNotifs.slice(0, 10));
        setUnreadCount(fetchedNotifs.filter((n: any) => !n.isRead).length);
      } catch (err: any) {
        if (err?.response?.status === 401) {
          signOut({ callbackUrl: '/login' });
          return;
        }
        if (err?.response?.status === 403) {
          setError('forbidden');
        } else {
          setError('error');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [session]);

  const handleCheckIn = async () => {
    if (!confirmDialog.bookingId) return;
    try {
      setActionLoading(confirmDialog.bookingId);
      await bookingAPI.checkIn(confirmDialog.bookingId);
      setStats((prev: any) => ({
        ...prev,
        recentBookings: prev?.recentBookings?.map((b: any) => 
          (b.id || b._id) === confirmDialog.bookingId ? { ...b, status: 'checked_in' } : b
        )
      }));
      setConfirmDialog({ open: false, title: '', message: '', action: null, bookingId: null });
      alert('Guest checked in successfully!');
    } catch (_err: any) {
      alert('Failed to check in guest');
    } finally {
      setActionLoading(null);
    }
  };

  const handleCheckOut = async () => {
    if (!confirmDialog.bookingId) return;
    try {
      setActionLoading(confirmDialog.bookingId);
      await bookingAPI.checkOut(confirmDialog.bookingId);
      setStats((prev: any) => ({
        ...prev,
        recentBookings: prev?.recentBookings?.map((b: any) => 
          (b.id || b._id) === confirmDialog.bookingId ? { ...b, status: 'checked_out' } : b
        )
      }));
      setConfirmDialog({ open: false, title: '', message: '', action: null, bookingId: null });
      alert('Guest checked out successfully!');
    } catch (_err: any) {
      alert('Failed to check out guest');
    } finally {
      setActionLoading(null);
    }
  };

  const openConfirmDialog = (action: 'checkin' | 'checkout', booking: any) => {
    const id = booking.id || booking._id;
    if (action === 'checkin') {
      setConfirmDialog({
        open: true,
        title: 'Confirm Check-In',
        message: `Are you sure you want to check in ${booking.userName}? They are expected for ${dayjs(booking.checkInDate).format('MMM D, YYYY')}.`,
        action: 'checkin',
        bookingId: id
      });
    } else {
      setConfirmDialog({
        open: true,
        title: 'Confirm Check-Out',
        message: `Are you sure you want to check out ${booking.userName}? Their stay ends today.`,
        action: 'checkout',
        bookingId: id
      });
    }
  };

  const pendingResortsCount = useMemo(() => 
    resorts.filter(r => r.status !== 'approved').length, [resorts]);

  const allResortsPending = resorts.length > 0 && resorts.every(r => r.status !== 'approved');

  const filteredBookings = useMemo(() => {
    if (!searchTerm) return stats?.recentBookings || [];
    const term = searchTerm.toLowerCase();
    return (stats?.recentBookings || []).filter((b: any) => 
      (b.resortName || '').toLowerCase().includes(term) ||
      (b.userName || '').toLowerCase().includes(term) ||
      (b.id || '').toLowerCase().includes(term)
    );
  }, [stats?.recentBookings, searchTerm]);

  if (loading) {
    return <PageSkeleton />;
  }

  // Waiting for Approval Screen
  if (allResortsPending) {
    // This is a heuristic for "Just started / Pending". 
    // Ideally we'd have a 'status' field in the stats.
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-8 bg-white rounded-[32px] border border-border-light shadow-sm max-w-2xl mx-auto mt-10">
        <div className="w-20 h-20 bg-orange-100 rounded-full flex items-center justify-center mb-6">
          <TrendingUp sx={{ fontSize: 40 }} className="text-orange-600 animate-pulse" />
        </div>
        <h2 className="text-2xl font-bold text-text-main mb-4">Your Resort is Under Review</h2>
        <p className="text-text-muted mb-8 max-w-md">
          Thank you for listing your property! Our admin team is currently verifying your resort details. 
          Your dashboard analytics and booking management will unlock automatically once approved.
        </p>
        <div className="space-y-3 w-full">
          <div className="p-4 bg-orange-50 rounded-2xl border border-orange-100 flex items-center justify-between">
            <span className="text-sm font-medium text-orange-800">Registration Status</span>
            <span className="text-xs font-bold px-2 py-1 bg-orange-200 text-orange-800 rounded-lg uppercase">Pending</span>
          </div>
          <Link 
            href="/owner/dashboard/resorts"
            className="block w-full py-3 text-sm font-bold text-text-main hover:bg-bg-offset rounded-2xl transition-all"
          >
            Check property listing details
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-[1600px] mx-auto pb-10">
      {/* ... rest of the dashboard ... */}
      {/* Welcome Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-[32px] font-bold text-[#111827]">Property Portal</h1>
          <p className="text-text-muted text-[14px]">Managing {resorts.length} properties across the platform.</p>
        </div>
        <div className="flex gap-4 w-full md:w-auto items-center">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" sx={{ fontSize: 20 }} />
            <input 
              type="text" 
              placeholder="Search bookings, resorts..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
            />
          </div>
          {/* NEW: Notification Bell */}
          <IconButton
            onClick={(e) => setNotifAnchor(e.currentTarget)}
            sx={{ bgcolor: '#f3f4f6', borderRadius: '12px', p: 1.5 }}
          >
            <Badge badgeContent={unreadCount} color="error" max={99}>
              {unreadCount > 0 ? <Notifications sx={{ fontSize: 22 }} /> : <NotificationsNone sx={{ fontSize: 22 }} />}
            </Badge>
          </IconButton>
          
          <Link 
            href="/owner/dashboard/resorts/new"
            className="flex-none bg-[#111827] text-white px-6 py-3 rounded-2xl font-bold hover:bg-gray-800 transition-all flex items-center justify-center gap-2 shadow-lg shadow-gray-200"
          >
            <Add fontSize="small" />
            New Resort
          </Link>
        </div>
      </div>

      {pendingResortsCount > 0 && (
        <div className="bg-orange-50 border border-orange-200 p-4 rounded-2xl flex items-center gap-4">
          <div className="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center text-orange-600 shrink-0">
             <Pending sx={{ fontSize: 20 }} />
          </div>
          <div className="flex-1">
             <p className="text-[14px] font-bold text-orange-900">{pendingResortsCount} Properties Pending Verification</p>
             <p className="text-[12px] text-orange-700">The platform admin is currently reviewing your recent listings.</p>
          </div>
          <Link href="/owner/dashboard/resorts" className="text-[12px] font-black text-orange-600 underline">View Status</Link>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Revenue */}
        <div className="bg-white p-8 rounded-[32px] border border-border-light shadow-sm hover:shadow-md transition-all group">
          <div className="w-12 h-12 bg-emerald-100 rounded-2xl flex items-center justify-center mb-6 transition-transform group-hover:scale-110">
             <AccountBalanceWallet sx={{ fontSize: 24 }} className="text-emerald-600" />
          </div>
          <p className="text-text-muted text-[14px] font-medium tracking-tight">Total Earnings</p>
          <h2 className="text-[32px] font-bold text-text-main mt-1 tracking-tighter">{formatRupee(stats?.totalRevenue || 0)}</h2>
          <div className="flex items-center gap-2 mt-4 text-emerald-500 text-[13px]">
             <TrendingUp sx={{ fontSize: 16 }} />
             <span className="font-bold">Net Sales</span>
             <span className="text-text-muted opacity-60">Verified</span>
          </div>
        </div>

        {/* Total Bookings */}
        <div className="bg-white p-8 rounded-[32px] border border-border-light shadow-sm hover:shadow-md transition-all group">
          <div className="w-12 h-12 bg-orange-100 rounded-2xl flex items-center justify-center mb-6 transition-transform group-hover:scale-110">
             <BookOnline sx={{ fontSize: 24 }} className="text-orange-600" />
          </div>
          <p className="text-text-muted text-[14px] font-medium tracking-tight">Active Bookings</p>
          <h2 className="text-[32px] font-bold text-text-main mt-1 tracking-tighter">{stats?.totalBookings || 0}</h2>
          <div className="flex items-center gap-2 mt-4 text-orange-500 text-[13px]">
             <ShowChart sx={{ fontSize: 16 }} />
             <span className="font-bold">Growth</span>
             <span className="text-text-muted opacity-60">Last 30d</span>
          </div>
        </div>

        {/* Active Resorts */}
        <div className="bg-white p-8 rounded-[32px] border border-border-light shadow-sm hover:shadow-md transition-all group">
          <div className="w-12 h-12 bg-blue-100 rounded-2xl flex items-center justify-center mb-6 transition-transform group-hover:scale-110">
             <HomeWork sx={{ fontSize: 24 }} className="text-blue-600" />
          </div>
          <p className="text-text-muted text-[14px] font-medium tracking-tight">Verified Properties</p>
          <h2 className="text-[32px] font-bold text-text-main mt-1 tracking-tighter">{resorts.filter(r => r.status === 'approved').length}</h2>
          <div className="flex items-center gap-2 mt-4 text-blue-500 text-[13px]">
             <CheckCircle sx={{ fontSize: 16 }} />
             <span className="font-bold">Operational</span>
          </div>
        </div>

        {/* Available Rooms */}
        <div className="bg-white p-8 rounded-[32px] border border-border-light shadow-sm hover:shadow-md transition-all group">
          <div className="w-12 h-12 bg-purple-100 rounded-2xl flex items-center justify-center mb-6 transition-transform group-hover:scale-110">
             <Hotel sx={{ fontSize: 24 }} className="text-purple-600" />
          </div>
          <p className="text-text-muted text-[14px] font-medium tracking-tight">Total Inventory</p>
          <h2 className="text-[32px] font-bold text-text-main mt-1 tracking-tighter">{stats?.totalRooms || 0}</h2>
          <div className="flex items-center gap-2 mt-4 text-purple-500 text-[13px]">
             <TrendingUp sx={{ fontSize: 16 }} />
             <span className="font-bold">Capacity</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Transaction Graph Placeholder */}
        <div className="lg:col-span-2 bg-white p-8 rounded-[32px] border border-border-light shadow-sm min-h-[450px] relative">
          <div className="flex justify-between items-center mb-10">
            <div>
              <h3 className="text-[20px] font-bold text-text-main">Monthly Revenue</h3>
              <p className="text-[12px] text-text-muted">Earnings trend for the fiscal month.</p>
            </div>
            <div className="flex items-center gap-2 bg-bg-offset px-4 py-2 rounded-xl text-[12px] font-bold text-text-main">
               <History sx={{ fontSize: 16 }} />
               Last 30 Days
            </div>
          </div>
          
          {(stats?.totalRevenue > 0) ? (
            <div className="h-[280px] flex items-end justify-between gap-6 px-4 border-b border-border-light/50 mb-8 pb-2">
               {[35, 65, 40, 85, 60, 25, 75, 50, 70, 90, 55, 65].map((h, i) => (
                  <Tooltip key={i} title={`Revenue: ${formatRupee(h * 1000)}`} arrow>
                    <div className="flex-1 flex flex-col items-center gap-2 group relative cursor-pointer">
                       <div className="w-full flex items-end h-[220px] relative">
                          <div className="w-full bg-[#111827] rounded-t-xl transition-all duration-700 group-hover:bg-brand-main" style={{ height: `${h}%` }} />
                       </div>
                       <span className="text-[10px] font-black text-text-muted uppercase tracking-tight">{['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][i]}</span>
                    </div>
                  </Tooltip>
               ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-24 text-center opacity-40">
               <TrendingUp sx={{ fontSize: 56, mb: 4 }} className="text-text-muted" />
               <p className="font-bold text-[18px] text-text-main">Awaiting Revenue Streams</p>
               <p className="text-[14px] text-text-muted max-w-xs">Your earnings data will appear here once bookings are confirmed.</p>
            </div>
          )}
        </div>

        {/* Resort Verification Status */}
        <div className="bg-white p-8 rounded-[32px] border border-border-light shadow-sm">
           <h3 className="text-[20px] font-bold text-text-main mb-8">Verification Audit</h3>
           <div className="space-y-4">
              {resorts.length > 0 ? (
                resorts.slice(0, 5).map((resort: any) => (
                  <div key={resort.id || resort._id} className="flex items-center justify-between p-4 bg-bg-offset rounded-2xl border border-transparent hover:border-border-light transition-all">
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${resort.status === 'approved' ? 'bg-emerald-100 text-emerald-600' : 'bg-orange-100 text-orange-600'}`}>
                           {resort.status === 'approved' ? <CheckCircle sx={{ fontSize: 16 }} /> : <Pending sx={{ fontSize: 16 }} />}
                        </div>
                        <div>
                           <p className="text-[14px] font-bold text-text-main truncate max-w-[120px]">{resort.name}</p>
                           <p className="text-[11px] text-text-muted">{resort.status === 'approved' ? 'Platform Live' : 'Under Review'}</p>
                        </div>
                     </div>
                     <span className={`text-[10px] font-black uppercase tracking-widest ${resort.status === 'approved' ? 'text-emerald-500' : 'text-orange-500'}`}>
                        {resort.status === 'approved' ? 'Verified' : 'Pending'}
                     </span>
                  </div>
                ))
              ) : (
                <div className="py-20 text-center opacity-30">
                   <p className="text-[14px] font-bold">No property assets found</p>
                </div>
              )}
           </div>
           <Link href="/owner/dashboard/resorts" className="w-full mt-6 flex items-center justify-center py-3 border border-border-light rounded-2xl text-[12px] font-black text-text-muted hover:bg-bg-offset transition-all">
              Manage All Listings
           </Link>
        </div>
      </div>

      {/* Recent Reservations */}
      <div className="bg-white p-10 rounded-[40px] border border-border-light shadow-sm">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-10">
          <div>
            <h3 className="text-[24px] font-bold text-text-main tracking-tight">Recent Reservations</h3>
            <p className="text-[14px] text-text-muted">Manage your latest guest arrivals and schedules.</p>
          </div>
          <Link href="/owner/dashboard/bookings" className="px-6 py-2 bg-bg-offset rounded-xl text-[13px] font-black text-text-main hover:bg-border-light transition-all">View All Bookings</Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredBookings.length > 0 ? (
            filteredBookings.map((booking: any) => (
              <div key={booking.id || booking._id} className="relative group p-6 bg-white border border-border-light rounded-[32px] hover:border-orange-200 hover:shadow-xl hover:shadow-orange-100/20 transition-all duration-300">
                <div className="flex justify-between items-start mb-6">
                  <div className="w-12 h-12 bg-[#F9FAFB] rounded-2xl flex items-center justify-center text-[#111827] group-hover:bg-orange-500 group-hover:text-white transition-all">
                    <BookOnline sx={{ fontSize: 24 }} />
                  </div>
                  <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                    booking.status === 'confirmed' ? 'bg-emerald-50 text-emerald-600' :
                    booking.status === 'checked_in' ? 'bg-purple-50 text-purple-600' :
                    booking.status === 'checked_out' ? 'bg-amber-50 text-amber-600' :
                    booking.status === 'cancelled' ? 'bg-red-50 text-red-600' :
                    'bg-orange-50 text-orange-600'
                  }`}>
                    {booking.status === 'checked_in' ? 'Checked In' : 
                     booking.status === 'checked_out' ? 'Checked Out' : 
                     booking.status || 'Pending'}
                  </span>
                </div>
                <h4 className="text-[16px] font-bold text-text-main line-clamp-1">{booking.resortName}</h4>
                <p className="text-[13px] text-text-muted mb-4 flex items-center gap-1">
                  <People sx={{ fontSize: 14 }} className="opacity-50" />
                  {booking.userName}
                </p>
                {(booking.status === 'confirmed' || booking.status === 'checked_in') && (
                  <div className="flex gap-2 mb-4">
                    {booking.status === 'confirmed' && (
                      <button
                        onClick={() => openConfirmDialog('checkin', booking)}
                        disabled={actionLoading === (booking.id || booking._id)}
                        className="flex-1 bg-purple-100 text-purple-700 py-2 px-3 rounded-xl text-[11px] font-bold hover:bg-purple-200 transition-all flex items-center justify-center gap-1"
                      >
                        <Login sx={{ fontSize: 14 }} />
                        Check In
                      </button>
                    )}
                    <button
                      onClick={() => openConfirmDialog('checkout', booking)}
                      disabled={actionLoading === (booking.id || booking._id)}
                      className="flex-1 bg-amber-100 text-amber-700 py-2 px-3 rounded-xl text-[11px] font-bold hover:bg-amber-200 transition-all flex items-center justify-center gap-1"
                    >
                      <Logout sx={{ fontSize: 14 }} />
                      Check Out
                    </button>
                  </div>
                )}
                <div className="flex items-center justify-between pt-4 border-t border-border-light/50">
                  <div>
                    <p className="text-[11px] text-text-muted font-bold uppercase tracking-widest">Revenue</p>
                    <p className="text-[18px] font-black text-text-main tracking-tighter">{formatRupee(booking.totalPrice)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[11px] text-text-muted font-bold uppercase tracking-widest">Duration</p>
                    <p className="text-[13px] font-bold text-text-main">{dayjs(booking.checkInDate).format('D MMM')} - {dayjs(booking.checkOutDate).format('D MMM')}</p>
                  </div>
                </div>
                {/* Visual Accent */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-orange-50 rounded-full -mr-16 -mt-16 blur-3xl opacity-0 group-hover:opacity-40 transition-opacity" />
              </div>
            ))
          ) : (
            <div className="col-span-full py-20 text-center bg-bg-offset rounded-[32px] border border-dashed border-border-light">
               <History sx={{ fontSize: 48, mb: 2 }} className="text-text-muted opacity-30" />
               <p className="text-text-muted font-bold">No recent booking activity</p>
            </div>
          )}
        </div>

        <Dialog 
          open={confirmDialog.open} 
          onClose={() => setConfirmDialog({ ...confirmDialog, open: false })}
          maxWidth="sm"
          fullWidth
          PaperProps={{ sx: { borderRadius: '24px', p: 2 } }}
        >
          <DialogTitle className="flex items-center justify-between">
            <span className="text-[20px] font-bold text-[#111827]">{confirmDialog.title}</span>
            <IconButton onClick={() => setConfirmDialog({ ...confirmDialog, open: false })} size="small">
              <Close />
            </IconButton>
          </DialogTitle>
          <DialogContent>
            <p className="text-text-muted">{confirmDialog.message}</p>
          </DialogContent>
          <DialogActions className="px-6 pb-4">
            <Button 
              onClick={() => setConfirmDialog({ ...confirmDialog, open: false })}
              sx={{ borderRadius: '12px', textTransform: 'none' }}
            >
              Cancel
            </Button>
            <Button 
              onClick={confirmDialog.action === 'checkin' ? handleCheckIn : handleCheckOut}
              variant="contained"
              disabled={actionLoading !== null}
              sx={{ 
                borderRadius: '12px', 
                textTransform: 'none',
                bgcolor: confirmDialog.action === 'checkin' ? '#7c3aed' : '#d97706',
                '&:hover': { bgcolor: confirmDialog.action === 'checkin' ? '#6d28d9' : '#b45309' }
              }}
            >
              {actionLoading ? 'Processing...' : confirmDialog.action === 'checkin' ? 'Confirm Check-In' : 'Confirm Check-Out'}
            </Button>
          </DialogActions>
        </Dialog>
        
        {/* NEW: Notification Menu */}
        <Menu
          anchorEl={notifAnchor}
          open={Boolean(notifAnchor)}
          onClose={() => setNotifAnchor(null)}
          PaperProps={{ sx: { width: 360, maxHeight: 480, borderRadius: '16px' } }}
          transformOrigin={{ horizontal: 'right', vertical: 'top' }}
          anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
        >
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
            <span className="font-bold text-lg">Notifications</span>
            {unreadCount > 0 && (
              <Button size="small" onClick={async () => {
                try {
                  await notificationAPI.markAllAsRead();
                  setNotifications(prev => prev.map((n: any) => ({ ...n, isRead: true })));
                  setUnreadCount(0);
                } catch (_err) {}
              }} sx={{ textTransform: 'none', fontSize: '12px' }}>
                Mark all read
              </Button>
            )}
          </div>
          <div className="max-h-[320px] overflow-y-auto">
            {notifications.length > 0 ? (
              notifications.map((notif: any) => (
                <MenuItem 
                  key={notif.id || notif._id} 
                  onClick={async () => {
                    if (!notif.isRead) {
                      try {
                        await notificationAPI.markAsRead(notif.id || notif._id);
                        setNotifications(prev => prev.map((n: any) => 
                          (n.id || n._id) === (notif.id || notif._id) ? { ...n, isRead: true } : n
                        ));
                        setUnreadCount(prev => Math.max(0, prev - 1));
                      } catch (_err) {}
                    }
                    setNotifAnchor(null);
                  }}
                  sx={{ 
                    py: 2, 
                    px: 3,
                    bgcolor: notif.isRead ? 'transparent' : '#f0f9ff',
                    '&:hover': { bgcolor: notif.isRead ? '#f9fafb' : '#e0f2fe' }
                  }}
                >
                  <ListItemIcon sx={{ minWidth: 40 }}>
                    {notif.type === 'booking' ? (
                      <BookOnline sx={{ fontSize: 20, color: '#2563eb' }} />
                    ) : notif.type === 'warning' ? (
                      <Warning sx={{ fontSize: 20, color: '#f59e0b' }} />
                    ) : (
                      <CheckCircle sx={{ fontSize: 20, color: '#10b981' }} />
                    )}
                  </ListItemIcon>
                  <ListItemText
                    primary={notif.title || notif.message}
                    secondary={notif.createdAt ? dayjs(notif.createdAt).fromNow() : ''}
                    primaryTypographyProps={{ fontSize: '14px', fontWeight: notif.isRead ? 400 : 600 }}
                    secondaryTypographyProps={{ fontSize: '12px' }}
                  />
                  {!notif.isRead && (
                    <div className="w-2 h-2 bg-blue-500 rounded-full ml-2" />
                  )}
                </MenuItem>
              ))
            ) : (
              <div className="py-12 text-center text-gray-400">
                <NotificationsNone sx={{ fontSize: 40, mb: 1 }} />
                <p className="text-sm">No notifications</p>
              </div>
            )}
          </div>
        </Menu>
      </div>
    </div>
  );
}
