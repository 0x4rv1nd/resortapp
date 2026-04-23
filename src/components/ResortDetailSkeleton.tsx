'use client';

import React from 'react';

export default function ResortDetailSkeleton() {
  return (
    <div className="max-w-[1120px] mx-auto px-4 md:px-10 py-8 animate-in fade-in duration-500">
      {/* Title & Setup */}
      <div className="h-8 w-3/4 md:w-1/2 bg-[#f3f3f3] rounded-xl animate-pulse mb-4" />
      <div className="flex gap-4 mb-6">
        <div className="h-5 w-24 bg-[#f3f3f3] rounded-lg animate-pulse" />
        <div className="h-5 w-32 bg-[#f3f3f3] rounded-lg animate-pulse" />
      </div>

      {/* Hero Image Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 h-[400px] md:h-[500px] mb-8 overflow-hidden rounded-2xl">
        <div className="w-full h-full bg-[#f3f3f3] animate-pulse" />
        <div className="hidden md:grid grid-cols-2 grid-rows-2 gap-2">
          <div className="w-full h-full bg-[#f3f3f3] animate-pulse" />
          <div className="w-full h-full bg-[#f3f3f3] animate-pulse" />
          <div className="w-full h-full bg-[#f3f3f3] animate-pulse" />
          <div className="w-full h-full bg-[#f3f3f3] animate-pulse" />
        </div>
      </div>

      {/* Main Layout */}
      <div className="flex flex-col lg:flex-row gap-12">
        {/* Left Column (Info) */}
        <div className="w-full lg:w-2/3 space-y-8">
          <div className="flex justify-between items-center border-b pb-6">
            <div className="space-y-3 flex-1">
              <div className="h-6 w-1/2 bg-[#f3f3f3] rounded-lg animate-pulse" />
              <div className="h-4 w-1/3 bg-[#f3f3f3] rounded-lg animate-pulse" />
            </div>
            <div className="w-14 h-14 bg-[#f3f3f3] rounded-full animate-pulse flex-shrink-0 ml-4" />
          </div>

          <div className="space-y-4">
            <div className="h-4 w-full bg-[#f3f3f3] rounded-lg animate-pulse" />
            <div className="h-4 w-full bg-[#f3f3f3] rounded-lg animate-pulse" />
            <div className="h-4 w-5/6 bg-[#f3f3f3] rounded-lg animate-pulse" />
            <div className="h-4 w-2/3 bg-[#f3f3f3] rounded-lg animate-pulse" />
          </div>
        </div>

        {/* Right Column (Booking Widget) */}
        <div className="w-full lg:w-1/3">
          <div className="border rounded-2xl p-6 shadow-xl space-y-4 sticky top-28 bg-white">
            <div className="h-8 w-1/3 bg-[#f3f3f3] rounded-lg animate-pulse mb-6" />
            <div className="h-14 w-full bg-[#f3f3f3] rounded-xl animate-pulse" />
            <div className="h-14 w-full bg-[#f3f3f3] rounded-xl animate-pulse" />
            <div className="h-12 w-full bg-[#f3f3f3] rounded-xl mt-4 animate-pulse" />
          </div>
        </div>
      </div>
    </div>
  );
}
