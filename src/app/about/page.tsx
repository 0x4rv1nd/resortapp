'use client';

import React from 'react';
import { Info, Email, TravelExplore, Verified } from '@mui/icons-material';

export default function AboutUs() {
  return (
    <main className="min-h-screen bg-white pt-24 pb-20">
      <div className="max-w-[800px] mx-auto px-6">
        <h1 className="text-[32px] md:text-[40px] font-black text-[#222222] mb-12">
          About Us
        </h1>

        <div className="space-y-12">

          {/* Intro */}
          <section className="p-8 border border-border-light rounded-3xl shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <Info className="text-[#0064D2]" sx={{ fontSize: 24 }} />
              <h2 className="text-[22px] font-bold text-[#222222]">Who We Are</h2>
            </div>
            <p className="text-[15px] text-[#484848] leading-relaxed">
              Welcome to resortss.in — your trusted platform for discovering and booking
              the best resorts across India. We aim to simplify your travel planning by
              offering curated stays, transparent pricing, and a seamless booking experience.
            </p>
          </section>

          {/* Mission + Trust */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="p-8 border border-border-light rounded-3xl bg-bg-offset">
              <div className="flex items-center gap-2 mb-4">
                <TravelExplore className="text-[#0064D2]" />
                <h2 className="text-[18px] font-bold">Our Mission</h2>
              </div>
              <p className="text-[14px] text-[#484848]">
                Our mission is to connect travelers with unique and memorable resort
                experiences. We focus on quality, comfort, and convenience so you can
                enjoy your trips without hassle.
              </p>
            </div>

            <div className="p-8 border border-border-light rounded-3xl bg-bg-offset">
              <div className="flex items-center gap-2 mb-4">
                <Verified className="text-[#0064D2]" />
                <h2 className="text-[18px] font-bold">Why Choose Us</h2>
              </div>
              <p className="text-[14px] text-[#484848]">
                We partner with verified resorts and provide honest information to help
                you make the right choice. Your satisfaction and trust are at the core of
                everything we do.
              </p>
            </div>
          </section>

          {/* Contact */}
          <section className="p-8 border-2 border-[#E3F2FD] bg-[#F5FAFF] rounded-3xl">
            <h2 className="text-[20px] font-bold text-[#222222] mb-3 flex items-center gap-2">
              <Email className="text-[#0064D2]" /> Contact Us
            </h2>
            <p className="text-[15px] text-[#222222] mb-2">
              Have questions, feedback, or need assistance? We’d love to hear from you.
            </p>
            <p className="text-[15px] font-medium text-[#0064D2]">
              Email: support@resortss.in
            </p>
          </section>

        </div>
      </div>
    </main>
  );
}