'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Resort } from '@/types';
import { useSession } from 'next-auth/react';
import { userAPI, setAuthToken } from '@/lib/api';

interface WishlistContextType {
  wishlist: Resort[];
  toggleWishlist: (resort: Resort) => Promise<{ success: boolean; message?: string }>;
  isInWishlist: (id: string) => boolean;
  loading: boolean;
  refreshWishlist: () => Promise<void>;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const [wishlist, setWishlist] = useState<Resort[]>([]);
  const [loading, setLoading] = useState(false);
  const { data: session, status } = useSession();

  const fetchWishlist = useCallback(async () => {
    if (status === 'authenticated') {
      try {
        setLoading(true);
        if (session?.accessToken) {
          setAuthToken(session.accessToken);
        }
        const res = await userAPI.getWishlist();
        setWishlist(res.data?.data || []);
      } catch (e) {
        console.error('Failed to fetch wishlist from backend:', e);
      } finally {
        setLoading(false);
      }
    } else if (status === 'unauthenticated') {
      const saved = localStorage.getItem('resortss_wishlist');
      if (saved) {
        try {
          setWishlist(JSON.parse(saved));
        } catch {
          console.error('Failed to parse wishlist from localStorage');
        }
      }
    }
  }, [status, session]);

  useEffect(() => {
    fetchWishlist();
  }, [fetchWishlist]);

  useEffect(() => {
    if (status === 'unauthenticated') {
      localStorage.setItem('resortss_wishlist', JSON.stringify(wishlist));
    }
  }, [wishlist, status]);

  const toggleWishlist = async (resort: Resort): Promise<{ success: boolean; message?: string }> => {
    const id = (resort.id || resort._id) as string;
    
    const exists = wishlist.some((item) => (item.id || item._id) === id);
    const previousWishlist = [...wishlist];
    
    if (exists) {
      setWishlist(prev => prev.filter((item) => (item.id || item._id) !== id));
    } else {
      setWishlist(prev => [...prev, resort]);
    }

    if (status === 'authenticated') {
      try {
        if (session?.accessToken) {
          setAuthToken(session.accessToken);
        }
        await userAPI.toggleWishlist(id);
        return { 
          success: true, 
          message: exists ? 'Removed from wishlist' : 'Added to wishlist' 
        };
      } catch (e: any) {
        console.error('Failed to sync wishlist toggle with backend:', e);
        setWishlist(previousWishlist);
        return { 
          success: false, 
          message: e?.response?.data?.message || 'Failed to update wishlist' 
        };
      }
    } else if (status === 'unauthenticated') {
      localStorage.setItem('resortss_wishlist', JSON.stringify(wishlist));
      return { 
        success: true, 
        message: exists ? 'Removed from wishlist' : 'Saved to wishlist' 
      };
    }
    
    return { success: true };
  };

  const isInWishlist = (id: string) => {
    return wishlist.some((item) => (item.id || item._id) === id);
  };

  return (
    <WishlistContext.Provider value={{ wishlist, toggleWishlist, isInWishlist, loading, refreshWishlist: fetchWishlist }}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (context === undefined) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return context;
}
