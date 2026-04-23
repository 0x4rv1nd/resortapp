'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { 
  Facebook, 
  Twitter, 
  Instagram, 
  ExpandMore,
  Email,
  LocationOn
} from '@mui/icons-material';

interface FooterSection {
  title: string;
  links: { label: string; href: string }[];
}

export default function Footer() {
  const [openSection, setOpenSection] = useState<number | null>(null);

  const sections: FooterSection[] = [
    {
      title: 'Navigation',
      links: [
        { label: 'Home', href: '/' },
        { label: 'Explore Resorts', href: '/#explore' },
        { label: 'About Us', href: '/about' },
        { label: 'Contact Us', href: '/contact' },
      ]
    },
    {
      title: 'Categories',
      links: [
        { label: 'Luxury Resorts', href: '/?category=Luxury' },
        { label: 'Beachside Stays', href: '/?category=Beachfront' },
        { label: 'Mountain Retreats', href: '/?category=Mountains' },
        { label: 'Homestay', href: '/?category=Homestay' },
      ]
    },
    {
      title: 'Support',
      links: [
        { label: 'Help Center', href: '/help' },
        { label: 'FAQs', href: '/faq' },
        { label: 'Cancellation Policy', href: '/cancellation' },
        { label: 'Safety Information', href: '/safety' },
      ]
    },
    {
      title: 'Legal',
      links: [
        { label: 'Privacy Policy', href: '/privacy' },
        { label: 'Terms & Conditions', href: '/terms' },
        { label: 'Cookie Policy', href: '/cookies' },
        { label: 'Accessibility', href: '/accessibility' },
      ]
    }
  ];

  const toggleSection = (index: number) => {
    setOpenSection(openSection === index ? null : index);
  };

  return (
    <footer className="bg-[#111111] text-[#EBEBEB] pt-16 pb-8 border-t border-white/5">
      <div className="max-w-[2520px] mx-auto px-4 sm:px-8 md:px-12 xl:px-20">
        
        {/* Upper Section: Branding & Tagline */}
        <div className="flex flex-col items-center md:items-start mb-12 text-center md:text-left">
          <Link href="/" className="inline-block mb-3">
             <span className="text-2xl font-black tracking-tighter text-white">resortss.in</span>
          </Link>
          <p className="text-[#AAAAAA] text-[16px] max-w-xs">
            Find your perfect resort escape. Handpicked stays for your next luxury getaway.
          </p>
        </div>

        {/* Desktop Grid Layout */}
        <div className="hidden md:grid grid-cols-5 gap-8 pb-12 border-b border-white/10">
          {sections.map((section, idx) => (
            <div key={idx} className="space-y-6">
              <h4 className="font-bold text-[14px] uppercase tracking-wider text-white">{section.title}</h4>
              <ul className="space-y-4">
                {section.links.map((link, lIdx) => (
                  <li key={lIdx}>
                    <Link 
                      href={link.href} 
                      className="text-[14px] text-[#BBBBBB] hover:text-[#0064D2] hover:translate-x-1 inline-block transition-all duration-300"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          
          {/* Contact Column Desktop */}
          <div className="space-y-6">
            <h4 className="font-bold text-[14px] uppercase tracking-wider text-white">Contact</h4>
            <div className="space-y-4">
              <div className="flex items-start gap-3 group translate-y-0 hover:-translate-y-1 transition-transform">
                <Email className="text-[#0064D2] mt-0.5" sx={{ fontSize: 18 }} />
                <div>
                  <a href="mailto: support@resortss.in" className="text-[14px] text-[#BBBBBB] hover:text-white transition-colors">
                     support@resortss.in
                  </a>
                  <p className="text-[12px] text-[#666666] mt-1 italic">We usually respond within 24 hours</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <LocationOn className="text-[#0064D2] mt-0.5" sx={{ fontSize: 18 }} />
                <span className="text-[14px] text-[#BBBBBB]">India</span>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Accordion Layout */}
        <div className="md:hidden space-y-2 mb-10">
          {sections.map((section, idx) => (
            <div key={idx} className="border-b border-white/5 overflow-hidden">
              <button 
                onClick={() => toggleSection(idx)}
                className="w-full flex items-center justify-between py-5 text-left active:bg-white/5 transition-colors focus:outline-none"
              >
                <span className="font-bold text-[16px] text-white">{section.title}</span>
                <ExpandMore 
                  className={`text-[#666666] transition-transform duration-300 ${openSection === idx ? 'rotate-180' : ''}`}
                  sx={{ fontSize: 24 }}
                />
              </button>
              
              <div 
                className={`transition-all duration-300 ease-in-out ${openSection === idx ? 'max-h-[300px] mb-6 opacity-100' : 'max-h-0 opacity-0'}`}
              >
                <ul className="space-y-4 pt-2">
                  {section.links.map((link, lIdx) => (
                    <li key={lIdx}>
                      <Link 
                        href={link.href} 
                        className="text-[15px] text-[#BBBBBB] py-2 block hover:text-[#0064D2] active:scale-[0.98] transition-all"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
          
          {/* Mobile Contact Section (Not accordion) */}
          <div className="pt-8 pb-4 space-y-6">
            <h4 className="font-bold text-[16px] text-white uppercase tracking-wider text-center">Get in Touch</h4>
            <div className="flex flex-col items-center gap-6">
              <div className="flex flex-col items-center gap-2">
                <a 
                  href="mailto: support@resortss.in" 
                  className="flex items-center gap-3 bg-white/5 border border-white/10 px-6 py-4 rounded-2xl active:bg-white/10 transition-colors w-full min-w-[280px] justify-center"
                >
                  <Email className="text-[#0064D2]" />
                  <span className="text-[15px] font-medium"> support@resortss.in</span>
                </a>
                <p className="text-[13px] text-[#666666] italic">We usually respond within 24 hours</p>
              </div>
              <div className="flex items-center gap-2 text-[#BBBBBB]">
                <LocationOn className="text-[#0064D2]" />
                <span className="text-[15px]">Operating from India</span>
              </div>
            </div>
          </div>
        </div>

        {/* Lower Section: Socials & Copyright */}
        <div className="pt-10 flex flex-col items-center lg:flex-row justify-between gap-8">
          
          {/* Social Icons */}
          <div className="flex items-center gap-6">
             <Link href="#" className="w-11 h-11 flex items-center justify-center rounded-full bg-white/5 border border-white/10 text-white hover:bg-[#0064D2] hover:border-[#0064D2] transition-all duration-300 active:scale-95">
               <Instagram sx={{ fontSize: 22 }} />
             </Link>
             <Link href="#" className="w-11 h-11 flex items-center justify-center rounded-full bg-white/5 border border-white/10 text-white hover:bg-[#0064D2] hover:border-[#0064D2] transition-all duration-300 active:scale-95">
               <Twitter sx={{ fontSize: 22 }} />
             </Link>
             <Link href="#" className="w-11 h-11 flex items-center justify-center rounded-full bg-white/5 border border-white/10 text-white hover:bg-[#0064D2] hover:border-[#0064D2] transition-all duration-300 active:scale-95">
               <Facebook sx={{ fontSize: 22 }} />
             </Link>
          </div>

          <div className="flex flex-col items-center lg:items-end gap-3 text-center lg:text-right">
             <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-[13px] text-[#888888] font-medium">
                <Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
                <Link href="/terms" className="hover:text-white transition-colors">Terms of Service</Link>
                <Link href="/cookies" className="hover:text-white transition-colors">Cookie Policy</Link>
             </div>
             <p className="text-[13px] text-[#666666]">
               © {new Date().getFullYear()} <span className="text-[#888888]">resortss.in</span>. All rights reserved. Built with precision for luxury escapes.
             </p>
          </div>
        </div>

      </div>
    </footer>
  );
}
