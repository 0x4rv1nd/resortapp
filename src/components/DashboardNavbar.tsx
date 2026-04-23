'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';
import { 
  Menu, 
  AccountCircle, 
  NotificationsNone,
  ExitToApp,
  Dashboard as DashboardIcon
} from '@mui/icons-material';
import UserMenu from './UserMenu';

export default function DashboardNavbar() {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const { data: session } = useSession();
  const pathname = usePathname();

  // Determine the dashboard home based on the route
  const dashboardHome = pathname.startsWith('/admin') ? '/admin' : '/owner/dashboard';
  const dashboardLabel = pathname.startsWith('/admin') ? 'Admin Panel' : 'Owner Dashboard';

  const handleLogout = async () => {
    await signOut({ callbackUrl: '/' });
  };

  return (
    <nav className="sticky top-0 z-50 w-full bg-white border-b border-border-light py-4 shadow-sm">
      <div className="max-w-[1440px] mx-auto px-4 md:px-10 flex items-center justify-between">
        {/* Logo & Branding */}
        <div className="flex items-center gap-4">
          <Link href={dashboardHome} className="flex items-center gap-1 group">
            <span className="text-2xl font-black tracking-tighter text-brand">resortss.in</span>
          </Link>
          <div className="h-6 w-[1px] bg-border-light hidden sm:block" />
          <div className="flex items-center gap-2 px-3 py-1 bg-bg-offset rounded-lg hidden sm:flex">
             <DashboardIcon sx={{ fontSize: 16 }} className="text-text-muted" />
             <span className="text-[13px] font-bold text-text-main">{dashboardLabel}</span>
          </div>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-3">
          <Link 
            href="/"
            className="hidden md:flex items-center gap-2 text-text-muted hover:text-text-main text-[14px] font-medium px-4 py-2 rounded-xl transition-all"
          >
            <ExitToApp sx={{ fontSize: 18 }} />
            Switch to Guest
          </Link>

          <button className="p-2 text-text-muted hover:bg-bg-offset rounded-full transition-all relative">
            <NotificationsNone />
            <span className="absolute top-2 right-2 w-2 h-2 bg-brand rounded-full border-2 border-white" />
          </button>

          <div 
            onClick={(e) => setAnchorEl(e.currentTarget)}
            className="flex items-center gap-2 p-1 pl-3 border border-border-light rounded-full hover:shadow-md transition-all cursor-pointer"
          >
            <Menu sx={{ fontSize: 18 }} className="text-text-main" />
            <div className="text-text-muted">
              {(session?.user as any)?.image ? (
                <Image src={(session?.user as any).image} alt="User" width={32} height={32} className="rounded-full object-cover" />
              ) : (
                <AccountCircle sx={{ fontSize: 32 }} />
              )}
            </div>
          </div>
        </div>
      </div>

      {anchorEl && (
        <UserMenu
          user={{ name: session?.user?.name || '', role: (session?.user as any)?.role || 'user' }}
          anchorEl={anchorEl}
          isAuthenticated={!!session}
          onMenuOpen={() => {}}
          onMenuClose={() => setAnchorEl(null)}
          onLogout={handleLogout}
          onLogin={() => {}} 
          onRegister={() => {}}
          onNavigate={(path) => {
            setAnchorEl(null);
            window.location.href = path; // Using window.location to ensure fresh state if needed
          }}
        />
      )}
    </nav>
  );
}
