'use client';

import React from 'react';
import { Accessibility, Visibility, Settings, SupportAgent } from '@mui/icons-material';

export default function AccessibilityPage() {
  return (
    <main className="min-h-screen bg-white pt-24 pb-20">
      <div className="max-w-[800px] mx-auto px-6">

        <h1 className="text-[32px] md:text-[40px] font-black text-[#222222] mb-4">
          Accessibility
        </h1>
        <p className="text-[13px] text-[#888888] mb-10">
          Last updated: March 2026
        </p>

        <div className="space-y-10">

          {/* Commitment */}
          <section className="p-8 border border-border-light rounded-3xl shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <Accessibility className="text-[#0064D2]" />
              <h2 className="text-[22px] font-bold text-[#222222]">
                Our Commitment
              </h2>
            </div>
            <p className="text-[15px] text-[#484848] leading-relaxed">
              At resortss.in, we are committed to making our platform accessible
              to everyone, including people with disabilities. We strive to ensure
              that all users can easily browse, understand, and interact with our
              website.
            </p>
          </section>

          {/* Features */}
          <section className="p-8 border border-border-light rounded-3xl">
            <div className="flex items-center gap-3 mb-4">
              <Visibility className="text-[#0064D2]" />
              <h2 className="text-[20px] font-bold text-[#222222]">
                Accessibility Features
              </h2>
            </div>
            <ul className="list-disc pl-5 space-y-3 text-[14px] text-[#484848]">
              <li>Clear and readable typography</li>
              <li>Consistent layout and navigation</li>
              <li>Color contrast designed for readability</li>
              <li>Responsive design for all devices</li>
              <li>Keyboard-friendly navigation support</li>
            </ul>
          </section>

          {/* Ongoing Improvements */}
          <section className="p-8 border border-border-light rounded-3xl bg-bg-offset">
            <div className="flex items-center gap-3 mb-4">
              <Settings className="text-[#0064D2]" />
              <h2 className="text-[20px] font-bold text-[#222222]">
                Ongoing Improvements
              </h2>
            </div>
            <p className="text-[14px] text-[#484848] leading-relaxed">
              We are continuously working to improve accessibility by following
              best practices and evolving standards. Our goal is to provide an
              inclusive experience for all users.
            </p>
          </section>

          {/* Support */}
          <section className="p-8 border-2 border-[#E3F2FD] bg-[#F5FAFF] rounded-3xl">
            <div className="flex items-center gap-2 mb-3">
              <SupportAgent className="text-[#0064D2]" />
              <h2 className="text-[20px] font-bold text-[#222222]">
                Need Assistance?
              </h2>
            </div>
            <p className="text-[15px] text-[#222222] mb-2">
              If you experience any difficulty accessing our website or have
              suggestions to improve accessibility, please contact us.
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