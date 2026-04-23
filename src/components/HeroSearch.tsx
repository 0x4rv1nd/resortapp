'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Search } from '@mui/icons-material';
import dayjs from 'dayjs';
import StayDatePicker from './StayDatePicker';
import { useRouter, useSearchParams } from 'next/navigation';
import { useBooking } from '@/context/BookingContext';

export default function HeroSearch() {
   const { checkIn, setCheckIn, checkOut, setCheckOut, guests, setGuests } = useBooking();

   const [activeTab, setActiveTab] = useState<'location' | 'dates' | 'guests' | null>(null);
   const [location, setLocation] = useState('');
   const [mounted, setMounted] = useState(false);

   const router = useRouter();
   const searchParams = useSearchParams();
   const searchRef = useRef<HTMLDivElement>(null);

   useEffect(() => {
      setMounted(true);
      if (searchParams.get('location')) setLocation(searchParams.get('location') as string);
      if (searchParams.get('guests')) setGuests(parseInt(searchParams.get('guests') as string));
      if (searchParams.get('checkIn')) setCheckIn(searchParams.get('checkIn') as string);
      if (searchParams.get('checkOut')) setCheckOut(searchParams.get('checkOut') as string);
   }, [searchParams, setGuests, setCheckIn, setCheckOut]);

   // Close on outside click / ESC
   useEffect(() => {
      function handleClickOutside(event: MouseEvent) {
         if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
            setActiveTab(null);
         }
      }
      function handleEsc(e: KeyboardEvent) {
         if (e.key === 'Escape') setActiveTab(null);
      }
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleEsc);
      return () => {
         document.removeEventListener('mousedown', handleClickOutside);
         document.removeEventListener('keydown', handleEsc);
      };
   }, []);

   const handleSearch = () => {
      const params = new URLSearchParams();

      if (location) params.set('location', location);
      else params.delete('location');

      if (checkIn) params.set('checkIn', checkIn);
      else params.delete('checkIn');

      if (checkOut) params.set('checkOut', checkOut);
      else params.delete('checkOut');

      if (guests > 1) params.set('guests', guests.toString());
      else params.delete('guests');

      setActiveTab(null);
      router.push(`/?${params.toString()}`);
   };

   const formatDateRange = () => {
      if (!checkIn) return 'Add dates';
      const start = dayjs(checkIn).format('MMM D');
      const end = checkOut ? dayjs(checkOut).format('MMM D') : '';
      return end ? `${start} – ${end}` : start;
   };

   if (!mounted) return <div className="h-[120px]" />;

   return (
      <div className="w-full flex justify-center">

         {/* Overlay (mobile only) */}
            {activeTab && (
               <div
                  className="fixed inset-0 bg-black/40 z-[250] lg:hidden"
                  onClick={() => setActiveTab(null)}
               />
            )}

            <div ref={searchRef} className="relative z-[300] w-full max-w-[850px]">

               {/* SEARCH BAR */}
               <div
                  className={`
                  bg-white rounded-[20px] md:rounded-full border border-border-light shadow-lg
                  flex flex-col md:flex-row
                  transition-all duration-300 mx-auto
                  ${activeTab ? 'bg-[#f7f7f7] shadow-xl ring-1 ring-black/5' : 'hover:shadow-xl'}
               `}
               >

                  {/* LOCATION */}
                  <div
                     onClick={() => setActiveTab('location')}
                     className={`
                        flex-1 px-6 py-2.5 md:py-3.5 md:pl-8 md:pr-6 cursor-pointer
                        hover:bg-[#EBEBEB] transition-all flex flex-col justify-center
                        ${activeTab === 'location' ? 'bg-white shadow-lg scale-[1.01] md:scale-[1.02] rounded-[20px] md:rounded-full' : 'rounded-[20px] md:rounded-full'}
                     `}
                  >
                     <span className="text-[10px] md:text-[12px] font-extrabold uppercase tracking-widest text-text-main">Location</span>
                     <input
                        type="text"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        placeholder="Try Goa, Manali..."
                        className="bg-transparent outline-none text-[13px] md:text-[14px] mt-0.5 md:mt-1 placeholder:text-gray-400 font-medium"
                     />
                  </div>

                  <div className="hidden md:block w-[1px] h-8 bg-border-main self-center" />

                  {/* DATES */}
                  <div
                     onClick={() => setActiveTab('dates')}
                     className={`
                        flex-1 px-6 py-2.5 md:py-3.5 md:px-8 cursor-pointer
                        hover:bg-[#EBEBEB] transition-all flex flex-col justify-center
                        ${activeTab === 'dates' ? 'bg-white shadow-lg scale-[1.01] md:scale-[1.02] rounded-[20px] md:rounded-full' : 'rounded-[20px] md:rounded-full'}
                     `}
                  >
                     <span className="text-[10px] md:text-[12px] font-extrabold uppercase tracking-widest text-text-main">Check in / out</span>
                     <span className={`text-[13px] md:text-[14px] mt-0.5 md:mt-1 font-medium ${checkIn ? 'text-text-main' : 'text-gray-400'}`}>
                        {formatDateRange()}
                     </span>
                  </div>

                  <div className="hidden md:block w-[1px] h-8 bg-border-main self-center" />

                  {/* GUESTS */}
                  <div
                     onClick={() => setActiveTab('guests')}
                     className={`
                        flex-1 px-6 py-2.5 md:py-3.5 md:pl-8 md:pr-2 cursor-pointer
                        hover:bg-[#EBEBEB] transition-all flex flex-col md:flex-row items-start md:items-center justify-between
                        ${activeTab === 'guests' ? 'bg-white shadow-lg scale-[1.01] md:scale-[1.02] rounded-[20px] md:rounded-full' : 'rounded-[20px] md:rounded-full'}
                     `}
                  >
                     <div className="flex flex-col justify-center">
                        <span className="text-[10px] md:text-[12px] font-extrabold uppercase tracking-widest text-text-main">Guests</span>
                        <span className={`block text-[13px] md:text-[14px] mt-0.5 md:mt-1 font-medium ${guests > 1 ? 'text-text-main' : 'text-gray-400'}`}>
                           {guests} {guests === 1 ? 'guest' : 'guests'}
                        </span>
                     </div>

                     {/* SEARCH BUTTON */}
                     <button
                        onClick={(e) => {
                           e.stopPropagation();
                           handleSearch();
                        }}
                        className="
                           bg-brand text-white
                           w-full md:w-12 h-10 md:h-12
                           rounded-xl md:rounded-full
                           flex items-center justify-center
                           mt-3 md:mt-0
                           hover:bg-brand-dark transition-all shadow-md active:scale-95
                        "
                     >
                        <Search sx={{ fontSize: { xs: 20, md: 22 } }} />
                        <span className="md:hidden ml-2 font-bold text-[14px]">Search</span>
                     </button>
                  </div>
               </div>

               {/* DROPDOWN */}
               {activeTab && (
                  <div
                     className={`
                        absolute top-[calc(100%+12px)] left-0 right-0
                        max-h-[70dvh] overflow-y-auto lg:overflow-visible lg:max-h-none
                        ${
                           activeTab === 'guests'
                              ? 'lg:left-auto lg:right-0'
                              : 'lg:right-auto lg:left-0'
                        }
                        z-[301]
                     `}
                  >

                     {/* LOCATION DROPDOWN */}
                     {activeTab === 'location' && (
                        <div className="bg-white w-full lg:w-[450px] p-6 rounded-2xl lg:rounded-[32px] shadow-2xl border">
                           <h4 className="text-xs font-bold uppercase mb-4">Popular destinations</h4>
                           <div className="grid grid-cols-3 gap-3">
                              {['Goa', 'Kerala', 'Himalayas', 'Rajasthan', 'Munnar', 'Coorg'].map(city => (
                                 <div
                                    key={city}
                                    onClick={() => {
                                       setLocation(city);
                                       setActiveTab('dates');
                                    }}
                                    className="p-4 rounded-xl hover:bg-gray-100 cursor-pointer text-center"
                                 >
                                    <div className="text-xl">📍</div>
                                    <div className="text-sm">{city}</div>
                                 </div>
                              ))}
                           </div>
                        </div>
                     )}

                     {/* DATE PICKER */}
                     {activeTab === 'dates' && (
                        <StayDatePicker
                           checkIn={checkIn}
                           checkOut={checkOut}
                           onSelect={(s, e) => {
                              setCheckIn(s);
                              setCheckOut(e);
                              if (e) setActiveTab('guests');
                           }}
                           onClear={() => {
                              setCheckIn('');
                              setCheckOut('');
                           }}
                           isMobile={false}
                        />
                     )}

                     {/* GUESTS */}
                     {activeTab === 'guests' && (
                        <div className="bg-white w-full lg:w-[400px] p-6 rounded-2xl lg:rounded-[32px] shadow-2xl border">
                           <div className="flex items-center justify-between">
                              <div>
                                 <h4 className="font-bold">Guests</h4>
                                 <p className="text-sm text-gray-500">Ages 13+</p>
                              </div>

                              <div className="flex items-center gap-4">
                                 <button
                                    onClick={() => setGuests(Math.max(1, guests - 1))}
                                    className="w-10 h-10 border rounded-full"
                                 >
                                    –
                                 </button>

                                 <span className="font-bold">{guests}</span>

                                 <button
                                    onClick={() => setGuests(guests + 1)}
                                    className="w-10 h-10 border rounded-full"
                                 >
                                    +
                                 </button>
                              </div>
                           </div>
                        </div>
                     )}
                  </div>
               )}
            </div>
      </div>
   );
}