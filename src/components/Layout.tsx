'use client';

import React, { ReactNode, useEffect } from 'react';
import MobileBottomNav from './MobileBottomNav';
import { usePathname, useRouter } from 'next/navigation';
import PageTransition from './PageTransition';
import { ArrowBack, NotificationsNone, Search } from '@mui/icons-material';

interface LayoutProps {
  children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js');
      });
    }
  }, []);

  // Define which pages show the Mobile App Header
  const isHome = pathname === '/';
  const isResortDetail = pathname.startsWith('/resorts/');
  const isProfile = pathname === '/profile';
  const isAuthPage = ['/login', '/register'].includes(pathname);
  const isPayment = pathname === '/payment';

  // Helper to get Header Title
  const getHeaderTitle = () => {
    if (isProfile) return 'Profile';
    if (pathname.includes('/bookings')) return 'My Trips';
    if (pathname.includes('/wishlist')) return 'Wishlist';
    if (pathname.includes('/messages')) return 'Messages';
    return '';
  };

  return (
    <div className="min-h-screen bg-white flex flex-col max-w-[500px] mx-auto border-x border-gray-100 shadow-2xl relative overflow-x-hidden">
      <link rel="manifest" href="/manifest.json" />
      <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=0, viewport-fit=cover" />
      
      {/* NATIVE APP HEADER */}
      {!isAuthPage && !isPayment && (
        <header className="sticky top-0 z-[100] bg-white/90 backdrop-blur-md px-4 h-14 flex items-center justify-between border-b border-gray-50 pt-safe">
          {isHome ? (
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-brand rounded-lg flex items-center justify-center">
                <span className="text-white font-black text-lg">R</span>
              </div>
              <span className="font-bold text-lg tracking-tight">resortss</span>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <button onClick={() => router.back()} className="p-1 -ml-1">
                <ArrowBack sx={{ fontSize: 24 }} />
              </button>
              <h1 className="font-bold text-lg">{getHeaderTitle()}</h1>
            </div>
          )}
          
          <div className="flex items-center gap-3">
             <button className="p-1 text-gray-600">
                <NotificationsNone sx={{ fontSize: 24 }} />
             </button>
             {isHome && (
                <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="p-1 text-gray-600">
                   <Search sx={{ fontSize: 24 }} />
                </button>
             )}
          </div>
        </header>
      )}
      
      {/* MAIN CONTENT AREA */}
      <main className={`flex-grow flex flex-col ${!isAuthPage && !isPayment ? 'pb-20' : ''}`}>
        <PageTransition>
          {children}
        </PageTransition>
      </main>

      {/* NATIVE BOTTOM TAB BAR */}
      {!isAuthPage && !isPayment && (
        <MobileBottomNav />
      )}
    </div>
  );
}
