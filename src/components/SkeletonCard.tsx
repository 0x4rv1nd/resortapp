'use client';

import React from 'react';

export default function SkeletonCard() {
  return (
    <div className="w-full flex flex-col gap-3">
      {/* Image Skeleton */}
      <div className="relative aspect-[1/1] w-full overflow-hidden rounded-2xl bg-[#f7f7f7] animate-pulse">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#f3f3f3] to-transparent animate-shimmer" />
      </div>

      {/* Info Skeletons */}
      <div className="space-y-2 px-1">
        <div className="flex justify-between items-center">
           <div className="h-4 w-3/4 bg-[#f3f3f3] rounded-md animate-pulse" />
           <div className="h-4 w-1/4 bg-[#f3f3f3] rounded-md animate-pulse ml-4" />
        </div>
        <div className="h-4 w-1/2 bg-[#f3f3f3] rounded-md animate-pulse" />
        <div className="h-5 w-1/3 bg-[#f3f3f3] rounded-md animate-pulse pt-2" />
        <div className="flex gap-2 pt-1">
           <div className="h-3 w-16 bg-[#f3f3f3] rounded-md animate-pulse" />
           <div className="h-3 w-16 bg-[#f3f3f3] rounded-md animate-pulse" />
        </div>
      </div>

    </div>
  );
}
