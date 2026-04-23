'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Star, School, Language, VerifiedUser, Wifi, Pool, Spa, Restaurant, FitnessCenter, Share, FavoriteBorder, ChevronLeft } from '@mui/icons-material';
import Image from 'next/image';
import { Resort } from '@/types';
import { resortAPI } from '@/lib/api';
import ImageGallery from '@/components/ImageGallery';
import BookingWidget from '@/components/BookingWidget';
import ResortDetailSkeleton from '@/components/ResortDetailSkeleton';
import { getUserAvatar } from '@/lib/images';

export default function ResortDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [resort, setResort] = useState<Resort | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchResort = async () => {
      try {
        setLoading(true);
        const response = await resortAPI.getById(id as string);
        setResort(response.data?.data || response.data);
      } catch (err) {
        console.error('Failed to fetch resort:', err);
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchResort();
  }, [id]);

  if (loading) return <ResortDetailSkeleton />;
  if (!resort) return <div className="p-20 text-center">Resort not found</div>;

  const images = (resort as any).images || [resort.image];

  return (
    <div className="bg-white">
      {/* Gallery Section - Full Width on Mobile */}
      <ImageGallery images={images} />

      <div className="px-4 py-6 space-y-6">
        {/* Header Info */}
        <section>
          <h1 className="text-2xl font-bold text-text-main mb-2">{resort.name}</h1>
          <div className="flex items-center gap-1 text-sm font-medium">
            <Star sx={{ fontSize: 16 }} className="text-text-main" />
            <span>{resort.rating || '4.95'}</span>
            <span className="text-text-muted">·</span>
            <span className="underline">124 reviews</span>
            <span className="text-text-muted">·</span>
            <span className="underline">{resort.location}</span>
          </div>
        </section>

        <hr className="border-border-light" />

        {/* Host Info */}
        <section className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold">Hosted by resortss.in</h2>
            <p className="text-text-muted text-sm">{resort.maxGuests} guests · {resort.amenities?.length || 0} amenities</p>
          </div>
          <div className="relative w-12 h-12 bg-bg-offset rounded-full overflow-hidden">
             <Image src={getUserAvatar('Resortss Host')} alt="Host" fill className="object-cover" />
          </div>
        </section>

        <hr className="border-border-light" />

        {/* Highlights */}
        <section className="space-y-5">
           <div className="flex gap-4">
              <Pool className="text-gray-700" />
              <div>
                 <p className="font-bold text-[15px]">Premium Pool Access</p>
                 <p className="text-sm text-text-muted">Beautiful outdoor pool with temperature control.</p>
              </div>
           </div>
           <div className="flex gap-4">
              <VerifiedUser className="text-gray-700" />
              <div>
                 <p className="font-bold text-[15px]">Self check-in</p>
                 <p className="text-sm text-text-muted">Access via digital key on our mobile app.</p>
              </div>
           </div>
        </section>

        <hr className="border-border-light" />

        {/* Description */}
        <section>
          <p className="text-text-main text-[15px] leading-relaxed">
            {resort.description}
          </p>
        </section>

        <hr className="border-border-light" />

        {/* Amenities Grid */}
        <section className="space-y-4">
          <h3 className="text-lg font-bold">What this place offers</h3>
          <div className="grid grid-cols-2 gap-4">
            {resort.amenities.slice(0, 6).map(amenity => (
              <div key={amenity} className="flex items-center gap-3 text-sm font-medium">
                <VerifiedUser sx={{ fontSize: 18 }} className="text-gray-600" />
                <span>{amenity}</span>
              </div>
            ))}
          </div>
          <button className="w-full py-3 border border-text-main rounded-xl font-bold mt-2">
            Show all {resort.amenities.length} amenities
          </button>
        </section>

        <hr className="border-border-light" />

        {/* Reviews */}
        <section className="pb-10">
          <div className="flex items-center gap-2 font-bold text-lg mb-6">
            <Star /> 4.95 · 124 reviews
          </div>
          <div className="space-y-6">
             {[1, 2].map(req => (
               <div key={req} className="space-y-2">
                 <div className="flex items-center gap-3">
                   <div className="w-10 h-10 bg-gray-100 rounded-full relative overflow-hidden">
                     <Image src={`https://i.pravatar.cc/150?u=${req}`} alt="User" fill />
                   </div>
                   <div>
                     <h4 className="font-bold text-sm">Guest {req}</h4>
                     <p className="text-xs text-text-muted">2 weeks ago</p>
                   </div>
                 </div>
                 <p className="text-sm text-text-main line-clamp-3">
                   Exceptional experience. The mobile booking was seamless and the resort exceeded our expectations in every way.
                 </p>
               </div>
             ))}
          </div>
        </section>
      </div>

      {/* Fixed Bottom Booking Widget */}
      <BookingWidget 
        resortId={resort._id || resort.id || ''}
        resortName={resort.name}
        resortLocation={resort.location}
        resortImage={images[0]}
        price={resort.pricePerNight} 
        rating={resort.rating || 4.9} 
        maxGuests={resort.maxGuests}
      />
    </div>
  );
}
