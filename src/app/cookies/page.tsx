'use client';

import React from 'react';
import { Cookie, Info, Security, Settings } from '@mui/icons-material';

export default function CookiePolicy() {
  return (
    <main className="min-h-screen bg-white pt-24 pb-20">
      <div className="max-w-[800px] mx-auto px-6">

        <h1 className="text-[32px] md:text-[40px] font-black text-[#222222] mb-4">
          Cookie Policy
        </h1>
        <p className="text-[13px] text-[#888888] mb-10">
          Last updated: March 2026
        </p>

        <div className="space-y-10">

          {/* What are cookies */}
          <section className="p-8 border border-border-light rounded-3xl shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <Cookie className="text-[#0064D2]" />
              <h2 className="text-[22px] font-bold text-[#222222]">
                What Are Cookies?
              </h2>
            </div>
            <p className="text-[15px] text-[#484848] leading-relaxed">
              Cookies are small text files stored on your device when you visit
              a website. They help improve your browsing experience by remembering
              your preferences and enabling certain website functionalities.
            </p>
          </section>

          {/* How we use cookies */}
          <section className="p-8 border border-border-light rounded-3xl">
            <div className="flex items-center gap-3 mb-4">
              <Info className="text-[#0064D2]" />
              <h2 className="text-[20px] font-bold text-[#222222]">
                How We Use Cookies
              </h2>
            </div>
            <ul className="list-disc pl-5 space-y-3 text-[14px] text-[#484848]">
              <li>To keep you logged in and maintain session information</li>
              <li>To remember your preferences and settings</li>
              <li>To analyze website traffic and improve performance</li>
              <li>To enhance your overall user experience</li>
            </ul>
          </section>

          {/* Types of cookies */}
          <section className="p-8 border border-border-light rounded-3xl">
            <div className="flex items-center gap-3 mb-4">
              <Settings className="text-[#0064D2]" />
              <h2 className="text-[20px] font-bold text-[#222222]">
                Types of Cookies We Use
              </h2>
            </div>
            <ul className="list-disc pl-5 space-y-3 text-[14px] text-[#484848]">
              <li>
                <strong>Essential Cookies:</strong> Required for basic website functionality.
              </li>
              <li>
                <strong>Performance Cookies:</strong> Help us understand how users interact with our website.
              </li>
              <li>
                <strong>Functional Cookies:</strong> Remember your preferences and settings.
              </li>
            </ul>
          </section>

          {/* Data protection */}
          <section className="p-8 border border-border-light rounded-3xl">
            <div className="flex items-center gap-3 mb-4">
              <Security className="text-[#0064D2]" />
              <h2 className="text-[20px] font-bold text-[#222222]">
                Data & Privacy
              </h2>
            </div>
            <p className="text-[14px] text-[#484848] leading-relaxed">
              We do not use cookies to collect sensitive personal information.
              Any data collected is used solely to improve your experience and
              ensure the proper functioning of our platform.
            </p>
          </section>

          {/* Managing cookies */}
          <section className="p-8 border border-border-light rounded-3xl bg-bg-offset">
            <div className="flex items-center gap-3 mb-4">
              <Settings className="text-[#0064D2]" />
              <h2 className="text-[20px] font-bold text-[#222222]">
                Managing Cookies
              </h2>
            </div>
            <p className="text-[14px] text-[#484848] leading-relaxed">
              You can control or disable cookies through your browser settings.
              Please note that disabling certain cookies may affect the
              functionality of the website.
            </p>
          </section>

          {/* Contact */}
          <section className="p-8 border-2 border-[#E3F2FD] bg-[#F5FAFF] rounded-3xl">
            <h2 className="text-[20px] font-bold text-[#222222] mb-3">
              Have Questions?
            </h2>
            <p className="text-[15px] text-[#222222] mb-2">
              If you have any questions about our Cookie Policy, feel free to contact us.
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