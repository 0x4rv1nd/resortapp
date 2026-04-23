'use client';

import React from 'react';

export default function Loading() {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-white/80 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="relative flex flex-col items-center gap-4">
        {/* Animated Brand Loader */}
        <div className="relative w-16 h-16">
          <div className="absolute inset-0 border-4 border-gray-100 rounded-full"></div>
          <div className="absolute inset-0 border-4 border-brand border-t-transparent rounded-full animate-spin"></div>
        </div>
        <div className="text-brand font-bold text-lg tracking-wider animate-pulse">resortss.in</div>
      </div>
    </div>
  );
}
