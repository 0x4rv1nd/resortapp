'use client';

import React from 'react';
import { Gavel, Payment, Cancel, ErrorOutline } from '@mui/icons-material';

export default function TermsAndConditions() {
  return (
    <main className="min-h-screen bg-white pt-24 pb-20">
      <div className="max-w-[800px] mx-auto px-6">
        <h1 className="text-[32px] md:text-[40px] font-black text-[#222222] mb-12">Terms & Conditions</h1>
        
        <div className="space-y-12">
          
          <section className="p-8 border border-border-light rounded-3xl shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <Gavel className="text-[#0064D2]" sx={{ fontSize: 24 }} />
              <h2 className="text-[22px] font-bold text-[#222222]">1. Website Usage</h2>
            </div>
            <p className="text-[15px] text-[#484848] leading-relaxed">
              By accessing and using resortss.in, you agree to comply with and be bound by these terms. 
              The content of the pages of this website is for your general information and use only. 
              It is subject to change without notice. Use of any information or materials on this website 
              is entirely at your own risk.
            </p>
          </section>

          <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="p-8 border border-border-light rounded-3xl bg-bg-offset">
              <div className="flex items-center gap-2 mb-4">
                 <Payment className="text-[#0064D2]" />
                 <h2 className="text-[18px] font-bold">Payments</h2>
              </div>
              <p className="text-[14px] text-[#484848]">
                All payments are processed securely. You agree to provide current, complete, and accurate 
                purchase and account information for all bookings made via our site.
              </p>
            </div>
            
            <div className="p-8 border border-border-light rounded-3xl bg-bg-offset">
               <div className="flex items-center gap-2 mb-4">
                  <Cancel className="text-[#0064D2]" />
                  <h2 className="text-[18px] font-bold">Cancellation</h2>
               </div>
               <p className="text-[14px] text-[#484848]">
                 Cancellations are subject to the specific resort's policy. Generally, full refunds 
                 are available up to 48 hours after booking if the check-in date is at least 14 days away.
               </p>
            </div>
          </section>

          <section className="p-8 border-2 border-[#FFEBBF] bg-[#FFF8E1] rounded-3xl">
            <h2 className="text-[20px] font-bold text-[#222222] mb-3 flex items-center gap-2">
              <ErrorOutline className="text-[#FFB100]" /> Disclaimer
            </h2>
            <p className="text-[15px] text-[#222222]">
              Neither we nor any third parties provide any warranty or guarantee as to the accuracy, 
              timeliness, performance, completeness, or suitability of the information and materials 
              found or offered on this website for any particular purpose.
            </p>
          </section>

          <section>
            <h2 className="text-[22px] font-bold text-[#222222] mb-6">Liability</h2>
            <p className="text-[16px] text-[#484848] mb-4">
              In no event shall resortss.in, its directors, employees, or agents be liable for any 
              direct, indirect, incidental, special, or consequential damages resulting from your 
              use of our services.
            </p>
          </section>

          <section className="pt-8 border-t border-border-light flex flex-col items-center text-center">
            <p className="text-[14px] text-[#717171] mb-4">Last Updated: March 2026</p>
            <button className="text-[16px] font-bold underline text-[#222222] hover:bg-bg-offset px-4 py-2 rounded-lg transition-colors">
              Download as PDF
            </button>
          </section>
        </div>
      </div>
    </main>
  );
}
