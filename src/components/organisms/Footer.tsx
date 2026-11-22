"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { Mail, Phone } from "lucide-react";
import { cn } from "@/lib/utils";
import { DotPattern } from "@/components/ui/dot-pattern";

// Uniform Lucide-compliant Facebook icon (strokeWidth={1.75})
const Facebook = ({ size = 16, strokeWidth = 1.75, className }: { size?: number; strokeWidth?: number; className?: string }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
  </svg>
);

// Import Shadcn Dialog Components
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export default function Footer() {
  return (
    <footer className="bg-[#18181B] pt-20 pb-8 px-6 relative z-10 w-full mt-auto overflow-x-clip">

      {/* --- IMMERSIVE DOT BACKGROUND START --- */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <DotPattern
          width={32}
          height={32}
          cx={1}
          cy={1}
          cr={0.7}
          className={cn(
            "fill-white/5",
            "[mask-image:radial-gradient(ellipse_at_center,black_15%,transparent_60%)]"
          )}
        />

        <motion.div
          animate={{ x: [0, 30, 0], y: [0, 20, 0] }}
          transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -top-[20%] -right-[10%] w-[500px] h-[500px] bg-white/5 rounded-full blur-[120px] will-change-transform transform-gpu"
        />
        <motion.div
          animate={{ x: [0, -30, 0], y: [0, -20, 0] }}
          transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -bottom-[20%] -left-[10%] w-[500px] h-[500px] bg-white/5 rounded-full blur-[120px] will-change-transform transform-gpu"
        />

        <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-[#18181B] to-transparent z-0" />
      </div>
      {/* --- IMMERSIVE DOT BACKGROUND END --- */}

      <div className="max-w-7xl mx-auto relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">

          <div className="col-span-1 md:col-span-2">
            <Link href="/" className="inline-flex items-center gap-3 group transition-transform hover:scale-105 mb-6">
              <Image
                src="/ALM_logo.png"
                alt="ALM Agency"
                width={36}
                height={36}
                className="w-auto h-9 object-contain drop-shadow-xl brightness-200"
              />
              <span className="text-xl font-black tracking-[0.2em] uppercase text-[#F4F4F5]">Agency</span>
            </Link>
            <p className="text-sm text-[#E4E4E7] leading-relaxed max-w-sm font-medium">
              Curating the extraordinary. We represent the region's top event professionals, delivering seamless logistics and unforgettable experiences.
            </p>
          </div>

          <div>
            <h4 className="text-[10px] font-black uppercase tracking-widest text-[#FFFFFF] mb-6">Quick Links</h4>
            <ul className="space-y-4 text-sm font-bold text-[#F4F4F5]">
              <li><Link href="/roster" className="hover:text-[#FFFFFF] hover:translate-x-1 transition-all inline-block">The Roster</Link></li>
              <li><Link href="/client/auth" className="hover:text-[#FFFFFF] hover:translate-x-1 transition-all inline-block">Book Talent</Link></li>
              <li><Link href="/partners" className="hover:text-[#FFFFFF] hover:translate-x-1 transition-all inline-block">Partner With Us</Link></li>
              <li><Link href="/client/auth" className="hover:text-[#FFFFFF] hover:translate-x-1 transition-all inline-block">Client Portal</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-[10px] font-black uppercase tracking-widest text-[#FFFFFF] mb-6">Contact Us</h4>
            <ul className="space-y-4 text-sm font-bold text-[#F4F4F5]">
              <li>
                <a href="mailto:almevents.2022@gmail.com" className="group hover:text-white transition-colors flex items-center gap-3">
                  <span className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-white/10 transition-colors text-[#E4E4E7] group-hover:text-[#FFFFFF]"><Mail size={16} strokeWidth={1.75} /></span>
                  almevents.2022@gmail.com
                </a>
              </li>
              <li>
                <a href="tel:09988880409" className="group hover:text-white transition-colors flex items-center gap-3">
                  <span className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-white/10 transition-colors text-[#E4E4E7] group-hover:text-[#FFFFFF]"><Phone size={16} strokeWidth={1.75} /></span>
                  0998 888 0409
                </a>
              </li>
              <li>
                <a href="https://www.facebook.com/almeventsandtalents" target="_blank" rel="noreferrer" className="group hover:text-white transition-colors flex items-center gap-3">
                  <span className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-white/10 transition-colors text-[#E4E4E7] group-hover:text-[#FFFFFF]"><Facebook size={16} strokeWidth={1.75} /></span>
                  ALM Events & Talents
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Legal Bar */}
        <div className="flex flex-col md:flex-row justify-between items-center pt-8 border-t border-white/10 gap-4">
          <p className="text-xs text-[#E4E4E7] font-medium tracking-wide">
            &copy; {new Date().getFullYear()} ALM Event Management. All rights reserved.
          </p>

          <div className="flex gap-8 text-[10px] font-bold uppercase tracking-widest text-[#E4E4E7]">

            {/* Privacy Policy Modal */}
            <Dialog>
              <DialogTrigger className="hover:text-white transition-colors outline-none">
                Privacy Policy
              </DialogTrigger>
              <DialogContent className="bg-[#FFFFFF] text-[#18181B] border-[#E4E4E7] sm:max-w-[600px]">
                <DialogHeader>
                  <DialogTitle className="text-2xl font-black text-[#18181B]">Privacy Policy</DialogTitle>
                  <DialogDescription className="text-[#52525B] font-medium">
                    Effective Date: {new Date().toLocaleDateString()}
                  </DialogDescription>
                </DialogHeader>
                <div className="max-h-[50vh] overflow-y-auto pr-6 space-y-4 text-sm font-medium leading-relaxed text-[#52525B] custom-scrollbar">
                  <p>
                    <strong>1. Introduction</strong> <br />
                    At ALM Event Management, we take your privacy seriously. This policy explains how we collect, use, and protect your personal data when you use our client portal.
                  </p>
                  <p>
                    <strong>2. Data Collection</strong> <br />
                    We collect information you provide directly to us, such as when you create or modify your account, request a booking, contact customer support, or otherwise communicate with us.
                  </p>
                  <p>
                    <strong>3. Use of Information</strong> <br />
                    We use the information we collect to provide, maintain, and improve our services, process transactions, and send related information including confirmations and invoices.
                  </p>
                  <p>
                    <strong>4. Data Security</strong> <br />
                    We implement appropriate technical and organizational measures to protect your personal data against unauthorized or unlawful processing, accidental loss, destruction, or damage.
                  </p>
                </div>
              </DialogContent>
            </Dialog>

            {/* Terms of Service Modal */}
            <Dialog>
              <DialogTrigger className="hover:text-white transition-colors outline-none">
                Terms of Service
              </DialogTrigger>
              <DialogContent className="bg-[#FFFFFF] text-[#18181B] border-[#E4E4E7] sm:max-w-[600px]">
                <DialogHeader>
                  <DialogTitle className="text-2xl font-black text-[#18181B]">Terms of Service</DialogTitle>
                  <DialogDescription className="text-[#52525B] font-medium">
                    Effective Date: {new Date().toLocaleDateString()}
                  </DialogDescription>
                </DialogHeader>
                <div className="max-h-[50vh] overflow-y-auto pr-6 space-y-4 text-sm font-medium leading-relaxed text-[#52525B] custom-scrollbar">
                  <p>
                    <strong>1. Agreement to Terms</strong> <br />
                    By accessing or using our client portal, you agree to be bound by these Terms of Service. If you disagree with any part of the terms, you do not have permission to access the service.
                  </p>
                  <p>
                    <strong>2. Booking and Confirmation</strong> <br />
                    All bookings made through the ALM Agency portal are subject to talent availability, schedule verification, and final confirmation. Booking commitments are executed according to our standard operating procedures.
                  </p>
                  <p>
                    <strong>3. User Accounts</strong> <br />
                    You are responsible for safeguarding the password that you use to access the service and for any activities or actions under your password.
                  </p>
                  <p>
                    <strong>4. Intellectual Property</strong> <br />
                    The service and its original content, features, and functionality are and will remain the exclusive property of ALM Event Management and its licensors.
                  </p>
                </div>
              </DialogContent>
            </Dialog>

          </div>
        </div>
      </div>
    </footer>
  );
}