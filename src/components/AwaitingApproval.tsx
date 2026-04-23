'use client';

import React from 'react';
import { HourglassEmpty, Verified, SupportAgent, Logout } from '@mui/icons-material';
import { signOut } from 'next-auth/react';

export default function AwaitingApproval() {
  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6 text-center">
      <div className="max-w-md w-full">
        {/* Animated Icon Container */}
        <div className="relative mb-8 flex justify-center">
          <div className="w-24 h-24 bg-blue-50 rounded-full flex items-center justify-center animate-pulse">
            <HourglassEmpty className="text-[#FF385C] scale-150" />
          </div>
          <div className="absolute -bottom-2 -right-2 bg-white rounded-full p-2 shadow-lg">
            <Verified className="text-blue-500" />
          </div>
        </div>

        {/* Text Content */}
        <h1 className="text-[28px] font-black text-[#111827] mb-3 tracking-tight">
          Awaiting Administrative Review
        </h1>
        <p className="text-[15px] text-gray-600 mb-8 leading-relaxed">
          Your property details have been submitted successfully. Our team is currently reviewing your application to ensure it meets our quality standards.
        </p>

        {/* Status Steps */}
        <div className="space-y-4 mb-10 text-left">
          <div className="flex items-start gap-4 p-4 bg-green-50 rounded-2xl border border-green-100">
            <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center text-white text-[10px] font-bold">✓</div>
            <div>
              <p className="text-sm font-bold text-green-900">Registration Complete</p>
              <p className="text-xs text-green-700">Your profile details are verified.</p>
            </div>
          </div>
          <div className="flex items-start gap-4 p-4 bg-bg-offset rounded-2xl border border-border-light">
            <div className="w-6 h-6 bg-[#FF385C] rounded-full flex items-center justify-center text-white text-[10px] font-bold animate-bounce">2</div>
            <div>
              <p className="text-sm font-bold text-[#111827]">Compliance Check</p>
              <p className="text-xs text-gray-500">Wait for property verification (Avg. 24-48h).</p>
            </div>
          </div>
          <div className="flex items-start gap-4 p-4 opacity-50 grayscale">
            <div className="w-6 h-6 bg-gray-200 rounded-full flex items-center justify-center text-gray-500 text-[10px] font-bold">3</div>
            <div>
              <p className="text-sm font-bold text-gray-800">Dashboard Unlocked</p>
              <p className="text-xs text-gray-500">Start accepting bookings instantly.</p>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-3">
          <button 
            onClick={() => window.location.href = 'mailto:support@resortss.in'}
            className="w-full flex items-center justify-center gap-2 bg-[#111827] text-white py-4 rounded-2xl font-bold hover:bg-black transition-all shadow-lg"
          >
            <SupportAgent />
            Contact Support
          </button>
          
          <button 
            onClick={() => signOut({ callbackUrl: '/' })}
            className="w-full flex items-center justify-center gap-2 bg-white text-gray-600 border border-gray-200 py-4 rounded-2xl font-bold hover:bg-gray-50 transition-all"
          >
            <Logout />
            Sign Out
          </button>
        </div>

        <p className="mt-8 text-xs text-gray-400">
          Need help? Reach out to us at <span className="text-[#FF385C] font-medium">partners@resortss.in</span>
        </p>
      </div>
    </div>
  );
}
