'use client';

import React, { useState } from 'react';
import { Email, LocationOn, Send } from '@mui/icons-material';

export default function Contact() {
   const [formData, setFormData] = useState({ name: '', email: '', message: '' });
   const [isSubmitting, setIsSubmitting] = useState(false);
   const [success, setSuccess] = useState(false);

   const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      setIsSubmitting(true);
      // Mimic API delay
      setTimeout(() => {
         setIsSubmitting(false);
         setSuccess(true);
         setFormData({ name: '', email: '', message: '' });
      }, 1500);
   };

   return (
      <main className="min-h-screen bg-white">
         {/* Header section with theme background */}
         <section className="bg-[#111111] py-20 md:py-32 flex flex-col items-center justify-center text-center">
            <h1 className="text-white text-[32px] md:text-[56px] font-black mb-4">Contact Us</h1>
            <p className="text-[#BBBBBB] text-[16px] md:text-[20px] max-w-2xl px-6 leading-relaxed">
               Have questions about a resort or need help with a booking? Our dedicated team at <span className="text-white font-bold">resortss.in</span> is here to assist you 24/7.
            </p>
         </section>

         <section className="max-w-[1280px] mx-auto px-6 md:px-10 py-16 -mt-16 md:-mt-20">
            <div className="bg-white rounded-[40px] shadow-2xl border border-border-light overflow-hidden grid grid-cols-1 md:grid-cols-2 gap-0">

               {/* Left Column - Contact Details */}
               <div className="bg-[#F7F7F7] p-8 md:p-16 space-y-12">
                  <div>
                     <h3 className="text-[24px] font-bold text-[#222222] mb-4">Get in touch</h3>
                     <p className="text-[#717171] text-[16px]">Use our contact form or the information below to reach out. We typically respond within 24 hours.</p>
                  </div>

                  <div className="space-y-8">
                     <div className="flex items-start gap-6 group cursor-pointer">
                        <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center text-[#0064D2] shadow-sm transform group-hover:scale-110 transition-transform">
                           <Email />
                        </div>
                        <div>
                           <div className="text-[14px] font-bold text-[#222222] uppercase tracking-wider mb-0.5">Email</div>
                           <a href="mailto:support@resortss.in" className="text-[18px] font-medium text-[#484848] hover:text-[#0064D2] break-all">support@resortss.in</a>
                        </div>
                     </div>

                     <div className="flex items-start gap-6 group cursor-pointer">
                        <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center text-[#0064D2] shadow-sm transform group-hover:scale-110 transition-transform">
                           <LocationOn />
                        </div>
                        <div>
                           <div className="text-[14px] font-bold text-[#222222] uppercase tracking-wider mb-0.5">Location</div>
                           <div className="text-[18px] font-medium text-[#484848]">Operating globally from India</div>
                        </div>
                     </div>
                  </div>
               </div>

               {/* Right Column - Form */}
               <div className="p-8 md:p-16">
                  {success ? (
                     <div className="h-full flex flex-col items-center justify-center text-center space-y-4 py-20 animate-in zoom-in-95 duration-500">
                        <div className="w-20 h-20 bg-[#E1F5FE] rounded-full flex items-center justify-center text-[#0288D1]">
                           <Send sx={{ fontSize: 32 }} />
                        </div>
                        <h3 className="text-[24px] font-bold">Message sent!</h3>
                        <p className="text-[#717171]">Thank you for reaching out. We'll get back to you shortly.</p>
                        <button onClick={() => setSuccess(false)} className="px-8 py-3 bg-[#222222] text-white rounded-xl font-bold active:scale-95 transition-all">Send another</button>
                     </div>
                  ) : (
                     <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-2">
                           <label className="text-[14px] font-bold text-[#222222]">Full Name</label>
                           <input
                              type="text"
                              required
                              value={formData.name}
                              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                              placeholder="John Doe"
                              className="w-full px-6 py-4 bg-[#F7F7F7] border border-transparent rounded-2xl focus:bg-white focus:border-[#0064D2] outline-none transition-all text-[16px]"
                           />
                        </div>

                        <div className="space-y-2">
                           <label className="text-[14px] font-bold text-[#222222]">Email Address</label>
                           <input
                              type="email"
                              required
                              value={formData.email}
                              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                              placeholder="john@example.com"
                              className="w-full px-6 py-4 bg-[#F7F7F7] border border-transparent rounded-2xl focus:bg-white focus:border-[#0064D2] outline-none transition-all text-[16px]"
                           />
                        </div>

                        <div className="space-y-2">
                           <label className="text-[14px] font-bold text-[#222222]">Your Message</label>
                           <textarea
                              required
                              rows={4}
                              value={formData.message}
                              onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                              placeholder="How can we help you?"
                              className="w-full px-6 py-4 bg-[#F7F7F7] border border-transparent rounded-2xl focus:bg-white focus:border-[#0064D2] outline-none transition-all text-[16px] resize-none"
                           />
                        </div>

                        <button
                           type="submit"
                           disabled={isSubmitting}
                           className="w-full bg-[#0064D2] text-white py-5 rounded-2xl font-black text-[18px] flex items-center justify-center gap-3 hover:bg-[#004D9E] transition-all active:scale-[0.98] shadow-lg shadow-blue-500/20"
                        >
                           {isSubmitting ? 'Sending...' : (
                              <>
                                 <span>Send Message</span>
                                 <Send className="w-5 h-5" />
                              </>
                           )}
                        </button>
                     </form>
                  )}
               </div>
            </div>
         </section>

         {/* Map or Trust section */}
         <section className="py-20 text-center opacity-50">
            <p className="text-[14px] font-bold uppercase tracking-[4px]">Verified Security & Trust</p>
         </section>
      </main>
   );
}
