'use client';

import React from 'react';
import { Engineering } from '@mui/icons-material';
import Link from 'next/link';

export default function ComingSoon() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-8 bg-white rounded-[32px] border border-border-light shadow-sm">
      <div className="w-20 h-20 bg-orange-50 rounded-full flex items-center justify-center mb-6 animate-bounce">
         <Engineering className="text-orange-500" sx={{ fontSize: 40 }} />
      </div>
      <h1 className="text-3xl font-bold text-text-main mb-3">Coming Soon</h1>
      <p className="text-text-muted max-w-md mb-8">
        We're working hard to bring this module to life. Stay tuned for advanced analytics and management tools!
      </p>
      <Link 
        href="/owner/dashboard"
        className="bg-orange-500 text-white px-8 py-3 rounded-2xl font-bold hover:bg-orange-600 transition-all shadow-sm shadow-orange-200"
      >
        Back to Overview
      </Link>
    </div>
  );
}
