'use client';

import React from 'react';
import { Lock, Visibility } from '@mui/icons-material';

export default function PrivacyPolicy() {
  return (
    <main className="min-h-screen bg-white pt-24 pb-20">
      <div className="max-w-[800px] mx-auto px-6">
        <h1 className="text-[32px] md:text-[40px] font-black text-[#222222] mb-8">Privacy Policy</h1>
        
        <div className="space-y-10 text-[#484848] leading-relaxed">
          <section>
            <h2 className="text-[22px] font-bold text-[#222222] mb-4">1. Introduction</h2>
            <p className="text-[16px]">
              Welcome to resortss.in. We respect your privacy and are committed to protecting your personal data. 
              This privacy policy will inform you as to how we look after your personal data when you visit our website 
              (regardless of where you visit it from) and tell you about your privacy rights and how the law protects you.
            </p>
          </section>

          <section className="bg-bg-offset p-8 rounded-3xl border border-border-light">
            <h2 className="text-[22px] font-bold text-[#222222] mb-4 flex items-center gap-2">
              <Visibility className="text-[#0064D2]" /> Data We Collect
            </h2>
            <ul className="list-disc pl-5 space-y-3 text-[16px]">
              <li><strong>Identity Data:</strong> Includes first name, last name, and username.</li>
              <li><strong>Contact Data:</strong> Includes email address and telephone numbers.</li>
              <li><strong>Technical Data:</strong> Includes IP address, browser type, and operating system.</li>
              <li><strong>Booking Data:</strong> Details about payments to and from you and other details of products and services you have purchased from us.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-[22px] font-bold text-[#222222] mb-4">2. How We Use Your Data</h2>
            <p className="text-[16px] mb-4">
              We will only use your personal data when the law allows us to. Most commonly, we will use your personal data in the following circumstances:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-6 border border-border-light rounded-2xl">
                 <h4 className="font-bold mb-2">Service Delivery</h4>
                 <p className="text-[14px]">To process your bookings and manage your account.</p>
              </div>
              <div className="p-6 border border-border-light rounded-2xl">
                 <h4 className="font-bold mb-2">Marketing</h4>
                 <p className="text-[14px]">To provide you with information about other resorts you may like.</p>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-[22px] font-bold text-[#222222] mb-4 flex items-center gap-2">
              <Lock className="text-[#0064D2]" /> Security
            </h2>
            <p className="text-[16px]">
              We have put in place appropriate security measures to prevent your personal data from being accidentally lost, used, or accessed in an unauthorized way. 
              We limit access to your personal data to those employees, agents, contractors, and other third parties who have a business need to know.
            </p>
          </section>

          <section className="border-t border-border-light pt-8">
            <h2 className="text-[22px] font-bold text-[#222222] mb-4">Contact</h2>
            <p className="text-[16px]">
              If you have any questions about this privacy policy or our privacy practices, please contact our privacy officer at:
              <br />
              <a href="mailto: support@resortss.in" className="text-[#0064D2] font-bold underline"> support@resortss.in</a>
            </p>
          </section>Section
        </div>
      </div>
    </main>
  );
}
