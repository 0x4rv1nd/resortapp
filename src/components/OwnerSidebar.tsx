'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut, useSession } from 'next-auth/react';
import { resortAPI, setAuthToken } from '@/lib/api';
import { 
  GridView, 
  Hotel, 
  BookOnline, 
  People, 
  Message, 
  Person,
  Logout,
  WarningAmber,
  Close
} from '@mui/icons-material';

const menuItems = [
  { group: 'MENU', items: [
    { label: 'Overview', icon: <GridView fontSize="small" />, href: '/owner/dashboard', restricted: true },
    { label: 'Resorts', icon: <Hotel fontSize="small" />, href: '/owner/dashboard/resorts', restricted: false },
    { label: 'Managers', icon: <People fontSize="small" />, href: '/owner/dashboard/managers', restricted: true },
    { label: 'Bookings', icon: <BookOnline fontSize="small" />, href: '/owner/dashboard/bookings', restricted: true },
    { label: 'Messages', icon: <Message fontSize="small" />, href: '/owner/dashboard/messages', restricted: true },
  ]}
];

interface OwnerSidebarProps {
  onClose?: () => void;
}

export default function OwnerSidebar({ onClose }: OwnerSidebarProps) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [isApproved, setIsApproved] = useState<boolean | null>(null);

  useEffect(() => {
    const checkApproval = async () => {
      try {
        if (session?.accessToken) setAuthToken(session.accessToken);
        const userId = (session?.user as any)?.id;
        const res = await resortAPI.getAll({ ownerId: userId });
        const resorts = res.data?.data?.data || res.data?.data || [];
        
        const approved = resorts.some((r: any) => r.status === 'approved');
        setIsApproved(approved);
      } catch (err) {
        console.error('Failed to check approval status:', err);
      }
    };

    if (session) checkApproval();
  }, [session]);

  const handleNavClick = () => {
    if (onClose) onClose();
  };

  return (
    <div className="w-64 h-screen bg-white border-r border-border-light flex flex-col fixed left-0 top-0 z-40">
      <div className="p-6 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-1 group">
          <div className="text-[#FF385C]">
            <span className="text-xl font-black tracking-tighter">resortss.in</span>
            <span className="text-[10px] font-bold bg-[#FF385C] text-white px-1.5 py-0.5 rounded ml-2 align-middle">OWN</span>
          </div>
        </Link>
        {onClose && (
          <button onClick={onClose} className="lg:hidden p-1 hover:bg-gray-100 rounded">
            <Close sx={{ fontSize: 20 }} />
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-6">
        {isApproved === false && (
          <div className="mx-2 mb-4 p-4 bg-orange-50 border border-orange-100 rounded-2xl">
             <div className="flex items-center gap-2 text-orange-600 mb-1">
                <WarningAmber sx={{ fontSize: 18 }} />
                <span className="text-[11px] font-black uppercase tracking-wider">Pending Approval</span>
             </div>
             <p className="text-[10px] text-orange-700 leading-tight">
                Your dashboard features will be unlocked once admin approves your resort.
             </p>
          </div>
        )}

        {menuItems.map((group, idx) => (
          <div key={idx} className="space-y-1">
            <h4 className="text-[11px] font-bold text-gray-500 px-3 tracking-wider">{group.group}</h4>
            <div className="space-y-0.5">
              {group.items.map((item, i) => {
                const isActive = pathname === item.href;
                const isDisabled = item.restricted && isApproved === false;

                if (isDisabled) {
                  return (
                    <div 
                      key={i} 
                      className="flex items-center gap-3 px-3 py-2.5 rounded-xl opacity-50 cursor-not-allowed text-gray-400"
                    >
                      <div>{item.icon}</div>
                      <span className="text-[14px]">{item.label}</span>
                    </div>
                  );
                }

                return (
                  <Link 
                    key={i} 
                    href={item.href}
                    onClick={handleNavClick}
                    className={`
                      flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all
                      ${isActive 
                        ? 'bg-[#FF385C]/10 text-[#FF385C] font-semibold' 
                        : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'}
                    `}
                  >
                    <div className={isActive ? 'text-[#FF385C]' : 'text-gray-500'}>
                      {item.icon}
                    </div>
                    <span className="text-[14px]">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      
      <div className="p-4 border-t border-gray-100 space-y-2">
          <Link 
            href="/owner/dashboard/profile"
            onClick={handleNavClick}
            className="bg-gray-50 p-3 rounded-xl flex items-center gap-3 hover:bg-gray-100 transition-all group block"
          >
             <div className="w-9 h-9 rounded-lg bg-[#FF385C]/10 flex items-center justify-center">
                <Person className="text-[#FF385C]" sx={{ fontSize: 20 }} />
             </div>
             <div className="flex-1">
                <p className="text-[13px] font-semibold text-gray-900">Owner Profile</p>
                <p className="text-[11px] text-gray-500">{isApproved ? 'Approved' : 'Pending'}</p>
             </div>
          </Link>

          <button 
            onClick={() => signOut({ callbackUrl: '/login' })}
            className="w-full flex items-center gap-3 px-4 py-2.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all text-[14px]"
          >
            <Logout sx={{ fontSize: 20 }} />
            <span>Logout</span>
          </button>
      </div>
    </div>
  );
}
