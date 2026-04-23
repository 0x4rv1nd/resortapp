'use client';

import React, { useState, useEffect } from 'react';
import OwnerSidebar from '@/components/OwnerSidebar';
import DashboardHeader from '@/components/DashboardHeader';
import { resortAPI, setAuthToken } from '@/lib/api';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import PageSkeleton from '@/components/PageSkeleton';
import AwaitingApproval from '@/components/AwaitingApproval';
import { Menu } from '@mui/icons-material';

export default function OwnerDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const pathname = typeof window !== 'undefined' ? window.location.pathname : '';
  const [loading, setLoading] = React.useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isAwaitingApproval, setIsAwaitingApproval] = useState(false);

  useEffect(() => {
    if (status === 'loading') return;
    if (status !== 'authenticated') {
      router.push('/login');
      return;
    }

    const checkResorts = async () => {
      try {
        // Skip check if on initialization page
        if (pathname.includes('/owner/dashboard/resorts/new')) {
          setLoading(false);
          setIsAwaitingApproval(false);
          return;
        }

        if (session?.accessToken) setAuthToken(session.accessToken);
        const userId = (session?.user as any)?.id;
        
        const res = await resortAPI.getAll({ ownerId: userId });
        const resortsList = res.data?.data?.data || res.data?.data || [];
        
        // Logic: 0 approved 1 pending = blocked, 1 approved 1 pending = unblocked
        const hasApproved = resortsList.some((r: any) => r.status === 'approved');
        const hasAnyResort = resortsList.length > 0;

        if (!hasApproved) {
          if (!hasAnyResort) {
            // New user, no properties yet
            router.push('/owner/dashboard/resorts/new');
          } else {
            // Has properties but none approved yet
            setIsAwaitingApproval(true);
            setLoading(false);
          }
        } else {
          // Has at least one approved property
          setIsAwaitingApproval(false);
          setLoading(false);
        }
      } catch (err) {
        console.error('Guard error:', err);
        setLoading(false);
      }
    };

    checkResorts();
  }, [session, status, router, pathname]);

  if (loading || status === 'loading') return <PageSkeleton />;
  if (isAwaitingApproval) return <AwaitingApproval />;
  
  return (
    <div className="flex min-h-screen bg-[#F9FAFB]">
      {/* Mobile Menu Button */}
      <button
        onClick={() => setSidebarOpen(true)}
        className="fixed top-4 left-4 z-50 lg:hidden bg-white p-2 rounded-lg shadow-md"
        aria-label="Open menu"
      >
        <Menu />
      </button>

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar - Fixed on desktop, slide-in on mobile */}
      <div className={`
        fixed lg:relative inset-y-0 left-0 z-50 transform transition-transform duration-300 ease-in-out lg:transform-none
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <OwnerSidebar onClose={() => setSidebarOpen(false)} />
      </div>

      {/* Main Content Area */}
      <div className="flex-1 lg:ml-64 flex flex-col min-h-screen w-full">
        <DashboardHeader />
        
        <main className="flex-1 p-4 md:p-8 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
