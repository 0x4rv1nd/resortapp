'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Search, Tune } from '@mui/icons-material';
import { useRouter } from 'next/navigation';

export default function GlobalSearch() {
  const [expanded, setExpanded] = useState(false);
  const [location, setLocation] = useState('');
  const router = useRouter();
  const searchRef = useRef<HTMLDivElement>(null);

  const [showDestinations, setShowDestinations] = useState(false);

  const PRESET_DESTINATIONS = [
    { name: "I'm flexible", icon: "📍" },
    { name: "Goa", icon: "🏖️" },
    { name: "Rajasthan", icon: "🏰" },
    { name: "Kerala", icon: "🛶" },
    { name: "Himalayas", icon: "⛰️" }
  ];

  // Close when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setExpanded(false);
        setShowDestinations(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearch = () => {
    setExpanded(false);
    setShowDestinations(false);
    const params = new URLSearchParams();
    if (location.trim() && location.trim() !== "I'm flexible") {
      params.set('location', location.trim());
    }
    router.push(`/?${params.toString()}`);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  return (
    <div ref={searchRef} className="relative mx-auto flex justify-center items-center w-full max-w-[800px] h-[52px]">
      {/* Collapsed State */}
      <div 
        className={`transition-all duration-300 ease-in-out absolute transform w-full px-2 md:px-0 ${expanded ? 'opacity-0 scale-95 pointer-events-none' : 'opacity-100 scale-100 z-10'}`}
      >
        <div className="flex items-center gap-3 w-full mx-auto md:w-fit md:min-w-[340px]">
          <div 
            onClick={() => setExpanded(true)}
            className="flex items-center gap-2 bg-white border border-border-light rounded-full py-2 pl-4 pr-2 shadow-[0_2px_8px_rgba(0,0,0,0.08)] hover:shadow-[0_2px_12px_rgba(0,0,0,0.12)] transition-shadow cursor-pointer flex-1"
          >
            <button className="text-[14px] font-medium px-2 text-text-main flex-1 text-left truncate">
              {location && location !== "I'm flexible" ? location : 'Anywhere'}
            </button>
            <div className="h-6 w-[1px] bg-border-light hidden sm:block" />
            <button className="text-[14px] font-medium px-2 text-text-main flex-1 text-center truncate hidden sm:block">
              Any week
            </button>
            <div className="h-6 w-[1px] bg-border-light hidden sm:block" />
            <button className="text-[14px] font-normal px-2 text-text-muted flex-1 text-left truncate hidden sm:block">
              Add guests
            </button>
            <div className="bg-brand p-2.5 rounded-full text-white ml-auto flex-shrink-0 shadow-sm transition-transform hover:scale-105">
              <Search sx={{ fontSize: 18, strokeWidth: 1 }} />
            </div>
          </div>
          
          {/* Creative Filter Button for Mobile */}
          <button 
            onClick={() => router.push(`/?filters=open`)}
            className="flex md:hidden items-center justify-center p-[12px] border border-border-light rounded-full bg-white shadow-[0_2px_8px_rgba(0,0,0,0.08)] hover:shadow-md transition-shadow flex-shrink-0 text-text-main active:scale-95"
          >
            <Tune sx={{ fontSize: 20 }} />
          </button>
        </div>
      </div>

      {/* Expanded State */}
      <div 
        className={`transition-all duration-300 ease-in-out origin-top w-full px-2 md:px-0 z-20 ${expanded ? 'opacity-100 scale-100 translate-y-2 md:translate-y-3' : 'opacity-0 scale-95 pointer-events-none translate-y-0 absolute'}`}
      >
        <div className="bg-[#ebebeb] border border-border-light rounded-[32px] md:rounded-full flex flex-col md:flex-row items-center shadow-xl w-full min-h-[66px] p-2 md:p-0">
          
          {/* Where Section */}
          <div className="flex-1 w-full md:w-auto relative group">
            <div 
              onClick={() => setShowDestinations(true)}
              className="px-6 py-4 md:py-3 hover:bg-white rounded-[24px] md:rounded-full cursor-pointer transition-all focus-within:bg-white focus-within:shadow-md w-full"
            >
              <div className="text-[12px] font-bold text-text-main">Where</div>
              <input 
                type="text" 
                placeholder="Search destinations" 
                className="bg-transparent border-none outline-none text-[15px] text-text-muted w-full focus:text-text-main mt-[2px]"
                value={location}
                onChange={(e) => {
                  setLocation(e.target.value);
                  setShowDestinations(true);
                }}
                onKeyDown={handleKeyDown}
              />
            </div>
            
            {/* Search Suggestions Dropdown */}
            {showDestinations && expanded && (
              <div 
                className="absolute top-full left-0 mt-4 md:mt-6 w-full md:w-[420px] bg-white rounded-3xl p-6 shadow-2xl border border-border-light z-50 animate-in fade-in zoom-in-95 duration-200"
              >
                <h4 className="text-[12px] font-bold text-text-main mb-4 px-2">Search by region</h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {PRESET_DESTINATIONS.map(dest => (
                    <div 
                      key={dest.name} 
                      onClick={(e) => { 
                        e.stopPropagation();
                        setLocation(dest.name); 
                        setShowDestinations(false); 
                      }}
                      className="flex flex-col items-center justify-center gap-2 cursor-pointer hover:bg-bg-offset p-4 rounded-2xl transition-all border border-transparent hover:border-border-main"
                    >
                      <div className="text-[28px]">{dest.icon}</div>
                      <span className="text-[14px] text-text-main text-center leading-tight whitespace-nowrap">
                        {dest.name}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
          
          <div className="h-[1px] w-full md:h-8 md:w-[1px] bg-border-main hidden md:block" />
          
          <div className="flex-1 w-full md:w-auto px-6 py-4 md:py-3 hover:bg-white rounded-[24px] md:rounded-full cursor-pointer group flex flex-col justify-center transition-all hidden md:flex">
            <div className="text-[12px] font-bold text-text-main">Check in</div>
            <div className="text-[14px] text-text-muted mt-[2px]">Add dates</div>
          </div>
          
          <div className="h-8 w-[1px] bg-border-main hidden md:block" />
          
          <div className="flex-1 w-full md:w-auto px-6 py-4 md:py-3 hover:bg-white rounded-[24px] md:rounded-full cursor-pointer group flex flex-col justify-center transition-all hidden md:flex">
            <div className="text-[12px] font-bold text-text-main">Check out</div>
            <div className="text-[14px] text-text-muted mt-[2px]">Add dates</div>
          </div>
          
          <div className="h-8 w-[1px] bg-border-main hidden md:block" />
          
          <div className="flex w-full md:w-auto pl-6 pr-2 py-2 hover:bg-white rounded-[24px] md:rounded-full cursor-pointer items-center justify-between group transition-all mt-2 md:mt-0">
            <div className="flex flex-col justify-center hidden md:flex mr-4">
              <div className="text-[12px] font-bold text-text-main">Who</div>
              <div className="text-[14px] text-text-muted mt-[2px]">Add guests</div>
            </div>
            
            {/* Search Button */}
            <button 
              onClick={(e) => { e.stopPropagation(); handleSearch(); }}
              className="bg-brand text-white w-full md:w-auto px-6 md:px-0 md:w-[100px] py-4 md:py-0 md:h-12 rounded-full flex items-center justify-center gap-2 hover:bg-brand-dark transition-all shadow-md active:scale-95"
            >
              <Search sx={{ fontSize: 22 }} />
              <span className="font-bold text-[16px] md:hidden">Search</span>
            </button>
          </div>
        </div>
      </div>

      {/* Background overlay when expanded */}
      {expanded && (
        <div 
          className="fixed inset-0 top-[80px] md:top-[100px] -z-10 bg-black/25 backdrop-blur-sm transition-opacity" 
          onClick={() => { setExpanded(false); setShowDestinations(false); }}
        />
      )}
    </div>
  );
}
