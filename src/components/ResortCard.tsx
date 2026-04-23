'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Favorite, FavoriteBorder, Star, Celebration } from '@mui/icons-material';
import { Resort } from '@/types';
import { useWishlist } from '@/context/WishlistContext';
import { getResortImage } from '@/lib/images';

interface ResortCardProps {
  resort: Resort;
}

export default function ResortCard({ resort }: ResortCardProps) {
  const { toggleWishlist, isInWishlist } = useWishlist();
  const resortId = resort.id || resort._id || '';
  const isWishlisted = isInWishlist(resortId);
  const [isAnimating, setIsAnimating] = useState(false);

  const handleToggleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    setIsAnimating(true);
    setTimeout(() => setIsAnimating(false), 300);
    
    await toggleWishlist(resort);
  };

  const isHighRated = resort.promoted;
  const supportsEvents = (resort.amenities || []).some(a => ['Weddings', 'Parties', 'Events'].includes(a));
  const propertyType = resort.property_type || resort.propertyType || '';

  return (
    <Link href={`/resorts/${resortId}`} className="group relative block cursor-pointer">
      <div className="relative aspect-[1/1] w-full overflow-hidden rounded-xl sm:rounded-2xl bg-gray-100">
        <Image 
          src={getResortImage(resort.images?.[0] || resort.image)} 
          alt={resort.name}
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-110"
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
        />
        
        <button 
          onClick={handleToggleWishlist}
          className={`absolute right-2 top-2 sm:right-3 sm:top-3 z-10 p-1.5 sm:p-2 text-white hover:scale-110 transition-all active:scale-95 ${
            isAnimating ? 'scale-125' : ''
          }`}
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
        >
          {isWishlisted ? (
             <Favorite sx={{ color: '#FF385C', fontSize: { xs: 20, sm: 24 } }} className="drop-shadow-lg" />
          ) : (
             <FavoriteBorder sx={{ fontSize: { xs: 20, sm: 24 } }} className="drop-shadow-lg" />
          )}
        </button>

        {isHighRated && (
          <div className="absolute left-2 top-2 sm:left-3 sm:top-3 bg-white px-2 py-0.5 sm:px-3 sm:py-1 rounded-full shadow-md z-10 transition-transform group-hover:scale-105">
             <span className="text-[10px] sm:text-[12px] font-bold text-[#222222]">Guest favorite</span>
          </div>
        )}

        {supportsEvents && (
          <div className="absolute bottom-2 left-2 sm:bottom-3 sm:left-3 bg-[#FF385C] text-white px-2 py-0.5 sm:px-3 sm:py-1 rounded-full text-[9px] sm:text-[11px] font-bold shadow-md opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
             <Celebration sx={{ fontSize: 12 }} className="sm:text-[14px]" />
             Event Friendly
          </div>
        )}
      </div>

      <div className="mt-2 sm:mt-3 space-y-0.5 sm:space-y-1">
        <div className="flex items-start justify-between">
          <h3 className="text-[13px] sm:text-[15px] font-bold text-[#222222] line-clamp-1 pr-2">{resort.name}</h3>
          <div className="flex items-center gap-0.5 sm:gap-1 shrink-0">
            <Star sx={{ fontSize: { xs: 12, sm: 16 }, color: '#222222' }} />
            <span className="text-[12px] sm:text-[14px] font-medium text-[#222222]">{resort.rating?.toFixed(1) || 'NEW'}</span>
          </div>
        </div>
        
        <p className="text-[12px] sm:text-[14px] text-[#717171] font-normal truncate">{resort.location || 'India'}</p>
        
        <div className="flex items-center gap-1 sm:gap-1.5 pt-0.5 sm:pt-1">
           <span className="text-[13px] sm:text-[15px] font-black text-[#222222]">₹{resort.pricePerNight?.toLocaleString()}</span>
           <span className="text-[12px] sm:text-[14px] font-normal text-[#222222]">night</span>
        </div>

        <div className="flex items-center gap-2 pt-1 opacity-60">
           {propertyType === 'Homestays' && (
             <span className="text-[11px] font-bold text-[#FF385C] uppercase border border-[#FF385C] px-1.5 rounded-md">Homestay</span>
           )}
           {supportsEvents && (
             <span className="text-[11px] font-bold text-[#222222] uppercase border border-[#222222] px-1.5 rounded-md">Wedding Supported</span>
           )}
        </div>
      </div>
    </Link>
  );
}
