// src/components/organisms/ForgotPasswordModal.tsx
"use client";

import { useState, useEffect, useCallback } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Icons } from "@/components/atoms/Icons";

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
        className="absolute inset-0 bg-charcoal/70 backdrop-blur-md transition-opacity" 
        onClick={handleClose} 
        aria-hidden="true"
      />

      {/* Modal Dialog Card */}
      <div className="w-full max-w-sm bg-surface border border-border rounded-[2rem] shadow-2xl relative z-10 overflow-hidden animate-in zoom-in-95 duration-300">
        
        {/* Header */}
        <div className="p-6 border-b border-border flex justify-between items-center bg-[#E8F1FC]">
          <h3 id="forgot-password-title" className="font-heading text-lg font-bold tracking-tight text-charcoal">
            Account Recovery
          </h3>
          <button 
            type="button"
            onClick={handleClose} 
            className="w-10 h-10 rounded-xl flex items-center justify-center text-charcoal-muted hover:text-charcoal hover:bg-[#E8F1FC] transition-colors focus:outline-none focus:ring-2 focus:ring-brand"
            aria-label="Close modal"
          >
            {Icons.Close}
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 sm:p-8">
          {/* Global Error Display */}
          {error && (
            <p className="text-xs font-bold text-danger text-center bg-danger-tint py-3 px-4 rounded-xl mb-4 border border-danger-border animate-in fade-in">
              {error}
            </p>
          )}

          {/* STEP 1: Email Form */}
          {forgotStep === 1 && (
            <form onSubmit={handleForgotSubmit} className="space-y-6 animate-in fade-in slide-in-from-right-4">
              <div>
                <p className="text-xs text-charcoal-muted font-medium mb-6 leading-relaxed">
                  Enter the email address associated with your account. We will send a secure 6-digit verification code.
                </p>
                <label htmlFor="recoveryEmail" className="block text-[10px] font-bold text-charcoal uppercase tracking-wider mb-2">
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
                  className="min-h-[48px] bg-[#F0F5FC] border-border text-charcoal placeholder:text-charcoal-muted/50 focus:border-brand lowercase" 
                />
              </div>
              <Button 
                type="submit" 
                disabled={forgotLoading} 
                className="w-full min-h-[48px] py-4 text-xs font-bold uppercase tracking-widest rounded-xl transition-all bg-brand hover:bg-blue-600 text-white active:scale-98 disabled:opacity-50 shadow-md shadow-blue-500/20"
              >
                {forgotLoading ? "Transmitting..." : "Send Verification Code"}
              </Button>
            </form>
          )}

          {/* STEP 2: OTP Verification Form */}
          {forgotStep === 2 && (
            <form onSubmit={handleForgotSubmit} className="space-y-6 animate-in fade-in slide-in-from-right-4">
              <div>
                <p className="text-xs text-charcoal-muted font-medium mb-6 leading-relaxed">
                  Please enter the 6-digit verification code sent to <span className="font-bold text-charcoal">{email}</span>.
                </p>
                <label htmlFor="otp" className="block text-[10px] font-bold text-charcoal uppercase tracking-wider mb-2">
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
                  className="min-h-[56px] text-2xl font-mono font-bold text-center tracking-[0.5em] bg-[#F0F5FC] border-border text-charcoal focus:border-brand py-4" 
                />
              </div>
              <Button 
                type="submit" 
                disabled={forgotLoading} 
                className="w-full min-h-[48px] py-4 text-xs font-bold uppercase tracking-widest rounded-xl transition-all bg-brand hover:bg-blue-600 text-white active:scale-98 disabled:opacity-50 shadow-md shadow-blue-500/20"
              >
                {forgotLoading ? "Verifying..." : "Verify Code"}
              </Button>
            </form>
          )}

          {/* STEP 3: New Password Form */}
          {forgotStep === 3 && (
            <form onSubmit={handleForgotSubmit} className="space-y-5 animate-in fade-in slide-in-from-right-4">
              <div>
                <p className="text-xs text-charcoal-muted font-medium mb-6 leading-relaxed">
                  Verification successful. Please create a new strong password.
                </p>
                
                <div className="mb-4 relative">
                  <label htmlFor="newPassword" className="block text-[10px] font-bold text-charcoal uppercase tracking-wider mb-2">
                    New Password
                  </label>
                  <div className="relative flex items-center">
                    <Input 
                      id="newPassword"
                      name="newPassword" 
                      type={showNewPassword ? "text" : "password"} 
                      required 
                      placeholder="••••••••" 
                      className="min-h-[48px] bg-[#F0F5FC] border-border text-charcoal placeholder:text-charcoal-muted/50 focus:border-brand pr-12 [&::-ms-reveal]:hidden [&::-webkit-reveal]:hidden" 
                    />
                    <button 
                      type="button" 
                      onClick={() => setShowNewPassword(!showNewPassword)} 
                      className="absolute right-1 w-11 h-11 flex items-center justify-center text-charcoal-muted hover:text-charcoal transition-colors focus:outline-none"
                      aria-label={showNewPassword ? "Hide password" : "Show password"}
                    >
                      {showNewPassword ? Icons.EyeOff : Icons.Eye}
                    </button>
                  </div>
                </div>

                <div className="relative">
                  <label htmlFor="confirmNewPassword" className="block text-[10px] font-bold text-charcoal uppercase tracking-wider mb-2">
                    Confirm New Password
                  </label>
                  <div className="relative flex items-center">
                    <Input 
                      id="confirmNewPassword"
                      name="confirmNewPassword" 
                      type={showConfirmPassword ? "text" : "password"} 
                      required 
                      placeholder="••••••••" 
                      className="min-h-[48px] bg-[#F0F5FC] border-border text-charcoal placeholder:text-charcoal-muted/50 focus:border-brand pr-12 [&::-ms-reveal]:hidden [&::-webkit-reveal]:hidden" 
                    />
                    <button 
                      type="button" 
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)} 
                      className="absolute right-1 w-11 h-11 flex items-center justify-center text-charcoal-muted hover:text-charcoal transition-colors focus:outline-none"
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
                className="w-full min-h-[48px] py-4 mt-2 text-xs font-bold uppercase tracking-widest rounded-xl transition-all bg-brand hover:bg-blue-600 text-white active:scale-98 disabled:opacity-50 shadow-md shadow-blue-500/20"
              >
                {forgotLoading ? "Updating..." : "Reset Password"}
              </Button>
            </form>
          )}

          {/* STEP 4: Success Screen */}
          {forgotStep === 4 && (
            <div className="text-center py-6 animate-in zoom-in-95 duration-500">
              <div className="w-16 h-16 bg-brand-tint text-brand rounded-full flex items-center justify-center mx-auto mb-4 border border-brand-border">
                {Icons.CheckCircle}
              </div>
              <h3 className="font-heading text-2xl font-bold text-charcoal mb-2">Password Reset</h3>
              <p className="text-xs text-charcoal-muted font-medium mb-8 leading-relaxed">
                Your password has been updated successfully. You can now sign in with your new credentials.
              </p>
              <Button 
                onClick={handleClose} 
                className="w-full min-h-[48px] py-4 text-xs font-bold uppercase tracking-widest rounded-xl transition-all bg-charcoal text-white hover:bg-black active:scale-98 shadow-md"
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
