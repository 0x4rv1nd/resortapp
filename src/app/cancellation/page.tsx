'use client';

import React from 'react';
import { Policy, Info, EventBusy, Payments } from '@mui/icons-material';

export default function CancellationPolicy() {
  return (
    <main className="min-h-screen bg-white pt-24 pb-20">
      <div className="max-w-[800px] mx-auto px-6">

        <h1 className="text-[32px] md:text-[40px] font-black text-[#222222] mb-12">
          Cancellation Policy
        </h1>

        <div className="space-y-10">

          {/* Intro */}
          <section className="p-8 border border-border-light rounded-3xl shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <Policy className="text-[#0064D2]" />
              <h2 className="text-[22px] font-bold text-[#222222]">
                Overview
              </h2>
            </div>
            <p className="text-[15px] text-[#484848] leading-relaxed">
              At resortss.in, we understand that travel plans can change.
              This cancellation policy outlines how cancellations, refunds,
              and modifications are handled across our platform.
            </p>
          </section>

          {/* Cancellation Rules */}
          <section className="p-8 border border-border-light rounded-3xl">
            <div className="flex items-center gap-3 mb-4">
              <EventBusy className="text-[#0064D2]" />
              <h2 className="text-[20px] font-bold text-[#222222]">
                Cancellation Rules
              </h2>
            </div>
            <ul className="list-disc pl-5 space-y-3 text-[14px] text-[#484848]">
              <li>
                Cancellation policies vary depending on the resort you book.
              </li>
              <li>
                Some resorts offer free cancellation within a specific time
                window, while others may charge a fee.
              </li>
              <li>
                Last-minute cancellations or no-shows may result in full booking
                charges.
              </li>
              <li>
                Please review the cancellation terms listed on the resort page
                before confirming your booking.
              </li>
            </ul>
          </section>

          {/* Refund Policy */}
          <section className="p-8 border border-border-light rounded-3xl">
            <div className="flex items-center gap-3 mb-4">
              <Payments className="text-[#0064D2]" />
              <h2 className="text-[20px] font-bold text-[#222222]">
                Refund Policy
              </h2>
            </div>
            <ul className="list-disc pl-5 space-y-3 text-[14px] text-[#484848]">
              <li>
                Refunds (if applicable) will be processed based on the resort’s
                policy.
              </li>
              <li>
                Eligible refunds are usually credited back to the original
                payment method.
              </li>
              <li>
                Refund processing times may vary depending on your bank or
                payment provider.
              </li>
              <li>
                Non-refundable bookings will not be eligible for any refund.
              </li>
            </ul>
          </section>

          {/* Modifications */}
          <section className="p-8 border border-border-light rounded-3xl">
            <div className="flex items-center gap-3 mb-4">
              <Info className="text-[#0064D2]" />
              <h2 className="text-[20px] font-bold text-[#222222]">
                Modifications
              </h2>
            </div>
            <p className="text-[14px] text-[#484848] leading-relaxed">
              Changes to your booking (such as date or guest details) depend on
              the resort’s policies and availability. Additional charges may
              apply. We recommend contacting support as early as possible for
              assistance with modifications.
            </p>
          </section>

          {/* Contact */}
          <section className="p-8 border-2 border-[#E3F2FD] bg-[#F5FAFF] rounded-3xl">
            <h2 className="text-[20px] font-bold text-[#222222] mb-3">
              Need Help?
            </h2>
            <p className="text-[15px] text-[#222222] mb-2">
              If you have any questions about cancellations or refunds, feel
              free to reach out to our support team.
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