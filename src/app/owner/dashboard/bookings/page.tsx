'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useSession, signOut } from 'next-auth/react';
import { bookingAPI, setAuthToken } from '@/lib/api';
import { formatRupee } from '@/lib/formatRupee';
import { 
  CheckCircle, 
  Cancel,
  Search,
  BookOnline,
  People,
  EventAvailable,
  AccessTime,
  CalendarMonth,
  ViewList,
  Login,
  Logout,
  Close
} from '@mui/icons-material';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, IconButton } from '@mui/material';
import dayjs from 'dayjs';
import PageSkeleton from '@/components/PageSkeleton';

interface Booking {
  id: string;
  _id?: string;
  resortName: string;
  userName: string;
  checkInDate: string;
  checkOutDate: string;
  numberOfGuests: number;
  totalPrice: number;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed' | 'checked_in' | 'checked_out';
  specialRequests?: string;
}

export default function ManageBookings() {
  const { data: session } = useSession();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
  
  const [confirmDialog, setConfirmDialog] = useState<{
    open: boolean;
    title: string;
    message: string;
    action: 'checkin' | 'checkout' | null;
    bookingId: string | null;
  }>({ open: false, title: '', message: '', action: null, bookingId: null });
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => {
    const fetchBookings = async () => {
      const token = (session as any)?.accessToken;
      if (!token) return;
      setAuthToken(token);
      try {
        setLoading(true);
        const response = await bookingAPI.getAllOwner();
        const data = response.data?.data || response.data;
        setBookings(Array.isArray(data) ? data : []);
    } catch (error: any) {
        if (error?.response?.status === 401) signOut({ callbackUrl: '/login' });
      } finally {
        setLoading(false);
      }
    };

    fetchBookings();
  }, [session]);

  const handleStatusUpdate = async (id: string, status: string) => {
    try {
      setActionLoading(id);
      await bookingAPI.updateStatus(id, status);
      setBookings(prev => prev.map(b => (b.id || b._id) === id ? { ...b, status: status as any } : b));
      alert(`Booking ${status} successfully!`);
    } catch (error: any) {
      alert(error?.response?.data?.message || 'Failed to update booking status');
    } finally {
      setActionLoading(null);
    }
  };

  const handleCheckIn = async () => {
    if (!confirmDialog.bookingId) return;
    try {
      setActionLoading(confirmDialog.bookingId);
      await bookingAPI.checkIn(confirmDialog.bookingId);
      setBookings(prev => prev.map(b => (b.id || b._id) === confirmDialog.bookingId ? { ...b, status: 'checked_in' as any } : b));
      setConfirmDialog({ open: false, title: '', message: '', action: null, bookingId: null });
      alert('Guest checked in successfully!');
    } catch (error: any) {
      alert(error?.response?.data?.message || 'Failed to check in guest');
    } finally {
      setActionLoading(null);
    }
  };

  const handleCheckOut = async () => {
    if (!confirmDialog.bookingId) return;
    try {
      setActionLoading(confirmDialog.bookingId);
      await bookingAPI.checkOut(confirmDialog.bookingId);
      setBookings(prev => prev.map(b => (b.id || b._id) === confirmDialog.bookingId ? { ...b, status: 'checked_out' as any } : b));
      setConfirmDialog({ open: false, title: '', message: '', action: null, bookingId: null });
      alert('Guest checked out successfully!');
    } catch (error: any) {
      alert(error?.response?.data?.message || 'Failed to check out guest');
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

  const filteredBookings = useMemo(() => {
    return bookings.filter(b => {
      const matchesFilter = filter === 'all' || b.status === filter;
      const matchesSearch = b.userName.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            b.resortName.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesFilter && matchesSearch;
    });
  }, [bookings, filter, searchQuery]);

  const stats = useMemo(() => {
    return {
      pending: bookings.filter(b => b.status === 'pending').length,
      confirmed: bookings.filter(b => b.status === 'confirmed').length,
      revenue: bookings.filter(b => b.status === 'confirmed').reduce((acc, b) => acc + b.totalPrice, 0)
    };
  }, [bookings]);

  if (loading) return <PageSkeleton />;

  return (
    <div className="max-w-[1400px] mx-auto px-6 md:px-10 py-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
        <div>
          <h1 className="text-[36px] font-black text-[#111827] tracking-tighter">Reservations</h1>
          <p className="text-text-muted text-[16px] font-medium italic">Guest schedule and booking requests</p>
        </div>
        
        <div className="flex items-center gap-4 w-full md:w-auto">
          <div className="flex-1 md:w-80 relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted group-focus-within:text-brand-main transition-colors" sx={{ fontSize: 20 }} />
            <input 
              type="text" 
              placeholder="Search guest or resort..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3.5 bg-white border border-border-light rounded-[20px] outline-none focus:border-brand-main shadow-sm transition-all text-[14px]"
            />
          </div>
          <div className="flex bg-white border border-border-light rounded-xl overflow-hidden">
            <button 
              onClick={() => setViewMode('list')}
              className={`p-3 ${viewMode === 'list' ? 'bg-[#111827] text-white' : 'text-text-muted hover:bg-bg-offset'}`}
            >
              <ViewList sx={{ fontSize: 20 }} />
            </button>
            <button 
              onClick={() => setViewMode('calendar')}
              className={`p-3 ${viewMode === 'calendar' ? 'bg-[#111827] text-white' : 'text-text-muted hover:bg-bg-offset'}`}
            >
              <CalendarMonth sx={{ fontSize: 20 }} />
            </button>
          </div>
        </div>
      </div>

      {/* Analytics Mini-Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <div className="bg-white p-6 rounded-[24px] border border-border-light shadow-sm flex items-center gap-4">
           <div className="w-12 h-12 bg-orange-100 rounded-2xl flex items-center justify-center text-orange-600"><AccessTime /></div>
           <div><p className="text-[12px] font-black text-text-muted uppercase tracking-widest">Pending</p><h4 className="text-[24px] font-black text-[#111827] tracking-tighter">{stats.pending}</h4></div>
        </div>
        <div className="bg-white p-6 rounded-[24px] border border-border-light shadow-sm flex items-center gap-4">
           <div className="w-12 h-12 bg-emerald-100 rounded-2xl flex items-center justify-center text-emerald-600"><EventAvailable /></div>
           <div><p className="text-[12px] font-black text-text-muted uppercase tracking-widest">Confirmed</p><h4 className="text-[24px] font-black text-[#111827] tracking-tighter">{stats.confirmed}</h4></div>
        </div>
        <div className="bg-[#111827] p-6 rounded-[24px] shadow-lg flex items-center gap-4 text-white">
           <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center text-emerald-400"><CheckCircle /></div>
           <div><p className="text-[12px] font-black text-white/50 uppercase tracking-widest">Confirmed Revenue</p><h4 className="text-[24px] font-black tracking-tighter">{formatRupee(stats.revenue)}</h4></div>
        </div>
      </div>

      {/* Status Tabs */}
      <div className="flex gap-10 border-b border-border-light mb-10 overflow-x-auto whitespace-nowrap scrollbar-hide">
        {['all', 'pending', 'confirmed', 'completed', 'cancelled'].map(s => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`pb-4 px-1 text-[13px] font-black uppercase tracking-widest transition-all relative ${
              filter === s ? 'text-[#111827]' : 'text-text-muted hover:text-[#111827]'
            }`}
          >
            {s}
            {filter === s && <div className="absolute bottom-0 left-0 w-full h-1 bg-[#111827] rounded-full" />}
          </button>
        ))}
      </div>

      {viewMode === 'calendar' ? (
        <div className="bg-white border border-border-light rounded-[32px] p-8 shadow-sm">
          <div className="grid grid-cols-7 gap-2 mb-4">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
              <div key={d} className="text-center text-xs font-black text-text-muted uppercase py-2">{d}</div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-2">
            {Array.from({ length: 35 }, (_, i) => {
              const day = i - 3;
              const date = dayjs().add(day, 'day');
              const dayBookings = filteredBookings.filter(b => 
                dayjs(b.checkInDate).isSame(date, 'day') || dayjs(b.checkOutDate).isSame(date, 'day') ||
                (dayjs(b.checkInDate).isBefore(date) && dayjs(b.checkOutDate).isAfter(date))
              );
              return (
                <div key={i} className={`min-h-[100px] p-2 border rounded-lg ${date.isSame(dayjs(), 'day') ? 'bg-orange-50 border-orange-200' : 'border-border-light'}`}>
                  <p className={`text-xs font-bold ${date.isSame(dayjs(), 'day') ? 'text-orange-600' : 'text-text-muted'}`}>{date.format('D')}</p>
                  {dayBookings.slice(0, 2).map(b => (
                    <div key={b.id || b._id} className="text-[10px] bg-orange-100 text-orange-700 px-1 py-0.5 rounded mt-1 truncate">
                      {b.userName}
                    </div>
                  ))}
                  {dayBookings.length > 2 && <p className="text-[9px] text-text-muted">+{dayBookings.length - 2} more</p>}
                </div>
              );
            })}
          </div>
        </div>
      ) : filteredBookings.length > 0 ? (
        <div className="bg-white border border-border-light rounded-[32px] overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-bg-offset text-[11px] font-black text-text-muted uppercase tracking-widest">
                  <th className="px-8 py-5">Guest Information</th>
                  <th className="px-8 py-5">Stay Schedule</th>
                  <th className="px-8 py-5">Financials</th>
                  <th className="px-8 py-5 text-center">Status</th>
                  <th className="px-8 py-5 text-right">Administrative Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-light text-[14px]">
                {filteredBookings.map((booking) => (
                  <tr key={booking.id || booking._id} className="hover:bg-bg-offset/50 transition-colors group">
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-[#111827] text-white flex items-center justify-center font-black text-[14px] shadow-lg shadow-gray-200">
                          {booking.userName.charAt(0)}
                        </div>
                        <div>
                          <p className="font-bold text-text-main text-[16px]">{booking.userName}</p>
                          <p className="text-[12px] text-text-muted font-medium line-clamp-1 italic">{booking.resortName}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                       <div className="flex items-center gap-2 text-text-main font-bold">
                          <span>{dayjs(booking.checkInDate).format('MMM D')}</span>
                          <span className="text-text-muted font-medium px-2 opacity-50">to</span>
                          <span>{dayjs(booking.checkOutDate).format('MMM D, YYYY')}</span>
                       </div>
                       <p className="text-[11px] text-text-muted mt-1 font-bold italic tracking-wider flex items-center gap-1">
                          <People sx={{ fontSize: 12 }} /> {booking.numberOfGuests} Guests
                       </p>
                    </td>
                    <td className="px-8 py-6">
                       <p className="text-[18px] font-black text-[#111827] tracking-tighter">{formatRupee(booking.totalPrice)}</p>
                       <span className="text-[10px] font-black text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded tracking-tighter">SUCCESSFUL</span>
                    </td>
                    <td className="px-8 py-6 text-center">
                      <span className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest ${
                        booking.status === 'confirmed' ? 'bg-emerald-50 text-emerald-600' :
                        booking.status === 'pending' ? 'bg-blue-50 text-blue-600' :
                        booking.status === 'checked_in' ? 'bg-purple-50 text-purple-600' :
                        booking.status === 'checked_out' ? 'bg-amber-50 text-amber-600' :
                        booking.status === 'completed' ? 'bg-gray-100 text-gray-700' :
                        'bg-red-50 text-red-600'
                      }`}>
                        {booking.status === 'checked_in' ? 'Checked In' : 
                         booking.status === 'checked_out' ? 'Checked Out' : 
                         booking.status}
                      </span>
                    </td>
                    <td className="px-8 py-6 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {booking.status === 'pending' && (
                          <>
                            <button 
                              onClick={() => handleStatusUpdate((booking.id || booking._id) as string, 'confirmed')}
                              className="p-2.5 text-emerald-600 bg-emerald-50 hover:bg-emerald-100 rounded-xl transition-all shadow-sm"
                              title="Confirm Reservation"
                            >
                              <CheckCircle sx={{ fontSize: 20 }} />
                            </button>
                            <button 
                              onClick={() => handleStatusUpdate((booking.id || booking._id) as string, 'cancelled')}
                              className="p-2.5 text-red-600 bg-red-50 hover:bg-red-100 rounded-xl transition-all shadow-sm"
                              title="Reject Reservation"
                            >
                              <Cancel sx={{ fontSize: 20 }} />
                            </button>
                          </>
                        )}
                        {booking.status === 'confirmed' && (
                          <>
                            <button 
                              onClick={() => openConfirmDialog('checkin', booking)}
                              className="p-2.5 text-purple-600 bg-purple-50 hover:bg-purple-100 rounded-xl transition-all shadow-sm flex items-center gap-1"
                              title="Check In Guest"
                            >
                              <Login sx={{ fontSize: 18 }} />
                              <span className="text-[10px] font-bold">IN</span>
                            </button>
                            <button 
                              onClick={() => openConfirmDialog('checkout', booking)}
                              className="p-2.5 text-amber-600 bg-amber-50 hover:bg-amber-100 rounded-xl transition-all shadow-sm flex items-center gap-1"
                              title="Check Out Guest"
                            >
                              <Logout sx={{ fontSize: 18 }} />
                              <span className="text-[10px] font-bold">OUT</span>
                            </button>
                          </>
                        )}
                        {booking.status === 'checked_in' && (
                          <button 
                            onClick={() => openConfirmDialog('checkout', booking)}
                            className="p-2.5 text-amber-600 bg-amber-50 hover:bg-amber-100 rounded-xl transition-all shadow-sm flex items-center gap-1"
                            title="Check Out Guest"
                          >
                            <Logout sx={{ fontSize: 18 }} />
                            <span className="text-[10px] font-bold">OUT</span>
                          </button>
                        )}
                        <button 
                          onClick={() => alert(`
Guest: ${booking.userName}
Resort: ${booking.resortName}
Stay: ${dayjs(booking.checkInDate).format('LL')} - ${dayjs(booking.checkOutDate).format('LL')}
Guests: ${booking.numberOfGuests}
Special Requests: ${booking.specialRequests || 'None specified'}
                          `)}
                          className="px-4 py-2 bg-[#111827] text-white rounded-xl text-[11px] font-black uppercase hover:bg-gray-800 transition-all ml-2"
                        >
                          Details
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="py-32 text-center bg-bg-offset rounded-[40px] border-4 border-dashed border-border-light">
          <BookOnline sx={{ fontSize: 64, mb: 4 }} className="text-text-muted opacity-20" />
          <h2 className="text-[24px] font-black text-text-main mb-2 tracking-tight">No Matching Reservations</h2>
          <p className="text-text-muted max-w-sm mx-auto">Adjust your filters or search query to find specific guest records.</p>
        </div>
      )}

      <Dialog 
        open={confirmDialog.open} 
        onClose={() => setConfirmDialog({ ...confirmDialog, open: false })}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: { borderRadius: '24px', p: 2 }
        }}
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
    </div>
  );
}
