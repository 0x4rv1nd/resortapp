'use client';

import React, { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { notificationAPI, setAuthToken } from '@/lib/api';
import { useRouter } from 'next/navigation';
import { NotificationsNone, CheckCircle, EventAvailable, Cancel, Message, Info, BookOnline } from '@mui/icons-material';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import PageSkeleton from '@/components/PageSkeleton';

dayjs.extend(relativeTime);

export default function NotificationsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === 'loading') return;
    
    if (status !== 'authenticated') {
      router.push('/login');
      return;
    }

    const fetchNotifications = async () => {
      const token = (session as any)?.accessToken;
      if (!token) return;
      setAuthToken(token);
      try {
        setLoading(true);
        const res = await notificationAPI.getAll();
        setNotifications(Array.isArray(res.data?.data) ? res.data.data : []);
      } catch (err) {
        console.error('Failed to fetch notifications:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchNotifications();
  }, [session, status, router]);

  const handleNotificationClick = async (notification: any) => {
    try {
      const token = (session as any)?.accessToken;
      if (token) setAuthToken(token);
      
      if (!notification.read) {
        await notificationAPI.markAsRead(notification._id);
        setNotifications(prev => prev.map(n => n._id === notification._id ? { ...n, read: true } : n));
      }
      
      const role = (session?.user as any)?.role;
      
      if (notification.type === 'booking_created' || notification.type === 'booking_status') {
        if (role === 'resort_owner') {
          router.push('/owner/dashboard/bookings');
        } else if (role === 'resort_manager') {
          router.push('/manager/dashboard/bookings');
        } else {
          router.push('/bookings');
        }
      } else if (notification.data?.bookingId) {
        const bookingId = notification.data.bookingId;
        if (role === 'resort_owner') {
          router.push(`/owner/dashboard/bookings?highlight=${bookingId}`);
        } else if (role === 'resort_manager') {
          router.push(`/manager/dashboard/bookings?highlight=${bookingId}`);
        } else {
          router.push(`/bookings/${bookingId}`);
        }
      }
    } catch (err) {
      console.error('Failed to handle notification click:', err);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      const token = (session as any)?.accessToken;
      if (token) setAuthToken(token);
      
      await notificationAPI.markAllAsRead();
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    } catch (err) {
      console.error('Failed to mark all as read:', err);
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'booking_created':
        return <BookOnline className="text-green-600" />;
      case 'booking_confirmed':
        return <CheckCircle className="text-emerald-600" />;
      case 'booking_cancelled':
        return <Cancel className="text-red-600" />;
      case 'check_in':
        return <EventAvailable className="text-purple-600" />;
      case 'check_out':
        return <EventAvailable className="text-blue-600" />;
      case 'booking_status':
        return <Info className="text-blue-600" />;
      case 'message':
        return <Message className="text-purple-600" />;
      default:
        return <NotificationsNone className="text-gray-600" />;
    }
  };

  const getBookingId = (notification: any) => {
    if (notification.data?.bookingId) {
      const id = notification.data.bookingId;
      return id.length > 8 ? `#BK${id.slice(-6).toUpperCase()}` : `#BK${id.toUpperCase()}`;
    }
    return null;
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  if (loading) return <PageSkeleton />;

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-[32px] font-black text-text-main">Notifications</h1>
          {unreadCount > 0 && (
            <p className="text-sm text-orange-600 font-medium">{unreadCount} unread</p>
          )}
        </div>
        {unreadCount > 0 && (
          <button 
            onClick={handleMarkAllAsRead}
            className="px-4 py-2 bg-orange-500 text-white rounded-xl text-sm font-bold hover:bg-orange-600 transition-colors"
          >
            Mark All as Read
          </button>
        )}
      </div>

      {notifications.length > 0 ? (
        <div className="space-y-4">
          {notifications.map(n => {
            const bookingId = getBookingId(n);
            return (
              <div 
                key={n._id}
                onClick={() => handleNotificationClick(n)}
                className={`p-6 rounded-2xl border cursor-pointer transition-all hover:shadow-md ${
                  n.read ? 'bg-white border-border-light' : 'bg-orange-50 border-orange-200'
                }`}
              >
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-bg-offset flex items-center justify-center shrink-0">
                    {getIcon(n.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start">
                      <p className={`font-bold text-lg ${n.read ? 'text-text-main' : 'text-orange-700'}`}>{n.title}</p>
                      {!n.read && <div className="w-3 h-3 bg-orange-500 rounded-full shrink-0" />}
                    </div>
                    <p className="text-text-muted mt-1">{n.message}</p>
                    
                    <div className="mt-3 flex flex-wrap gap-2">
                      {bookingId && (
                        <span className="text-xs font-bold bg-orange-100 text-orange-700 px-2 py-1 rounded-lg">
                          {bookingId}
                        </span>
                      )}
                      {n.data?.resortName && (
                        <span className="text-xs font-medium bg-blue-100 text-blue-700 px-2 py-1 rounded-lg">
                          {n.data.resortName}
                        </span>
                      )}
                    </div>
                    
                    <p className="text-xs text-text-muted mt-3">{dayjs(n.createdAt).fromNow()}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-20 bg-bg-offset rounded-2xl">
          <NotificationsNone sx={{ fontSize: 64, color: 'text.muted', opacity: 0.3 }} />
          <p className="text-text-muted mt-4">No notifications yet</p>
        </div>
      )}
    </div>
  );
}
