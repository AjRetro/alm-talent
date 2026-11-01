// src/components/organisms/ForgotPasswordModal.tsx
"use client";

import { useState, useEffect, useCallback } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Icons } from "@/components/atoms/Icons";

// --- IMPORT OUR NEW SERVER ACTIONS ---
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
    // Reset all states after the closing animation finishes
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

  // Keyboard Escape listener to dismiss modal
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
      // --- STEP 1: Request the email ---
      if (forgotStep === 1) {
        const inputEmail = ((formData.get("recoveryEmail") as string) || "").trim().toLowerCase();
        const result = await requestPasswordReset(inputEmail);
        
        if (result?.error) {
          setError(result.error);
        } else {
          setEmail(inputEmail); // Save email for the final step
          setForgotStep(2);
        }
      } 
      
      // --- STEP 2: Save the OTP ---
      else if (forgotStep === 2) {
        const inputOtp = formData.get("otp") as string;
        if (inputOtp.length !== 6) {
          setError("Please enter a valid 6-digit code.");
        } else {
          setOtp(inputOtp); // Save OTP for the final step
          setForgotStep(3);
        }
      } 
      
      // --- STEP 3: Submit New Password ---
      else if (forgotStep === 3) {
        const newPassword = formData.get("newPassword") as string;
        const confirm = formData.get("confirmNewPassword") as string;

        if (newPassword !== confirm) {
          setError("Passwords do not match.");
          setForgotLoading(false);
          return;
        }

        // Send everything to the database to finalize
        const result = await executePasswordReset(email, otp, newPassword);
        
        if (result?.error) {
          setError(result.error);
        } else {
          setForgotStep(4); // Success Screen!
        }
      }
    } catch {
      setError("An unexpected error occurred. Please try again.");
    }

    setForgotLoading(false);
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 font-sans"
      role="dialog"
      aria-modal="true"
      aria-labelledby="forgot-password-title"
    >
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-midnight/70 dark:bg-black/80 backdrop-blur-md transition-opacity" 
        onClick={handleClose} 
        aria-hidden="true"
      />

      {/* Modal Dialog Card */}
      <div className="w-full max-w-sm bg-white dark:bg-midnight border border-chrome dark:border-white/10 rounded-[2rem] shadow-2xl relative z-10 overflow-hidden animate-in zoom-in-95 duration-300">
        
        {/* Header */}
        <div className="p-6 border-b border-chrome dark:border-white/10 flex justify-between items-center bg-frost dark:bg-white/[0.03]">
          <h3 id="forgot-password-title" className="text-lg font-black tracking-tight text-midnight dark:text-white">
            Account Recovery
          </h3>
          <button 
            type="button"
            onClick={handleClose} 
            className="w-11 h-11 rounded-xl flex items-center justify-center text-nickel hover:text-midnight dark:text-white/60 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/5 transition-colors focus:outline-none focus:ring-2 focus:ring-midnight dark:focus:ring-white/20"
            aria-label="Close modal"
          >
            {Icons.Close}
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 sm:p-8">
          {/* Global Error Display */}
          {error && (
            <p className="text-xs font-bold text-rose-600 dark:text-rose-400 text-center bg-rose-500/10 py-3 px-4 rounded-xl mb-4 border border-rose-500/20 animate-in fade-in">
              {error}
            </p>
          )}

          {/* STEP 1: Email Form */}
          {forgotStep === 1 && (
            <form onSubmit={handleForgotSubmit} className="space-y-6 animate-in fade-in slide-in-from-right-4">
              <div>
                <p className="text-xs text-nickel dark:text-white/60 font-medium mb-6 leading-relaxed">
                  Enter the email address associated with your account. We will send a secure 6-digit verification code.
                </p>
                <label htmlFor="recoveryEmail" className="block text-[10px] font-bold text-carbon dark:text-white/70 uppercase tracking-wider mb-2">
                  Registered Email
                </label>
                <Input 
                  id="recoveryEmail"
                  name="recoveryEmail" 
                  type="email" 
                  required 
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  onInput={(e) => {
                    (e.target as HTMLInputElement).value = (e.target as HTMLInputElement).value.toLowerCase();
                  }}
                  placeholder="client@company.com" 
                  className="min-h-[48px] bg-frost dark:bg-white/[0.05] border-chrome dark:border-white/10 text-midnight dark:text-white placeholder:text-nickel dark:placeholder:text-white/30 focus:border-midnight dark:focus:border-white/30 lowercase" 
                />
              </div>
              <Button 
                type="submit" 
                disabled={forgotLoading} 
                className="w-full min-h-[48px] py-4 text-xs font-black uppercase tracking-widest rounded-xl transition-all bg-midnight dark:bg-white text-white dark:text-midnight hover:bg-black dark:hover:bg-neutral-200 active:scale-98 disabled:opacity-50 shadow-md"
              >
                {forgotLoading ? "Transmitting..." : "Send Verification Code"}
              </Button>
            </form>
          )}

          {/* STEP 2: OTP Verification Form */}
          {forgotStep === 2 && (
            <form onSubmit={handleForgotSubmit} className="space-y-6 animate-in fade-in slide-in-from-right-4">
              <div>
                <p className="text-xs text-nickel dark:text-white/60 font-medium mb-6 leading-relaxed">
                  Please enter the 6-digit verification code sent to <span className="font-bold text-midnight dark:text-white">{email}</span>.
                </p>
                <label htmlFor="otp" className="block text-[10px] font-bold text-carbon dark:text-white/70 uppercase tracking-wider mb-2">
                  Secure OTP
                </label>
                <Input 
                  id="otp"
                  name="otp" 
                  maxLength={6} 
                  required 
                  autoFocus
                  placeholder="000000" 
                  onChange={(e) => { e.target.value = e.target.value.replace(/\D/g, ""); }} // Strip non-numbers
                  className="min-h-[56px] text-2xl font-mono font-black text-center tracking-[0.5em] bg-frost dark:bg-white/[0.05] border-chrome dark:border-white/10 text-midnight dark:text-white focus:border-midnight dark:focus:border-white/30 py-4" 
                />
              </div>
              <Button 
                type="submit" 
                disabled={forgotLoading} 
                className="w-full min-h-[48px] py-4 text-xs font-black uppercase tracking-widest rounded-xl transition-all bg-midnight dark:bg-white text-white dark:text-midnight hover:bg-black dark:hover:bg-neutral-200 active:scale-98 disabled:opacity-50 shadow-md"
              >
                {forgotLoading ? "Verifying..." : "Verify Code"}
              </Button>
            </form>
          )}

          {/* STEP 3: New Password Form */}
          {forgotStep === 3 && (
            <form onSubmit={handleForgotSubmit} className="space-y-5 animate-in fade-in slide-in-from-right-4">
              <div>
                <p className="text-xs text-nickel dark:text-white/60 font-medium mb-6 leading-relaxed">
                  Verification successful. Please create a new strong password.
                </p>
                
                <div className="mb-4 relative">
                  <label htmlFor="newPassword" className="block text-[10px] font-bold text-carbon dark:text-white/70 uppercase tracking-wider mb-2">
                    New Password
                  </label>
                  <div className="relative flex items-center">
                    <Input 
                      id="newPassword"
                      name="newPassword" 
                      type={showNewPassword ? "text" : "password"} 
                      required 
                      placeholder="••••••••" 
                      className="min-h-[48px] bg-frost dark:bg-white/[0.05] border-chrome dark:border-white/10 text-midnight dark:text-white placeholder:text-nickel dark:placeholder:text-white/30 focus:border-midnight dark:focus:border-white/30 pr-12 [&::-ms-reveal]:hidden [&::-webkit-reveal]:hidden" 
                    />
                    <button 
                      type="button" 
                      onClick={() => setShowNewPassword(!showNewPassword)} 
                      className="absolute right-1 w-11 h-11 flex items-center justify-center text-nickel hover:text-midnight dark:text-white/60 dark:hover:text-white transition-colors focus:outline-none"
                      aria-label={showNewPassword ? "Hide password" : "Show password"}
                    >
                      {showNewPassword ? Icons.EyeOff : Icons.Eye}
                    </button>
                  </div>
                </div>

                <div className="relative">
                  <label htmlFor="confirmNewPassword" className="block text-[10px] font-bold text-carbon dark:text-white/70 uppercase tracking-wider mb-2">
                    Confirm New Password
                  </label>
                  <div className="relative flex items-center">
                    <Input 
                      id="confirmNewPassword"
                      name="confirmNewPassword" 
                      type={showConfirmPassword ? "text" : "password"} 
                      required 
                      placeholder="••••••••" 
                      className="min-h-[48px] bg-frost dark:bg-white/[0.05] border-chrome dark:border-white/10 text-midnight dark:text-white placeholder:text-nickel dark:placeholder:text-white/30 focus:border-midnight dark:focus:border-white/30 pr-12 [&::-ms-reveal]:hidden [&::-webkit-reveal]:hidden" 
                    />
                    <button 
                      type="button" 
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)} 
                      className="absolute right-1 w-11 h-11 flex items-center justify-center text-nickel hover:text-midnight dark:text-white/60 dark:hover:text-white transition-colors focus:outline-none"
                      aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                    >
                      {showConfirmPassword ? Icons.EyeOff : Icons.Eye}
                    </button>
                  </div>
                </div>

              </div>
              <Button 
                type="submit" 
                disabled={forgotLoading} 
                className="w-full min-h-[48px] py-4 mt-2 text-xs font-black uppercase tracking-widest rounded-xl transition-all bg-midnight dark:bg-white text-white dark:text-midnight hover:bg-black dark:hover:bg-neutral-200 active:scale-98 disabled:opacity-50 shadow-md"
              >
                {forgotLoading ? "Updating..." : "Reset Password"}
              </Button>
            </form>
          )}

          {/* STEP 4: Success Screen */}
          {forgotStep === 4 && (
            <div className="text-center py-6 animate-in zoom-in-95 duration-500">
              <div className="w-16 h-16 bg-emerald-500/10 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4 border border-emerald-500/20">
                {Icons.CheckCircle}
              </div>
              <h3 className="text-2xl font-black text-midnight dark:text-white mb-2">Password Reset</h3>
              <p className="text-xs text-nickel dark:text-white/60 font-medium mb-8 leading-relaxed">
                Your password has been updated successfully. You can now sign in with your new credentials.
              </p>
              <Button 
                onClick={handleClose} 
                className="w-full min-h-[48px] py-4 text-xs font-black uppercase tracking-widest rounded-xl transition-all bg-midnight dark:bg-white text-white dark:text-midnight hover:bg-black dark:hover:bg-neutral-200 active:scale-98 shadow-md"
              >
                Return to Sign In
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
