"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShieldCheck,
  FileText,
  Scale,
  Lock,
  X,
  CheckCircle2,
  Calendar,
  AlertCircle,
  ExternalLink,
} from "lucide-react";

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

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
    }
  }, [isOpen, initialTab]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-midnight/70 dark:bg-black/80 backdrop-blur-md"
        onClick={onClose}
      />

      {/* Modal Container */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
        className="relative z-10 w-full max-w-2xl bg-white dark:bg-[#121215] border border-black/10 dark:border-white/10 rounded-[2rem] shadow-2xl flex flex-col max-h-[88vh] overflow-hidden"
      >
        {/* Header */}
        <div className="shrink-0 p-5 sm:p-6 border-b border-black/5 dark:border-white/10 bg-frost/50 dark:bg-white/[0.02]">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center border border-emerald-500/20">
                <ShieldCheck size={20} />
              </div>
              <div>
                <h3 className="text-lg font-black tracking-tight text-midnight dark:text-frost">
                  ALM Agency Legal & Policy Portal
                </h3>
                <p className="text-xs text-carbon dark:text-chrome font-medium">
                  Review terms, data privacy, and booking commitments
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="w-9 h-9 rounded-full bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/20 transition-colors flex items-center justify-center text-carbon dark:text-chrome hover:text-midnight dark:hover:text-frost"
              aria-label="Close modal"
            >
              <X size={18} />
            </button>
          </div>

          {/* Navigation Tabs */}
          <div className="flex bg-black/5 dark:bg-white/5 rounded-2xl p-1 gap-1">
            <button
              type="button"
              onClick={() => setActiveTab("terms")}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all ${
                activeTab === "terms"
                  ? "bg-white dark:bg-white/15 text-midnight dark:text-frost shadow-sm"
                  : "text-carbon dark:text-chrome hover:text-midnight dark:hover:text-frost"
              }`}
            >
              <Scale size={14} /> Terms of Service
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("privacy")}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all ${
                activeTab === "privacy"
                  ? "bg-white dark:bg-white/15 text-midnight dark:text-frost shadow-sm"
                  : "text-carbon dark:text-chrome hover:text-midnight dark:hover:text-frost"
              }`}
            >
              <Lock size={14} /> Privacy Policy
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("disclosure")}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all ${
                activeTab === "disclosure"
                  ? "bg-white dark:bg-white/15 text-midnight dark:text-frost shadow-sm"
                  : "text-carbon dark:text-chrome hover:text-midnight dark:hover:text-frost"
              }`}
            >
              <FileText size={14} /> Booking Disclosure
            </button>
          </div>
        </div>

        {/* Scrollable Document Body */}
        <div className="flex-1 min-h-0 overflow-y-auto p-6 sm:p-8 space-y-6 text-sm text-midnight dark:text-frost leading-relaxed overscroll-contain">
          {/* TAB 1: TERMS OF SERVICE */}
          {activeTab === "terms" && (
            <div className="space-y-6">
              <div className="p-4 rounded-2xl bg-emerald-500/5 dark:bg-emerald-400/5 border border-emerald-500/20 text-xs text-emerald-800 dark:text-emerald-300">
                <span className="font-bold">Effective Date:</span> {new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })} · Document ID: ALM-TOS-2026
              </div>

              <section className="space-y-2">
                <h4 className="text-sm font-black uppercase tracking-wider text-midnight dark:text-frost flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-midnight/5 dark:bg-white/10 flex items-center justify-center text-xs">1</span>
                  Eligibility & Account Authority
                </h4>
                <p className="text-xs sm:text-sm text-carbon dark:text-chrome font-medium">
                  By registering an account with ALM Events & Talents Management, you confirm that you are at least 18 years of age and legally authorized to enter into binding contractual commitments on behalf of yourself or the registered organization (Corporate, Academic, Government, or Independent entity).
                </p>
              </section>

              <section className="space-y-2">
                <h4 className="text-sm font-black uppercase tracking-wider text-midnight dark:text-frost flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-midnight/5 dark:bg-white/10 flex items-center justify-center text-xs">2</span>
                  Account Security & Credentials
                </h4>
                <p className="text-xs sm:text-sm text-carbon dark:text-chrome font-medium">
                  You are solely responsible for maintaining the confidentiality of your password and verification tokens (OTP). Any booking request, contract confirmation, or escrow authorization initiated through your verified account credentials will be deemed legally executed by you.
                </p>
              </section>

              <section className="space-y-2">
                <h4 className="text-sm font-black uppercase tracking-wider text-midnight dark:text-frost flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-midnight/5 dark:bg-white/10 flex items-center justify-center text-xs">3</span>
                  Booking Inquiries & Artist Commitments
                </h4>
                <p className="text-xs sm:text-sm text-carbon dark:text-chrome font-medium">
                  All quotations, availability confirmations, and drafts generated via the client portal or ALM Concierge are subject to final agency verification and mutual execution of the Official Booking Agreement. Rates are quoted in Philippine Pesos (₱) and exclude applicable local permits unless explicitly stated.
                </p>
              </section>

              <section className="space-y-2">
                <h4 className="text-sm font-black uppercase tracking-wider text-midnight dark:text-frost flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-midnight/5 dark:bg-white/10 flex items-center justify-center text-xs">4</span>
                  Client Obligations & Venue Safety
                </h4>
                <p className="text-xs sm:text-sm text-carbon dark:text-chrome font-medium">
                  Clients agree to provide a professional, safe, and secure performance environment. This includes fulfilling verified technical riders (audio/visual equipment, staging, power) and providing appropriate dressing room hospitality. ALM Agency reserves the right to halt a performance without refund if artist safety is compromised.
                </p>
              </section>

              <section className="space-y-2">
                <h4 className="text-sm font-black uppercase tracking-wider text-midnight dark:text-frost flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-midnight/5 dark:bg-white/10 flex items-center justify-center text-xs">5</span>
                  Force Majeure
                </h4>
                <p className="text-xs sm:text-sm text-carbon dark:text-chrome font-medium">
                  Neither ALM Agency nor the client shall be held liable for failure or delay in performance resulting from acts of God, severe typhoons, earthquakes, government public safety declarations, or civil unrest. In such events, ALM Agency facilitates complimentary rescheduling subject to artist availability.
                </p>
              </section>
            </div>
          )}

          {/* TAB 2: PRIVACY POLICY */}
          {activeTab === "privacy" && (
            <div className="space-y-6">
              <div className="p-4 rounded-2xl bg-blue-500/5 dark:bg-blue-400/5 border border-blue-500/20 text-xs text-blue-800 dark:text-blue-300 flex items-start gap-2.5">
                <ShieldCheck size={16} className="shrink-0 mt-0.5 text-blue-600 dark:text-blue-400" />
                <span>
                  <strong>Data Privacy Act of 2012 (RA 10173):</strong> ALM Agency complies fully with Philippine and international privacy laws regarding the protection and handling of your personal information.
                </span>
              </div>

              <section className="space-y-2">
                <h4 className="text-sm font-black uppercase tracking-wider text-midnight dark:text-frost flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-midnight/5 dark:bg-white/10 flex items-center justify-center text-xs">1</span>
                  Information We Collect
                </h4>
                <p className="text-xs sm:text-sm text-carbon dark:text-chrome font-medium">
                  When you register a client account, we collect your full legal name, email address, password hash, organization name and classification, birthdate (used for identity verification and age eligibility), and billing/event address.
                </p>
              </section>

              <section className="space-y-2">
                <h4 className="text-sm font-black uppercase tracking-wider text-midnight dark:text-frost flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-midnight/5 dark:bg-white/10 flex items-center justify-center text-xs">2</span>
                  How We Use Your Data
                </h4>
                <p className="text-xs sm:text-sm text-carbon dark:text-chrome font-medium">
                  Your information is utilized solely to:
                </p>
                <ul className="text-xs sm:text-sm text-carbon dark:text-chrome font-medium list-disc pl-5 space-y-1">
                  <li>Authenticate your account and dispatch secure OTP verification codes.</li>
                  <li>Draft, execute, and archive talent booking agreements and invoices.</li>
                  <li>Facilitate direct messaging between you and booked talent representatives.</li>
                  <li>Comply with Philippine accounting, tax (BIR), and auditing standards.</li>
                </ul>
              </section>

              <section className="space-y-2">
                <h4 className="text-sm font-black uppercase tracking-wider text-midnight dark:text-frost flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-midnight/5 dark:bg-white/10 flex items-center justify-center text-xs">3</span>
                  Security & Data Retention
                </h4>
                <p className="text-xs sm:text-sm text-carbon dark:text-chrome font-medium">
                  Passwords are cryptographically hashed using salted bcrypt. All server requests are transmitted over secure TLS encryption. We retain client records for as long as your account remains active or as required by applicable commercial record-keeping laws.
                </p>
              </section>

              <section className="space-y-2">
                <h4 className="text-sm font-black uppercase tracking-wider text-midnight dark:text-frost flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-midnight/5 dark:bg-white/10 flex items-center justify-center text-xs">4</span>
                  Zero Data Selling Commitment
                </h4>
                <p className="text-xs sm:text-sm text-carbon dark:text-chrome font-medium">
                  ALM Agency does not sell, rent, monetize, or trade your personal or organizational data to third-party marketing companies. Data is shared only with booked talents and verified production staff strictly to fulfill event execution.
                </p>
              </section>
            </div>
          )}

          {/* TAB 3: BOOKING & ESCROW DISCLOSURE */}
          {activeTab === "disclosure" && (
            <div className="space-y-6">
              <div className="p-4 rounded-2xl bg-amber-500/5 dark:bg-amber-400/5 border border-amber-500/20 text-xs text-amber-800 dark:text-amber-300 flex items-start gap-2.5">
                <AlertCircle size={16} className="shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                <span>
                  <strong>Important Booking Disclosure:</strong> Please review payment milestones and cancellation fee tiers before confirming talent reservations.
                </span>
              </div>

              <section className="space-y-2">
                <h4 className="text-sm font-black uppercase tracking-wider text-midnight dark:text-frost flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-midnight/5 dark:bg-white/10 flex items-center justify-center text-xs">1</span>
                  Deposit & Payment Milestones
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div className="p-3.5 rounded-xl bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/10">
                    <p className="text-xs font-black text-midnight dark:text-frost uppercase tracking-wider">50% Downpayment</p>
                    <p className="text-xs text-carbon dark:text-chrome mt-1">Due immediately upon booking confirmation to secure talent calendar lock.</p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/10">
                    <p className="text-xs font-black text-midnight dark:text-frost uppercase tracking-wider">50% Final Balance</p>
                    <p className="text-xs text-carbon dark:text-chrome mt-1">Due 48 hours prior to call-time. Unsettled balance may result in release of booking.</p>
                  </div>
                </div>
              </section>

              <section className="space-y-2">
                <h4 className="text-sm font-black uppercase tracking-wider text-midnight dark:text-frost flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-midnight/5 dark:bg-white/10 flex items-center justify-center text-xs">2</span>
                  Cancellation & Refund Tiers
                </h4>
                <ul className="text-xs sm:text-sm text-carbon dark:text-chrome font-medium space-y-2">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 size={14} className="text-emerald-500 shrink-0 mt-0.5" />
                    <span><strong>More than 30 days prior:</strong> Full refund minus a 10% administrative processing fee.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 size={14} className="text-amber-500 shrink-0 mt-0.5" />
                    <span><strong>14 to 30 days prior:</strong> 50% deposit retained; any advance balance payments fully refunded.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 size={14} className="text-rose-500 shrink-0 mt-0.5" />
                    <span><strong>Less than 14 days prior:</strong> 100% of the deposit is non-refundable due to talent schedule exclusivity lock.</span>
                  </li>
                </ul>
              </section>

              <section className="space-y-2">
                <h4 className="text-sm font-black uppercase tracking-wider text-midnight dark:text-frost flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-midnight/5 dark:bg-white/10 flex items-center justify-center text-xs">3</span>
                  Agency Escrow Protection
                </h4>
                <p className="text-xs sm:text-sm text-carbon dark:text-chrome font-medium">
                  Your payments are protected in agency escrow. Funds are disbursed to artists only after satisfactory completion of performance duties, safeguarding both clients and talent.
                </p>
              </section>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="shrink-0 p-5 sm:p-6 border-t border-black/5 dark:border-white/10 bg-frost/50 dark:bg-white/[0.02] flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-[11px] text-carbon dark:text-chrome font-medium text-center sm:text-left">
            By accepting, you agree to comply with all ALM Agency policies.
          </p>
          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl border border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/5 text-xs font-bold text-carbon dark:text-chrome transition-colors"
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
                className="flex-1 sm:flex-none px-5 py-2.5 rounded-xl bg-midnight dark:bg-frost text-white dark:text-midnight hover:bg-black dark:hover:bg-white text-xs font-black uppercase tracking-wider transition-all shadow-md flex items-center justify-center gap-1.5"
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

