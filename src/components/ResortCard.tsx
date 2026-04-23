'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Favorite, FavoriteBorder, Star } from '@mui/icons-material';
import { Resort } from '@/types';
import { useWishlist } from '@/context/WishlistContext';
import { getResortImage } from '@/lib/images';
import { motion, AnimatePresence } from 'framer-motion';

interface ResortCardProps {
  resort: Resort;
}

export default function ResortCard({ resort }: ResortCardProps) {
  const { toggleWishlist, isInWishlist } = useWishlist();
  const resortId = resort.id || resort._id || '';
  const isWishlisted = isInWishlist(resortId);

  const handleToggleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    await toggleWishlist(resort);
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
    >
      <Link href={`/resorts/${resortId}`} className="group relative block active:scale-95 transition-transform">
        <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-gray-100 shadow-sm">
          <Image 
            src={getResortImage(resort.images?.[0] || resort.image)} 
            alt={resort.name}
            fill
            className="object-cover"
            sizes="50vw"
          />
          
          <button 
            onClick={handleToggleWishlist}
            className="absolute right-2 top-2 z-10 p-2 text-white drop-shadow-md"
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={isWishlisted ? 'active' : 'inactive'}
                initial={{ scale: 0.7, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.7, opacity: 0 }}
              >
                {isWishlisted ? (
                   <Favorite sx={{ color: '#FF385C', fontSize: 24 }} />
                ) : (
                   <FavoriteBorder sx={{ fontSize: 24 }} />
                )}
              </motion.div>
            </AnimatePresence>
          </button>

          {resort.promoted && (
            <div className="absolute left-2 top-2 bg-white/90 backdrop-blur-sm px-2 py-0.5 rounded-lg shadow-sm z-10">
               <span className="text-[10px] font-black text-brand uppercase tracking-tighter">Top Rated</span>
            </div>
          )}
        </div>

        <div className="mt-2.5 space-y-0.5">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-[14px] font-bold text-text-main line-clamp-1">{resort.name}</h3>
            <div className="flex items-center gap-0.5 shrink-0">
              <Star sx={{ fontSize: 12 }} />
              <span className="text-[12px] font-bold">{resort.rating?.toFixed(1) || '4.9'}</span>
            </div>
          </div>
          
          <p className="text-[12px] text-text-muted truncate">{resort.location}</p>
          
          <div className="flex items-center gap-1 pt-0.5">
             <span className="text-[14px] font-black">₹{resort.pricePerNight?.toLocaleString()}</span>
             <span className="text-[12px] text-text-muted">night</span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
