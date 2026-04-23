'use client';

import React from 'react';

export default function PageSkeleton() {
  return (
    <div className="space-y-8 max-w-[1600px] mx-auto pb-10 w-full animate-in fade-in duration-500">
      {/* Welcome Section Skeleton */}
      <div className="flex justify-between items-center">
        <div className="space-y-2">
          <div className="h-8 w-48 bg-gray-200 rounded-lg animate-pulse" />
          <div className="h-4 w-64 bg-gray-100 rounded-md animate-pulse" />
        </div>
        <div className="h-12 w-40 bg-gray-100 rounded-2xl animate-pulse" />
      </div>

      {/* Stats Cards Skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-48 bg-white border border-border-light rounded-[32px] p-8 space-y-4">
             <div className="w-10 h-10 bg-gray-100 rounded-xl animate-pulse" />
             <div className="h-4 w-24 bg-gray-50 rounded animate-pulse" />
             <div className="h-8 w-32 bg-gray-100 rounded animate-pulse" />
          </div>
        ))}
      </div>

      {/* Analytics Grid Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 h-[400px] bg-white border border-border-light rounded-[32px] animate-pulse" />
        <div className="h-[400px] bg-white border border-border-light rounded-[32px] animate-pulse" />
      </div>

      {/* Lower Grid Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="h-[350px] bg-white border border-border-light rounded-[32px] animate-pulse" />
        <div className="h-[350px] bg-white border border-border-light rounded-[32px] animate-pulse" />
      </div>
    </div>
  );
}
