'use client';

import React from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { 
  Home, 
  Search, 
  FavoriteBorder, 
  CardTravel, 
  AccountCircle,
  HomeOutlined,
  SearchOutlined,
  FavoriteOutlined,
  CardTravelOutlined,
  AccountCircleOutlined
} from '@mui/icons-material';
import { useSession } from 'next-auth/react';
import { motion } from 'framer-motion';

export default function MobileBottomNav() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = useSession();

  // Hide bottom nav on specific pages
  const hiddenPaths = ['/login', '/register', '/payment', '/admin', '/owner/dashboard', '/manager/dashboard'];
  const shouldHide = hiddenPaths.some(p => pathname.startsWith(p));
  if (shouldHide) return null;

  const handleNavigation = (path: string) => {
    // If not logged in and trying to access protected routes
    if (!session && ['/wishlist', '/bookings', '/profile'].includes(path)) {
      router.push('/login?callbackUrl=' + path);
      return;
    }
    router.push(path);
  };

  const isActive = (path: string) => {
    if (path === '/') return pathname === '/';
    return pathname.startsWith(path);
  };

  const navItems = [
    { label: 'Explore', path: '/', icon: HomeOutlined, activeIcon: Home },
    { label: 'Wishlist', path: '/wishlist', icon: FavoriteBorder, activeIcon: FavoriteOutlined },
    { label: 'Trips', path: '/bookings', icon: CardTravelOutlined, activeIcon: CardTravel },
    { label: 'Profile', path: '/profile', icon: AccountCircleOutlined, activeIcon: AccountCircle },
  ];

  return (
    <nav
      className="md:hidden fixed bottom-0 left-0 right-0 z-[100] bg-white/80 backdrop-blur-lg border-t border-border-light pb-safe"
    >
      <div className="flex justify-around items-center h-16">
        {navItems.map((item) => {
          const active = isActive(item.path);
          const Icon = active ? item.activeIcon : item.icon;

          return (
            <button
              key={item.path}
              onClick={() => handleNavigation(item.path)}
              className="flex flex-col items-center justify-center flex-1 h-full relative"
            >
              <motion.div
                initial={false}
                animate={{ 
                  scale: active ? 1.1 : 1,
                  y: active ? -2 : 0 
                }}
                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                className={`${active ? 'text-brand' : 'text-text-muted'} flex flex-col items-center`}
              >
                <Icon sx={{ fontSize: 26 }} />
                <span className={`text-[10px] font-bold mt-0.5 ${active ? 'text-text-main' : 'text-text-muted'}`}>
                  {item.label}
                </span>
              </motion.div>

              {active && (
                <motion.div
                  layoutId="nav-indicator"
                  className="absolute -bottom-1 w-1 h-1 bg-brand rounded-full"
                  transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
