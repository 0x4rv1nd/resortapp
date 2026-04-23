'use client';

import React from 'react';
import { HelpOutline, Email, Payment, Cancel, SupportAgent } from '@mui/icons-material';

export default function HelpPage() {
  return (
    <main className="min-h-screen bg-white pt-24 pb-20">
      <div className="max-w-[800px] mx-auto px-6">
        <h1 className="text-[32px] md:text-[40px] font-black text-[#222222] mb-12">
          Help & Support
        </h1>

        <div className="space-y-12">

          {/* Intro */}
          <section className="p-8 border border-border-light rounded-3xl shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <HelpOutline className="text-[#0064D2]" sx={{ fontSize: 24 }} />
              <h2 className="text-[22px] font-bold text-[#222222]">How can we help you?</h2>
            </div>
            <p className="text-[15px] text-[#484848] leading-relaxed">
              Find answers to common questions about bookings, payments, cancellations,
              and more. If you still need help, feel free to contact our support team.
            </p>
          </section>

          {/* FAQs */}
          <section className="space-y-6">
            <h2 className="text-[22px] font-bold text-[#222222]">Frequently Asked Questions</h2>

            <div className="p-6 border border-border-light rounded-2xl">
              <div className="flex items-center gap-2 mb-2">
                <Payment className="text-[#0064D2]" />
                <h3 className="font-semibold text-[16px]">How do I make a booking?</h3>
              </div>
              <p className="text-[14px] text-[#484848]">
                Simply browse resorts, select your preferred dates, and complete the payment
                process securely through our platform.
              </p>
            </div>

            <div className="p-6 border border-border-light rounded-2xl">
              <div className="flex items-center gap-2 mb-2">
                <Payment className="text-[#0064D2]" />
                <h3 className="font-semibold text-[16px]">What payment methods are accepted?</h3>
              </div>
              <p className="text-[14px] text-[#484848]">
                We support major debit/credit cards, UPI, and other secure payment options
                available at checkout.
              </p>
            </div>

            <div className="p-6 border border-border-light rounded-2xl">
              <div className="flex items-center gap-2 mb-2">
                <Cancel className="text-[#0064D2]" />
                <h3 className="font-semibold text-[16px]">Can I cancel my booking?</h3>
              </div>
              <p className="text-[14px] text-[#484848]">
                Yes, cancellations depend on the resort's policy. Most bookings offer
                free cancellation within a specific time window.
              </p>
            </div>

            <div className="p-6 border border-border-light rounded-2xl">
              <div className="flex items-center gap-2 mb-2">
                <SupportAgent className="text-[#0064D2]" />
                <h3 className="font-semibold text-[16px]">Need more help?</h3>
              </div>
              <p className="text-[14px] text-[#484848]">
                Our support team is available to assist you with any issues or questions.
              </p>
            </div>
          </section>

          {/* Contact */}
          <section className="p-8 border-2 border-[#E3F2FD] bg-[#F5FAFF] rounded-3xl">
            <h2 className="text-[20px] font-bold text-[#222222] mb-3 flex items-center gap-2">
              <Email className="text-[#0064D2]" /> Contact Support
            </h2>
            <p className="text-[15px] text-[#222222] mb-2">
              Still need help? Reach out to us anytime.
            </p>
            <p className="text-[15px] font-medium text-[#0064D2]">
              Email: support@resortss.in
            </p>
          </section>

          {/* Footer */}
          <section className="pt-8 border-t border-border-light flex flex-col items-center text-center">
            <p className="text-[14px] text-[#717171]">
              We’re here to make your booking experience smooth and stress-free.
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}