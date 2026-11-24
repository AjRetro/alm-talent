// src/components/organisms/LegalAgreementModal.tsx
"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  ShieldCheck,
  FileText,
  Scale,
  Lock,
  X,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { TACTILE_SPRING, LUXURY_EASE } from "@/lib/motion-config";

export type LegalTab = "terms" | "privacy" | "disclosure";

interface LegalAgreementModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: LegalTab;
  onAccept?: () => void;
}

export default function LegalAgreementModal({
  isOpen,
  onClose,
  initialTab = "terms",
  onAccept,
}: LegalAgreementModalProps) {
  const [activeTab, setActiveTab] = useState<LegalTab>(initialTab);
  const [prevInitialTab, setPrevInitialTab] = useState(initialTab);

  // React-compliant state adjustment when initialTab changes without effect cascading re-renders
  if (initialTab !== prevInitialTab) {
    setPrevInitialTab(initialTab);
    setActiveTab(initialTab);
  }

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-portal-title"
    >
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        className="fixed inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal Container */}
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 14 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 14 }}
        transition={{ duration: 0.3, ease: LUXURY_EASE }}
        className="relative z-10 w-full max-w-2xl bg-white border border-[#E4E4E7] rounded-3xl shadow-2xl flex flex-col max-h-[86vh] overflow-hidden font-sans"
      >
        {/* Header */}
        <div className="shrink-0 p-6 border-b border-[#E4E4E7] bg-[#FAFAFA]">
          <div className="flex items-center justify-between gap-4 mb-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#F4F4F5] text-[#18181B] flex items-center justify-center border border-[#E4E4E7] shrink-0">
                <ShieldCheck size={20} />
              </div>
              <div>
                <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-[#71717A] block mb-0.5">
                  LEGAL REPOSITORY {"//"} GOVERNANCE
                </span>
                <h3
                  id="legal-portal-title"
                  className="font-heading text-lg font-bold tracking-tight text-[#18181B] uppercase leading-tight"
                >
                  Agency Legal & Policy Portal
                </h3>
              </div>
            </div>

            <button
              onClick={onClose}
              className="w-9 h-9 rounded-full bg-[#F4F4F5] hover:bg-[#E4E4E7] text-[#52525B] hover:text-[#18181B] transition-colors flex items-center justify-center cursor-pointer"
              aria-label="Close modal"
            >
              <X size={18} />
            </button>
          </div>

          {/* Sliding Tabs with layoutId */}
          <div className="relative flex bg-[#F4F4F5] border border-[#E4E4E7] rounded-2xl p-1 gap-1">
            <button
              type="button"
              onClick={() => setActiveTab("terms")}
              className={`relative z-10 flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-mono uppercase tracking-wider font-bold transition-colors ${
                activeTab === "terms" ? "text-white" : "text-[#71717A] hover:text-[#18181B]"
              }`}
            >
              {activeTab === "terms" && (
                <motion.div
                  layoutId="legal-active-tab"
                  transition={TACTILE_SPRING}
                  className="absolute inset-0 bg-[#18181B] rounded-xl shadow-sm"
                />
              )}
              <span className="relative z-10 flex items-center gap-1.5">
                <Scale size={13} /> Terms of Service
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("privacy")}
              className={`relative z-10 flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-mono uppercase tracking-wider font-bold transition-colors ${
                activeTab === "privacy" ? "text-white" : "text-[#71717A] hover:text-[#18181B]"
              }`}
            >
              {activeTab === "privacy" && (
                <motion.div
                  layoutId="legal-active-tab"
                  transition={TACTILE_SPRING}
                  className="absolute inset-0 bg-[#18181B] rounded-xl shadow-sm"
                />
              )}
              <span className="relative z-10 flex items-center gap-1.5">
                <Lock size={13} /> Privacy Policy
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("disclosure")}
              className={`relative z-10 flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-mono uppercase tracking-wider font-bold transition-colors ${
                activeTab === "disclosure" ? "text-white" : "text-[#71717A] hover:text-[#18181B]"
              }`}
            >
              {activeTab === "disclosure" && (
                <motion.div
                  layoutId="legal-active-tab"
                  transition={TACTILE_SPRING}
                  className="absolute inset-0 bg-[#18181B] rounded-xl shadow-sm"
                />
              )}
              <span className="relative z-10 flex items-center gap-1.5">
                <FileText size={13} /> Booking Disclosure
              </span>
            </button>
          </div>
        </div>

        {/* Scrollable Document Body */}
        <div
          data-lenis-prevent
          className="flex-1 min-h-0 overflow-y-auto p-6 sm:p-8 space-y-6 text-xs sm:text-sm text-[#18181B] leading-relaxed overscroll-contain"
        >
          {/* TAB 1: TERMS OF SERVICE */}
          {activeTab === "terms" && (
            <div className="space-y-6">
              <div className="p-4 rounded-2xl bg-[#FAFAFA] border border-[#E4E4E7] text-xs text-[#52525B]">
                <span className="font-bold text-[#18181B]">Effective Date:</span>{" "}
                {new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}{" "}
                · Document ID: ALM-TOS-2026
              </div>

              <section className="space-y-2">
                <h4 className="text-xs font-heading font-black uppercase tracking-wider text-[#18181B] flex items-center gap-2">
                  <span className="w-5 h-5 rounded-md bg-[#F4F4F5] flex items-center justify-center text-[10px]">1</span>
                  Eligibility & Account Authority
                </h4>
                <p className="text-xs text-[#52525B] leading-relaxed">
                  By registering an account with ALM Events &amp; Talents Management, you confirm that you are at least 18 years of age and legally authorized to enter into binding contractual commitments on behalf of yourself or the registered organization.
                </p>
              </section>

              <section className="space-y-2">
                <h4 className="text-xs font-heading font-black uppercase tracking-wider text-[#18181B] flex items-center gap-2">
                  <span className="w-5 h-5 rounded-md bg-[#F4F4F5] flex items-center justify-center text-[10px]">2</span>
                  Account Security & Credentials
                </h4>
                <p className="text-xs text-[#52525B] leading-relaxed">
                  You are solely responsible for maintaining the confidentiality of your password and verification tokens (OTP). Any booking request, contract confirmation, or escrow authorization initiated through your verified account credentials will be deemed legally executed by you.
                </p>
              </section>

              <section className="space-y-2">
                <h4 className="text-xs font-heading font-black uppercase tracking-wider text-[#18181B] flex items-center gap-2">
                  <span className="w-5 h-5 rounded-md bg-[#F4F4F5] flex items-center justify-center text-[10px]">3</span>
                  Booking Inquiries & Artist Commitments
                </h4>
                <p className="text-xs text-[#52525B] leading-relaxed">
                  All quotations, availability confirmations, and drafts generated via the client portal or ALM Concierge are subject to final agency verification and mutual execution of the Official Booking Agreement. Rates are quoted in Philippine Pesos (₱) and exclude applicable local permits unless explicitly stated.
                </p>
              </section>

              <section className="space-y-2">
                <h4 className="text-xs font-heading font-black uppercase tracking-wider text-[#18181B] flex items-center gap-2">
                  <span className="w-5 h-5 rounded-md bg-[#F4F4F5] flex items-center justify-center text-[10px]">4</span>
                  Client Obligations & Venue Safety
                </h4>
                <p className="text-xs text-[#52525B] leading-relaxed">
                  Clients agree to provide a professional, safe, and secure performance environment. This includes fulfilling verified technical riders and providing appropriate dressing room hospitality. ALM Agency reserves the right to halt a performance without refund if artist safety is compromised.
                </p>
              </section>

              <section className="space-y-2">
                <h4 className="text-xs font-heading font-black uppercase tracking-wider text-[#18181B] flex items-center gap-2">
                  <span className="w-5 h-5 rounded-md bg-[#F4F4F5] flex items-center justify-center text-[10px]">5</span>
                  Force Majeure
                </h4>
                <p className="text-xs text-[#52525B] leading-relaxed">
                  Neither ALM Agency nor the client shall be held liable for failure or delay in performance resulting from acts of God, severe typhoons, earthquakes, government public safety declarations, or civil unrest. In such events, ALM Agency facilitates complimentary rescheduling subject to artist availability.
                </p>
              </section>
            </div>
          )}

          {/* TAB 2: PRIVACY POLICY */}
          {activeTab === "privacy" && (
            <div className="space-y-6">
              <div className="p-4 rounded-2xl bg-[#FAFAFA] border border-[#E4E4E7] text-xs text-[#52525B] flex items-start gap-2.5">
                <ShieldCheck size={16} className="shrink-0 mt-0.5 text-[#18181B]" />
                <span>
                  <strong className="text-[#18181B]">Data Privacy Act of 2012 (RA 10173):</strong> ALM Agency complies fully with Philippine and international privacy laws regarding the protection and handling of your personal information.
                </span>
              </div>

              <section className="space-y-2">
                <h4 className="text-xs font-heading font-black uppercase tracking-wider text-[#18181B] flex items-center gap-2">
                  <span className="w-5 h-5 rounded-md bg-[#F4F4F5] flex items-center justify-center text-[10px]">1</span>
                  Information We Collect
                </h4>
                <p className="text-xs text-[#52525B] leading-relaxed">
                  When you register a client account, we collect your full legal name, email address, password hash, organization name and classification, birthdate (used for identity verification and age eligibility), and billing/event address.
                </p>
              </section>

              <section className="space-y-2">
                <h4 className="text-xs font-heading font-black uppercase tracking-wider text-[#18181B] flex items-center gap-2">
                  <span className="w-5 h-5 rounded-md bg-[#F4F4F5] flex items-center justify-center text-[10px]">2</span>
                  How We Use Your Data
                </h4>
                <ul className="text-xs text-[#52525B] list-disc pl-5 space-y-1">
                  <li>Authenticate your account and dispatch secure OTP verification codes.</li>
                  <li>Draft, execute, and archive talent booking agreements and invoices.</li>
                  <li>Facilitate direct messaging between you and booked talent representatives.</li>
                  <li>Comply with Philippine accounting, tax (BIR), and auditing standards.</li>
                </ul>
              </section>

              <section className="space-y-2">
                <h4 className="text-xs font-heading font-black uppercase tracking-wider text-[#18181B] flex items-center gap-2">
                  <span className="w-5 h-5 rounded-md bg-[#F4F4F5] flex items-center justify-center text-[10px]">3</span>
                  Security & Data Retention
                </h4>
                <p className="text-xs text-[#52525B] leading-relaxed">
                  Passwords are cryptographically hashed using salted bcrypt. All server requests are transmitted over secure TLS encryption. We retain client records for as long as your account remains active or as required by commercial record-keeping laws.
                </p>
              </section>

              <section className="space-y-2">
                <h4 className="text-xs font-heading font-black uppercase tracking-wider text-[#18181B] flex items-center gap-2">
                  <span className="w-5 h-5 rounded-md bg-[#F4F4F5] flex items-center justify-center text-[10px]">4</span>
                  Zero Data Selling Commitment
                </h4>
                <p className="text-xs text-[#52525B] leading-relaxed">
                  ALM Agency does not sell, rent, monetize, or trade your personal or organizational data to third-party marketing companies. Data is shared only with booked talents and verified production staff strictly to fulfill event execution.
                </p>
              </section>
            </div>
          )}

          {/* TAB 3: BOOKING & ESCROW DISCLOSURE */}
          {activeTab === "disclosure" && (
            <div className="space-y-6">
              <div className="p-4 rounded-2xl bg-[#FAFAFA] border border-[#E4E4E7] text-xs text-[#52525B] flex items-start gap-2.5">
                <AlertCircle size={16} className="shrink-0 mt-0.5 text-[#18181B]" />
                <span>
                  <strong className="text-[#18181B]">Important Booking Disclosure:</strong> Please review payment milestones and cancellation fee tiers before confirming talent reservations.
                </span>
              </div>

              <section className="space-y-2">
                <h4 className="text-xs font-heading font-black uppercase tracking-wider text-[#18181B] flex items-center gap-2">
                  <span className="w-5 h-5 rounded-md bg-[#F4F4F5] flex items-center justify-center text-[10px]">1</span>
                  Deposit & Payment Milestones
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div className="p-3.5 rounded-xl bg-[#FAFAFA] border border-[#E4E4E7]">
                    <p className="text-xs font-heading font-bold text-[#18181B] uppercase tracking-wider">
                      50% Downpayment
                    </p>
                    <p className="text-xs text-[#52525B] mt-1 leading-relaxed">
                      Due immediately upon booking confirmation to secure talent calendar lock.
                    </p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-[#FAFAFA] border border-[#E4E4E7]">
                    <p className="text-xs font-heading font-bold text-[#18181B] uppercase tracking-wider">
                      50% Final Balance
                    </p>
                    <p className="text-xs text-[#52525B] mt-1 leading-relaxed">
                      Due 48 hours prior to call-time. Unsettled balance may result in release of booking.
                    </p>
                  </div>
                </div>
              </section>

              <section className="space-y-2">
                <h4 className="text-xs font-heading font-black uppercase tracking-wider text-[#18181B] flex items-center gap-2">
                  <span className="w-5 h-5 rounded-md bg-[#F4F4F5] flex items-center justify-center text-[10px]">2</span>
                  Cancellation & Refund Tiers
                </h4>
                <ul className="text-xs text-[#52525B] space-y-2">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 size={14} className="text-[#18181B] shrink-0 mt-0.5" />
                    <span><strong>More than 30 days prior:</strong> Full refund minus a 10% administrative processing fee.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 size={14} className="text-[#18181B] shrink-0 mt-0.5" />
                    <span><strong>14 to 30 days prior:</strong> 50% deposit retained; any advance balance payments fully refunded.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 size={14} className="text-[#18181B] shrink-0 mt-0.5" />
                    <span><strong>Less than 14 days prior:</strong> 100% of the deposit is non-refundable due to talent schedule exclusivity lock.</span>
                  </li>
                </ul>
              </section>

              <section className="space-y-2">
                <h4 className="text-xs font-heading font-black uppercase tracking-wider text-[#18181B] flex items-center gap-2">
                  <span className="w-5 h-5 rounded-md bg-[#F4F4F5] flex items-center justify-center text-[10px]">3</span>
                  Agency Escrow Protection
                </h4>
                <p className="text-xs text-[#52525B] leading-relaxed">
                  Your payments are protected in agency escrow. Funds are disbursed to artists only after satisfactory completion of performance duties, safeguarding both clients and talent.
                </p>
              </section>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="shrink-0 p-5 sm:p-6 border-t border-[#E4E4E7] bg-[#FAFAFA] flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-[10px] font-mono uppercase tracking-wider text-[#71717A] text-center sm:text-left">
            R.A. 8792 Electronic Commerce Act Compliant
          </p>
          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 sm:flex-none px-5 py-2.5 rounded-full border border-[#E4E4E7] hover:bg-[#F4F4F5] text-xs font-mono uppercase tracking-wider font-bold text-[#52525B] hover:text-[#18181B] transition-colors cursor-pointer"
            >
              Close
            </button>
            {onAccept && (
              <button
                type="button"
                onClick={() => {
                  onAccept();
                  onClose();
                }}
                className="flex-1 sm:flex-none px-6 py-2.5 rounded-full bg-[#18181B] hover:bg-[#27272A] text-white text-xs font-mono uppercase tracking-wider font-bold transition-all shadow-md active:scale-[0.98] flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <CheckCircle2 size={14} /> I Understand & Agree
              </button>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
