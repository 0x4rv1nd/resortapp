'use client';

import React, { useState } from 'react';
import { Star } from '@mui/icons-material';
import { CircularProgress } from '@mui/material';
import { formatRupee } from '@/lib/formatRupee';
import { encryptData } from '@/lib/encrypt';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useBooking } from '@/context/BookingContext';

interface BookingWidgetProps {
  resortId: string;
  resortName: string;
  resortLocation: string;
  resortImage: string;
  price: number;
  rating: number;
  reviewsCount?: number;
  maxGuests: number;
}

export default function BookingWidget({ 
  resortId, resortName, resortLocation, resortImage, price, rating, reviewsCount = 124, maxGuests 
}: BookingWidgetProps) {
  const { checkIn, setCheckIn, checkOut, setCheckOut, guests, setGuests, rooms, setRooms } = useBooking();
  const { data: session } = useSession();
  const router = useRouter();
  const [isCheckingAvailability, setIsCheckingAvailability] = React.useState(false);
  
  React.useEffect(() => {
    if (checkIn && checkOut) {
      setIsCheckingAvailability(true);
      const timer = setTimeout(() => setIsCheckingAvailability(false), 800);
      return () => clearTimeout(timer);
    }
  }, [checkIn, checkOut]);
  
  // Calculate nights
  const getDaysDiff = (start: string, end: string) => {
    if (!start || !end) return 0;
    const diffTime = Math.abs(new Date(end).getTime() - new Date(start).getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };
  
  const nights = getDaysDiff(checkIn, checkOut) || 1;
  const total = price * nights * rooms;
  const [loading, setLoading] = useState(false);

  const handleReserve = async () => {
    if (!session) {
      router.push('/login?callbackUrl=' + window.location.pathname);
      return;
    }
    
    if (!checkIn || !checkOut) {
      alert('Please select check-in and check-out dates');
      return;
    }

    const bookingData: any = {
      resortId,
      resortName,
      resortLocation,
      resortImage,
      checkInDate: new Date(checkIn).toISOString(),
      checkOutDate: new Date(checkOut).toISOString(),
      numberOfGuests: guests,
      numberOfRooms: rooms,
      totalPrice: price * getDaysDiff(checkIn, checkOut) * rooms,
    };

    try {
      setLoading(true);
      const encryptedData = encryptData(bookingData);
      router.push(`/payment?data=${encryptedData}`);
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Failed to proceed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="
      lg:sticky lg:top-28 
      bg-white border-t lg:border border-border-light 
      lg:rounded-2xl p-4 lg:p-6 
      shadow-[0_-4px_12px_rgba(0,0,0,0.05)] lg:shadow-xl 
      fixed bottom-0 left-0 right-0 lg:static 
      z-50 lg:z-10
      w-full lg:max-w-[400px] lg:ml-auto
    ">
      <div className="flex justify-between items-center lg:items-baseline mb-4 lg:mb-6">
        <div className="hidden lg:block">
          <span className="text-[22px] font-bold text-text-main">{formatRupee(price)}</span>
          <span className="text-[16px] text-text-main font-normal"> night</span>
        </div>
        <div className="lg:hidden flex flex-col">
           <div className="flex items-center gap-1">
             <span className="text-[18px] font-bold text-text-main">{formatRupee(price)}</span>
             <span className="text-[14px] text-text-main font-normal"> night</span>
           </div>
           <div className="flex items-center gap-1">
             <Star sx={{ fontSize: 12 }} className="text-text-main" />
             <span className="text-[12px] font-bold text-text-main">{rating}</span>
           </div>
        </div>
        <div className="hidden lg:flex items-center gap-1">
          <Star sx={{ fontSize: 14 }} className="text-text-main" />
          <span className="text-[14px] font-bold text-text-main">{rating}</span>
          <span className="text-text-muted text-[14px]">·</span>
          <span className="text-text-muted text-[14px] underline cursor-pointer">{reviewsCount} reviews</span>
        </div>

        <button 
          onClick={handleReserve}
          disabled={isCheckingAvailability || loading}
          className="lg:hidden bg-brand text-white px-8 py-3 rounded-xl font-bold text-[15px] hover:bg-brand-dark transition-all active:scale-95 disabled:opacity-70"
        >
          {isCheckingAvailability || loading ? (
            <CircularProgress size={18} color="inherit" />
          ) : (
            'Reserve'
          )}
        </button>
      </div>

      <div className="hidden lg:block">
        <div className="border border-border-main rounded-xl overflow-hidden mb-4">
          <div className="flex border-b border-border-main">
            <div className="flex-1 p-3 border-r border-border-main hover:bg-bg-offset transition-colors cursor-pointer relative overflow-hidden">
              <label className="block text-[10px] font-black uppercase text-text-main tracking-wider">Check-in</label>
              <input 
                type="date"
                value={checkIn}
                min={new Date().toISOString().split('T')[0]}
                onChange={(e) => {
                  setCheckIn(e.target.value);
                  if (checkOut && new Date(e.target.value) >= new Date(checkOut)) {
                    setCheckOut('');
                  }
                }}
                onClick={(e) => e.currentTarget.showPicker?.()}
                className="bg-transparent border-none outline-none text-[14px] text-text-main w-full font-medium mt-0.5 cursor-pointer"
              />
            </div>
            <div className="flex-1 p-3 hover:bg-bg-offset transition-colors cursor-pointer relative overflow-hidden">
              <label className="block text-[10px] font-black uppercase text-text-main tracking-wider">Check-out</label>
              <input 
                type="date" 
                value={checkOut}
                min={checkIn || new Date().toISOString().split('T')[0]}
                onChange={(e) => setCheckOut(e.target.value)}
                onClick={(e) => e.currentTarget.showPicker?.()}
                className="bg-transparent border-none outline-none text-[14px] text-text-main w-full font-medium mt-0.5 cursor-pointer"
              />
            </div>
          </div>
          <div className="flex">
            <div className="p-3 flex-[1.5] border-r border-border-main hover:bg-bg-offset transition-colors cursor-pointer relative">
              <label className="block text-[10px] font-black uppercase text-text-main tracking-wider">Guests</label>
              <input 
                type="number"
                min={1}
                max={maxGuests}
                value={guests}
                onChange={(e) => setGuests(parseInt(e.target.value) || 1)}
                className="bg-transparent border-none outline-none text-[14px] text-text-main w-full font-medium mt-0.5"
              />
            </div>
            <div className="p-3 flex-1 hover:bg-bg-offset transition-colors cursor-pointer relative">
              <label className="block text-[10px] font-black uppercase text-text-main tracking-wider">Rooms</label>
              <input 
                type="number"
                min={1}
                value={rooms}
                onChange={(e) => setRooms(parseInt(e.target.value) || 1)}
                className="bg-transparent border-none outline-none text-[14px] text-text-main w-full font-medium mt-0.5"
              />
            </div>
          </div>
        </div>

        <button 
          onClick={handleReserve}
          disabled={isCheckingAvailability || loading}
          className="w-full bg-brand text-white py-3.5 rounded-xl font-bold text-[16px] mb-4 hover:bg-brand-dark transition-all shadow-md active:scale-95 disabled:opacity-70 disabled:cursor-wait"
        >
          {isCheckingAvailability || loading ? (
            <CircularProgress size={20} color="inherit" />
          ) : (
            !checkIn || !checkOut ? 'Request Booking' : 'Reserve'
          )}
        </button>

        <p className="text-center text-[13px] text-text-muted mb-6 font-medium">You won't be charged yet</p>

        <div className="space-y-4">
          <div className="flex justify-between text-[15px] text-text-main">
            <span className="underline">{formatRupee(price)} x {nights} nights x {rooms} rooms</span>
            <span className="font-medium">{formatRupee(total)}</span>
          </div>
          <hr className="border-border-light" />
          <div className="flex justify-between text-[17px] font-extrabold text-text-main pt-2">
            <span>Total before taxes</span>
            <span>{formatRupee(total)}</span>
          </div>
        </div>
        
        {/* Report Button (Small) */}
        <div className="mt-8 flex justify-center">
          <button className="flex items-center gap-2 text-text-muted text-[13px] font-bold hover:underline opacity-60 hover:opacity-100 transition-opacity">
            <span>Report this listing</span>
          </button>
        </div>
      </div>
    </div>
  );
}
