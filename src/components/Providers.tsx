'use client';

import { SessionProvider } from 'next-auth/react';
import MuiProvider from '@/components/MuiProvider';
import TokenSync from '@/components/TokenSync';
import { WishlistProvider } from '@/context/WishlistContext';
import { BookingProvider } from '@/context/BookingContext';

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <TokenSync />
      <WishlistProvider>
        <BookingProvider>
          <MuiProvider>
            {children}
          </MuiProvider>
        </BookingProvider>
      </WishlistProvider>
    </SessionProvider>
  );
}