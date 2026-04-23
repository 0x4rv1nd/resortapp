'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut } from 'next-auth/react';
import { 
  GridView, 
  Hotel, 
  BookOnline, 
  Person,
  Logout,
  Close
} from '@mui/icons-material';

const menuItems = [
  { group: 'MENU', items: [
    { label: 'Overview', icon: <GridView fontSize="small" />, href: '/manager/dashboard' },
    { label: 'My Resorts', icon: <Hotel fontSize="small" />, href: '/manager/dashboard/resorts' },
    { label: 'Bookings', icon: <BookOnline fontSize="small" />, href: '/manager/dashboard/bookings' },
  ]}
];

interface ManagerSidebarProps {
  onClose?: () => void;
}

export default function ManagerSidebar({ onClose }: ManagerSidebarProps) {
  const pathname = usePathname();

  const handleNavClick = () => {
    if (onClose) onClose();
  };

  return (
    <div className="w-64 h-screen bg-white border-r border-gray-100 flex flex-col fixed left-0 top-0 z-40">
      <div className="p-6 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-1">
          <div className="text-[#FF385C]">
            <span className="text-xl font-black tracking-tighter">resortss.in</span>
            <span className="text-[10px] font-bold bg-blue-500 text-white px-1.5 py-0.5 rounded ml-2 align-middle">MGR</span>
          </div>
        </Link>
        {onClose && (
          <button onClick={onClose} className="lg:hidden p-1 hover:bg-gray-100 rounded">
            <Close sx={{ fontSize: 20 }} />
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-6">
        {menuItems.map((group, idx) => (
          <div key={idx} className="space-y-1">
            <h4 className="text-[11px] font-bold text-gray-500 px-3 tracking-wider">{group.group}</h4>
            <div className="space-y-0.5">
              {group.items.map((item, i) => {
                const isActive = pathname === item.href;
                return (
                  <Link 
                    key={i} 
                    href={item.href}
                    onClick={handleNavClick}
                    className={`
                      flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all
                      ${isActive 
                        ? 'bg-blue-50 text-blue-600 font-semibold' 
                        : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'}
                    `}
                  >
                    <div className={isActive ? 'text-blue-600' : 'text-gray-500'}>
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
            href="/manager/dashboard/profile"
            onClick={handleNavClick}
            className="bg-gray-50 p-3 rounded-xl flex items-center gap-3 hover:bg-gray-100 transition-all group block"
          >
             <div className="w-9 h-9 rounded-lg bg-blue-100 flex items-center justify-center">
                <Person className="text-blue-600" sx={{ fontSize: 20 }} />
             </div>
             <div className="flex-1">
                <p className="text-[13px] font-semibold text-gray-900">Manager Profile</p>
                <p className="text-[11px] text-gray-500">Staff Account</p>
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