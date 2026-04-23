'use client';

import React from 'react';

export default function MessageSkeleton() {
  return (
    <div className="flex h-[calc(100vh-80px)] overflow-hidden">
      {/* Sidebar - Inbox */}
      <div className="w-full md:w-80 border-r flex flex-col bg-white">
        <div className="p-4 border-b">
          <div className="h-8 w-1/2 bg-[#f3f3f3] rounded-lg animate-pulse mb-4" />
          <div className="h-10 w-full bg-[#f3f3f3] rounded-full animate-pulse" />
        </div>
        <div className="flex-1 overflow-y-auto">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="flex gap-4 p-4 border-b">
              <div className="w-12 h-12 bg-[#f3f3f3] rounded-full animate-pulse flex-shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="flex justify-between">
                  <div className="h-4 w-1/2 bg-[#f3f3f3] rounded-md animate-pulse" />
                  <div className="h-3 w-8 bg-[#f3f3f3] rounded-md animate-pulse" />
                </div>
                <div className="h-3 w-3/4 bg-[#f3f3f3] rounded-md animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Main Chat Area - Hidden on small screens when inbox is active usually, but we'll skeleton it */}
      <div className="hidden md:flex flex-1 flex-col bg-gray-50">
        <div className="h-20 border-b bg-white flex items-center px-6 gap-4 shrink-0">
          <div className="h-6 w-1/3 bg-[#f3f3f3] rounded-lg animate-pulse" />
        </div>
        
        <div className="flex-1 p-6 space-y-6">
          <div className="flex gap-4">
             <div className="w-8 h-8 rounded-full bg-[#f3f3f3] animate-pulse flex-shrink-0" />
             <div className="h-24 w-1/2 bg-[#f3f3f3] rounded-2xl rounded-tl-none animate-pulse" />
          </div>
          <div className="flex gap-4 flex-row-reverse">
             <div className="h-16 w-1/3 bg-[#f3f3f3] rounded-2xl rounded-tr-none animate-pulse" />
          </div>
          <div className="flex gap-4">
             <div className="w-8 h-8 rounded-full bg-[#f3f3f3] animate-pulse flex-shrink-0" />
             <div className="h-20 w-1/3 bg-[#f3f3f3] rounded-2xl rounded-tl-none animate-pulse" />
          </div>
        </div>
        
        <div className="p-4 border-t bg-white shrink-0">
          <div className="h-14 w-full bg-[#f3f3f3] rounded-full animate-pulse" />
        </div>
      </div>
    </div>
  );
}
