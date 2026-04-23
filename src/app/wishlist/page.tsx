'use client';

import React from 'react';
import { useSession } from 'next-auth/react';
import { useWishlist } from '@/context/WishlistContext';
import ResortCard from '@/components/ResortCard';
import EmptyState from '@/components/EmptyState';

export default function WishlistPage() {
  const { data: session } = useSession();
  const { wishlist } = useWishlist();

  if (!session) {
    return (
      <main className="min-h-screen bg-white">
        <div className="max-w-[1280px] mx-auto px-4 md:px-10 py-6 md:py-12">
          <h1 className="text-[24px] md:text-[32px] font-bold text-text-main mb-6 md:mb-10">Wishlists</h1>
          <EmptyState
            icon="heart"
            title="Sign in to save your favorites"
            description="Create an account or sign in to save your favorite resorts and access them anywhere."
            actionLabel="Sign In"
            href="/login"
          />
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-white">
      <div className="max-w-[1280px] mx-auto px-4 md:px-10 py-6 md:py-12">
        <div className="flex items-center justify-between mb-6 md:mb-10">
          <h1 className="text-[24px] md:text-[32px] font-bold text-text-main">Wishlists</h1>
          {wishlist.length > 0 && (
            <span className="text-text-muted text-sm">{wishlist.length} saved</span>
          )}
        </div>

        {wishlist.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6 gap-y-6 sm:gap-y-10">
            {wishlist.map((resort) => (
              <ResortCard key={resort.id || resort._id} resort={resort} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon="heart"
            title="Create your first wishlist"
            description="As you search, click the heart icon to save your favorite resorts and places to stay."
            actionLabel="Start browsing"
            href="/resorts"
          />
        )}
      </div>
    </main>
  );
}
