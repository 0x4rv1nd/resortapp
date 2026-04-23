'use client';

import React from 'react';
import Link from 'next/link';
import { signOut } from 'next-auth/react';
import { 
  GridView, 
  Hotel, 
  BookOnline, 
  People, 
  History,
  ChatBubble,
  Person,
  Logout,
  Star,
  Settings as SettingsIcon
} from '@mui/icons-material';

interface AdminSidebarProps {
  currentTab: string;
  onTabChange: (tab: string) => void;
}

const menuItems = [
  { group: 'CORE', items: [
    { id: 'overview', label: 'Dashboard', icon: <GridView fontSize="small" /> },
    { id: 'resorts', label: 'Resorts', icon: <Hotel fontSize="small" /> },
    { id: 'bookings', label: 'Bookings', icon: <BookOnline fontSize="small" /> },
    { id: 'users', label: 'Users', icon: <People fontSize="small" /> },
    { id: 'owners', label: 'Owners', icon: <People fontSize="small" /> },
    { id: 'superadmins', label: 'Super Admins', icon: <People fontSize="small" /> },
  ]},
  { group: 'SYSTEM', items: [
    { id: 'audit', label: 'Audit Logs', icon: <History fontSize="small" /> },
    { id: 'messages', label: 'Messages', icon: <ChatBubble fontSize="small" /> },
    { id: 'reviews', label: 'Reviews', icon: <Star fontSize="small" /> },
    { id: 'settings', label: 'Settings', icon: <SettingsIcon fontSize="small" /> },
  ]}
];

export default function AdminSidebar({ currentTab, onTabChange }: AdminSidebarProps) {
  return (
    <div className="w-64 h-screen bg-white border-r border-border-light flex flex-col fixed left-0 top-0 z-40">
      <div className="p-8 flex items-center gap-2">
        <Link href="/" className="flex items-center gap-1 group">
          <div className="text-brand">
            <span className="text-2xl font-black tracking-tighter text-[#111827]">resortss.in</span>
            <span className="text-[10px] font-bold bg-[#111827] text-white px-1.5 py-0.5 rounded ml-2 align-middle">ADMIN</span>
          </div>
        </Link>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-8">
        {menuItems.map((group, idx) => (
          <div key={idx} className="space-y-2">
            <h4 className="text-[11px] font-bold text-text-muted px-3 tracking-wider">{group.group}</h4>
            <div className="space-y-1">
              {group.items.map((item, i) => {
                const isActive = currentTab === item.id;
                const content = (
                  <>
                    <div className={isActive ? 'text-brand-main' : 'text-text-muted'}>
                      {item.icon}
                    </div>
                    <span className="text-[14px]">{item.label}</span>
                  </>
                );
                
                if ((item as any).href) {
                  return (
                    <Link 
                      key={i} 
                      href={(item as any).href}
                      className={`
                        flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all
                        ${isActive 
                          ? 'bg-gray-50 text-[#111827] font-bold shadow-sm' 
                          : 'text-text-muted hover:bg-bg-offset hover:text-text-main'}
                      `}
                    >
                      {content}
                    </Link>
                  );
                }
                
                return (
                  <button 
                    key={i} 
                    onClick={() => onTabChange(item.id)}
                    className={`
                      w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all text-left
                      ${isActive 
                        ? 'bg-gray-50 text-[#111827] font-bold shadow-sm' 
                        : 'text-text-muted hover:bg-bg-offset hover:text-text-main'}
                    `}
                  >
                    {content}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      
      <div className="p-4 border-t border-border-light space-y-2">
          <Link 
            href="/profile"
            className="bg-gray-50 p-4 rounded-2xl flex items-center gap-3 group border border-transparent hover:border-gray-200 transition-all block"
          >
             <div className="w-10 h-10 rounded-xl bg-white border border-border-light flex items-center justify-center overflow-hidden transition-transform group-hover:scale-110">
                <Person className="text-text-muted" />
             </div>
             <div className="flex-1">
                <p className="text-[14px] font-bold text-text-main line-clamp-1">Super Admin</p>
                <p className="text-[11px] text-text-muted">Master Console</p>
             </div>
          </Link>

          <button 
            onClick={() => signOut({ callbackUrl: '/login' })}
            className="w-full flex items-center gap-3 px-4 py-3 text-text-muted hover:text-brand hover:bg-brand/5 rounded-xl transition-all font-medium text-[14px]"
          >
            <Logout sx={{ fontSize: 20 }} />
            <span>Logout</span>
          </button>
      </div>
    </div>
  );
}
