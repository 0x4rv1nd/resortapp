'use client';

import React, { useState, useEffect } from 'react';
import { 
  Search, 
  NotificationsNone, 
  MailOutline,
  KeyboardArrowDown,
  CalendarMonth,
  Close
} from '@mui/icons-material';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import { useSession, signOut } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { notificationAPI, setAuthToken } from '@/lib/api';

dayjs.extend(relativeTime);

export default function DashboardHeader() {
  const currentDate = dayjs().format('dddd, DD MMMM YYYY');
  const { data: session } = useSession();
  const router = useRouter();
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchNotifications = async () => {
    const token = (session as any)?.accessToken;
    if (!token) return;
    setAuthToken(token);
    try {
      setLoading(true);
      const res = await notificationAPI.getAll();
      setNotifications(Array.isArray(res.data?.data) ? res.data.data : []);
    } catch (err: any) {
      console.error('Failed to fetch notifications:', err);
      if (err?.response?.status === 401) {
        signOut({ callbackUrl: '/login' });
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (session?.accessToken) {
      fetchNotifications();
      const interval = setInterval(fetchNotifications, 30000);
      return () => clearInterval(interval);
    }
  }, [session]);

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleMarkAsRead = async (id: string) => {
    try {
      const token = (session as any)?.accessToken;
      if (token) setAuthToken(token);
      
      await notificationAPI.markAsRead(id);
      setNotifications(prev => prev.map(n => n._id === id ? { ...n, read: true } : n));
    } catch (err: any) {
      console.error('Failed to mark as read:', err);
      alert(err?.response?.data?.message || 'Failed to mark notification as read');
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      const token = (session as any)?.accessToken;
      if (token) setAuthToken(token);
      
      await notificationAPI.markAllAsRead();
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    } catch (err: any) {
      console.error('Failed to mark all as read:', err);
      alert(err?.response?.data?.message || 'Failed to mark all notifications as read');
    }
  };

  return (
    <header className="h-20 bg-[#F9FAFB] flex items-center justify-between px-4 md:px-8 sticky top-0 z-30">
      <div className="flex-1 max-w-md">
        <div className="relative group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted group-focus-within:text-orange-500 transition-colors" sx={{ fontSize: 20 }} />
          <input 
            type="text" 
            placeholder="Search Anything"
            className="w-full bg-white border border-border-light rounded-2xl py-2.5 pl-10 pr-4 text-[14px] focus:outline-none focus:border-orange-500/50 shadow-sm transition-all"
          />
        </div>
      </div>

      <div className="flex items-center gap-4 md:gap-6">
        <div className="hidden md:flex items-center gap-2 text-text-muted font-medium bg-white px-3 py-2 rounded-xl border border-border-light shadow-sm">
           <CalendarMonth sx={{ fontSize: 18 }} />
           <span className="text-[13px]">{currentDate}</span>
           <KeyboardArrowDown sx={{ fontSize: 16 }} />
        </div>

        <div className="flex items-center gap-1">
           <button 
             onClick={() => router.push('/messages')}
             className="p-2.5 text-text-muted hover:bg-white hover:text-text-main hover:shadow-sm rounded-xl transition-all"
           >
              <MailOutline sx={{ fontSize: 20 }} />
           </button>
           <div className="relative">
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className="p-2.5 text-text-muted hover:bg-white hover:text-text-main hover:shadow-sm rounded-xl transition-all relative"
              >
                 <NotificationsNone sx={{ fontSize: 20 }} />
                 {unreadCount > 0 && (
                   <div className="absolute top-2.5 right-2.5 w-4 h-4 bg-orange-500 rounded-full border-2 border-[#F9FAFB] flex items-center justify-center">
                     <span className="text-[8px] text-white font-bold">{unreadCount > 9 ? '9+' : unreadCount}</span>
                   </div>
                 )}
              </button>
              {showNotifications && (
                <div className="absolute right-0 top-12 w-96 bg-white rounded-2xl shadow-xl border border-border-light overflow-hidden z-50 max-h-[500px]">
                  <div className="p-4 border-b border-border-light flex justify-between items-center">
                    <span className="font-bold text-text-main">Notifications</span>
                    <div className="flex gap-2">
                      {unreadCount > 0 && (
                        <button onClick={handleMarkAllAsRead} className="text-xs text-orange-600 hover:underline">Mark all read</button>
                      )}
                      <button onClick={() => setShowNotifications(false)}><Close sx={{ fontSize: 18 }} /></button>
                    </div>
                  </div>
                  <div className="max-h-96 overflow-y-auto">
                    {loading ? (
                      <div className="p-8 text-center text-text-muted">Loading...</div>
                    ) : notifications.length > 0 ? (
                      notifications.map(n => (
                        <div 
                          key={n._id} 
                          onClick={() => { handleMarkAsRead(n._id); setShowNotifications(false); }}
                          className={`p-4 border-b border-border-light hover:bg-bg-offset cursor-pointer ${!n.read ? 'bg-orange-50' : ''}`}
                        >
                          <div className="flex items-start gap-3">
                            <div className={`w-2 h-2 mt-2 rounded-full ${!n.read ? 'bg-orange-500' : 'bg-gray-300'}`} />
                            <div className="flex-1">
                              <p className="font-bold text-sm text-text-main">{n.title}</p>
                              <p className="text-xs text-text-muted">{n.message}</p>
                              <p className="text-[10px] text-text-muted mt-1">{dayjs(n.createdAt).fromNow()}</p>
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="p-8 text-center text-text-muted">No notifications</div>
                    )}
                  </div>
                  <div className="p-3 text-center border-t border-border-light">
                    <button onClick={() => { setShowNotifications(false); router.push('/notifications'); }} className="text-xs font-bold text-orange-600 hover:underline">
                      View All Notifications
                    </button>
                  </div>
                </div>
              )}
           </div>
        </div>
      </div>
    </header>
  );
}