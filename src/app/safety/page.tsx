'use client';

import React from 'react';
import { Security, VerifiedUser, HealthAndSafety, SupportAgent } from '@mui/icons-material';

export default function SafetyPage() {
  return (
    <main className="min-h-screen bg-white pt-24 pb-20">
      <div className="max-w-[800px] mx-auto px-6">

        <h1 className="text-[32px] md:text-[40px] font-black text-[#222222] mb-12">
          Safety & Trust
        </h1>

        <div className="space-y-10">

          {/* Intro */}
          <section className="p-8 border border-border-light rounded-3xl shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <Security className="text-[#0064D2]" />
              <h2 className="text-[22px] font-bold text-[#222222]">
                Your Safety Matters
              </h2>
            </div>
            <p className="text-[15px] text-[#484848] leading-relaxed">
              At resortss.in, your safety and peace of mind are our top priorities.
              We work continuously to ensure that every booking experience is secure,
              transparent, and reliable.
            </p>
          </section>

          {/* Verified Properties */}
          <section className="p-8 border border-border-light rounded-3xl bg-bg-offset">
            <div className="flex items-center gap-3 mb-4">
              <VerifiedUser className="text-[#0064D2]" />
              <h2 className="text-[20px] font-bold text-[#222222]">
                Verified Resorts
              </h2>
            </div>
            <p className="text-[14px] text-[#484848] leading-relaxed">
              We partner with trusted and verified resorts to ensure quality stays.
              Each property goes through a basic verification process so you can
              book with confidence.
            </p>
          </section>

          {/* Health & Hygiene */}
          <section className="p-8 border border-border-light rounded-3xl bg-bg-offset">
            <div className="flex items-center gap-3 mb-4">
              <HealthAndSafety className="text-[#0064D2]" />
              <h2 className="text-[20px] font-bold text-[#222222]">
                Health & Hygiene
              </h2>
            </div>
            <p className="text-[14px] text-[#484848] leading-relaxed">
              Resorts listed on our platform are encouraged to follow proper
              cleanliness and hygiene standards. We recommend checking property
              details and reviews for specific hygiene practices.
            </p>
          </section>

          {/* Secure Booking */}
          <section className="p-8 border border-border-light rounded-3xl">
            <div className="flex items-center gap-3 mb-4">
              <Security className="text-[#0064D2]" />
              <h2 className="text-[20px] font-bold text-[#222222]">
                Secure Booking Experience
              </h2>
            </div>
            <ul className="list-disc pl-5 space-y-3 text-[14px] text-[#484848]">
              <li>Safe and encrypted transactions</li>
              <li>Transparent pricing with no hidden fees</li>
              <li>Clear booking and cancellation policies</li>
              <li>Trusted payment gateways</li>
            </ul>
          </section>

          {/* Support */}
          <section className="p-8 border-2 border-[#E3F2FD] bg-[#F5FAFF] rounded-3xl">
            <div className="flex items-center gap-2 mb-3">
              <SupportAgent className="text-[#0064D2]" />
              <h2 className="text-[20px] font-bold text-[#222222]">
                24/7 Support
              </h2>
            </div>
            <p className="text-[15px] text-[#222222] mb-2">
              If you ever need assistance before, during, or after your stay,
              our support team is here to help you.
            </p>
            <p className="text-[15px] font-medium text-[#0064D2]">
              support@resortss.in
            </p>
          </section>

        </div>
      </div>
    </main>
  );
}