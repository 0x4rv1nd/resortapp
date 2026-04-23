'use client';

import React, { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { bookingAPI, setAuthToken } from '@/lib/api';
import { formatRupee } from '@/lib/formatRupee';
import { 
  BookOnline, 
  CalendarMonth,
  Login,
  Logout,
  Close
} from '@mui/icons-material';
import { Chip, Button, Avatar, CircularProgress, Dialog, DialogTitle, DialogContent, DialogActions, IconButton } from '@mui/material';
import dayjs from 'dayjs';
import PageSkeleton from '@/components/PageSkeleton';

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
  createdAt?: string;
}

export default function ManagerBookings() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [bookings, setBookings] = useState<ManagerBooking[]>([]);
  const [filteredBookings, setFilteredBookings] = useState<ManagerBooking[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [actionLoading, setActionLoading] = useState<string | null>(null);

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

    fetchBookings();
  }, [session, status, router]);

  useEffect(() => {
    if (statusFilter === 'all') {
      setFilteredBookings(bookings);
    } else {
      setFilteredBookings(bookings.filter(b => b.status === statusFilter));
    }
  }, [statusFilter, bookings]);

  const fetchBookings = async () => {
    try {
      const res = await bookingAPI.getAllOwner();
      setBookings(res.data?.data || res.data || []);
    } catch (err: any) {
      console.error('Failed to fetch bookings:', err);
    } finally {
      setLoading(false);
    }
  };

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
      alert(err?.response?.data?.message || 'Failed to update status');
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
      alert(err?.response?.data?.message || 'Failed to cancel booking');
    } finally {
      setActionLoading(null);
    }
  };

  const [confirmDialog, setConfirmDialog] = useState<{
    open: boolean;
    title: string;
    message: string;
    action: 'checkin' | 'checkout' | null;
    bookingId: string | null;
  }>({ open: false, title: '', message: '', action: null, bookingId: null });

  const handleCheckIn = async () => {
    if (!confirmDialog.bookingId) return;
    try {
      setActionLoading(confirmDialog.bookingId);
      const token = (session as any)?.accessToken;
      if (token) setAuthToken(token);
      
      await bookingAPI.checkIn(confirmDialog.bookingId);
      setBookings(prev => prev.map(b => (b.id || b._id) === confirmDialog.bookingId ? { ...b, status: 'checked_in' } : b));
      setConfirmDialog({ open: false, title: '', message: '', action: null, bookingId: null });
      alert('Guest checked in successfully!');
    } catch (err: any) {
      console.error('Check-in failed:', err);
      alert(err?.response?.data?.message || 'Failed to check in guest');
    } finally {
      setActionLoading(null);
    }
  };

  const handleCheckOut = async () => {
    if (!confirmDialog.bookingId) return;
    try {
      setActionLoading(confirmDialog.bookingId);
      const token = (session as any)?.accessToken;
      if (token) setAuthToken(token);
      
      await bookingAPI.checkOut(confirmDialog.bookingId);
      setBookings(prev => prev.map(b => (b.id || b._id) === confirmDialog.bookingId ? { ...b, status: 'checked_out' } : b));
      setConfirmDialog({ open: false, title: '', message: '', action: null, bookingId: null });
      alert('Guest checked out successfully!');
    } catch (err: any) {
      console.error('Check-out failed:', err);
      alert(err?.response?.data?.message || 'Failed to check out guest');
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

  if (loading) return <PageSkeleton />;

  const pendingCount = bookings.filter(b => b.status === 'pending').length;
  const confirmedCount = bookings.filter(b => b.status === 'confirmed').length;
  const cancelledCount = bookings.filter(b => b.status === 'cancelled').length;

  return (
    <div className="min-h-screen bg-[#fafafa]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-black text-[#111827]">Bookings</h1>
          <p className="text-[#737373] mt-1">Manage all bookings for your resorts</p>
        </div>

        <div className="flex flex-wrap gap-4 mb-6">
          <div className="flex gap-2">
            {['all', 'pending', 'confirmed', 'checked_in', 'checked_out', 'cancelled'].map((status) => (
              <Button
                key={status}
                variant={statusFilter === status ? 'contained' : 'outlined'}
                onClick={() => setStatusFilter(status)}
                sx={{ 
                  textTransform: 'none',
                  borderRadius: '8px',
                  bgcolor: statusFilter === status ? '#2563eb' : 'transparent',
                  color: statusFilter === status ? '#fff' : '#737373',
                  borderColor: '#e5e7eb',
                  '&:hover': {
                    bgcolor: statusFilter === status ? '#1d4ed8' : '#f3f4f6',
                    borderColor: '#e5e7eb'
                  }
                }}
              >
                {status === 'all' ? 'All' : status.replace('_', ' ').charAt(0).toUpperCase() + status.replace('_', ' ').slice(1)}
                <span className="ml-1 text-xs opacity-70">
                  ({status === 'all' ? bookings.length : 
                    status === 'pending' ? pendingCount :
                    status === 'confirmed' ? confirmedCount : 
                    status === 'cancelled' ? cancelledCount : 
                    bookings.filter(b => b.status === status).length})
                </span>
              </Button>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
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
                  {filteredBookings.map((booking) => (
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
                          label={booking.status === 'checked_in' ? 'Checked In' : 
                                 booking.status === 'checked_out' ? 'Checked Out' : 
                                 booking.status || 'Unknown'}
                          sx={{ 
                            bgcolor: booking.status === 'confirmed' ? '#dcfce7' : 
                                     booking.status === 'pending' ? '#fef3c7' : 
                                     booking.status === 'checked_in' ? '#ede9fe' :
                                     booking.status === 'checked_out' ? '#fef3c7' :
                                     booking.status === 'cancelled' ? '#fee2e2' : '#f3f4f6',
                            color: booking.status === 'confirmed' ? '#166534' : 
                                   booking.status === 'pending' ? '#92400e' : 
                                   booking.status === 'checked_in' ? '#6d28d9' :
                                   booking.status === 'checked_out' ? '#92400e' :
                                   booking.status === 'cancelled' ? '#991b1b' : '#374151',
                            textTransform: 'capitalize'
                          }}
                        />
                      </td>
                      <td className="px-6 py-4">
                        {booking.status === 'pending' && (
                          <div className="flex gap-2">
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
                          </div>
                        )}
                        {booking.status === 'confirmed' && (
                          <div className="flex gap-2">
                            <Button 
                              size="small" 
                              variant="contained"
                              sx={{ 
                                borderRadius: '6px', 
                                textTransform: 'none', 
                                bgcolor: '#7c3aed',
                                '&:hover': { bgcolor: '#6d28d9' }
                              }}
                              disabled={actionLoading === (booking.id || booking._id)}
                              onClick={() => openConfirmDialog('checkin', booking)}
                              startIcon={<Login sx={{ fontSize: 16 }} />}
                            >
                              Check In
                            </Button>
                            <Button 
                              size="small" 
                              variant="outlined"
                              color="warning"
                              disabled={actionLoading === (booking.id || booking._id)}
                              onClick={() => openConfirmDialog('checkout', booking)}
                              sx={{ borderRadius: '6px', textTransform: 'none' }}
                              startIcon={<Logout sx={{ fontSize: 16 }} />}
                            >
                              Check Out
                            </Button>
                          </div>
                        )}
                        {booking.status === 'checked_in' && (
                          <Button 
                            size="small" 
                            variant="contained"
                            color="warning"
                            disabled={actionLoading === (booking.id || booking._id)}
                            onClick={() => openConfirmDialog('checkout', booking)}
                            sx={{ borderRadius: '6px', textTransform: 'none' }}
                            startIcon={<Logout sx={{ fontSize: 16 }} />}
                          >
                            Check Out
                          </Button>
                        )}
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
        </div>
      </div>

      <Dialog 
        open={confirmDialog.open} 
        onClose={() => setConfirmDialog({ ...confirmDialog, open: false })}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle className="flex items-center justify-between">
          <span className="text-lg font-bold">{confirmDialog.title}</span>
          <IconButton onClick={() => setConfirmDialog({ ...confirmDialog, open: false })} size="small">
            <Close />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          <p className="text-[#737373]">{confirmDialog.message}</p>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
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