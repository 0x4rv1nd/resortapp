'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';
import {
  Menu,
  AccountCircle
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
        ${isScrolled ? 'bg-white border-b border-border-light py-3 shadow-sm' : 'bg-white py-4 md:py-6'}
      `}>
        <div className="max-w-[2520px] mx-auto px-4 sm:px-8 md:px-12 xl:px-20 flex flex-row items-center justify-between gap-3 md:gap-6">
          {/* Logo */}
          <div className="flex items-center shrink-0">
            <Link href="/" className="flex items-center gap-1 group">
              <div className="text-brand">
                <span className="text-xl md:text-2xl font-black tracking-tighter">resortss.in</span>
              </div>
            </Link>
          </div>

          {/* Center Search - Better Responsive Handling */}
          <div className="hidden md:flex flex-1 items-center justify-center max-w-[720px] px-4">
            {pathname === '/' && (
              <Suspense fallback={<div className="h-12 w-full max-w-[500px] animate-pulse bg-gray-100 rounded-full" />}>
                <HeroSearch />
              </Suspense>
            )}
          </div>

          {/* Desktop/Mobile Right Actions */}
          <div className="flex items-center gap-2 md:gap-4 shrink-0">
            {!session ? (
              <div className="flex items-center gap-1 md:gap-3 text-[14px] font-bold">
                <button
                  onClick={() => router.push('/owner')}
                  className="hover:bg-bg-offset px-4 py-2.5 rounded-full transition-colors hidden lg:block"
                >
                  Add your property
                </button>
                <button
                  onClick={() => router.push('/login')}
                  className="hover:bg-bg-offset px-4 py-2.5 rounded-full transition-colors hidden sm:block"
                >
                  Log in
                </button>
                <button
                  onClick={() => router.push('/register')}
                  className="bg-brand text-white px-5 py-2.5 rounded-full hover:bg-brand-dark transition-all shadow-sm active:scale-95"
                >
                  Sign up
                </button>
              </div>
            ) : (
              <div
                onClick={(e) => setAnchorEl(e.currentTarget)}
                className="flex items-center gap-3 p-1.5 md:p-2 border border-border-light rounded-full hover:shadow-md transition-all cursor-pointer bg-white"
              >
                <Menu sx={{ fontSize: 20, ml: 1 }} className="text-text-main hidden md:block" />
                <div className="text-text-muted">
                  {(session?.user as any)?.image ? (
                    <Image src={(session?.user as any).image} alt="User" width={32} height={32} className="rounded-full object-cover" />
                  ) : (
                    <AccountCircle sx={{ fontSize: 32 }} />
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Search Bar - Only shown on home page and mobile */}
        <div className="md:hidden px-4 pb-4">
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

