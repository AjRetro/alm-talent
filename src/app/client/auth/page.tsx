// src/app/client/auth/page.tsx
"use client";

import { useState, useEffect, useRef } from "react";
import { signIn, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { format } from "date-fns";
import {
  ShieldCheck,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  AlertCircle,
  Loader2,
} from "lucide-react";

import { Input } from "@/components/ui/input";

// --- IMPORTED SERVER ACTIONS ---
import {
  registerUser,
  verifyOTP,
  verifyLoginAttempt,
  resendVerificationOTP,
} from "@/actions/register";

// --- IMPORTED COMPONENTS ---
import Footer from "@/components/organisms/Footer";
import AuthHeroPanel from "@/components/organisms/AuthHeroPanel";
import ForgotPasswordModal from "@/components/organisms/ForgotPasswordModal";
import LegalAgreementModal, { type LegalTab } from "@/components/organisms/LegalAgreementModal";
import DateTimePicker from "@/components/molecules/DateTimePicker";
import AnimatedCheckmark from "@/components/atoms/AnimatedCheckmark";
import DispatchingMail from "@/components/molecules/DispatchingMail";
import { useRememberedEmails } from "@/hooks/useRememberedEmails";
import RememberedEmailInput from "@/components/molecules/RememberedEmailInput";
import RememberMeCheckbox from "@/components/atoms/RememberMeCheckbox";
import { LandingAurora } from "@/components/atoms/LandingAurora";
import { TACTILE_SPRING, LUXURY_EASE } from "@/lib/motion-config";

export default function ClientAuthPage() {
  const router = useRouter();
  const { data: session, status, update } = useSession();

  const [isLogin, setIsLogin] = useState(true);
  const [error, setError] = useState("");

  // --- REMEMBERED EMAIL & CREDENTIALS STORAGE ---
  const { rememberedAccounts, saveEmail, removeEmail } = useRememberedEmails();
  const [emailValue, setEmailValue] = useState("");
  const [rememberEmail, setRememberEmail] = useState(true);
  const [isAdminPortal, setIsAdminPortal] = useState(false);
  const passwordRef = useRef<HTMLInputElement>(null);

  // Detect if arriving from an internal admin/operations callback route
  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const callback = params.get("callbackUrl") || "";
      if (callback.startsWith("/admin")) {
        queueMicrotask(() => setIsAdminPortal(true));
      }
    }
  }, []);

  // Track if we have already hydrated the remembered email strictly ONCE on initial mount
  const hasHydratedEmailRef = useRef(false);

  // Auto-fill most recently saved email strictly ONCE on initial load if available
  useEffect(() => {
    if (!hasHydratedEmailRef.current && rememberedAccounts.length > 0) {
      hasHydratedEmailRef.current = true;
      const initialSaved = rememberedAccounts[0].email;
      queueMicrotask(() => setEmailValue(initialSaved));
    }
  }, [rememberedAccounts]);

  // --- LOADING & ANIMATION STATES ---
  const [loading, setLoading] = useState(false);
  const [isDispatching, setIsDispatching] = useState(false);
  const [success, setSuccess] = useState(false);

  // --- OTP & MEMORY STATES ---
  const [showOTP, setShowOTP] = useState(false);
  const [pendingEmail, setPendingEmail] = useState("");
  const [pendingPassword, setPendingPassword] = useState("");
  const [otpValue, setOtpValue] = useState("");

  // --- RESEND TIMER STATES ---
  const [resendTimer, setResendTimer] = useState(60);
  const [resendMessage, setResendMessage] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [birthdateValue, setBirthdateValue] = useState("");
  const [forgotOpen, setForgotOpen] = useState(false);
  const [agreementChecked, setAgreementChecked] = useState(false);
  const [legalModalOpen, setLegalModalOpen] = useState(false);
  const [legalModalTab, setLegalModalTab] = useState<LegalTab>("terms");

  // --- ROLE-BASED REDIRECT ---
  useEffect(() => {
    if (status === "authenticated" && session?.user) {
      const userWithRole = session.user as { role?: string };
      const role = userWithRole.role;

      if (!role) return;

      const params = typeof window !== "undefined" ? new URLSearchParams(window.location.search) : null;
      const callbackUrl = params?.get("callbackUrl");

      if (callbackUrl && callbackUrl.startsWith("/") && !callbackUrl.startsWith("/client/auth")) {
        router.replace(callbackUrl);
        return;
      }

      if (["FINANCE_ADMIN", "COMMS_ADMIN", "CEO", "ADMIN"].includes(role)) {
        router.replace("/admin/dashboard");
      } else if (role === "TALENT") {
        router.replace("/talent/dashboard");
      } else {
        router.replace("/roster");
      }
    }
  }, [status, session, router]);

  // Controls the 60-second countdown when the OTP screen is active
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (showOTP && resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [showOTP, resendTimer]);

  // Handles clicking the Resend Button
  const handleResend = async () => {
    if (resendTimer > 0) return;

    setLoading(true);
    setResendMessage("");
    setError("");

    const result = await resendVerificationOTP(pendingEmail);

    if (result?.error) {
      setError(result.error);
    } else {
      setResendMessage("A new code has been sent to your inbox!");
      setResendTimer(60);
    }
    setLoading(false);
  };

  // Master Form Handler (Login Interceptor & Registration)
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const email = (emailValue || (formData.get("email") as string) || "").trim().toLowerCase();
    formData.set("email", email);
    const password = formData.get("password") as string;

    if (isLogin) {
      const check = await verifyLoginAttempt(email, password);

      if (check?.error) {
        setError(check.error);
        setLoading(false);
        return;
      }

      if (check?.requiresOTP) {
        setIsDispatching(true);

        setTimeout(() => {
          setPendingEmail(email);
          setPendingPassword(password);
          setIsDispatching(false);
          setShowOTP(true);
          setResendTimer(60);
          setLoading(false);
        }, 1500);
        return;
      }

      const result = await signIn("credentials", { email, password, redirect: false });
      if (result?.error) {
        setError("Invalid email or password.");
        setLoading(false);
      } else {
        if (rememberEmail) {
          saveEmail(email, check?.role);
        } else {
          removeEmail(email);
        }

        localStorage.setItem("devClientAuth", "true");
        window.dispatchEvent(new Event("auth-change"));

        setSuccess(true);
        setTimeout(async () => {
          await update();
        }, 1500);
      }
    } else {
      const confirmPassword = formData.get("confirmPassword") as string;
      if (password !== confirmPassword) {
        setError("Passwords do not match.");
        setLoading(false);
        return;
      }

      const agreementAccepted = formData.get("agreementAccepted");
      if (!agreementAccepted || !agreementChecked) {
        setError("Please review and accept the Terms of Service, Privacy Policy, and Booking Disclosure.");
        setLoading(false);
        return;
      }

      setIsDispatching(true);

      const response = await registerUser(formData);
      if (response?.error) {
        setError(response.error);
        setIsDispatching(false);
        setLoading(false);
      } else {
        setPendingEmail(email);
        setPendingPassword(password);
        setIsDispatching(false);
        setShowOTP(true);
        setResendTimer(60);
        setLoading(false);
      }
    }
  };

  // OTP Validation Handler
  const handleVerifySubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const response = await verifyOTP(pendingEmail, otpValue);

    if (response?.error) {
      setError(response.error);
      setLoading(false);
    } else {
      const result = await signIn("credentials", { email: pendingEmail, password: pendingPassword, redirect: false });
      if (result?.error) {
        setError("Verification successful, but auto-login failed. Please sign in manually.");
        setShowOTP(false);
        setIsLogin(true);
        setLoading(false);
      } else {
        if (rememberEmail) {
          saveEmail(pendingEmail);
        } else {
          removeEmail(pendingEmail);
        }

        localStorage.setItem("devClientAuth", "true");
        window.dispatchEvent(new Event("auth-change"));

        setSuccess(true);
        setTimeout(async () => {
          await update();
        }, 1500);
      }
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA] font-sans text-[#18181B] overflow-x-clip selection:bg-[#18181B] selection:text-[#FFFFFF]">
      <div className="flex-1 flex flex-col lg:flex-row relative">
        {/* ========================================================
            LEFT COLUMN: OBSIDIAN STUDIO PANEL (Desktop Only — >= lg)
            ======================================================== */}
        <AuthHeroPanel
          badgeText={isAdminPortal ? "EXECUTIVE CONSOLE" : "CLIENT & TALENT ECOSYSTEM"}
          title={
            isAdminPortal ? (
              <>
                Administrative <br />
                <span className="italic font-semibold text-transparent bg-clip-text bg-gradient-to-r from-white via-[#D4D4D8] to-[#A1A1AA]">
                  Operations.
                </span>
              </>
            ) : (
              <>
                Curate your <br />
                next{" "}
                <span className="italic font-semibold text-transparent bg-clip-text bg-gradient-to-r from-white via-[#D4D4D8] to-[#A1A1AA]">
                  masterpiece.
                </span>
              </>
            )
          }
          description={
            isAdminPortal
              ? "Confidential management gateway for executive scheduling, financial escrow clearance, and roster oversight."
              : "Access verified Philippine luminaries, runway models, and keynote vocalists with dual-signed MOA agreements and escrow protection."
          }
        />

        {/* ========================================================
            RIGHT COLUMN: LIGHT GALLERY FORM CANVAS
            ======================================================== */}
        <div className="w-full lg:w-7/12 flex flex-col relative min-h-screen bg-[#FAFAFA]">
          {/* Subtle Ambient Landing Aurora in Light Stage */}
          <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none opacity-60">
            <LandingAurora />
          </div>

          <div className="flex-1 flex flex-col items-center justify-center px-4 py-8 sm:px-8 sm:py-12 lg:py-16 relative z-10">
            {/* MOBILE COMPACT BRAND HEADER (< lg) */}
            <div className="lg:hidden w-full max-w-md bg-[#FFFFFF] border border-[#E4E4E7] p-4 sm:p-5 rounded-2xl mb-6 shadow-sm flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Image
                  src="/ALM_logo.png"
                  alt="ALM Agency"
                  width={32}
                  height={32}
                  className="w-auto h-7 object-contain drop-shadow-sm"
                  priority
                />
                <div>
                  <span className="text-sm font-heading font-black tracking-widest uppercase text-[#18181B] block leading-none">
                    ALM
                  </span>
                  <span className="text-[9px] font-mono tracking-[0.2em] uppercase text-[#71717A] block mt-0.5">
                    {isAdminPortal ? "EXECUTIVE PORTAL" : "CLIENT AUTHENTICATION"}
                  </span>
                </div>
              </div>
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-[#52525B] hover:text-[#18181B] px-3 py-1.5 rounded-full bg-[#F4F4F5] border border-[#E4E4E7] transition-colors"
              >
                <ArrowLeft className="w-3 h-3" />
                <span>Home</span>
              </Link>
            </div>

            {/* FORM CONTAINER WRAPPER */}
            <div className={`w-full ${isLogin || showOTP || isDispatching || success ? "max-w-md" : "max-w-lg"} transition-all duration-300 relative z-10`}>
              <AnimatePresence mode="wait">
                {success ? (
                  /* --- 1. SUCCESS SCREEN --- */
                  <motion.div
                    key="success"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.35, ease: LUXURY_EASE }}
                    className="text-center py-12 px-8 bg-[#FFFFFF] border border-[#E4E4E7] shadow-xl rounded-3xl"
                  >
                    <div className="w-16 h-16 bg-[#18181B] text-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-md">
                      <AnimatedCheckmark />
                    </div>
                    <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-[#71717A] block mb-2">
                      AUTHENTICATION VERIFIED {"//"} SESSION LIVE
                    </span>
                    <h3 className="text-2xl sm:text-3xl font-heading font-black text-[#18181B] uppercase tracking-tight mb-2">
                      Access Authorized
                    </h3>
                    <p className="text-xs sm:text-sm text-[#52525B] font-medium leading-relaxed">
                      Synchronizing your security profile and entering portal...
                    </p>
                  </motion.div>
                ) : isDispatching ? (
                  /* --- 2. DISPATCHING EMAIL SCREEN --- */
                  <motion.div
                    key="dispatching"
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -16 }}
                    transition={{ duration: 0.35, ease: LUXURY_EASE }}
                    className="text-center py-14 px-8 bg-[#FFFFFF] border border-[#E4E4E7] shadow-xl rounded-3xl"
                  >
                    <DispatchingMail />
                    <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-[#71717A] block mt-4 mb-2">
                      TRANSMISSION {"//"} ZERO-KNOWLEDGE TOKEN
                    </span>
                    <h3 className="text-xl sm:text-2xl font-heading font-black text-[#18181B] uppercase tracking-tight mb-2">
                      Dispatching Code
                    </h3>
                    <p className="text-xs text-[#52525B] font-medium leading-relaxed max-w-[280px] mx-auto">
                      Connecting with ALM secure communications relay to generate your single-use verification token...
                    </p>
                  </motion.div>
                ) : showOTP ? (
                  /* --- 3. OTP VERIFICATION SCREEN --- */
                  <motion.div
                    key="otp"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.3, ease: LUXURY_EASE }}
                    className="bg-[#FFFFFF] border border-[#E4E4E7] shadow-xl rounded-3xl p-6 sm:p-10"
                  >
                    <div className="mb-6 sm:mb-8 text-center">
                      <div className="w-14 h-14 bg-[#F4F4F5] border border-[#E4E4E7] text-[#18181B] rounded-2xl flex items-center justify-center mx-auto mb-4">
                        <ShieldCheck className="w-7 h-7 stroke-[1.5]" />
                      </div>
                      <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-[#71717A] block mb-1">
                        IDENTITY VERIFICATION {"//"} 2FA CHECK
                      </span>
                      <h2 className="text-2xl sm:text-3xl font-heading font-black text-[#18181B] uppercase tracking-tight mb-2">
                        Security Check
                      </h2>
                      <p className="text-xs font-medium text-[#52525B] leading-relaxed">
                        We sent a 6-digit verification code to<br />
                        <span className="text-[#18181B] font-bold break-all">{pendingEmail}</span>
                      </p>
                    </div>

                    <form onSubmit={handleVerifySubmit} className="space-y-5">
                      <div>
                        <Input
                          autoFocus
                          type="text"
                          maxLength={6}
                          value={otpValue}
                          onChange={(e) => setOtpValue(e.target.value.replace(/\D/g, ""))}
                          className="text-center text-3xl sm:text-4xl font-mono font-black tracking-[0.4em] sm:tracking-[0.5em] h-16 sm:h-20 rounded-2xl bg-[#FAFAFA] border-[#E4E4E7] focus:border-[#18181B] focus:ring-2 focus:ring-[#18181B]/10 text-[#18181B] transition-all shadow-inner placeholder:opacity-30"
                          placeholder="••••••"
                          required
                        />
                      </div>

                      {error && (
                        <div className="p-3.5 rounded-2xl bg-red-50/80 border border-red-200 text-xs font-medium text-red-700 text-center flex items-center justify-center gap-2">
                          <AlertCircle className="w-4 h-4 shrink-0" />
                          <span>{error}</span>
                        </div>
                      )}

                      <div className="pt-2 space-y-4">
                        <button
                          type="submit"
                          disabled={loading || otpValue.length !== 6}
                          className="w-full bg-[#18181B] hover:bg-[#27272A] text-white py-4 rounded-xl font-mono uppercase tracking-[0.2em] text-xs font-bold transition-all shadow-md hover:scale-[1.01] active:scale-[0.99] flex items-center justify-center gap-2.5 min-h-[48px] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                        >
                          {loading ? (
                            <>
                              <Loader2 className="w-4 h-4 animate-spin text-white" />
                              <span>Verifying Token...</span>
                            </>
                          ) : (
                            <>
                              <span>Confirm & Enter</span>
                              <ArrowRight className="w-4 h-4" />
                            </>
                          )}
                        </button>

                        <div className="flex justify-center">
                          <button
                            type="button"
                            onClick={() => {
                              setShowOTP(false);
                              setError("");
                            }}
                            className="text-[11px] font-mono uppercase tracking-wider text-[#71717A] hover:text-[#18181B] transition-colors py-1 cursor-pointer"
                          >
                            ← Return to login
                          </button>
                        </div>

                        <div className="pt-4 flex flex-col items-center gap-2 border-t border-[#E4E4E7]">
                          {resendMessage && (
                            <p className="text-[10px] font-mono uppercase tracking-wider text-emerald-700 text-center">
                              {resendMessage}
                            </p>
                          )}
                          <button
                            type="button"
                            onClick={handleResend}
                            disabled={resendTimer > 0 || loading}
                            className={`text-[11px] font-mono uppercase tracking-wider transition-all py-1.5 ${
                              resendTimer > 0
                                ? "text-[#A1A1AA] cursor-not-allowed"
                                : "text-[#18181B] hover:underline cursor-pointer font-bold"
                            }`}
                          >
                            {resendTimer > 0
                              ? `Resend code in ${resendTimer}s`
                              : "Didn't receive code? Resend now"}
                          </button>
                        </div>
                      </div>
                    </form>
                  </motion.div>
                ) : (
                  /* --- 4. STANDARD LOGIN / REGISTRATION SCREEN --- */
                  <motion.div
                    layout
                    key="auth"
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -16 }}
                    transition={{ duration: 0.35, ease: LUXURY_EASE }}
                    className="bg-[#FFFFFF] border border-[#E4E4E7] shadow-xl rounded-3xl overflow-hidden p-6 sm:p-10"
                  >
                    {/* ROLE SWITCHER TABS WITH TACTILE SPRING */}
                    <div className="relative flex p-1 rounded-2xl bg-[#F4F4F5] border border-[#E4E4E7] mb-8">
                      <button
                        type="button"
                        onClick={() => {
                          setIsLogin(true);
                          setError("");
                        }}
                        className={`relative z-10 flex-1 py-3 text-xs font-mono uppercase tracking-[0.18em] font-bold transition-colors ${
                          isLogin ? "text-[#FFFFFF]" : "text-[#71717A] hover:text-[#18181B]"
                        }`}
                      >
                        {isLogin && (
                          <motion.div
                            layoutId="auth-tab-pill"
                            transition={TACTILE_SPRING}
                            className="absolute inset-0 bg-[#18181B] rounded-xl shadow-sm"
                          />
                        )}
                        <span className="relative z-10">Sign In</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setIsLogin(false);
                          setError("");
                        }}
                        className={`relative z-10 flex-1 py-3 text-xs font-mono uppercase tracking-[0.18em] font-bold transition-colors ${
                          !isLogin ? "text-[#FFFFFF]" : "text-[#71717A] hover:text-[#18181B]"
                        }`}
                      >
                        {!isLogin && (
                          <motion.div
                            layoutId="auth-tab-pill"
                            transition={TACTILE_SPRING}
                            className="absolute inset-0 bg-[#18181B] rounded-xl shadow-sm"
                          />
                        )}
                        <span className="relative z-10">Register</span>
                      </button>
                    </div>

                    {/* Section Eyebrow & Title */}
                    <div className="mb-6 sm:mb-8 text-center">
                      <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-[#71717A] block mb-1">
                        {isLogin
                          ? (isAdminPortal ? "ADMIN CONSOLE // SIGN IN" : "CLIENT ACCESS // AUTHENTICATION")
                          : "NEW CLIENT DOSSIER // REGISTRATION"}
                      </span>
                      <h2 className="text-2xl sm:text-3xl font-heading font-black text-[#18181B] uppercase tracking-tight mb-2">
                        {isLogin ? "Access Portal" : "Create Account"}
                      </h2>
                      <p className="text-xs text-[#52525B] leading-relaxed">
                        {isLogin
                          ? (isAdminPortal
                              ? "Authenticate with authorized administrative credentials."
                              : "Enter your verified credentials to book talents and manage schedules.")
                          : "Register your organization to access negotiable talent rate schedules and book verified talent."}
                      </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5">
                      <AnimatePresence>
                        {!isLogin && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            className="space-y-4 overflow-hidden"
                          >
                            <div className="grid grid-cols-12 gap-3">
                              <div className="col-span-5">
                                <label className="block text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-[#71717A] mb-1.5">
                                  First Name
                                </label>
                                <Input
                                  name="firstName"
                                  required
                                  placeholder="Given name"
                                  className="h-11 bg-white border-[#E4E4E7] focus:border-[#18181B] focus:ring-1 focus:ring-[#18181B] rounded-xl text-sm text-[#18181B]"
                                />
                              </div>
                              <div className="col-span-2">
                                <label className="block text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-[#71717A] mb-1.5 text-center">
                                  M.I.
                                </label>
                                <Input
                                  name="middleName"
                                  maxLength={2}
                                  placeholder="M"
                                  className="h-11 bg-white border-[#E4E4E7] focus:border-[#18181B] focus:ring-1 focus:ring-[#18181B] rounded-xl text-sm text-[#18181B] text-center uppercase"
                                />
                              </div>
                              <div className="col-span-5">
                                <label className="block text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-[#71717A] mb-1.5">
                                  Last Name
                                </label>
                                <Input
                                  name="lastName"
                                  required
                                  placeholder="Surname"
                                  className="h-11 bg-white border-[#E4E4E7] focus:border-[#18181B] focus:ring-1 focus:ring-[#18181B] rounded-xl text-sm text-[#18181B]"
                                />
                              </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <div>
                                <label className="block text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-[#71717A] mb-1.5">
                                  Birthdate
                                </label>
                                <DateTimePicker
                                  mode="single"
                                  variant="birthdate"
                                  placeholder="Select birthdate"
                                  onChange={(val) =>
                                    setBirthdateValue(val instanceof Date ? format(val, "yyyy-MM-dd") : "")
                                  }
                                />
                                <input type="hidden" name="birthdate" value={birthdateValue} required />
                              </div>

                              <div>
                                <label className="block text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-[#71717A] mb-1.5">
                                  Organization Type
                                </label>
                                <select
                                  name="organization"
                                  required
                                  defaultValue=""
                                  className="w-full h-11 border border-[#E4E4E7] rounded-xl px-3 outline-none focus:border-[#18181B] focus:ring-1 focus:ring-[#18181B] text-sm font-medium bg-white transition-colors text-[#18181B] cursor-pointer"
                                >
                                  <option value="" disabled>
                                    Select Organization...
                                  </option>
                                  <option value="Corporate">Corporate</option>
                                  <option value="Academic">Academic</option>
                                  <option value="Government">Government</option>
                                  <option value="Independent">Independent</option>
                                  <option value="Not Applicable">Not Applicable</option>
                                </select>
                              </div>
                            </div>

                            <div>
                              <label className="block text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-[#71717A] mb-1.5">
                                Official Billing Address
                              </label>
                              <textarea
                                name="address"
                                rows={2}
                                required
                                placeholder="Corporate building, street, city, province"
                                className="w-full border border-[#E4E4E7] rounded-xl p-3 outline-none focus:border-[#18181B] focus:ring-1 focus:ring-[#18181B] text-sm bg-white transition-colors resize-none text-[#18181B]"
                              />
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      {/* Email / Username Field */}
                      <div>
                        <label className="block text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-[#71717A] mb-1.5">
                          {isLogin ? "Email or Username" : "Corporate Email Address"}
                        </label>
                        {isLogin ? (
                          <RememberedEmailInput
                            value={emailValue}
                            onChange={setEmailValue}
                            rememberedAccounts={rememberedAccounts}
                            onSelectAccount={(account) => {
                              setEmailValue(account.email);
                              setRememberEmail(true);
                            }}
                            onRemoveAccount={removeEmail}
                            passwordInputRef={passwordRef}
                            name="email"
                            id="login-email-input"
                            placeholder="name@company.com or username"
                            required
                          />
                        ) : (
                          <Input
                            name="email"
                            type="email"
                            required
                            autoCapitalize="none"
                            autoCorrect="off"
                            spellCheck={false}
                            autoComplete="email"
                            value={emailValue}
                            onChange={(e) => setEmailValue(e.target.value.toLowerCase())}
                            placeholder="client@company.com"
                            className="bg-white border-[#E4E4E7] focus:border-[#18181B] focus:ring-2 focus:ring-[#18181B]/10 transition-all h-12 text-sm text-[#18181B] placeholder-[#A1A1AA] rounded-xl lowercase"
                          />
                        )}
                      </div>

                      {/* Password Field(s) */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div className={isLogin ? "md:col-span-2" : ""}>
                          <label className="block text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-[#71717A] mb-1.5">
                            Password
                          </label>
                          <div className="relative">
                            <Input
                              ref={passwordRef}
                              name="password"
                              type={showPassword ? "text" : "password"}
                              required
                              autoComplete={isLogin ? "current-password" : "new-password"}
                              placeholder="••••••••"
                              className="bg-white border-[#E4E4E7] focus:border-[#18181B] focus:ring-2 focus:ring-[#18181B]/10 transition-all h-12 text-sm text-[#18181B] rounded-xl pr-10 [&::-ms-reveal]:hidden [&::-webkit-reveal]:hidden"
                            />
                            <button
                              type="button"
                              onClick={() => setShowPassword(!showPassword)}
                              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#71717A] hover:text-[#18181B] transition-colors p-1"
                              aria-label={showPassword ? "Hide password" : "Show password"}
                            >
                              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                          </div>
                        </div>

                        <AnimatePresence>
                          {!isLogin && (
                            <motion.div
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              exit={{ opacity: 0 }}
                            >
                              <label className="block text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-[#71717A] mb-1.5">
                                Confirm Password
                              </label>
                              <div className="relative">
                                <Input
                                  name="confirmPassword"
                                  type={showConfirmPassword ? "text" : "password"}
                                  required
                                  autoComplete="new-password"
                                  placeholder="••••••••"
                                  className="bg-white border-[#E4E4E7] focus:border-[#18181B] focus:ring-2 focus:ring-[#18181B]/10 transition-all h-12 text-sm text-[#18181B] rounded-xl pr-10 [&::-ms-reveal]:hidden [&::-webkit-reveal]:hidden"
                                />
                                <button
                                  type="button"
                                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#71717A] hover:text-[#18181B] transition-colors p-1"
                                  aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                                >
                                  {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>

                      {/* Login Options: Remember Me & Forgot Password */}
                      {isLogin ? (
                        <div className="flex items-center justify-between gap-2 pt-1">
                          <RememberMeCheckbox
                            id="remember-email-login"
                            checked={rememberEmail}
                            onChange={setRememberEmail}
                            label="Remember my email"
                          />
                          <button
                            type="button"
                            onClick={() => setForgotOpen(true)}
                            className="text-xs font-mono uppercase tracking-wider text-[#71717A] hover:text-[#18181B] hover:underline transition-colors py-1 shrink-0 cursor-pointer"
                          >
                            Forgot password?
                          </button>
                        </div>
                      ) : (
                        /* Registration Legal Compliance Notice */
                        <div className="pt-2 space-y-3">
                          <div className="p-3.5 rounded-2xl bg-[#FAFAFA] border border-[#E4E4E7] flex items-start gap-3">
                            <div className="w-7 h-7 rounded-xl bg-[#F4F4F5] text-[#18181B] border border-[#E4E4E7] flex items-center justify-center shrink-0 mt-0.5">
                              <ShieldCheck size={15} />
                            </div>
                            <div className="text-[11px] leading-relaxed text-[#52525B]">
                              <strong className="text-[#18181B] block mb-0.5 font-heading">
                                Agency Booking &amp; Escrow Governance
                              </strong>
                              Talent contracts require a 50% deposit held in escrow under R.A. 8792. Review cancellation tiers and technical rider commitments.
                            </div>
                          </div>

                          <div className="pt-1">
                            <label className="flex items-start gap-3 cursor-pointer group select-none">
                              <input
                                type="checkbox"
                                name="agreementAccepted"
                                id="agreementAccepted"
                                checked={agreementChecked}
                                onChange={(e) => setAgreementChecked(e.target.checked)}
                                className="mt-0.5 w-4 h-4 rounded border-[#E4E4E7] text-[#18181B] focus:ring-[#18181B] transition cursor-pointer accent-[#18181B] shrink-0"
                                required
                              />
                              <span className="text-xs text-[#52525B] leading-snug">
                                I have read and agree to the{" "}
                                <button
                                  type="button"
                                  onClick={() => {
                                    setLegalModalTab("terms");
                                    setLegalModalOpen(true);
                                  }}
                                  className="font-bold text-[#18181B] underline hover:text-[#52525B] transition-colors cursor-pointer"
                                >
                                  Terms of Service
                                </button>
                                ,{" "}
                                <button
                                  type="button"
                                  onClick={() => {
                                    setLegalModalTab("privacy");
                                    setLegalModalOpen(true);
                                  }}
                                  className="font-bold text-[#18181B] underline hover:text-[#52525B] transition-colors cursor-pointer"
                                >
                                  Privacy Policy
                                </button>
                                , and{" "}
                                <button
                                  type="button"
                                  onClick={() => {
                                    setLegalModalTab("disclosure");
                                    setLegalModalOpen(true);
                                  }}
                                  className="font-bold text-[#18181B] underline hover:text-[#52525B] transition-colors cursor-pointer"
                                >
                                  Booking Disclosure
                                </button>
                                .
                              </span>
                            </label>
                          </div>
                        </div>
                      )}

                      {/* Error Alert Banner */}
                      {error && (
                        <div className="p-3.5 rounded-2xl bg-red-50/80 border border-red-200 text-xs font-medium text-red-700 flex items-center gap-2">
                          <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
                          <span>{error}</span>
                        </div>
                      )}

                      {/* Submit CTA Button */}
                      <div className="pt-4">
                        <button
                          type="submit"
                          disabled={loading}
                          className="w-full bg-[#18181B] hover:bg-[#27272A] text-white py-4 rounded-xl font-mono uppercase tracking-[0.2em] text-xs font-bold transition-all shadow-md hover:scale-[1.01] active:scale-[0.99] flex items-center justify-center gap-2.5 min-h-[48px] disabled:opacity-50 disabled:cursor-wait cursor-pointer"
                        >
                          {loading ? (
                            <>
                              <Loader2 className="w-4 h-4 animate-spin text-white" />
                              <span>Authenticating...</span>
                            </>
                          ) : (
                            <>
                              <span>{isLogin ? "Sign In to Portal" : "Complete Registration"}</span>
                              <ArrowRight className="w-4 h-4" />
                            </>
                          )}
                        </button>
                      </div>
                    </form>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>

      <Footer />

      <ForgotPasswordModal isOpen={forgotOpen} onClose={() => setForgotOpen(false)} />
      <LegalAgreementModal
        isOpen={legalModalOpen}
        onClose={() => setLegalModalOpen(false)}
        initialTab={legalModalTab}
        onAccept={() => {
          setAgreementChecked(true);
          setError("");
        }}
      />
    </div>
  );
}
