'use client';

import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { useSession } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';
import { 
  resortAPI, 
  userAPI, 
  dashboardAPI, 
  setAuthToken, 
  bookingAPI,
  reviewAPI,
  analyticsAPI,
  notificationAPI
} from '@/lib/api';
import { formatRupee } from '@/lib/formatRupee';

// Dynamic icon imports for better bundle splitting
const Hotel = dynamic(() => import('@mui/icons-material/Hotel').then(m => m.default));
const People = dynamic(() => import('@mui/icons-material/People').then(m => m.default));
const BookOnline = dynamic(() => import('@mui/icons-material/BookOnline').then(m => m.default));
const AccountBalanceWallet = dynamic(() => import('@mui/icons-material/AccountBalanceWallet').then(m => m.default));
const TrendingUp = dynamic(() => import('@mui/icons-material/TrendingUp').then(m => m.default));
const History = dynamic(() => import('@mui/icons-material/History').then(m => m.default));
const Search = dynamic(() => import('@mui/icons-material/Search').then(m => m.default));
const FilterList = dynamic(() => import('@mui/icons-material/FilterList').then(m => m.default));
const Edit = dynamic(() => import('@mui/icons-material/Edit').then(m => m.default));
const Delete = dynamic(() => import('@mui/icons-material/Delete').then(m => m.default));
const Visibility = dynamic(() => import('@mui/icons-material/Visibility').then(m => m.default));
const Add = dynamic(() => import('@mui/icons-material/Add').then(m => m.default));
const BarChart = dynamic(() => import('@mui/icons-material/BarChart').then(m => m.default));
const Forum = dynamic(() => import('@mui/icons-material/Forum').then(m => m.default));
const Settings = dynamic(() => import('@mui/icons-material/Settings').then(m => m.default));
const PriorityHigh = dynamic(() => import('@mui/icons-material/PriorityHigh').then(m => m.default));
const VerifiedAdmin = dynamic(() => import('@mui/icons-material/AdminPanelSettings').then(m => m.default));
const Close = dynamic(() => import('@mui/icons-material/Close').then(m => m.default));
const CheckCircle = dynamic(() => import('@mui/icons-material/CheckCircle').then(m => m.default));
const Cancel = dynamic(() => import('@mui/icons-material/Cancel').then(m => m.default));
const Notifications = dynamic(() => import('@mui/icons-material/Notifications').then(m => m.default));
const NotificationsNone = dynamic(() => import('@mui/icons-material/NotificationsNone').then(m => m.default));
const MarkEmailRead = dynamic(() => import('@mui/icons-material/MarkEmailRead').then(m => m.default));
const Info = dynamic(() => import('@mui/icons-material/Info').then(m => m.default));
const Warning = dynamic(() => import('@mui/icons-material/Warning').then(m => m.default));
const Circle = dynamic(() => import('@mui/icons-material/Circle').then(m => m.default));

import { Dialog, DialogTitle, DialogContent, Box, Button, Badge, Menu, MenuItem, ListItemIcon, ListItemText, IconButton, Tabs, Tab, Chip, Divider, TextField, InputAdornment } from '@mui/material';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(relativeTime);
const PageSkeleton = dynamic(() => import('@/components/PageSkeleton'));
const AdminSidebar = dynamic(() => import('@/components/AdminSidebar'));
const DashboardHeader = dynamic(() => import('@/components/DashboardHeader'));
const Pagination = dynamic(() => import('@/components/Pagination'));
const Link = dynamic(() => import('next/link'));
export default function AdminDashboard() {
  const [tab, setTab] = useState<'overview' | 'resorts' | 'bookings' | 'users' | 'audit' | 'reviews' | 'messages' | 'owners' | 'settings' | 'analytics' | 'superadmins' | 'notifications'>('overview');
  const [loading, setLoading] = useState(true);
  const [latency, setLatency] = useState<number>(0);
  const [searchTerm, setSearchTerm] = useState('');
  
  const [data, setData] = useState<{
    resorts: any[];
    bookings: any[];
    users: any[];
    stats: any;
    isStatsLoaded: boolean;
    auditLogs: any[];
    reviews: any[];
    messages: any[];
    resortsPagination: { total: number; pages: number; current: number };
    bookingsPagination: { total: number; pages: number; current: number };
    usersPagination: { total: number; pages: number; current: number };
    auditPagination: { total: number; pages: number; current: number };
    messagesPagination: { total: number; pages: number; current: number };
  }>({
    resorts: [],
    bookings: [],
    users: [],
    stats: null,
    isStatsLoaded: false,
    auditLogs: [],
    reviews: [],
    messages: [],
    resortsPagination: { total: 0, pages: 1, current: 1 },
    bookingsPagination: { total: 0, pages: 1, current: 1 },
    usersPagination: { total: 0, pages: 1, current: 1 },
    auditPagination: { total: 0, pages: 1, current: 1 },
    messagesPagination: { total: 0, pages: 1, current: 1 },
  });
  
  const [resortsPage, setResortsPage] = useState(1);
  const [bookingsPage, setBookingsPage] = useState(1);
  const [usersPage, setUsersPage] = useState(1);
  const [auditPage, setAuditPage] = useState(1);
  const [messagesPage, setMessagesPage] = useState(1);
  const [auditFilter, setAuditFilter] = useState({ resource: '', action: '' });
  const [selectedBooking, setSelectedBooking] = useState<any>(null);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [showUserModal, setShowUserModal] = useState(false);
  const [userForm, setUserForm] = useState({ name: '', email: '', phone: '', businessName: '', role: '' });
  const [bookingStatusFilter, setBookingStatusFilter] = useState<string>('all');
  const [selectedResort, setSelectedResort] = useState<any>(null);
  const [showResortModal, setShowResortModal] = useState(false);
  const [resortForm, setResortForm] = useState({ name: '', description: '', location: '', pricePerNight: '', maxGuests: '', rooms: '' });
  const [resortModalMode, setResortModalMode] = useState<'create' | 'edit'>('create');
  const [selectedOwner, setSelectedOwner] = useState<any>(null);
  const [showOwnerModal, setShowOwnerModal] = useState(false);
  const [ownerForm, setOwnerForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [ownerModalMode, setOwnerModalMode] = useState<'create' | 'edit'>('create');
  const [showSuperAdminModal, setShowSuperAdminModal] = useState(false);
  const [superAdminForm, setSuperAdminForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [superAdminModalMode, setSuperAdminModalMode] = useState<'create' | 'edit'>('create');
  const [selectedAuditLog, setSelectedAuditLog] = useState<any>(null);
  const [showAuditModal, setShowAuditModal] = useState(false);
  const [analyticsDays, setAnalyticsDays] = useState(30);
  const [analyticsStats, setAnalyticsStats] = useState<any>(null);
  const [analyticsData, setAnalyticsData] = useState<any>(null);
  
  // Notifications
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifAnchor, setNotifAnchor] = useState<null | HTMLElement>(null);
  const [notifTab, setNotifTab] = useState<'all' | 'unread'>('all');
  const [notifSearch, setNotifSearch] = useState('');
  const [selectedNotification, setSelectedNotification] = useState<any>(null);
  const [showNotifDetail, setShowNotifDetail] = useState(false);
  
  const { data: session, status } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (status === 'loading') return;
    if (status !== 'authenticated' || !session) {
      router.push('/login');
      return;
    }

    const fetchData = async () => {
      try {
        setLoading(true);
        if (session?.accessToken) {
          setAuthToken(session.accessToken);
        }

        const startTime = Date.now();

        let userRole = '';
        if (tab === 'users') userRole = 'user';
        else if (tab === 'owners') userRole = 'resort_owner';
        else if (tab === 'superadmins') userRole = 'superadmin';

        const [resortsRes, bookingsRes, usersRes, statsRes, auditRes, reviewsRes, messagesRes, notifRes] = await Promise.allSettled([
          resortAPI.getAll({ page: resortsPage, limit: 10 }),
          bookingAPI.getAllAdmin({ page: bookingsPage, limit: 10 }),
          userAPI.getAll({ page: usersPage, limit: 10, role: userRole }),
          dashboardAPI.getSuperAdminStats(),
          dashboardAPI.getAuditLogs({ ...auditFilter, page: auditPage, limit: 10 }),
          reviewAPI.getAll(),
          dashboardAPI.getMessages({ page: messagesPage, limit: 10 }),
          notificationAPI.getAll()
        ]);
        
        // Set notifications
        const fetchedNotifs = notifRes.status === 'fulfilled' ? (notifRes.value.data?.data?.data || notifRes.value.data?.data || notifRes.value.data || []) : [];
        setNotifications(fetchedNotifs);
        setUnreadCount(fetchedNotifs.filter((n: any) => !n.isRead).length);

        const endTime = Date.now();
        setLatency(endTime - startTime);

        setData({
          resorts: resortsRes.status === 'fulfilled' ? (resortsRes.value.data?.data?.data || resortsRes.value.data?.data || []) : [],
          bookings: bookingsRes.status === 'fulfilled' ? (bookingsRes.value.data?.data?.data || bookingsRes.value.data?.data || []) : [],
          users: usersRes.status === 'fulfilled' ? (usersRes.value.data?.data?.data || usersRes.value.data?.data || []) : [],
          stats: statsRes.status === 'fulfilled' ? (statsRes.value.data?.data || statsRes.value.data || null) : null,
          isStatsLoaded: statsRes.status === 'fulfilled',
          auditLogs: auditRes.status === 'fulfilled' ? (auditRes.value.data?.data?.data || auditRes.value.data?.data || []) : [],
          reviews: reviewsRes.status === 'fulfilled' ? (reviewsRes.value.data?.data?.data || reviewsRes.value.data?.data || []) : [],
          messages: messagesRes.status === 'fulfilled' ? (messagesRes.value.data?.data?.data || messagesRes.value.data?.data || []) : [],
          resortsPagination: resortsRes.status === 'fulfilled' ? {
            total: resortsRes.value.data?.total || 0,
            pages: resortsRes.value.data?.pages || 1,
            current: resortsRes.value.data?.page || 1
          } : { total: 0, pages: 1, current: 1 },
          bookingsPagination: bookingsRes.status === 'fulfilled' ? {
            total: bookingsRes.value.data?.total || 0,
            pages: bookingsRes.value.data?.pages || 1,
            current: bookingsRes.value.data?.page || 1
          } : { total: 0, pages: 1, current: 1 },
          usersPagination: usersRes.status === 'fulfilled' ? {
            total: usersRes.value.data?.total || 0,
            pages: usersRes.value.data?.pages || 1,
            current: usersRes.value.data?.page || 1
          } : { total: 0, pages: 1, current: 1 },
          auditPagination: auditRes.status === 'fulfilled' ? {
            total: auditRes.value.data?.total || 0,
            pages: auditRes.value.data?.pages || 1,
            current: auditRes.value.data?.page || 1
          } : { total: 0, pages: 1, current: 1 },
          messagesPagination: messagesRes.status === 'fulfilled' ? {
            total: messagesRes.value.data?.total || 0,
            pages: messagesRes.value.data?.pages || 1,
            current: messagesRes.value.data?.page || 1
          } : { total: 0, pages: 1, current: 1 },
        });

        const [analyticsStatsRes, analyticsDataRes] = await Promise.all([
          analyticsAPI.getStats(30),
          analyticsAPI.getPageViews({ limit: 50 })
        ]);
        setAnalyticsStats(analyticsStatsRes.data);
        setAnalyticsData(analyticsDataRes.data);

        const results = searchParams.get('tab');
        if (typeof results === 'string') {
          const foundTab = results.toLowerCase() as any;
          const validTabs = ['overview', 'resorts', 'bookings', 'users', 'audit', 'reviews', 'messages', 'owners', 'settings', 'analytics', 'superadmins'];
          if (validTabs.includes(foundTab)) {
            setTab(foundTab);
          }
        }
      } catch (error: any) {
        console.error("Failed to fetch admin data:", error);
        // Log more details if possible
        if (error.response) {
          console.error("Response data:", error.response.data);
          console.error("Response status:", error.response.status);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session, status, router, searchParams, tab, resortsPage, bookingsPage, usersPage, auditPage, messagesPage]);

  if (loading) {
    return <PageSkeleton />;
  }

  return (
    <div className="flex min-h-screen bg-[#F9FAFB]">
      <AdminSidebar currentTab={tab} onTabChange={(t) => setTab(t as any)} />

      <div className="flex-1 ml-64 flex flex-col min-h-screen">
        <DashboardHeader />

        <main className="flex-1 px-8 py-10 overflow-y-auto max-w-[1600px]">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
            <div className="flex items-center gap-4">
              <div>
                <h1 className="text-[36px] font-black text-[#111827] tracking-tighter">Master Console</h1>
                <p className="text-text-muted text-[16px] font-medium italic">Administrative Governance & Security</p>
              </div>
              {/* Notification Bell */}
              <div 
                className="relative cursor-pointer group"
                onClick={(e) => setNotifAnchor(e.currentTarget)}
              >
                <div className="w-12 h-12 bg-white border border-gray-200 rounded-2xl flex items-center justify-center hover:bg-gray-50 transition-all shadow-sm">
                  <Badge badgeContent={unreadCount} color="error" max={99}>
                    {unreadCount > 0 ? <Notifications sx={{ fontSize: 22 }} className="text-gray-700" /> : <NotificationsNone sx={{ fontSize: 22 }} className="text-gray-500" />}
                  </Badge>
                </div>
                {unreadCount > 0 && (
                  <div className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center">
                    <span className="text-[10px] font-bold text-white">{unreadCount > 9 ? '9+' : unreadCount}</span>
                  </div>
                )}
              </div>
            </div>
          </div>


      {tab === 'overview' && (
        <div className="space-y-8">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-[#0D6D72] p-8 rounded-[32px] text-white relative overflow-hidden shadow-xl shadow-gray-200 group">
              <div className="relative z-10">
                 <div className="w-10 h-10 bg-white/10 backdrop-blur-md rounded-xl flex items-center justify-center mb-6 transition-transform group-hover:scale-110">
                    <AccountBalanceWallet sx={{ fontSize: 20 }} />
                 </div>
                 <p className="text-white/70 text-[14px] font-medium">Platform Revenue</p>
                 <h2 className="text-[32px] font-bold mt-1">{formatRupee(data.stats?.totalRevenue || 0)}</h2>
                 <div className="flex items-center gap-2 mt-4 text-white/80 text-[13px]">
                    <TrendingUp sx={{ fontSize: 16 }} className="text-emerald-400" />
                    <span className="font-bold">Total Sales</span>
                    <span>(All Time)</span>
                 </div>
              </div>
              <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-white/5 rounded-full blur-3xl pointer-events-none" />
            </div>

            <div className="bg-white p-8 rounded-[32px] border border-border-light shadow-sm hover:shadow-md transition-all group cursor-pointer" onClick={() => setTab('resorts')}>
              <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center mb-6 transition-transform group-hover:scale-110">
                 <Hotel sx={{ fontSize: 20 }} className="text-blue-600" />
              </div>
              <p className="text-text-muted text-[14px] font-medium">Total Resorts</p>
              <h2 className="text-[32px] font-bold text-text-main mt-1">
                {data.stats?.totalResorts ?? data.resorts.length}
              </h2>
              <div className="flex items-center gap-2 mt-4 text-blue-500 text-[13px]">
                 <TrendingUp sx={{ fontSize: 16 }} className="text-blue-500" />
                 <span className="font-bold">{data.stats?.pendingResorts || 0}</span>
                 <span className="text-text-muted">pending approvals</span>
              </div>
            </div>

            <div className="bg-white p-8 rounded-[32px] border border-border-light shadow-sm hover:shadow-md transition-all group cursor-pointer" onClick={() => setTab('bookings')}>
              <div className="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center mb-6 transition-transform group-hover:scale-110">
                 <BookOnline sx={{ fontSize: 20 }} className="text-orange-600" />
              </div>
              <p className="text-text-muted text-[14px] font-medium">Total Bookings</p>
              <h2 className="text-[32px] font-bold text-text-main mt-1">
                {data.stats?.totalBookings || data.bookings.length}
              </h2>
              <div className="flex items-center gap-2 mt-4 text-emerald-500 text-[13px]">
                 <TrendingUp sx={{ fontSize: 16 }} className="text-emerald-500" />
                 <span className="font-bold">Growth</span>
                 <span className="text-text-muted">platform-wide</span>
              </div>
            </div>

            <div className="bg-white p-8 rounded-[32px] border border-border-light shadow-sm hover:shadow-md transition-all group cursor-pointer" onClick={() => setTab('users')}>
              <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center mb-6 transition-transform group-hover:scale-110">
                 <People sx={{ fontSize: 20 }} className="text-purple-600" />
              </div>
              <p className="text-text-muted text-[14px] font-medium">System Users</p>
              <h2 className="text-[32px] font-bold text-text-main mt-1">
                {data.stats?.totalUsers ?? data.users.length}
              </h2>
              <div className="flex items-center gap-2 mt-4 text-purple-500 text-[13px]">
                 <TrendingUp sx={{ fontSize: 16 }} className="text-purple-500" />
                 <span className="font-bold">Traffic</span>
                 <span className="text-text-muted">active users</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-3 bg-white p-8 rounded-[32px] border border-border-light shadow-sm">
               <h3 className="text-[20px] font-bold text-text-main mb-8">System Health</h3>
               <div className="space-y-8">
                  <div className="group">
                     <div className="flex justify-between items-center mb-3">
                        <span className="text-[14px] font-bold text-text-main">API Latency</span>
                        <span className={`text-[12px] font-black ${latency < 200 ? 'text-emerald-600' : 'text-orange-600'}`}>{latency}ms</span>
                     </div>
                     <div className="h-2 w-full bg-bg-offset rounded-full overflow-hidden">
                        <div className={`h-full rounded-full transition-all duration-1000 ${latency < 200 ? 'bg-emerald-500' : 'bg-orange-500'}`} style={{ width: `${Math.min(100, (latency / 500) * 100)}%` }} />
                     </div>
                  </div>
                   <div>
                     <button onClick={() => setTab('audit')} className="w-full flex items-center justify-between p-5 bg-bg-offset rounded-2xl border border-transparent hover:border-orange-200 transition-all group">
                        <div className="flex items-center gap-3">
                           <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-orange-500 shadow-sm transition-transform group-hover:scale-110">
                              <History fontSize="small" />
                           </div>
                           <span className="text-[14px] font-bold text-text-main">System Audit Logs</span>
                        </div>
                        <TrendingUp sx={{ fontSize: 18 }} className="text-text-muted opacity-0 group-hover:opacity-100 transition-all" />
                     </button>
                   </div>
                   <div>
                     <button onClick={() => setTab('analytics')} className="w-full flex items-center justify-between p-5 bg-bg-offset rounded-2xl border border-transparent hover:border-orange-200 transition-all group">
                        <div className="flex items-center gap-3">
                           <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-purple-500 shadow-sm transition-transform group-hover:scale-110">
                              <BookOnline fontSize="small" />
                           </div>
                           <span className="text-[14px] font-bold text-text-main">Platform Analytics</span>
                        </div>
                        <TrendingUp sx={{ fontSize: 18 }} className="text-text-muted opacity-0 group-hover:opacity-100 transition-all" />
                     </button>
                   </div>
                </div>
            </div>
          </div>
        </div>
      )}

      {(tab === 'resorts' || tab === 'bookings' || tab === 'users' || tab === 'owners' || tab === 'audit' || tab === 'reviews' || tab === 'superadmins') && (
        <div className="bg-white p-8 rounded-[32px] border border-border-light shadow-sm">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
            <h2 className="text-[24px] font-bold text-text-main capitalize">
              {tab === 'audit' ? 'System Audit Logs' : tab === 'reviews' ? 'Resort Reviews' : `Manage ${tab}`}
            </h2>
            <div className="flex flex-wrap gap-2">
               {(tab === 'resorts') && (
                 <button onClick={() => {
                   setResortModalMode('create');
                   setResortForm({ name: '', description: '', location: '', pricePerNight: '', maxGuests: '', rooms: '' });
                   setSelectedResort(null);
                   setShowResortModal(true);
                 }} className="px-4 py-2 bg-[#111827] text-white rounded-xl text-xs font-bold hover:bg-gray-800 transition-all shadow-sm">Add Resort</button>
               )}
                {(tab === 'owners') && (
                  <button onClick={() => {
                    setOwnerModalMode('create');
                    setOwnerForm({ name: '', email: '', phone: '', password: '' });
                    setSelectedOwner(null);
                    setShowOwnerModal(true);
                  }} className="px-4 py-2 bg-[#111827] text-white rounded-xl text-xs font-bold hover:bg-gray-800 transition-all shadow-sm">Add Owner</button>
                )}
                {(tab === 'superadmins') && (
                  <button onClick={() => {
                    setSuperAdminModalMode('create');
                    setSuperAdminForm({ name: '', email: '', phone: '', password: '' });
                    setShowSuperAdminModal(true);
                  }} className="px-4 py-2 bg-[#111827] text-white rounded-xl text-xs font-bold hover:bg-gray-800 transition-all shadow-sm">Add Super Admin</button>
                )}
               <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted scale-75" />
                  <input 
                    type="text" 
                    placeholder="Search..." 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 pr-4 py-2 bg-bg-offset rounded-xl text-[13px] border border-transparent focus:border-orange-200 outline-none w-64" 
                  />
               </div>
            </div>
          </div>
          
          {tab === 'bookings' && (
            <div className="flex flex-wrap gap-2 mb-6">
              {['all', 'pending', 'confirmed', 'checked_in', 'checked_out', 'completed', 'cancelled'].map((status) => (
                <button
                  key={status}
                  onClick={() => setBookingStatusFilter(status)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                    bookingStatusFilter === status 
                      ? 'bg-[#111827] text-white' 
                      : 'bg-bg-offset text-text-muted hover:bg-gray-200'
                  }`}
                >
                  {status === 'all' ? 'All' : status.replace('_', ' ').charAt(0).toUpperCase() + status.replace('_', ' ').slice(1)}
                  <span className="ml-1 opacity-70">
                    ({status === 'all' ? data.bookings.length : data.bookings.filter(b => b.status === status).length})
                  </span>
                </button>
              ))}
            </div>
          )}

          {showBookingModal && selectedBooking && (
            <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
               <div className="bg-white rounded-[32px] w-full max-w-lg shadow-2xl p-8 overflow-hidden relative">
                  <button onClick={() => setShowBookingModal(false)} className="absolute top-6 right-6 w-10 h-10 rounded-full bg-bg-offset flex items-center justify-center hover:bg-orange-50 transition-colors">
                    <Close sx={{ fontSize: 20 }} />
                  </button>
                  <h2 className="text-[24px] font-black text-text-main mb-6">Booking Details</h2>
                  
                  <div className="space-y-6">
                     <div className="flex items-center gap-4 p-4 bg-orange-50 rounded-2xl border border-orange-100">
                        <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center text-orange-600 font-bold border border-orange-200">#BK</div>
                        <div>
                           <p className="text-[12px] text-orange-600 font-bold">BOOKING ID</p>
                           <p className="text-[16px] font-black text-text-main">{(selectedBooking.id || selectedBooking._id || '').toString().toUpperCase()}</p>
                        </div>
                     </div>

                     <div className="grid grid-cols-2 gap-4">
                        <div className="p-4 bg-bg-offset rounded-2xl border border-border-light">
                           <p className="text-[11px] text-text-muted font-bold mb-1 uppercase">Guest</p>
                           <p className="font-bold text-text-main">{selectedBooking.userName}</p>
                           <p className="text-[11px] text-text-muted">{selectedBooking.userEmail}</p>
                        </div>
                        <div className="p-4 bg-bg-offset rounded-2xl border border-border-light">
                           <p className="text-[11px] text-text-muted font-bold mb-1 uppercase">Resort</p>
                           <p className="font-bold text-text-main">{selectedBooking.resortName}</p>
                        </div>
                     </div>

                     <div className="p-4 bg-bg-offset rounded-2xl border border-border-light">
                        <div className="flex justify-between items-center mb-2">
                          <p className="text-[11px] text-text-muted font-bold uppercase">Stay Duration</p>
                          <p className="text-[14px] font-black text-text-main">{dayjs(selectedBooking.checkOutDate).diff(dayjs(selectedBooking.checkInDate), 'day')} Nights</p>
                        </div>
                        <div className="flex justify-between items-center">
                          <p className="text-[13px] text-text-main">{dayjs(selectedBooking.checkInDate).format('ddd, D MMM YYYY')}</p>
                          <div className="w-8 h-[1px] bg-border-main mx-2"></div>
                          <p className="text-[13px] text-text-main">{dayjs(selectedBooking.checkOutDate).format('ddd, D MMM YYYY')}</p>
                        </div>
                     </div>

                     <div className="flex justify-between items-center p-4 bg-text-main rounded-2xl text-white">
                        <p className="text-[14px] font-bold">Total Amount</p>
                        <p className="text-[20px] font-black">{formatRupee(selectedBooking.totalPrice)}</p>
                     </div>
                  </div>
               </div>
            </div>
          )}

          <div className="overflow-x-auto">
            {tab === 'audit' ? (
              <>
                <div className="px-6 py-4 border-b border-[#F2F4F7] bg-[#F9FAFB] flex items-center justify-between">
                  <div className="flex gap-4">
                    <select 
                      value={auditFilter.resource} 
                      onChange={(e) => setAuditFilter(prev => ({ ...prev, resource: e.target.value }))}
                      className="text-[12px] font-bold bg-white border border-border-light rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
                    >
                      <option value="">All Resources</option>
                      <option value="Resort">Resorts</option>
                      <option value="User">Users</option>
                      <option value="Booking">Bookings</option>
                      <option value="Review">Reviews</option>
                    </select>
                  </div>
                  <p className="text-[12px] text-text-muted">{data.auditLogs.length} total entries</p>
                </div>
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-[#F2F4F7] text-[12px] font-bold text-text-muted uppercase tracking-wider">
                      <th className="px-6 py-4">Timestamp</th>
                      <th className="px-6 py-4">Admin</th>
                      <th className="px-6 py-4">Action</th>
                      <th className="px-6 py-4">Resource</th>
                      <th className="px-6 py-4">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F2F4F7] text-[13px]">
                  {(data.auditLogs ? data.auditLogs.filter(l => !auditFilter.resource || l.resource === auditFilter.resource) : []).map((log: any) => (
                    <tr 
                      key={log.id || log._id} 
                      onClick={() => { setSelectedAuditLog(log); setShowAuditModal(true); }}
                      className="hover:bg-[#F9FAFB] transition-colors cursor-pointer"
                    >
                      <td className="px-6 py-5 font-bold text-text-main">{dayjs(log.timestamp).format('MMM D, HH:mm:ss')}</td>
                      <td className="px-6 py-5 flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-bg-offset flex items-center justify-center text-[10px] font-black text-text-muted border border-border-light">{log.userId?.name?.[0] || 'S'}</div>
                        <div>
                            <p className="font-bold text-text-main">{log.userId?.name || 'System'}</p>
                            <p className="text-[11px] text-text-muted">IP: {log.ipAddress || '127.0.0.1'}</p>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <span className={`px-2 py-1 rounded text-[10px] font-black ${log.action.includes('DELETE') || log.action.includes('REJECT') || log.action.includes('FAILED') ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'}`}>
                          {log.action}
                        </span>
                      </td>
                      <td className="px-6 py-5 text-text-muted font-bold">{log.resource}</td>
                      <td className="px-6 py-5">
                        <div className="max-w-[200px] overflow-hidden text-ellipsis whitespace-nowrap text-[11px] bg-bg-offset px-2 py-1 rounded border border-border-light cursor-pointer hover:bg-orange-50 transition-colors" title={JSON.stringify(log.details, null, 2)}>
                            {Object.entries(log.details || {}).map(([k, v]) => `${k}:${v}`).join(', ')}
                        </div>
                      </td>
                    </tr>
                  ))}
                  </tbody>
                </table>
                <div className="mt-6 border-t border-border-light pt-6 px-6 pb-6">
                  <Pagination
                    currentPage={data.auditPagination.current}
                    totalPages={data.auditPagination.pages}
                    totalItems={data.auditPagination.total}
                    itemsPerPage={10}
                    onPageChange={(p) => setAuditPage(p)}
                  />
                </div>
              </>
            ) : (
              <>
                <table className="w-full text-left">
                <thead className="bg-[#FBFCFD] text-[#475467] text-[12px] uppercase tracking-wider font-bold">
                  <tr>
                    {tab === 'resorts' && (
                      <>
                        <th className="px-6 py-4 rounded-l-2xl">Property Name</th>
                        <th className="px-6 py-4">Current Owner</th>
                        <th className="px-6 py-4 text-center">Rate</th>
                        <th className="px-6 py-4 text-right rounded-r-2xl">Action</th>
                      </>
                    )}
                    {tab === 'bookings' && (
                      <>
                        <th className="px-6 py-4 rounded-l-2xl">Booking ID</th>
                        <th className="px-6 py-4">Guest Details</th>
                        <th className="px-6 py-4">Resort</th>
                        <th className="px-6 py-4">Stay Dates</th>
                        <th className="px-6 py-4">Amount</th>
                        <th className="px-6 py-4 text-right rounded-r-2xl">Action</th>
                      </>
                    )}
                    {(tab === 'users' || tab === 'owners' || tab === 'superadmins') && (
                      <>
                        <th className="px-6 py-4 rounded-l-2xl">User Details</th>
                        <th className="px-6 py-4">Role</th>
                        <th className="px-6 py-4">Contact</th>
                        <th className="px-6 py-4 text-right rounded-r-2xl">Actions</th>
                      </>
                    )}
                    {tab === 'reviews' && (
                      <>
                        <th className="px-6 py-4 rounded-l-2xl">Resort</th>
                        <th className="px-6 py-4">Guest</th>
                        <th className="px-6 py-4">Rating</th>
                        <th className="px-6 py-4">Comment</th>
                        <th className="px-6 py-4 text-right rounded-r-2xl">Action</th>
                      </>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F2F4F7] text-[14px]">
                  {tab === 'resorts' && data.resorts.filter(r => (r.name || '').toLowerCase().includes(searchTerm.toLowerCase()) || (r.ownerName || '').toLowerCase().includes(searchTerm.toLowerCase())).map(resort => (
                    <tr key={resort.id || resort._id} className="hover:bg-[#F9FAFB] transition-colors group">
                      <td className="px-6 py-5 font-bold text-text-main">{resort.name}</td>
                      <td className="px-6 py-5 text-text-muted">{resort.ownerName || 'Admin Shared'}</td>
                      <td className="px-6 py-5">
                        <span className={`px-2.5 py-1 rounded-full text-[11px] font-black uppercase tracking-tighter ${
                          resort.status === 'approved' ? 'bg-green-100 text-green-700' :
                          resort.status === 'rejected' ? 'bg-red-100 text-red-700' :
                          'bg-orange-100 text-orange-700'
                        }`}>
                          {resort.status || 'pending'}
                        </span>
                      </td>
                      <td className="px-6 py-5 text-right">
                        <div className="flex justify-end gap-1">
                          {resort.status === 'pending' && (
                            <>
                              <button 
                                onClick={async () => {
                                  try {
                                    await resortAPI.verify(resort.id || resort._id, 'approved');
                                    setData(prev => ({
                                      ...prev,
                                      resorts: prev.resorts.map(r => (r.id === resort.id || r._id === resort._id) ? { ...r, status: 'approved' } : r)
                                    }));
                                  } catch (_err) { alert('Approval failed'); }
                                }} 
                                className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors" title="Approve"
                              >
                                <CheckCircle sx={{ fontSize: 18 }} />
                              </button>
                              <button 
                                onClick={async () => {
                                  try {
                                    await resortAPI.verify(resort.id || resort._id, 'rejected');
                                    setData(prev => ({
                                      ...prev,
                                      resorts: prev.resorts.map(r => (r.id === resort.id || r._id === resort._id) ? { ...r, status: 'rejected' } : r)
                                    }));
                                  } catch (_err) { alert('Rejection failed'); }
                                }} 
                                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Reject"
                              >
                                <Cancel sx={{ fontSize: 18 }} />
                              </button>
                            </>
                          )}
                          <Link href={`/resorts/${resort.id || resort._id}`} target="_blank" rel="noopener noreferrer" className="p-2 hover:bg-blue-50 text-blue-600 rounded-lg border border-transparent hover:border-blue-200" title="View">
                            <Visibility sx={{ fontSize: 18 }} />
                          </Link>
                          <Link href={`/admin/resorts/edit/${resort.id || resort._id}`} className="p-2 hover:bg-orange-50 text-orange-600 rounded-lg border border-transparent hover:border-orange-200" title="Edit">
                            <Edit sx={{ fontSize: 18 }} />
                          </Link>
                          <button onClick={async () => {
                             if (!window.confirm('Are you sure you want to delete this resort?')) return;
                             try {
                               await resortAPI.delete(resort.id || resort._id);
                               setData(prev => ({ ...prev, resorts: prev.resorts.filter(r => (r.id !== resort.id && r._id !== resort._id)) }));
                             } catch(_err) { alert('Delete failed'); }
                          }} className="p-2 hover:bg-red-50 text-red-600 rounded-lg border border-transparent hover:border-red-200" title="Delete"><Delete sx={{ fontSize: 18 }} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {tab === 'bookings' && data.bookings
                    .filter(b => (bookingStatusFilter === 'all' || b.status === bookingStatusFilter))
                    .filter(b => (b.id || b._id || '').toLowerCase().includes(searchTerm.toLowerCase()) || (b.userName || '').toLowerCase().includes(searchTerm.toLowerCase()) || (b.resortName || '').toLowerCase().includes(searchTerm.toLowerCase()))
                    .map(booking => (
                    <tr key={booking.id || booking._id} className="hover:bg-[#F9FAFB] transition-colors">
                      <td className="px-6 py-5">
                        <p className="font-bold text-orange-600">#BK{(booking.id || booking._id || '').toString().slice(-6).toUpperCase()}</p>
                        <span className={`inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          booking.status === 'confirmed' ? 'bg-green-100 text-green-700' :
                          booking.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                          booking.status === 'checked_in' ? 'bg-purple-100 text-purple-700' :
                          booking.status === 'checked_out' ? 'bg-blue-100 text-blue-700' :
                          booking.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                          'bg-gray-100 text-gray-700'
                        }`}>
                          {booking.status?.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="px-6 py-5">
                        <p className="font-bold text-text-main">{booking.userName || 'Anonymous Guest'}</p>
                        <div className="flex flex-col text-[11px] text-text-muted mt-0.5">
                            <span>{booking.userEmail}</span>
                            <span>{booking.userPhone}</span>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <p className="text-[13px] text-text-main font-medium">{booking.resortName}</p>
                      </td>
                      <td className="px-4 py-5 text-text-muted text-[12px] text-center">
                        <p>{dayjs(booking.checkInDate).format('D MMM YYYY')}</p>
                        <p className="text-[10px] text-text-muted/60">to</p>
                        <p>{dayjs(booking.checkOutDate).format('D MMM YYYY')}</p>
                      </td>
                      <td className="px-4 py-5 font-black text-text-main">{formatRupee(booking.totalPrice)}</td>
                      <td className="px-6 py-5 text-right">
                        <div className="flex justify-end gap-2">
                          <button onClick={() => {
                            setSelectedBooking(booking);
                            setShowBookingModal(true);
                          }} className="px-3 py-1.5 bg-bg-offset rounded-lg text-xs font-bold hover:bg-orange-50 hover:text-orange-600 transition-colors">View</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {tab === 'users' && data.users.filter(u => u.role === 'user').filter(u => (u.name || '').toLowerCase().includes(searchTerm.toLowerCase()) || (u.email || '').toLowerCase().includes(searchTerm.toLowerCase())).map(u => (
                    <tr key={u.id || u._id} className="hover:bg-[#F9FAFB] transition-colors">
                      <td className="px-6 py-5">
                        <p className="font-bold text-text-main">{u.name}</p>
                        <p className="text-text-muted text-[12px]">{u.email}</p>
                        <p className="text-[10px] text-text-muted font-mono bg-bg-offset px-1 rounded mt-1 inline-block">#{u._id?.slice(-10).toUpperCase()}</p>
                      </td>
                      <td className="px-6 py-5">
                        <span className="bg-bg-offset text-text-muted px-2.5 py-1 rounded-full text-[11px] font-black uppercase tracking-tighter">user</span>
                      </td>
                      <td className="px-6 py-5">
                        <p className="text-[12px] text-text-muted">{u.phone || 'N/A'}</p>
                      </td>
                      <td className="px-6 py-5 text-right">
                        <div className="flex justify-end items-center gap-2">
                          <select 
                            className="text-xs border border-border-light rounded-lg px-2 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                            defaultValue=""
                            onChange={async (e) => {
                              if (e.target.value === '') return;
                              if (!confirm(`Change role to ${e.target.value}?`)) return;
                              try {
                                const userId = u.id || u._id;
                                if (session?.accessToken) setAuthToken(session.accessToken);
                                await userAPI.update(userId, { role: e.target.value });
                                setData(prev => ({
                                  ...prev,
                                  users: prev.users.map(user => (user.id === userId || user._id === userId) ? { ...user, role: e.target.value } : user)
                                }));
                                alert('Role updated successfully!');
                              } catch (err: any) {
                                alert(err?.response?.data?.message || 'Failed to update role');
                              }
                            }}
                          >
                            <option value="">Change Role</option>
                            <option value="resort_owner">Resort Owner</option>
                            <option value="resort_manager">Resort Manager</option>
                            <option value="user">User</option>
                          </select>
                          <button onClick={() => {
                            setSelectedUser(u);
                            setUserForm({ name: u.name || '', email: u.email || '', phone: u.phone || '', businessName: u.businessName || '', role: u.role || 'user' });
                            setShowUserModal(true);
                          }} className="px-3 py-1.5 bg-[#111827] text-white rounded-lg text-xs font-bold hover:bg-gray-800 transition-all shadow-sm">Edit</button>
                          <button onClick={async () => {
                            if (!confirm('Are you sure you want to delete this user?')) return;
                            try {
                              const userId = u.id || u._id;
                              if (session?.accessToken) setAuthToken(session.accessToken);
                              await userAPI.delete(userId);
                              setData(prev => ({ ...prev, users: prev.users.filter(user => (user.id !== userId && user._id !== userId)) }));
                              alert('User deleted successfully!');
                            } catch (err: any) {
                              alert(err?.response?.data?.message || 'Failed to delete user');
                            }
                          }} className="px-3 py-1.5 bg-red-600 text-white rounded-lg text-xs font-bold hover:bg-red-700 transition-all shadow-sm">Delete</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {tab === 'owners' && data.users.filter(u => u.role === 'resort_owner' || (u.role === 'user' && u.wantsToBeOwner)).filter(u => (u.name || '').toLowerCase().includes(searchTerm.toLowerCase()) || (u.email || '').toLowerCase().includes(searchTerm.toLowerCase())).map(u => (
                    <tr key={u.id || u._id} className="hover:bg-[#F9FAFB] transition-colors">
                      <td className="px-6 py-5">
                        <p className="font-bold text-text-main">{u.name}</p>
                        <p className="text-text-muted text-[12px]">{u.email}</p>
                        <p className="text-[10px] text-text-muted font-mono bg-bg-offset px-1 rounded mt-1 inline-block">#{u._id?.slice(-10).toUpperCase()}</p>
                        {u.wantsToBeOwner && u.role === 'user' && (
                          <span className="ml-2 px-2 py-0.5 bg-orange-100 text-orange-700 text-[10px] font-bold rounded-full">Pending Approval</span>
                        )}
                      </td>
                      <td className="px-6 py-5">
                        <span className={`px-2.5 py-1 rounded-full text-[11px] font-black uppercase tracking-tighter ${
                          u.role === 'superadmin' ? 'bg-purple-100 text-purple-700' :
                          u.role === 'resort_owner' ? 'bg-orange-100 text-orange-700' :
                          'bg-bg-offset text-text-muted'
                        }`}>{u.role || 'user'}</span>
                      </td>
                      <td className="px-6 py-5 text-right">
                        <div className="flex justify-end items-center gap-3">
                          {u.role === 'user' && u.wantsToBeOwner && (
                            <button onClick={async () => {
                              try {
                                if (session?.accessToken) setAuthToken(session.accessToken);
                                const userId = u.id || u._id;
                                await userAPI.update(userId, { role: 'resort_owner', wantsToBeOwner: false });
                                setData(prev => ({
                                  ...prev, 
                                  users: prev.users.map(user => (user.id === userId || user._id === userId) ? { ...user, role: 'resort_owner', wantsToBeOwner: false } : user)
                                }));
                                alert('User approved as Resort Owner!');
                              } catch (err) { alert('Failed to approve'); }
                            }} className="px-4 py-2 bg-green-600 text-white rounded-xl text-xs font-bold hover:bg-green-700 transition-all shadow-sm">Approve Owner</button>
                          )}
                          {(u.role === 'resort_owner' || u.role === 'resort_manager') && (
                            <>
                              <button onClick={() => {
                                setOwnerModalMode('edit');
                                setSelectedOwner(u);
                                setOwnerForm({ name: u.name || '', email: u.email || '', phone: u.phone || '', password: '' });
                                setShowOwnerModal(true);
                              }} className="px-4 py-2 bg-[#111827] text-white rounded-xl text-xs font-bold hover:bg-gray-800 transition-all shadow-sm">Edit</button>
                              <button onClick={async () => {
                                if (!window.confirm('Are you sure you want to delete this owner?')) return;
                                try {
                                  if (session?.accessToken) setAuthToken(session.accessToken);
                                  const userId = u.id || u._id;
                                  await userAPI.delete(userId);
                                  setData(prev => ({ ...prev, users: prev.users.filter(user => (user.id !== userId && user._id !== userId)) }));
                                } catch(_err) { alert('Delete failed'); }
                              }} className="px-4 py-2 bg-red-600 text-white rounded-xl text-xs font-bold hover:bg-red-700 transition-all shadow-sm">Delete</button>
                              <button onClick={() => window.open(`/${u.role === 'resort_owner' ? 'owner' : 'manager'}/dashboard`, '_blank')} className="px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-bold hover:bg-blue-700 transition-all shadow-sm flex items-center gap-1">
                                <Visibility sx={{ fontSize: 14 }} />
                                Dashboard
                              </button>
                            </>
                          )}
                          {u.role === 'user' && !u.wantsToBeOwner && (
                            <>
                              <button onClick={() => {
                                setOwnerModalMode('edit');
                                setSelectedOwner(u);
                                setOwnerForm({ name: u.name || '', email: u.email || '', phone: u.phone || '', password: '' });
                                setShowOwnerModal(true);
                              }} className="px-4 py-2 bg-[#111827] text-white rounded-xl text-xs font-bold hover:bg-gray-800 transition-all shadow-sm">Edit</button>
                              <button onClick={async () => {
                                if (!window.confirm('Are you sure you want to delete this user?')) return;
                                try {
                                  if (session?.accessToken) setAuthToken(session.accessToken);
                                  const userId = u.id || u._id;
                                  await userAPI.delete(userId);
                                  setData(prev => ({ ...prev, users: prev.users.filter(user => (user.id !== userId && user._id !== userId)) }));
                                } catch(_err) { alert('Delete failed'); }
                              }} className="px-4 py-2 bg-red-600 text-white rounded-xl text-xs font-bold hover:bg-red-700 transition-all shadow-sm">Delete</button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                  {tab === 'superadmins' && data.users.filter(u => u.role === 'superadmin').filter(u => (u.name || '').toLowerCase().includes(searchTerm.toLowerCase()) || (u.email || '').toLowerCase().includes(searchTerm.toLowerCase())).map(u => (
                    <tr key={u.id || u._id} className="hover:bg-[#F9FAFB] transition-colors">
                      <td className="px-6 py-5">
                        <p className="font-bold text-text-main">{u.name}</p>
                        <p className="text-text-muted text-[12px]">{u.email}</p>
                        <p className="text-[10px] text-text-muted font-mono bg-bg-offset px-1 rounded mt-1 inline-block">#{u._id?.slice(-10).toUpperCase()}</p>
                      </td>
                      <td className="px-6 py-5">
                        <span className="bg-purple-100 text-purple-700 px-2.5 py-1 rounded-full text-[11px] font-black uppercase tracking-tighter">superadmin</span>
                      </td>
                      <td className="px-6 py-5 text-right">
                        <div className="flex justify-end items-center gap-3">
                          <button onClick={() => {
                            setSelectedUser(u);
                            setUserForm({ name: u.name || '', email: u.email || '', phone: u.phone || '', businessName: u.businessName || '', role: u.role || 'user' });
                            setShowUserModal(true);
                          }} className="px-4 py-2 bg-[#111827] text-white rounded-xl text-xs font-bold hover:bg-gray-800 transition-all shadow-sm">Edit Details</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {tab === 'reviews' && data.reviews && data.reviews.filter((r:any) => (r.resortName || '').toLowerCase().includes(searchTerm.toLowerCase()) || (r.userName || '').toLowerCase().includes(searchTerm.toLowerCase()) || (r.comment || '').toLowerCase().includes(searchTerm.toLowerCase())).map((rev: any) => (
                    <tr key={rev.id || rev._id} className="hover:bg-[#F9FAFB] transition-colors">
                      <td className="px-6 py-5 font-bold text-text-main">{rev.resortName}</td>
                      <td className="px-6 py-5 text-text-muted">{rev.userName}</td>
                      <td className="px-6 py-5">
                        <span className="font-black text-orange-600">★ {rev.rating}</span>
                      </td>
                      <td className="px-6 py-5 text-text-muted max-w-xs truncate">{rev.comment}</td>
                      <td className="px-6 py-5 text-right">
                        <button onClick={async () => {
                            if (!window.confirm('Remove this review?')) return;
                            try {
                              const revId = rev.id || rev._id;
                              await reviewAPI.delete(revId);
                              setData(prev => ({ ...prev, reviews: prev.reviews.filter((r:any) => (r.id !== revId && r._id !== revId)) }));
                            } catch (err) { alert('Delete failed'); }
                        }} className="p-2 text-text-muted hover:text-red-600 rounded-lg"><Delete sx={{ fontSize: 18 }} /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="mt-8 border-t border-border-light pt-8">
                {tab === 'resorts' && (
                  <Pagination
                    currentPage={data.resortsPagination.current}
                    totalPages={data.resortsPagination.pages}
                    totalItems={data.resortsPagination.total}
                    itemsPerPage={10}
                    onPageChange={(p) => setResortsPage(p)}
                  />
                )}
                {tab === 'bookings' && (
                  <Pagination
                    currentPage={data.bookingsPagination.current}
                    totalPages={data.bookingsPagination.pages}
                    totalItems={data.bookingsPagination.total}
                    itemsPerPage={10}
                    onPageChange={(p) => setBookingsPage(p)}
                  />
                )}
                {(tab === 'users' || tab === 'owners' || tab === 'superadmins') && (
                  <Pagination
                    currentPage={data.usersPagination.current}
                    totalPages={data.usersPagination.pages}
                    totalItems={data.usersPagination.total}
                    itemsPerPage={10}
                    onPageChange={(p) => setUsersPage(p)}
                  />
                )}
              </div>
            </>
          )}
          </div>
        </div>
      )}
      
      {tab === 'messages' && (
        <div className="bg-white border border-border-light rounded-[32px] shadow-sm overflow-hidden">
          <div className="divide-y divide-[#F2F4F7]">
            {data.messages && data.messages.length > 0 ? (
              data.messages.filter(m => (m.content || '').toLowerCase().includes(searchTerm.toLowerCase())).map((msg: any) => (
                <div key={msg.id || msg._id} className="p-6 hover:bg-[#F9FAFB] transition-colors flex items-start gap-4">
                    <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center text-orange-600 font-black shrink-0">
                      {msg.from?.name?.[0] || 'G'}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <p className="font-bold text-text-main">{msg.from?.name} ⮕ {msg.to?.name}</p>
                        <p className="text-[12px] text-text-muted">{dayjs(msg.createdAt).fromNow()}</p>
                      </div>
                      <p className="text-[14px] text-text-muted leading-relaxed line-clamp-2">{msg.content}</p>
                      {msg.bookingId && (
                        <span className="inline-block mt-2 px-2 py-1 bg-bg-offset border border-border-light rounded text-[10px] font-bold text-text-muted uppercase">
                          Linked to Booking #{(msg.bookingId.id || msg.bookingId || '').toString().slice(-6).toUpperCase()}
                        </span>
                      )}
                    </div>
                </div>
              ))
            ) : (
              <div className="py-20 text-center">
                <div className="w-16 h-16 bg-bg-offset rounded-full flex items-center justify-center mx-auto mb-4 border border-border-light">
                    <Forum sx={{ fontSize: 32, color: 'text.muted' }} />
                </div>
                <h3 className="text-[18px] font-bold text-text-main mb-1">No Platform Queries</h3>
                <p className="text-[14px] text-text-muted">Currently there are no active support tickets or guest queries.</p>
              </div>
            )}
          </div>
          {data.messages && data.messages.length > 0 && (
            <div className="p-6 border-t border-border-light">
              <Pagination
                currentPage={data.messagesPagination.current}
                totalPages={data.messagesPagination.pages}
                totalItems={data.messagesPagination.total}
                itemsPerPage={10}
                onPageChange={(p) => setMessagesPage(p)}
              />
            </div>
          )}
        </div>
      )}

      {tab === 'settings' && (
        <div className="bg-white p-8 rounded-[32px] border border-border-light shadow-sm text-center py-20">
           <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4 border border-border-light text-text-muted">
              <Settings sx={{ fontSize: 32 }} />
           </div>
           <h3 className="text-[18px] font-bold text-text-main mb-1">Platform Settings</h3>
           <p className="text-[14px] text-text-muted max-w-md mx-auto">Platform configuration is currently locked down for the current environment. Global variables can only be modified via direct backend deployment configuration.</p>
        </div>
      )}

      {tab === 'analytics' && (
        <div className="bg-white p-8 rounded-[32px] border border-border-light shadow-sm">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-[24px] font-bold text-text-main">Platform Analytics</h2>
            <select 
              className="border border-border-light rounded-xl px-4 py-2 text-sm"
              onChange={async (e) => { setAnalyticsDays(parseInt(e.target.value)); }}
            >
              <option value="7">Last 7 days</option>
              <option value="30" selected>Last 30 days</option>
              <option value="90">Last 90 days</option>
            </select>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-purple-50 p-6 rounded-2xl border border-purple-100">
              <p className="text-xs font-black text-purple-600 uppercase">Total Page Views</p>
              <p className="text-[32px] font-black text-purple-700">{analyticsStats?.data?.totalViews || 0}</p>
            </div>
            <div className="bg-blue-50 p-6 rounded-2xl border border-blue-100">
              <p className="text-xs font-black text-blue-600 uppercase">Unique Visitors</p>
              <p className="text-[32px] font-black text-blue-700">{analyticsStats?.data?.uniqueVisitors || 0}</p>
            </div>
            <div className="bg-green-50 p-6 rounded-2xl border border-green-100">
              <p className="text-xs font-black text-green-600 uppercase">Avg Views/Day</p>
              <p className="text-[32px] font-black text-green-700">{Math.round((analyticsStats?.data?.totalViews || 0) / (analyticsDays || 30))}</p>
            </div>
            <div className="bg-orange-50 p-6 rounded-2xl border border-orange-100">
              <p className="text-xs font-black text-orange-600 uppercase">Top Referrer</p>
              <p className="text-[16px] font-black text-orange-700 truncate">{analyticsStats?.data?.topReferrers?.[0]?.referrer || 'Direct'}</p>
            </div>
          </div>

          <div className="mb-8">
            <h3 className="text-[18px] font-bold text-text-main mb-4">Daily Traffic</h3>
            <div className="h-64 flex items-end gap-2">
              {analyticsStats?.data?.dailyStats?.map((day: any, i: number) => (
                <div key={i} className="flex-1 flex flex-col items-center">
                  <div className="w-full bg-orange-100 rounded-t-lg" style={{ height: `${(day.views / Math.max(...(analyticsStats?.data?.dailyStats?.map((d: any) => d.views) || [1]))) * 200}px` }} />
                  <p className="text-[10px] text-text-muted mt-2">{day.date.slice(5)}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h3 className="text-[18px] font-bold text-text-main mb-4">Top Pages</h3>
              <div className="space-y-3">
                {analyticsStats?.data?.topPages?.map((page: any, i: number) => (
                  <div key={i} className="flex justify-between items-center p-4 bg-bg-offset rounded-xl">
                    <span className="text-sm font-medium text-text-main truncate max-w-[200px]">{page.path}</span>
                    <span className="text-sm font-black text-orange-600">{page.views}</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-[18px] font-bold text-text-main mb-4">Recent Page Views</h3>
              <div className="space-y-3 max-h-[300px] overflow-y-auto">
                {analyticsData?.data?.slice(0, 20).map((view: any, i: number) => (
                  <div key={i} className="flex justify-between items-center p-4 bg-bg-offset rounded-xl text-sm">
                    <div>
                      <p className="font-medium text-text-main">{view.path}</p>
                      <p className="text-xs text-text-muted">{view.userId?.name || 'Guest'} - {dayjs(view.createdAt).format('MMM D, HH:mm')}</p>
                    </div>
                    <span className={`text-xs ${view.duration > 1000 ? 'text-orange-600' : 'text-green-600'}`}>{view.duration}ms</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* User Details Modal */}
      <Dialog open={showUserModal} onClose={() => setShowUserModal(false)} maxWidth="sm" fullWidth PaperProps={{ style: { borderRadius: '24px' } }}>
        <DialogTitle className="font-black text-[20px]">User Details</DialogTitle>
        <DialogContent>
          {selectedUser && (
            <div className="space-y-4 py-4">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center text-orange-600 font-black text-xl">
                  {selectedUser.name?.[0] || 'U'}
                </div>
                <div>
                  <p className="font-bold text-lg">{selectedUser.name}</p>
                  <p className="text-text-muted text-sm">{selectedUser.email}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-bg-offset p-4 rounded-xl">
                  <p className="text-xs text-text-muted uppercase tracking-wider">Role</p>
                  <p className="font-bold">{selectedUser.role}</p>
                </div>
                <div className="bg-bg-offset p-4 rounded-xl">
                  <p className="text-xs text-text-muted uppercase tracking-wider">Status</p>
                  <p className={`font-bold ${selectedUser.isActive !== false ? 'text-green-600' : 'text-red-600'}`}>
                    {selectedUser.isActive !== false ? 'Active' : 'Inactive'}
                  </p>
                </div>
                <div className="bg-bg-offset p-4 rounded-xl">
                  <p className="text-xs text-text-muted uppercase tracking-wider">Phone</p>
                  <p className="font-bold">{selectedUser.phone || 'Not provided'}</p>
                </div>
                <div className="bg-bg-offset p-4 rounded-xl">
                  <p className="text-xs text-text-muted uppercase tracking-wider">Business</p>
                  <p className="font-bold">{selectedUser.businessName || 'N/A'}</p>
                </div>
              </div>
              <div className="mt-4">
                <p className="text-xs text-text-muted uppercase tracking-wider mb-2">Edit User</p>
                <div className="grid grid-cols-1 gap-3">
                  <input type="text" placeholder="Name" value={userForm.name} onChange={(e) => setUserForm({...userForm, name: e.target.value})} className="border p-3 rounded-lg" />
                  <input type="email" placeholder="Email" value={userForm.email} onChange={(e) => setUserForm({...userForm, email: e.target.value})} className="border p-3 rounded-lg" />
                  <input type="text" placeholder="Phone" value={userForm.phone} onChange={(e) => setUserForm({...userForm, phone: e.target.value})} className="border p-3 rounded-lg" />
                  <input type="text" placeholder="Business Name" value={userForm.businessName} onChange={(e) => setUserForm({...userForm, businessName: e.target.value})} className="border p-3 rounded-lg" />
                </div>
              </div>
            </div>
          )}
        </DialogContent>
        <Box sx={{ p: 2, display: 'flex', gap: 2 }}>
          <Button fullWidth variant="outlined" onClick={() => setShowUserModal(false)} sx={{ borderRadius: '12px' }}>Close</Button>
          <Button fullWidth variant="contained" onClick={async () => {
            try {
              if (session?.accessToken) setAuthToken(session.accessToken);
              await userAPI.update(selectedUser.id || selectedUser._id, userForm);
              setData(prev => ({
                ...prev,
                users: prev.users.map(user => (user.id === selectedUser.id || user._id === selectedUser._id) ? { ...user, ...userForm } : user)
              }));
              setShowUserModal(false);
              alert('User updated successfully');
            } catch (err) { alert('Update failed'); }
          }} sx={{ bgcolor: '#2563eb', borderRadius: '12px', '&:hover': { bgcolor: '#1d4ed8' } }}>Save Changes</Button>
        </Box>
      </Dialog>

      {/* Audit Details Modal */}
      <Dialog open={showAuditModal} onClose={() => setShowAuditModal(false)} maxWidth="sm" fullWidth PaperProps={{ style: { borderRadius: '24px' } }}>
        <DialogTitle className="font-black text-[20px]">Audit Log Details</DialogTitle>
        <DialogContent>
          {selectedAuditLog && (
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-bg-offset p-4 rounded-xl">
                  <p className="text-xs text-text-muted uppercase tracking-wider">Timestamp</p>
                  <p className="font-bold">{dayjs(selectedAuditLog.timestamp).format('MMMM D, YYYY HH:mm:ss')}</p>
                </div>
                <div className="bg-bg-offset p-4 rounded-xl">
                  <p className="text-xs text-text-muted uppercase tracking-wider">Action</p>
                  <p className={`font-bold ${selectedAuditLog.action.includes('FAILED') ? 'text-red-600' : 'text-green-600'}`}>{selectedAuditLog.action}</p>
                </div>
                <div className="bg-bg-offset p-4 rounded-xl">
                  <p className="text-xs text-text-muted uppercase tracking-wider">Resource</p>
                  <p className="font-bold">{selectedAuditLog.resource}</p>
                </div>
                <div className="bg-bg-offset p-4 rounded-xl">
                  <p className="text-xs text-text-muted uppercase tracking-wider">Resource ID</p>
                  <p className="font-mono text-xs">{selectedAuditLog.resourceId || 'N/A'}</p>
                </div>
                <div className="bg-bg-offset p-4 rounded-xl">
                  <p className="text-xs text-text-muted uppercase tracking-wider">User</p>
                  <p className="font-bold">{selectedAuditLog.userId?.name || 'System'}</p>
                  <p className="text-xs text-text-muted">{selectedAuditLog.userId?.email || selectedAuditLog.userId?._id || ''}</p>
                </div>
                <div className="bg-bg-offset p-4 rounded-xl">
                  <p className="text-xs text-text-muted uppercase tracking-wider">IP Address</p>
                  <p className="font-mono text-xs">{selectedAuditLog.ipAddress || '127.0.0.1'}</p>
                </div>
              </div>
              <div className="mt-4">
                <p className="text-xs text-text-muted uppercase tracking-wider mb-2">Details</p>
                <pre className="bg-[#111827] text-green-400 p-4 rounded-xl text-xs overflow-x-auto">
                  {JSON.stringify(selectedAuditLog.details, null, 2)}
                </pre>
              </div>
              {selectedAuditLog.userAgent && (
                <div className="mt-4">
                  <p className="text-xs text-text-muted uppercase tracking-wider mb-2">User Agent</p>
                  <p className="text-xs text-text-muted bg-bg-offset p-2 rounded">{selectedAuditLog.userAgent}</p>
                </div>
              )}
            </div>
          )}
        </DialogContent>
        <Box sx={{ p: 2 }}>
          <Button fullWidth variant="outlined" onClick={() => setShowAuditModal(false)} sx={{ borderRadius: '12px' }}>Close</Button>
        </Box>
      </Dialog>

      {/* Resort Modal */}
      <Dialog open={showResortModal} onClose={() => setShowResortModal(false)} maxWidth="sm" fullWidth PaperProps={{ style: { borderRadius: '24px' } }}>
        <DialogTitle className="font-black text-[20px]">{resortModalMode === 'create' ? 'Add Resort' : 'Edit Resort'}</DialogTitle>
        <DialogContent>
          <div className="space-y-4 py-4">
            <div>
              <label className="text-xs text-text-muted uppercase tracking-wider">Resort Name</label>
              <input type="text" placeholder="Enter resort name" value={resortForm.name} onChange={(e) => setResortForm({...resortForm, name: e.target.value})} className="w-full border p-3 rounded-lg mt-1" />
            </div>
            <div>
              <label className="text-xs text-text-muted uppercase tracking-wider">Description</label>
              <textarea placeholder="Enter description" value={resortForm.description} onChange={(e) => setResortForm({...resortForm, description: e.target.value})} className="w-full border p-3 rounded-lg mt-1 min-h-[100px]" />
            </div>
            <div>
              <label className="text-xs text-text-muted uppercase tracking-wider">Location</label>
              <input type="text" placeholder="Enter location" value={resortForm.location} onChange={(e) => setResortForm({...resortForm, location: e.target.value})} className="w-full border p-3 rounded-lg mt-1" />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="text-xs text-text-muted uppercase tracking-wider">Price/Night (₹)</label>
                <input type="number" placeholder="0" value={resortForm.pricePerNight} onChange={(e) => setResortForm({...resortForm, pricePerNight: e.target.value})} className="w-full border p-3 rounded-lg mt-1" />
              </div>
              <div>
                <label className="text-xs text-text-muted uppercase tracking-wider">Max Guests</label>
                <input type="number" placeholder="0" value={resortForm.maxGuests} onChange={(e) => setResortForm({...resortForm, maxGuests: e.target.value})} className="w-full border p-3 rounded-lg mt-1" />
              </div>
              <div>
                <label className="text-xs text-text-muted uppercase tracking-wider">Rooms</label>
                <input type="number" placeholder="0" value={resortForm.rooms} onChange={(e) => setResortForm({...resortForm, rooms: e.target.value})} className="w-full border p-3 rounded-lg mt-1" />
              </div>
            </div>
          </div>
        </DialogContent>
        <Box sx={{ p: 2, display: 'flex', gap: 2 }}>
          <Button fullWidth variant="outlined" onClick={() => setShowResortModal(false)} sx={{ borderRadius: '12px' }}>Cancel</Button>
          <Button fullWidth variant="contained" onClick={async () => {
            try {
              if (session?.accessToken) setAuthToken(session.accessToken);
              const payload = {
                name: resortForm.name,
                description: resortForm.description,
                location: resortForm.location,
                pricePerNight: parseFloat(resortForm.pricePerNight) || 0,
                maxGuests: parseInt(resortForm.maxGuests) || 1,
                rooms: parseInt(resortForm.rooms) || 1,
              };
              if (resortModalMode === 'create') {
                const res = await resortAPI.create(payload);
                const newResort = res.data?.data || res.data;
                setData(prev => ({ ...prev, resorts: [...prev.resorts, newResort] }));
                alert('Resort created successfully');
              } else {
                const resortId = selectedResort.id || selectedResort._id;
                await resortAPI.update(resortId, payload);
                setData(prev => ({
                  ...prev,
                  resorts: prev.resorts.map(r => (r.id === resortId || r._id === resortId) ? { ...r, ...payload } : r)
                }));
                alert('Resort updated successfully');
              }
              setShowResortModal(false);
            } catch (err) { alert(resortModalMode === 'create' ? 'Create failed' : 'Update failed'); }
          }} sx={{ bgcolor: '#2563eb', borderRadius: '12px', '&:hover': { bgcolor: '#1d4ed8' } }}>
            {resortModalMode === 'create' ? 'Create Resort' : 'Save Changes'}
          </Button>
        </Box>
      </Dialog>

      {/* Owner Modal */}
      <Dialog open={showOwnerModal} onClose={() => setShowOwnerModal(false)} maxWidth="sm" fullWidth PaperProps={{ style: { borderRadius: '24px' } }}>
        <DialogTitle className="font-black text-[20px]">{ownerModalMode === 'create' ? 'Add Owner' : 'Edit Owner'}</DialogTitle>
        <DialogContent>
          <div className="space-y-4 py-4">
            <div>
              <label className="text-xs text-text-muted uppercase tracking-wider">Full Name</label>
              <input type="text" placeholder="Enter full name" value={ownerForm.name} onChange={(e) => setOwnerForm({...ownerForm, name: e.target.value})} className="w-full border p-3 rounded-lg mt-1" />
            </div>
            <div>
              <label className="text-xs text-text-muted uppercase tracking-wider">Email</label>
              <input type="email" placeholder="Enter email" value={ownerForm.email} onChange={(e) => setOwnerForm({...ownerForm, email: e.target.value})} className="w-full border p-3 rounded-lg mt-1" />
            </div>
            <div>
              <label className="text-xs text-text-muted uppercase tracking-wider">Phone</label>
              <input type="text" placeholder="Enter phone number" value={ownerForm.phone} onChange={(e) => setOwnerForm({...ownerForm, phone: e.target.value})} className="w-full border p-3 rounded-lg mt-1" />
            </div>
            {ownerModalMode === 'create' && (
              <div>
                <label className="text-xs text-text-muted uppercase tracking-wider">Password</label>
                <input type="password" placeholder="Enter password (min 6 characters)" value={ownerForm.password} onChange={(e) => setOwnerForm({...ownerForm, password: e.target.value})} className="w-full border p-3 rounded-lg mt-1" />
              </div>
            )}
          </div>
        </DialogContent>
        <Box sx={{ p: 2, display: 'flex', gap: 2 }}>
          <Button fullWidth variant="outlined" onClick={() => setShowOwnerModal(false)} sx={{ borderRadius: '12px' }}>Cancel</Button>
          <Button fullWidth variant="contained" onClick={async () => {
            try {
              if (session?.accessToken) setAuthToken(session.accessToken);
              if (ownerModalMode === 'create') {
                const payload = {
                  name: ownerForm.name,
                  email: ownerForm.email,
                  phone: ownerForm.phone,
                  password: ownerForm.password,
                  role: 'resort_owner',
                  wantsToBeOwner: false,
                };
                const res = await userAPI.create(payload);
                const newUser = res.data?.data || res.data;
                setData(prev => ({ ...prev, users: [...prev.users, newUser] }));
                alert('Owner created successfully');
              } else {
                const payload = {
                  name: ownerForm.name,
                  phone: ownerForm.phone,
                };
                const userId = selectedOwner.id || selectedOwner._id;
                await userAPI.update(userId, payload);
                setData(prev => ({
                  ...prev,
                  users: prev.users.map(u => (u.id === userId || u._id === userId) ? { ...u, ...payload } : u)
                }));
                alert('Owner updated successfully');
              }
              setShowOwnerModal(false);
            } catch (err) { alert(ownerModalMode === 'create' ? 'Create failed' : 'Update failed'); }
          }} sx={{ bgcolor: '#2563eb', borderRadius: '12px', '&:hover': { bgcolor: '#1d4ed8' } }}>
            {ownerModalMode === 'create' ? 'Create Owner' : 'Save Changes'}
          </Button>
        </Box>
      </Dialog>

      <Dialog open={showSuperAdminModal} onClose={() => setShowSuperAdminModal(false)} maxWidth="sm" fullWidth PaperProps={{ style: { borderRadius: '24px' } }}>
        <DialogTitle className="font-black text-[20px]">{superAdminModalMode === 'create' ? 'Add Super Admin' : 'Edit Super Admin'}</DialogTitle>
        <DialogContent>
          <div className="space-y-4 py-4">
            <div>
              <label className="text-xs text-text-muted uppercase tracking-wider">Full Name</label>
              <input type="text" placeholder="Enter full name" value={superAdminForm.name} onChange={(e) => setSuperAdminForm({...superAdminForm, name: e.target.value})} className="w-full border p-3 rounded-lg mt-1" />
            </div>
            <div>
              <label className="text-xs text-text-muted uppercase tracking-wider">Email</label>
              <input type="email" placeholder="Enter email" value={superAdminForm.email} onChange={(e) => setSuperAdminForm({...superAdminForm, email: e.target.value})} className="w-full border p-3 rounded-lg mt-1" />
            </div>
            <div>
              <label className="text-xs text-text-muted uppercase tracking-wider">Phone</label>
              <input type="text" placeholder="Enter phone number" value={superAdminForm.phone} onChange={(e) => setSuperAdminForm({...superAdminForm, phone: e.target.value})} className="w-full border p-3 rounded-lg mt-1" />
            </div>
            {superAdminModalMode === 'create' && (
              <div>
                <label className="text-xs text-text-muted uppercase tracking-wider">Password</label>
                <input type="password" placeholder="Enter password (min 8 characters)" value={superAdminForm.password} onChange={(e) => setSuperAdminForm({...superAdminForm, password: e.target.value})} className="w-full border p-3 rounded-lg mt-1" />
              </div>
            )}
          </div>
        </DialogContent>
        <Box sx={{ p: 2, display: 'flex', gap: 2 }}>
          <Button fullWidth variant="outlined" onClick={() => setShowSuperAdminModal(false)} sx={{ borderRadius: '12px' }}>Cancel</Button>
          <Button fullWidth variant="contained" onClick={async () => {
            try {
              if (session?.accessToken) setAuthToken(session.accessToken);
              if (superAdminModalMode === 'create') {
                const payload = {
                  name: superAdminForm.name,
                  email: superAdminForm.email,
                  phone: superAdminForm.phone,
                  password: superAdminForm.password,
                  role: 'superadmin',
                };
                const res = await userAPI.create(payload);
                const newUser = res.data?.data || res.data;
                setData(prev => ({ ...prev, users: [...prev.users, newUser] }));
                alert('Super Admin created successfully');
              } else {
                const payload = {
                  name: superAdminForm.name,
                  phone: superAdminForm.phone,
                };
                const userId = selectedUser?.id || selectedUser?._id;
                if (userId) {
                  await userAPI.update(userId, payload);
                  setData(prev => ({
                    ...prev,
                    users: prev.users.map(u => (u.id === userId || u._id === userId) ? { ...u, ...payload } : u)
                  }));
                  alert('Super Admin updated successfully');
                }
              }
              setShowSuperAdminModal(false);
            } catch (err) { alert(superAdminModalMode === 'create' ? 'Create failed' : 'Update failed'); }
          }} sx={{ bgcolor: '#7c3aed', borderRadius: '12px', '&:hover': { bgcolor: '#6d28d9' } }}>
            {superAdminModalMode === 'create' ? 'Create Super Admin' : 'Save Changes'}
          </Button>
        </Box>
      </Dialog>
      
      {/* Notification Dropdown Menu */}
      <Menu
        anchorEl={notifAnchor}
        open={Boolean(notifAnchor)}
        onClose={() => setNotifAnchor(null)}
        PaperProps={{ sx: { width: 400, maxHeight: 500, borderRadius: '16px' } }}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
      >
        <div className="px-4 py-3 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <span className="font-bold text-lg">Notifications</span>
            <div className="flex gap-2">
              {unreadCount > 0 && (
                <Button size="small" onClick={async () => {
                  try {
                    await notificationAPI.markAllAsRead();
                    setNotifications(prev => prev.map((n: any) => ({ ...n, isRead: true })));
                    setUnreadCount(0);
                  } catch (_err) {}
                }} sx={{ textTransform: 'none', fontSize: '12px', color: '#2563eb' }}>
                  Mark all read
                </Button>
              )}
              <Button size="small" onClick={() => setTab('notifications')} sx={{ textTransform: 'none', fontSize: '12px' }}>
                View All
              </Button>
            </div>
          </div>
        </div>
        <div className="max-h-[400px] overflow-y-auto">
          {notifications.length > 0 ? (
            notifications.slice(0, 10).map((notif: any) => (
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
                  {notif.type === 'booking' || notif.type === 'warning' ? (
                    <Warning sx={{ fontSize: 20, color: '#f59e0b' }} />
                  ) : notif.type === 'error' ? (
                    <Cancel sx={{ fontSize: 20, color: '#ef4444' }} />
                  ) : (
                    <Info sx={{ fontSize: 20, color: '#2563eb' }} />
                  )}
                </ListItemIcon>
                <ListItemText
                  primary={notif.title || notif.message || 'New notification'}
                  secondary={notif.createdAt ? dayjs(notif.createdAt).fromNow() : ''}
                  primaryTypographyProps={{ fontSize: '14px', fontWeight: notif.isRead ? 400 : 600, noWrap: true }}
                  secondaryTypographyProps={{ fontSize: '12px' }}
                />
                {!notif.isRead && (
                  <div className="w-2 h-2 bg-blue-500 rounded-full ml-2 shrink-0" />
                )}
              </MenuItem>
            ))
          ) : (
            <div className="py-12 text-center text-gray-400">
              <NotificationsNone sx={{ fontSize: 40, mb: 1 }} />
              <p className="text-sm">No notifications yet</p>
            </div>
          )}
        </div>
      </Menu>
      
      {/* Notifications Tab Content */}
      {tab === 'notifications' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Notifications</h2>
              <p className="text-sm text-gray-500">{notifications.length} total, {unreadCount} unread</p>
            </div>
            {unreadCount > 0 && (
              <Button 
                variant="outlined" 
                startIcon={<MarkEmailRead />}
                onClick={async () => {
                  try {
                    await notificationAPI.markAllAsRead();
                    setNotifications(prev => prev.map((n: any) => ({ ...n, isRead: true })));
                    setUnreadCount(0);
                  } catch (_err) {}
                }}
                sx={{ borderRadius: '12px', textTransform: 'none' }}
              >
                Mark all as read
              </Button>
            )}
          </div>
          
          {/* Tabs */}
          <Tabs value={notifTab} onChange={(_, v) => setNotifTab(v)} sx={{ borderBottom: 1, borderColor: 'divider' }}>
            <Tab label={`All (${notifications.length})`} value="all" />
            <Tab label={`Unread (${unreadCount})`} value="unread" />
          </Tabs>
          
          {/* Search */}
          <TextField
            fullWidth
            size="small"
            placeholder="Search notifications..."
            value={notifSearch}
            onChange={(e) => setNotifSearch(e.target.value)}
            InputProps={{
              startAdornment: <InputAdornment position="start"><Search sx={{ fontSize: 20, color: '#9ca3af' }} /></InputAdornment>,
            }}
            sx={{ maxWidth: 400 }}
          />
          
          {/* Notification List */}
          <div className="space-y-3">
            {notifications
              .filter(n => notifTab === 'all' || !n.isRead)
              .filter(n => !notifSearch || (n.title || n.message || '').toLowerCase().includes(notifSearch.toLowerCase()))
              .map((notif: any) => (
                <div 
                  key={notif.id || notif._id}
                  className={`p-4 bg-white rounded-xl border ${notif.isRead ? 'border-gray-200' : 'border-blue-200 bg-blue-50/30'} hover:shadow-md transition-all cursor-pointer`}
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
                  }}
                >
                  <div className="flex items-start gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      notif.type === 'booking' ? 'bg-orange-100' : 
                      notif.type === 'warning' ? 'bg-yellow-100' :
                      notif.type === 'error' ? 'bg-red-100' : 'bg-blue-100'
                    }`}>
                      {notif.type === 'booking' ? (
                        <BookOnline sx={{ fontSize: 20, color: '#ea580c' }} />
                      ) : notif.type === 'warning' ? (
                        <Warning sx={{ fontSize: 20, color: '#ca8a04' }} />
                      ) : notif.type === 'error' ? (
                        <Cancel sx={{ fontSize: 20, color: '#dc2626' }} />
                      ) : (
                        <Info sx={{ fontSize: 20, color: '#2563eb' }} />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className={`font-medium ${notif.isRead ? 'text-gray-700' : 'text-gray-900'}`}>
                          {notif.title || 'Notification'}
                        </p>
                        {!notif.isRead && (
                          <Chip label="New" size="small" sx={{ height: 20, fontSize: '10px', bgcolor: '#2563eb', color: '#fff' }} />
                        )}
                      </div>
                      <p className="text-sm text-gray-500 mt-0.5">{notif.message || 'No message'}</p>
                      <div className="flex items-center gap-3 mt-2">
                        <span className="text-xs text-gray-400">
                          {notif.createdAt ? dayjs(notif.createdAt).format('MMM D, YYYY h:mm A') : ''}
                        </span>
                        <span className="text-xs text-gray-400">
                          {notif.createdAt ? dayjs(notif.createdAt).fromNow() : ''}
                        </span>
                      </div>
                    </div>
                    {!notif.isRead && (
                      <Circle sx={{ fontSize: 10, color: '#2563eb' }} />
                    )}
                  </div>
                </div>
              ))}
            
            {notifications.filter(n => notifTab === 'all' || !n.isRead).filter(n => !notifSearch || (n.title || n.message || '').toLowerCase().includes(notifSearch.toLowerCase())).length === 0 && (
              <div className="text-center py-12 text-gray-400">
                <NotificationsNone sx={{ fontSize: 48, mb: 2 }} />
                <p className="font-medium">No notifications found</p>
                <p className="text-sm">Try a different filter or search term</p>
              </div>
            )}
          </div>
        </div>
      )}
        </main>
      </div>
    </div>
  );
}