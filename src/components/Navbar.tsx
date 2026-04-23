'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';
import {
  Menu,
  AccountCircle,
  Notifications,
  NotificationsNone,
} from '@mui/icons-material';
import UserMenu from './UserMenu';
import HeroSearch from './HeroSearch';

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const { data: session } = useSession();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 0);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = async () => {
    await signOut({ callbackUrl: '/' });
  };

  return (
    <>
      <nav className={`
        static md:sticky md:top-0 z-50 w-full transition-all duration-300
        ${isScrolled ? 'bg-white border-b border-border-light py-2 md:py-3 shadow-sm' : 'bg-white py-3 md:py-4 lg:py-6'}
      `}>
        <div className="max-w-[2520px] mx-auto px-4 sm:px-8 md:px-12 xl:px-20 flex flex-row items-center justify-between gap-3 md:gap-6">
          {/* Logo */}
          <div className="flex items-center shrink-0">
            <Link href="/" className="flex items-center gap-1 group">
              <div className="text-brand">
                <span className="text-lg md:text-2xl font-black tracking-tighter">resortss.in</span>
              </div>
            </Link>
          </div>

          {/* Center Search - Desktop Only */}
          <div className="hidden md:flex flex-1 items-center justify-center max-w-[720px] px-4">
            {pathname === '/' && (
              <Suspense fallback={<div className="h-12 w-full max-w-[500px] animate-pulse bg-gray-100 rounded-full" />}>
                <HeroSearch />
              </Suspense>
            )}
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-2 md:gap-4 shrink-0">
            {!session ? (
              <div className="flex items-center gap-1 md:gap-3 text-[14px] font-bold">
                <button
                  onClick={() => router.push('/owner')}
                  className="hover:bg-bg-offset px-4 py-2.5 rounded-full transition-colors hidden lg:block"
                >
                  Add your property
                </button>
                {/* Desktop login/signup */}
                <button
                  onClick={() => router.push('/login')}
                  className="hover:bg-bg-offset px-4 py-2.5 rounded-full transition-colors hidden md:block"
                >
                  Log in
                </button>
                <button
                  onClick={() => router.push('/register')}
                  className="bg-brand text-white px-4 md:px-5 py-2 md:py-2.5 rounded-full hover:bg-brand-dark transition-all shadow-sm active:scale-95 text-[13px] md:text-[14px]"
                >
                  Sign up
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                {/* Notification bell - mobile friendly */}
                <button
                  onClick={() => router.push('/notifications')}
                  className="relative p-2 hover:bg-bg-offset rounded-full transition-colors"
                  aria-label="Notifications"
                >
                  <NotificationsNone sx={{ fontSize: { xs: 22, md: 24 } }} className="text-text-main" />
                </button>

                {/* User avatar */}
                <div
                  onClick={(e) => setAnchorEl(e.currentTarget)}
                  className="flex items-center gap-2 md:gap-3 p-1.5 md:p-2 border border-border-light rounded-full hover:shadow-md transition-all cursor-pointer bg-white active:scale-95"
                >
                  <Menu sx={{ fontSize: 18, ml: 0.5 }} className="text-text-main hidden md:block" />
                  <div className="text-text-muted">
                    {(session?.user as any)?.image ? (
                      <Image src={(session?.user as any).image} alt="User" width={30} height={30} className="rounded-full object-cover" />
                    ) : (
                      <AccountCircle sx={{ fontSize: { xs: 28, md: 32 } }} />
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Search Bar - Only shown on home page */}
        <div className="md:hidden px-4 pb-3">
          {pathname === '/' && (
             <Suspense fallback={<div className="h-12 w-full animate-pulse bg-gray-100 rounded-2xl" />}>
                <HeroSearch />
             </Suspense>
          )}
        </div>
      </nav>
      {anchorEl && (
        <UserMenu
          user={{ name: session?.user?.name || '', role: (session?.user as any)?.role || 'user' }}
          anchorEl={anchorEl}
          isAuthenticated={!!session}
          onMenuOpen={() => { }} // Not needed for custom trigger
          onMenuClose={() => setAnchorEl(null)}
          onLogout={handleLogout}
          onLogin={() => { setAnchorEl(null); router.push('/login'); }}
          onRegister={() => { setAnchorEl(null); router.push('/register'); }}
          onNavigate={(path) => {
            setAnchorEl(null);
            router.push(path);
          }}
        />
      )}
    </>

  );
}
