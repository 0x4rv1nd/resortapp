'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useSession, signOut } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { managerAPI, bookingAPI, setAuthToken } from '@/lib/api';
import { formatRupee } from '@/lib/formatRupee';
import { getPlaceholderImage } from '@/lib/images';
import { 
  HomeWork, 
  BookOnline, 
  CheckCircle,
  Pending,
  CalendarMonth,
  AttachMoney,
  Edit,
  Login as LoginIcon,
  Logout as LogoutIcon,
  Search,
  FilterList,
  Visibility,
  Close,
  Email,
  Phone,
  Person,
  DateRange,
  Hotel as HotelIcon,
  Receipt
} from '@mui/icons-material';
import { Chip, Button, Tabs, Tab, Box, Avatar, CircularProgress, Dialog, DialogTitle, DialogContent, DialogActions, TextField, MenuItem, IconButton, Badge } from '@mui/material';
import Link from 'next/link';
import Image from 'next/image';
import PageSkeleton from '@/components/PageSkeleton';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(relativeTime);

interface ManagerResort {
  id: string;
  _id?: string;
  name: string;
  location: string;
  image?: string;
  images?: string[];
  pricePerNight: number;
  verified?: boolean;
  status?: string;
}

interface ManagerBooking {
  id: string;
  _id?: string;
  resortName: string;
  resortId: string;
  userName: string;
  userEmail: string;
  userPhone?: string;
  checkInDate: string;
  checkOutDate: string;
  totalPrice: number;
  status: string;
  numberOfGuests?: number;
  specialRequests?: string;
}

export default function ManagerDashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [resorts, setResorts] = useState<ManagerResort[]>([]);
  const [bookings, setBookings] = useState<ManagerBooking[]>([]);
  const [activeTab, setActiveTab] = useState(0);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [viewAsManagerId, setViewAsManagerId] = useState<string | null>(null);
  
  // NEW: Search and filters
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [dateRange, setDateRange] = useState<{ start: string; end: string }>({ start: '', end: '' });
  
  // NEW: Booking details modal
  const [selectedBooking, setSelectedBooking] = useState<ManagerBooking | null>(null);
  const [showBookingModal, setShowBookingModal] = useState(false);
  
  // NEW: Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const fetchData = useCallback(async (managerId?: string) => {
    try {
      setLoading(true);
      const token = (session as any)?.accessToken;
      if (token) setAuthToken(token);
      
      const [resortsRes, bookingsRes] = await Promise.all([
        managerAPI.getMyResorts(managerId || undefined),
        bookingAPI.getAllOwner(managerId || undefined)
      ]);
      
      const fetchedResorts = resortsRes.data?.data || resortsRes.data || [];
      const fetchedBookings = bookingsRes.data?.data || bookingsRes.data || [];
      
      setResorts(Array.isArray(fetchedResorts) ? fetchedResorts : []);
      setBookings(Array.isArray(fetchedBookings) ? fetchedBookings : []);
    } catch (err: any) {
      console.error('Failed to fetch manager data:', err);
      if (err?.response?.status === 401) {
        signOut({ callbackUrl: '/login' });
      }
    } finally {
      setLoading(false);
    }
  }, [session]);

  useEffect(() => {
    if (status === 'loading') return;

    const searchParams = new URLSearchParams(window?.location?.search || '');
    const viewAs = searchParams.get('viewAs');

    if (viewAs) {
      setViewAsManagerId(viewAs);
      fetchData(viewAs);
    } else {
      setViewAsManagerId(null);
      fetchData();
    }

    if (status !== 'authenticated') {
      router.push('/login');
      return;
    }
    
    const role = (session?.user as any)?.role;
    if (role !== 'resort_manager' && role !== 'resort_owner' && !viewAs) {
      router.push('/');
      return;
    }

    if (role === 'resort_owner' && viewAs) {
      console.log('Owner viewing as manager:', viewAs);
    }

    const token = (session as any)?.accessToken;
    if (!token) return;
    setAuthToken(token);
  }, [status, session, router, fetchData]);

  const handleStatusUpdate = async (bookingId: string, newStatus: string) => {
    try {
      setActionLoading(bookingId);
      const token = (session as any)?.accessToken;
      if (token) setAuthToken(token);
      
      await bookingAPI.updateStatus(bookingId, newStatus);
      
      setBookings(prev => prev.map(b => 
        (b.id || b._id) === bookingId ? { ...b, status: newStatus } : b
      ));
      
      alert(`Booking ${newStatus} successfully!`);
    } catch (err: any) {
      console.error('Status update failed:', err);
      const errorMsg = err?.response?.data?.message || `Failed to ${newStatus} booking`;
      alert(errorMsg);
    } finally {
      setActionLoading(null);
    }
  };

  const handleCancelBooking = async (bookingId: string) => {
    if (!confirm('Are you sure you want to cancel this booking?')) return;
    
    try {
      setActionLoading(bookingId);
      const token = (session as any)?.accessToken;
      if (token) setAuthToken(token);
      
      await bookingAPI.cancel(bookingId);
      
      setBookings(prev => prev.map(b => 
        (b.id || b._id) === bookingId ? { ...b, status: 'cancelled' } : b
      ));
      
      alert('Booking cancelled successfully!');
    } catch (err: any) {
      console.error('Cancel booking failed:', err);
      const errorMsg = err?.response?.data?.message || 'Failed to cancel booking';
      alert(errorMsg);
    } finally {
      setActionLoading(null);
    }
  };

  const handleCheckIn = async (bookingId: string) => {
    try {
      setActionLoading(bookingId);
      const token = (session as any)?.accessToken;
      if (token) setAuthToken(token);
      
      await bookingAPI.checkIn(bookingId);
      
      setBookings(prev => prev.map(b => 
        (b.id || b._id) === bookingId ? { ...b, status: 'checked_in' } : b
      ));
      
      alert('Guest checked in successfully!');
    } catch (err: any) {
      console.error('Check-in failed:', err);
      const errorMsg = err?.response?.data?.message || 'Failed to check in guest';
      alert(errorMsg);
    } finally {
      setActionLoading(null);
    }
  };

  const handleCheckOut = async (bookingId: string) => {
    try {
      setActionLoading(bookingId);
      const token = (session as any)?.accessToken;
      if (token) setAuthToken(token);
      
      await bookingAPI.checkOut(bookingId);
      
      setBookings(prev => prev.map(b => 
        (b.id || b._id) === bookingId ? { ...b, status: 'checked_out' } : b
      ));
      
      alert('Guest checked out successfully!');
    } catch (err: any) {
      console.error('Check-out failed:', err);
      const errorMsg = err?.response?.data?.message || 'Failed to check out guest';
      alert(errorMsg);
    } finally {
      setActionLoading(null);
    }
  };

  const pendingBookings = bookings.filter(b => b.status === 'pending');
  const confirmedBookings = bookings.filter(b => b.status === 'confirmed');
  const checkedInBookings = bookings.filter(b => b.status === 'checked_in');
  const totalRevenue = bookings.reduce((sum, b) => sum + (b.totalPrice || 0), 0);
  
  // NEW: Filtered bookings
  const filteredBookings = bookings.filter(b => {
    const matchesSearch = !searchTerm || 
      (b.userName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (b.userEmail || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (b.resortName || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || b.status === statusFilter;
    const matchesDate = (!dateRange.start || dayjs(b.checkInDate).isAfter(dayjs(dateRange.start))) &&
      (!dateRange.end || dayjs(b.checkInDate).isBefore(dayjs(dateRange.end).add(1, 'day')));
    return matchesSearch && matchesStatus && matchesDate;
  });
  
  // NEW: Paginated bookings
  const totalPages = Math.ceil(filteredBookings.length / itemsPerPage);
  const paginatedBookings = filteredBookings.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
  
  // Reset page when filters change
  useEffect(() => { setCurrentPage(1); }, [searchTerm, statusFilter, dateRange]);

  if (loading) return <PageSkeleton />;

  const managerName = session?.user?.name || 'Manager';

  return (
    <div className="min-h-screen bg-[#fafafa]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-black text-[#111827]">Manager Dashboard</h1>
          <p className="text-[#737373] mt-1">Welcome back, {managerName}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div 
            className="bg-white rounded-2xl border border-gray-200 p-6 cursor-pointer hover:shadow-lg transition-all"
            onClick={() => setActiveTab(0)}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[#737373]">Total Resorts</p>
                <p className="text-3xl font-black text-[#111827] mt-1">{resorts.length}</p>
              </div>
              <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center">
                <HomeWork sx={{ fontSize: 24, color: '#2563eb' }} />
              </div>
            </div>
          </div>
          
          <div 
            className="bg-white rounded-2xl border border-gray-200 p-6 cursor-pointer hover:shadow-lg transition-all"
            onClick={() => setActiveTab(1)}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[#737373]">Pending Bookings</p>
                <p className="text-3xl font-black text-[#111827] mt-1">{pendingBookings.length}</p>
              </div>
              <div className="w-12 h-12 bg-yellow-50 rounded-xl flex items-center justify-center">
                <Pending sx={{ fontSize: 24, color: '#f59e0b' }} />
              </div>
            </div>
          </div>

          <div 
            className="bg-white rounded-2xl border border-gray-200 p-6 cursor-pointer hover:shadow-lg transition-all"
            onClick={() => setActiveTab(1)}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[#737373]">Confirmed</p>
                <p className="text-3xl font-black text-[#111827] mt-1">{confirmedBookings.length}</p>
              </div>
              <div className="w-12 h-12 bg-green-50 rounded-xl flex items-center justify-center">
                <CheckCircle sx={{ fontSize: 24, color: '#10b981' }} />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[#737373]">Total Revenue</p>
                <p className="text-3xl font-black text-[#111827] mt-1">{formatRupee(totalRevenue)}</p>
              </div>
              <div className="w-12 h-12 bg-purple-50 rounded-xl flex items-center justify-center">
                <AttachMoney sx={{ fontSize: 24, color: '#9333ea' }} />
              </div>
            </div>
          </div>
        </div>

        <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 4 }}>
          <Tabs value={activeTab} onChange={(_, v) => setActiveTab(v)}>
            <Tab label="My Resorts" />
            <Tab label={`Bookings (${bookings.length})`} />
            <Tab label="Overview" />
          </Tabs>
        </Box>

        {activeTab === 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {resorts.length > 0 ? resorts.map((resort) => {
              const id = resort.id || resort._id;
              const resortBookings = bookings.filter(b => b.resortId === id);
              const pending = resortBookings.filter(b => b.status === 'pending').length;
              const confirmed = resortBookings.filter(b => b.status === 'confirmed').length;
              
              return (
                <div key={id} className="bg-white rounded-2xl border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow">
                  <div className="relative h-48 overflow-hidden">
                    <Image 
                      src={resort.images?.[0] || resort.image || getPlaceholderImage()}
                      alt={resort.name}
                      fill
                      className="object-cover"
                    />
                    <div className="absolute top-3 left-3">
                      <Chip 
                        size="small"
                        icon={resort.status === 'approved' ? <CheckCircle sx={{ fontSize: 14 }} /> : <Pending sx={{ fontSize: 14 }} />}
                        label={resort.status === 'approved' ? 'Verified' : 'Pending'}
                        sx={{ 
                          bgcolor: resort.status === 'approved' ? 'rgba(16, 185, 129, 0.9)' : 'rgba(245, 158, 11, 0.9)',
                          color: '#fff',
                          '& .MuiChip-icon': { color: '#fff' }
                        }}
                      />
                    </div>
                  </div>
                  <div className="p-5">
                    <h3 className="text-lg font-bold text-[#111827] truncate">{resort.name}</h3>
                    <p className="text-sm text-[#737373] mt-1">{resort.location}</p>
                    <div className="flex items-center gap-2 mt-3 text-xs text-[#737373]">
                      <span className="bg-yellow-50 text-yellow-700 px-2 py-1 rounded">{pending} pending</span>
                      <span className="bg-green-50 text-green-700 px-2 py-1 rounded">{confirmed} confirmed</span>
                    </div>
                    <div className="flex items-center justify-between mt-4">
                      <div>
                        <span className="text-xl font-black text-[#111827]">{formatRupee(resort.pricePerNight)}</span>
                        <span className="text-xs text-[#737373]"> /night</span>
                      </div>
                      <div className="flex gap-2">
                        <Link href={`/resorts/${id}`}>
                          <Button size="small" variant="outlined" sx={{ borderRadius: '8px', textTransform: 'none' }}>
                            View
                          </Button>
                        </Link>
                        <Link href={`/owner/dashboard/resorts/edit/${id}`}>
                          <Button 
                            size="small" 
                            variant="contained" 
                            startIcon={<Edit />}
                            sx={{ borderRadius: '8px', textTransform: 'none', bgcolor: '#2563eb', '&:hover': { bgcolor: '#1d4ed8' } }}
                          >
                            Edit
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              );
            }) : (
              <div className="col-span-full text-center py-12 bg-white rounded-2xl border border-gray-200">
                <HomeWork sx={{ fontSize: 48, color: '#d1d5db', mb: 2 }} />
                <p className="text-[#737373]">No resorts assigned to you yet</p>
                <p className="text-sm text-[#9ca3af] mt-1">Contact your resort owner to get access</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 1 && (
          <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
            {/* NEW: Search and Filters */}
            <div className="p-4 border-b border-gray-100 flex flex-wrap gap-3 items-center">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" sx={{ fontSize: 20 }} />
                <input
                  type="text"
                  placeholder="Search by guest, email, or resort..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-gray-50 rounded-lg border border-gray-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none text-sm"
                />
              </div>
              <TextField
                select
                size="small"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                sx={{ minWidth: 140 }}
                InputProps={{ sx: { fontSize: '14px' } }}
              >
                <MenuItem value="all">All Status</MenuItem>
                <MenuItem value="pending">Pending</MenuItem>
                <MenuItem value="confirmed">Confirmed</MenuItem>
                <MenuItem value="checked_in">Checked In</MenuItem>
                <MenuItem value="checked_out">Checked Out</MenuItem>
                <MenuItem value="completed">Completed</MenuItem>
                <MenuItem value="cancelled">Cancelled</MenuItem>
              </TextField>
              <TextField
                type="date"
                size="small"
                label="From"
                value={dateRange.start}
                onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
                InputLabelProps={{ shrink: true }}
                sx={{ minWidth: 140 }}
              />
              <TextField
                type="date"
                size="small"
                label="To"
                value={dateRange.end}
                onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))}
                InputLabelProps={{ shrink: true }}
                sx={{ minWidth: 140 }}
              />
              {(searchTerm || statusFilter !== 'all' || dateRange.start || dateRange.end) && (
                <Button
                  size="small"
                  onClick={() => { setSearchTerm(''); setStatusFilter('all'); setDateRange({ start: '', end: '' }); }}
                  startIcon={<Close sx={{ fontSize: 16 }} />}
                >
                  Clear
                </Button>
              )}
            </div>
            
            {filteredBookings.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-medium text-[#737373] uppercase">Guest</th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-[#737373] uppercase">Resort</th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-[#737373] uppercase">Dates</th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-[#737373] uppercase">Amount</th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-[#737373] uppercase">Status</th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-[#737373] uppercase">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {paginatedBookings.map((booking) => (
                      <tr key={booking.id || booking._id} className="hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <Avatar sx={{ width: 36, height: 36, bgcolor: '#e5e7eb', fontSize: 14 }}>
                              {booking.userName?.charAt(0) || 'G'}
                            </Avatar>
                            <div>
                              <p className="font-medium text-[#111827]">{booking.userName || 'Guest'}</p>
                              <p className="text-xs text-[#737373]">{booking.userEmail}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-[#111827]">{booking.resortName}</td>
                        <td className="px-6 py-4 text-[#111827]">
                          <div className="flex items-center gap-1 text-sm">
                            <CalendarMonth sx={{ fontSize: 14, color: '#737373' }} />
                            {booking.checkInDate ? dayjs(booking.checkInDate).format('MMM D') : '-'} - {booking.checkOutDate ? dayjs(booking.checkOutDate).format('MMM D') : ''}
                          </div>
                        </td>
                        <td className="px-6 py-4 font-medium text-[#111827]">{formatRupee(booking.totalPrice)}</td>
                        <td className="px-6 py-4">
                          <Chip 
                            size="small"
                            label={booking.status || 'Unknown'}
                            sx={{ 
                              bgcolor: booking.status === 'confirmed' ? '#dcfce7' : 
                                       booking.status === 'pending' ? '#fef3c7' : 
                                       booking.status === 'cancelled' ? '#fee2e2' : '#f3f4f6',
                              color: booking.status === 'confirmed' ? '#166534' : 
                                     booking.status === 'pending' ? '#92400e' : 
                                     booking.status === 'cancelled' ? '#991b1b' : '#374151',
                              textTransform: 'capitalize'
                            }}
                          />
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex gap-2 items-center">
                            <IconButton size="small" onClick={() => { setSelectedBooking(booking); setShowBookingModal(true); }} title="View Details">
                              <Visibility sx={{ fontSize: 18, color: '#6b7280' }} />
                            </IconButton>
                            {booking.status === 'pending' && (
                            <>
                              <Button 
                                size="small" 
                                variant="contained" 
                                color="success"
                                disabled={actionLoading === (booking.id || booking._id)}
                                onClick={() => handleStatusUpdate(booking.id || booking._id!, 'confirmed')}
                                sx={{ borderRadius: '6px', textTransform: 'none', minWidth: 70 }}
                              >
                                {actionLoading === (booking.id || booking._id) ? <CircularProgress size={16} /> : 'Accept'}
                              </Button>
                              <Button 
                                size="small" 
                                variant="outlined" 
                                color="error"
                                disabled={actionLoading === (booking.id || booking._id)}
                                onClick={() => handleCancelBooking(booking.id || booking._id!)}
                                sx={{ borderRadius: '6px', textTransform: 'none', minWidth: 70 }}
                              >
                                Reject
                              </Button>
                            </>
                          )}
                          {booking.status === 'confirmed' && (
                            <div className="flex gap-2">
                              <Button 
                                size="small" 
                                variant="contained" 
                                color="primary"
                                disabled={actionLoading === (booking.id || booking._id)}
                                onClick={() => handleCheckIn(booking.id || booking._id!)}
                                startIcon={<LoginIcon sx={{ fontSize: 14 }} />}
                                sx={{ borderRadius: '6px', textTransform: 'none', minWidth: 80 }}
                              >
                                {actionLoading === (booking.id || booking._id) ? <CircularProgress size={14} /> : 'Check In'}
                              </Button>
                              <Button 
                                size="small" 
                                variant="outlined" 
                                color="error"
                                disabled={actionLoading === (booking.id || booking._id)}
                                onClick={() => handleCancelBooking(booking.id || booking._id!)}
                                sx={{ borderRadius: '6px', textTransform: 'none', minWidth: 70 }}
                              >
                                Cancel
                              </Button>
                            </div>
                          )}
                          {booking.status === 'checked_in' && (
                            <Button 
                              size="small" 
                              variant="contained" 
                              color="warning"
                              disabled={actionLoading === (booking.id || booking._id)}
                              onClick={() => handleCheckOut(booking.id || booking._id!)}
                              startIcon={<LogoutIcon sx={{ fontSize: 14 }} />}
                              sx={{ borderRadius: '6px', textTransform: 'none', minWidth: 90, bgcolor: '#d97706', '&:hover': { bgcolor: '#b45309' } }}
                            >
                              {actionLoading === (booking.id || booking._id) ? <CircularProgress size={14} /> : 'Check Out'}
                            </Button>
                          )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-12">
                <BookOnline sx={{ fontSize: 48, color: '#d1d5db', mb: 2 }} />
                <p className="text-[#737373]">No bookings found</p>
              </div>
            )}
            
            {/* NEW: Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100 bg-gray-50">
                <p className="text-sm text-[#737373]">
                  Showing {(currentPage - 1) * itemsPerPage + 1} to {Math.min(currentPage * itemsPerPage, filteredBookings.length)} of {filteredBookings.length}
                </p>
                <div className="flex gap-2">
                  <Button
                    size="small"
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    sx={{ borderRadius: '6px', textTransform: 'none' }}
                  >
                    Previous
                  </Button>
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    let page = i + 1;
                    if (totalPages > 5) {
                      if (currentPage > 3) page = currentPage - 2 + i;
                      if (currentPage > totalPages - 2) page = totalPages - 4 + i;
                    }
                    return (
                      <Button
                        key={page}
                        size="small"
                        variant={currentPage === page ? 'contained' : 'outlined'}
                        onClick={() => setCurrentPage(page)}
                        sx={{ minWidth: 36, borderRadius: '6px', textTransform: 'none' }}
                      >
                        {page}
                      </Button>
                    );
                  })}
                  <Button
                    size="small"
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    sx={{ borderRadius: '6px', textTransform: 'none' }}
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 2 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-[#111827] mb-4">Quick Stats</h3>
              <div className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-[#737373]">Total Resorts</span>
                  <span className="font-medium text-[#111827]">{resorts.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#737373]">Total Bookings</span>
                  <span className="font-medium text-[#111827]">{bookings.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#737373]">Pending</span>
                  <span className="font-medium text-yellow-600">{pendingBookings.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#737373]">Confirmed</span>
                  <span className="font-medium text-green-600">{confirmedBookings.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#737373]">Total Revenue</span>
                  <span className="font-medium text-[#111827]">{formatRupee(totalRevenue)}</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-[#111827] mb-4">Recent Activity</h3>
              <div className="space-y-4">
                {bookings.slice(0, 5).map((booking) => (
                  <div key={booking.id || booking._id} className="flex items-center gap-3">
                    <div className={`w-2 h-2 rounded-full ${
                      booking.status === 'confirmed' ? 'bg-green-500' : 
                      booking.status === 'pending' ? 'bg-yellow-500' : 
                      'bg-gray-300'
                    }`} />
                    <div className="flex-1">
                      <p className="text-sm text-[#111827]">{booking.userName || 'Guest'} - {booking.resortName}</p>
                      <p className="text-xs text-[#737373]">
                        {booking.checkInDate ? dayjs(booking.checkInDate).format('MMM D, YYYY') : ''}
                      </p>
                    </div>
                    <span className="text-sm font-medium text-[#111827]">{formatRupee(booking.totalPrice)}</span>
                  </div>
                ))}
                {bookings.length === 0 && (
                  <p className="text-sm text-[#737373]">No recent activity</p>
                )}
              </div>
            </div>
          </div>
        )}
        
        {/* NEW: Booking Details Modal */}
        <Dialog open={showBookingModal} onClose={() => setShowBookingModal(false)} maxWidth="sm" fullWidth PaperProps={{ style: { borderRadius: '16px' } }}>
          <DialogTitle className="flex items-center justify-between font-bold text-lg">
            Booking Details
            <IconButton size="small" onClick={() => setShowBookingModal(false)}>
              <Close />
            </IconButton>
          </DialogTitle>
          <DialogContent dividers>
            {selectedBooking && (
              <div className="space-y-4">
                <div className="flex items-center gap-3 pb-4 border-b">
                  <Avatar sx={{ width: 48, height: 48, bgcolor: '#2563eb' }}>
                    {selectedBooking.userName?.charAt(0) || 'G'}
                  </Avatar>
                  <div>
                    <p className="font-semibold text-lg">{selectedBooking.userName || 'Guest'}</p>
                    <p className="text-sm text-gray-500">{selectedBooking.status}</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center gap-2 text-sm">
                    <Email sx={{ fontSize: 18, color: '#6b7280' }} />
                    <span>{selectedBooking.userEmail || 'N/A'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Phone sx={{ fontSize: 18, color: '#6b7280' }} />
                    <span>{selectedBooking.userPhone || 'N/A'}</span>
                  </div>
                </div>
                
                <div className="flex items-center gap-2 text-sm">
                  <HotelIcon sx={{ fontSize: 18, color: '#6b7280' }} />
                  <span className="font-medium">{selectedBooking.resortName}</span>
                </div>
                
                <div className="flex items-center gap-2 text-sm">
                  <Person sx={{ fontSize: 18, color: '#6b7280' }} />
                  <span>{selectedBooking.numberOfGuests || 1} Guest(s)</span>
                </div>
                
                <div className="flex items-center gap-2 text-sm">
                  <DateRange sx={{ fontSize: 18, color: '#6b7280' }} />
                  <span>{dayjs(selectedBooking.checkInDate).format('MMM D, YYYY')} - {dayjs(selectedBooking.checkOutDate).format('MMM D, YYYY')}</span>
                  <span className="text-xs text-gray-400">({dayjs(selectedBooking.checkOutDate).diff(dayjs(selectedBooking.checkInDate), 'day')} nights)</span>
                </div>
                
                <div className="flex items-center gap-2 text-sm">
                  <Receipt sx={{ fontSize: 18, color: '#6b7280' }} />
                  <span className="font-bold text-lg">{formatRupee(selectedBooking.totalPrice)}</span>
                </div>
                
                {selectedBooking.specialRequests && (
                  <div className="bg-yellow-50 p-3 rounded-lg">
                    <p className="text-xs font-medium text-yellow-800 mb-1">Special Requests:</p>
                    <p className="text-sm text-yellow-700">{selectedBooking.specialRequests}</p>
                  </div>
                )}
                
                <div className="text-xs text-gray-400">
                  Booking ID: {(selectedBooking.id || selectedBooking._id || '').slice(-12).toUpperCase()}
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}