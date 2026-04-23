'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Search, Close, LocationOn, CalendarMonth, People, ArrowBack } from '@mui/icons-material';
import dayjs from 'dayjs';
import StayDatePicker from './StayDatePicker';
import { useRouter, useSearchParams } from 'next/navigation';
import { useBooking } from '@/context/BookingContext';

export default function HeroSearch() {
   const { checkIn, setCheckIn, checkOut, setCheckOut, guests, setGuests } = useBooking();

   const [activeTab, setActiveTab] = useState<'location' | 'dates' | 'guests' | null>(null);
   const [location, setLocation] = useState('');
   const [mounted, setMounted] = useState(false);
   const [showMobileSearch, setShowMobileSearch] = useState(false);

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
         if (e.key === 'Escape') {
            setActiveTab(null);
            setShowMobileSearch(false);
         }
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
      setShowMobileSearch(false);
      router.push(`/?${params.toString()}`);
   };

   const formatDateRange = () => {
      if (!checkIn) return 'Add dates';
      const start = dayjs(checkIn).format('MMM D');
      const end = checkOut ? dayjs(checkOut).format('MMM D') : '';
      return end ? `${start} – ${end}` : start;
   };

   if (!mounted) return <div className="h-12 md:h-[120px]" />;

   return (
      <div className="w-full flex justify-center">
         
         {/* MOBILE TRIGGER - Compact pill shown initially */}
         <div 
            onClick={() => setShowMobileSearch(true)}
            className="md:hidden w-full flex items-center gap-3 px-4 py-3 bg-white border border-border-light rounded-full shadow-md active:scale-95 transition-all"
         >
            <Search className="text-brand" />
            <div className="flex flex-col">
               <span className="text-[13px] font-bold text-text-main leading-tight">
                  {location || 'Where to?'}
               </span>
               <span className="text-[11px] text-text-muted leading-tight">
                  {formatDateRange()} · {guests} guest{guests > 1 ? 's' : ''}
               </span>
            </div>
         </div>

         {/* FULLSCREEN MOBILE SEARCH OVERLAY */}
         {showMobileSearch && (
            <div className="fixed inset-0 z-[1000] bg-white animate-in slide-in-from-bottom duration-300 flex flex-col md:hidden">
               <div className="p-4 flex items-center gap-4">
                  <button onClick={() => setShowMobileSearch(false)} className="p-2 -ml-2">
                     <ArrowBack />
                  </button>
                  <h2 className="text-lg font-bold">Search resorts</h2>
               </div>

               <div className="flex-1 overflow-y-auto px-4 pb-20 space-y-4">
                  {/* Location Section */}
                  <div className="bg-bg-offset rounded-2xl p-4">
                     <div className="flex items-center gap-3 mb-3">
                        <LocationOn className="text-text-muted" />
                        <span className="font-bold">Where to?</span>
                     </div>
                     <input 
                        type="text" 
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        placeholder="Search destinations"
                        className="w-full bg-white border border-border-light rounded-xl px-4 py-3 text-[16px] outline-none focus:border-brand"
                     />
                     <div className="mt-4 flex gap-2 overflow-x-auto no-scrollbar pb-1">
                        {['Goa', 'Manali', 'Coorg', 'Munnar'].map(city => (
                           <button 
                              key={city}
                              onClick={() => setLocation(city)}
                              className="px-4 py-2 bg-white border border-border-light rounded-full text-sm font-medium whitespace-nowrap"
                           >
                              {city}
                           </button>
                        ))}
                     </div>
                  </div>

                  {/* Dates Section */}
                  <div className="bg-bg-offset rounded-2xl p-4">
                     <div className="flex items-center gap-3 mb-3">
                        <CalendarMonth className="text-text-muted" />
                        <span className="font-bold">When?</span>
                     </div>
                     <div className="bg-white rounded-xl overflow-hidden">
                        <StayDatePicker 
                           checkIn={checkIn}
                           checkOut={checkOut}
                           onSelect={(s, e) => {
                              setCheckIn(s);
                              setCheckOut(e);
                           }}
                           onClear={() => {
                              setCheckIn('');
                              setCheckOut('');
                           }}
                           isMobile={true}
                        />
                     </div>
                  </div>

                  {/* Guests Section */}
                  <div className="bg-bg-offset rounded-2xl p-4">
                     <div className="flex items-center gap-3 mb-3">
                        <People className="text-text-muted" />
                        <span className="font-bold">How many?</span>
                     </div>
                     <div className="flex items-center justify-between bg-white rounded-xl p-4">
                        <div className="flex flex-col">
                           <span className="font-bold">Guests</span>
                           <span className="text-xs text-text-muted">Ages 13+</span>
                        </div>
                        <div className="flex items-center gap-4">
                           <button onClick={() => setGuests(Math.max(1, guests - 1))} className="w-10 h-10 border border-border-light rounded-full flex items-center justify-center font-bold">–</button>
                           <span className="font-bold">{guests}</span>
                           <button onClick={() => setGuests(guests + 1)} className="w-10 h-10 border border-border-light rounded-full flex items-center justify-center font-bold">+</button>
                        </div>
                     </div>
                  </div>
               </div>

               <div className="p-4 border-t border-border-light bg-white sticky bottom-0 flex items-center justify-between">
                  <button onClick={() => { setLocation(''); setCheckIn(''); setCheckOut(''); setGuests(1); }} className="text-sm font-bold underline">Clear all</button>
                  <button 
                     onClick={handleSearch}
                     className="bg-brand text-white px-8 py-3 rounded-xl font-bold flex items-center gap-2"
                  >
                     <Search />
                     Search
                  </button>
               </div>
            </div>
         )}

         {/* DESKTOP SEARCH BAR - Original logic */}
         <div ref={searchRef} className="hidden md:block relative z-[300] w-full max-w-[850px]">
            {activeTab && (
               <div
                  className="fixed inset-0 bg-black/10 z-[250] hidden lg:block"
                  onClick={() => setActiveTab(null)}
               />
            )}

            <div
               className={`
               bg-white rounded-full border border-border-light shadow-lg
               flex flex-row
               transition-all duration-300 mx-auto
               ${activeTab ? 'bg-[#f7f7f7] shadow-xl ring-1 ring-black/5' : 'hover:shadow-xl'}
            `}
            >
               {/* LOCATION */}
               <div
                  onClick={() => setActiveTab('location')}
                  className={`
                     flex-1 px-8 py-3.5 cursor-pointer
                     hover:bg-[#EBEBEB] transition-all flex flex-col justify-center
                     ${activeTab === 'location' ? 'bg-white shadow-lg scale-[1.02] rounded-full' : 'rounded-full'}
                  `}
               >
                  <span className="text-[12px] font-extrabold uppercase tracking-widest text-text-main">Location</span>
                  <input
                     type="text"
                     value={location}
                     onChange={(e) => setLocation(e.target.value)}
                     placeholder="Try Goa, Manali..."
                     className="bg-transparent outline-none text-[14px] mt-1 placeholder:text-gray-400 font-medium"
                  />
               </div>

               <div className="w-[1px] h-8 bg-border-main self-center" />

               {/* DATES */}
               <div
                  onClick={() => setActiveTab('dates')}
                  className={`
                     flex-1 px-8 py-3.5 cursor-pointer
                     hover:bg-[#EBEBEB] transition-all flex flex-col justify-center
                     ${activeTab === 'dates' ? 'bg-white shadow-lg scale-[1.02] rounded-full' : 'rounded-full'}
                  `}
               >
                  <span className="text-[12px] font-extrabold uppercase tracking-widest text-text-main">Check in / out</span>
                  <span className={`text-[14px] mt-1 font-medium ${checkIn ? 'text-text-main' : 'text-gray-400'}`}>
                     {formatDateRange()}
                  </span>
               </div>

               <div className="w-[1px] h-8 bg-border-main self-center" />

               {/* GUESTS */}
               <div
                  onClick={() => setActiveTab('guests')}
                  className={`
                     flex-1 pl-8 pr-2 py-3.5 cursor-pointer
                     hover:bg-[#EBEBEB] transition-all flex flex-row items-center justify-between
                     ${activeTab === 'guests' ? 'bg-white shadow-lg scale-[1.02] rounded-full' : 'rounded-full'}
                  `}
               >
                  <div className="flex flex-col justify-center">
                     <span className="text-[12px] font-extrabold uppercase tracking-widest text-text-main">Guests</span>
                     <span className={`block text-[14px] mt-1 font-medium ${guests > 1 ? 'text-text-main' : 'text-gray-400'}`}>
                        {guests} {guests === 1 ? 'guest' : 'guests'}
                     </span>
                  </div>

                  <button
                     onClick={(e) => {
                        e.stopPropagation();
                        handleSearch();
                     }}
                     className="bg-brand text-white w-12 h-12 rounded-full flex items-center justify-center hover:bg-brand-dark transition-all shadow-md active:scale-95"
                  >
                     <Search sx={{ fontSize: 22 }} />
                  </button>
               </div>
            </div>

            {/* DROPDOWNS (Desktop Only) */}
            {activeTab && (
               <div className="absolute top-[calc(100%+12px)] left-0 right-0 z-[301]">
                  {activeTab === 'location' && (
                     <div className="bg-white w-[450px] p-6 rounded-[32px] shadow-2xl border">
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

                  {activeTab === 'guests' && (
                     <div className="bg-white w-[400px] p-6 rounded-[32px] shadow-2xl border ml-auto">
                        <div className="flex items-center justify-between">
                           <div>
                              <h4 className="font-bold">Guests</h4>
                              <p className="text-sm text-gray-500">Ages 13+</p>
                           </div>
                           <div className="flex items-center gap-4">
                              <button onClick={() => setGuests(Math.max(1, guests - 1))} className="w-10 h-10 border rounded-full">–</button>
                              <span className="font-bold">{guests}</span>
                              <button onClick={() => setGuests(guests + 1)} className="w-10 h-10 border rounded-full">+</button>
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