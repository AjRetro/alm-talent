// src/components/organisms/ForgotPasswordModal.tsx
"use client";

import React, { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { X, CheckCircle2, Eye, EyeOff, ArrowRight, Loader2 } from "lucide-react";
import { LUXURY_EASE } from "@/lib/motion-config";

// --- IMPORT SERVER ACTIONS ---
import { requestPasswordReset, executePasswordReset } from "@/actions/reset-password";

interface ForgotPasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ForgotPasswordModal({ isOpen, onClose }: ForgotPasswordModalProps) {
  const [forgotStep, setForgotStep] = useState(1);
  const [forgotLoading, setForgotLoading] = useState(false);
  const [error, setError] = useState("");

  // State to hold data between steps
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");

  // State for the Eye toggles
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleClose = useCallback(() => {
    onClose();
    setTimeout(() => {
      setForgotStep(1);
      setEmail("");
      setOtp("");
      setError("");
      setForgotLoading(false);
      setShowNewPassword(false);
      setShowConfirmPassword(false);
    }, 300);
  }, [onClose]);

  // Keyboard Escape listener
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, handleClose]);

  if (!isOpen) return null;

  const handleForgotSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setForgotLoading(true);

    const formData = new FormData(e.currentTarget);

    try {
      if (forgotStep === 1) {
        const inputEmail = ((formData.get("recoveryEmail") as string) || "").trim().toLowerCase();
        const result = await requestPasswordReset(inputEmail);

        if (result?.error) {
          setError(result.error);
        } else {
          setEmail(inputEmail);
          setForgotStep(2);
        }
      } else if (forgotStep === 2) {
        const inputOtp = formData.get("otp") as string;
        if (inputOtp.length !== 6) {
          setError("Please enter a valid 6-digit verification code.");
        } else {
          setOtp(inputOtp);
          setForgotStep(3);
        }
      } else if (forgotStep === 3) {
        const newPassword = formData.get("newPassword") as string;
        const confirm = formData.get("confirmNewPassword") as string;

        if (newPassword !== confirm) {
          setError("Passwords do not match.");
          setForgotLoading(false);
          return;
        }

        const result = await executePasswordReset(email, otp, newPassword);

        if (result?.error) {
          setError(result.error);
        } else {
          setForgotStep(4);
        }
      }
    } catch {
      setError("An unexpected error occurred. Please try again.");
    } finally {
      setForgotLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 font-sans"
      role="dialog"
      aria-modal="true"
      aria-labelledby="forgot-password-title"
    >
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        className="fixed inset-0 bg-black/60 backdrop-blur-sm"
        onClick={handleClose}
        aria-hidden="true"
      />

      {/* Modal Dialog Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 12 }}
        transition={{ duration: 0.3, ease: LUXURY_EASE }}
        className="w-full max-w-md bg-white border border-[#E4E4E7] rounded-3xl shadow-2xl relative z-10 overflow-hidden"
      >
        {/* Header */}
        <div className="p-6 border-b border-[#E4E4E7] flex justify-between items-center bg-[#FAFAFA]">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-[#71717A] block mb-1">
              ACCOUNT RECOVERY {"//"} VERIFICATION
            </span>
            <h3
              id="forgot-password-title"
              className="font-heading text-lg font-bold tracking-tight text-[#18181B] uppercase"
            >
              Reset Credentials
            </h3>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="w-9 h-9 rounded-full bg-[#F4F4F5] hover:bg-[#E4E4E7] text-[#52525B] hover:text-[#18181B] flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Step Progress Bar (Steps 1–3) */}
        {forgotStep <= 3 && (
          <div className="px-6 pt-4 pb-2 bg-[#FAFAFA] border-b border-[#E4E4E7] flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-[#71717A]">
            <span className={forgotStep >= 1 ? "text-[#18181B] font-bold" : ""}>01 Email</span>
            <span className="text-[#E4E4E7]">{"—"}</span>
            <span className={forgotStep >= 2 ? "text-[#18181B] font-bold" : ""}>02 Verify OTP</span>
            <span className="text-[#E4E4E7]">{"—"}</span>
            <span className={forgotStep >= 3 ? "text-[#18181B] font-bold" : ""}>03 New Password</span>
          </div>
        )}

        {/* Content Body */}
        <div data-lenis-prevent className="p-6 sm:p-8">
          {/* Error Banner */}
          {error && (
            <div className="p-3.5 rounded-2xl bg-red-50/80 border border-red-200 text-xs font-medium text-red-700 mb-6">
              {error}
            </div>
          )}

          {/* STEP 1: Email Form */}
          {forgotStep === 1 && (
            <form onSubmit={handleForgotSubmit} className="space-y-6">
              <div>
                <p className="text-xs text-[#52525B] leading-relaxed mb-6">
                  Enter your registered account email. A 6-digit verification code will be dispatched to your inbox.
                </p>
                <label
                  htmlFor="recoveryEmail"
                  className="block text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-[#71717A] mb-2"
                >
                  Registered Email Address
                </label>
                <Input
                  id="recoveryEmail"
                  name="recoveryEmail"
                  type="email"
                  required
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  placeholder="name@company.com"
                  className="h-12 bg-white border-[#E4E4E7] focus:border-[#18181B] focus:ring-2 focus:ring-[#18181B]/10 rounded-xl text-sm text-[#18181B] placeholder-[#A1A1AA] lowercase"
                />
              </div>

              <Button
                type="submit"
                disabled={forgotLoading}
                className="w-full h-12 rounded-xl bg-[#18181B] hover:bg-[#27272A] text-white font-mono uppercase tracking-[0.18em] text-xs font-bold transition-all shadow-md active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2"
              >
                {forgotLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-white" />
                    <span>Transmitting...</span>
                  </>
                ) : (
                  <>
                    <span>Send Verification Code</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </Button>
            </form>
          )}

          {/* STEP 2: OTP Verification Form */}
          {forgotStep === 2 && (
            <form onSubmit={handleForgotSubmit} className="space-y-6">
              <div>
                <p className="text-xs text-[#52525B] leading-relaxed mb-6">
                  Please enter the 6-digit verification code sent to{" "}
                  <strong className="text-[#18181B]">{email}</strong>.
                </p>
                <label
                  htmlFor="otp"
                  className="block text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-[#71717A] mb-2"
                >
                  6-Digit Verification Token
                </label>
                <Input
                  id="otp"
                  name="otp"
                  maxLength={6}
                  required
                  autoFocus
                  placeholder="••••••"
                  onChange={(e) => {
                    e.target.value = e.target.value.replace(/\D/g, "");
                  }}
                  className="h-14 text-2xl font-mono font-black text-center tracking-[0.45em] bg-white border-[#E4E4E7] focus:border-[#18181B] focus:ring-2 focus:ring-[#18181B]/10 rounded-xl text-[#18181B]"
                />
              </div>

              <Button
                type="submit"
                disabled={forgotLoading}
                className="w-full h-12 rounded-xl bg-[#18181B] hover:bg-[#27272A] text-white font-mono uppercase tracking-[0.18em] text-xs font-bold transition-all shadow-md active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2"
              >
                {forgotLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-white" />
                    <span>Verifying...</span>
                  </>
                ) : (
                  <>
                    <span>Verify Code</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </Button>
            </form>
          )}

          {/* STEP 3: New Password Form */}
          {forgotStep === 3 && (
            <form onSubmit={handleForgotSubmit} className="space-y-5">
              <div>
                <p className="text-xs text-[#52525B] leading-relaxed mb-6">
                  Code verified. Please define a new secure password for your account.
                </p>

                <div className="mb-4">
                  <label
                    htmlFor="newPassword"
                    className="block text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-[#71717A] mb-2"
                  >
                    New Password
                  </label>
                  <div className="relative">
                    <Input
                      id="newPassword"
                      name="newPassword"
                      type={showNewPassword ? "text" : "password"}
                      required
                      placeholder="••••••••"
                      className="h-12 bg-white border-[#E4E4E7] focus:border-[#18181B] focus:ring-2 focus:ring-[#18181B]/10 rounded-xl text-sm text-[#18181B] pr-12 [&::-ms-reveal]:hidden [&::-webkit-reveal]:hidden"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#71717A] hover:text-[#18181B] transition-colors p-1"
                      aria-label={showNewPassword ? "Hide password" : "Show password"}
                    >
                      {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="confirmNewPassword"
                    className="block text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-[#71717A] mb-2"
                  >
                    Confirm New Password
                  </label>
                  <div className="relative">
                    <Input
                      id="confirmNewPassword"
                      name="confirmNewPassword"
                      type={showConfirmPassword ? "text" : "password"}
                      required
                      placeholder="••••••••"
                      className="h-12 bg-white border-[#E4E4E7] focus:border-[#18181B] focus:ring-2 focus:ring-[#18181B]/10 rounded-xl text-sm text-[#18181B] pr-12 [&::-ms-reveal]:hidden [&::-webkit-reveal]:hidden"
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
                </div>
              </div>

              <Button
                type="submit"
                disabled={forgotLoading}
                className="w-full h-12 rounded-xl bg-[#18181B] hover:bg-[#27272A] text-white font-mono uppercase tracking-[0.18em] text-xs font-bold transition-all shadow-md active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2 mt-2"
              >
                {forgotLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-white" />
                    <span>Updating...</span>
                  </>
                ) : (
                  <>
                    <span>Reset Password</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </Button>
            </form>
          )}

          {/* STEP 4: Success Screen */}
          {forgotStep === 4 && (
            <div className="text-center py-6">
              <div className="w-16 h-16 rounded-full bg-[#18181B] text-white flex items-center justify-center mx-auto mb-5 shadow-md">
                <CheckCircle2 className="w-8 h-8 text-white" />
              </div>
              <h4 className="font-heading text-xl sm:text-2xl font-black text-[#18181B] uppercase tracking-tight mb-2">
                Password Updated
              </h4>
              <p className="text-xs text-[#52525B] leading-relaxed mb-8 max-w-xs mx-auto">
                Your credentials have been securely updated. You may now authenticate with your new password.
              </p>
              <Button
                onClick={handleClose}
                className="w-full h-12 rounded-xl bg-[#18181B] hover:bg-[#27272A] text-white font-mono uppercase tracking-[0.18em] text-xs font-bold transition-all shadow-md active:scale-[0.98] cursor-pointer"
              >
                Return to Sign In
              </Button>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
