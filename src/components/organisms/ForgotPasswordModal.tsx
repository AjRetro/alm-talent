// src/components/organisms/ForgotPasswordModal.tsx
"use client"

import { useState } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Icons } from "@/components/atoms/Icons"

interface ForgotPasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ForgotPasswordModal({ isOpen, onClose }: ForgotPasswordModalProps) {
  const [forgotStep, setForgotStep] = useState(1)
  const [forgotLoading, setForgotLoading] = useState(false)

  if (!isOpen) return null;

  const handleForgotSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setForgotLoading(true)
    setTimeout(() => {
      setForgotLoading(false)
      setForgotStep((prev) => prev + 1)
    }, 1500)
  }

  const handleClose = () => {
    onClose();
    setTimeout(() => setForgotStep(1), 300); // Reset after closing animation
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-midnight/60 backdrop-blur-md" onClick={handleClose} />
      <div className="w-full max-w-sm bg-white border border-chrome rounded-[2rem] shadow-2xl relative z-10 overflow-hidden animate-in zoom-in-95 duration-300">
        <div className="p-6 border-b border-chrome flex justify-between items-center bg-frost">
          <h3 className="text-lg font-black tracking-tight text-midnight">Account Recovery</h3>
          <button onClick={handleClose} className="text-nickel hover:text-midnight transition-colors">
            {Icons.Close}
          </button>
        </div>

        <div className="p-8">
          {forgotStep === 1 && (
            <form onSubmit={handleForgotSubmit} className="space-y-6 animate-in fade-in slide-in-from-right-4">
              <div>
                <p className="text-xs text-nickel font-medium mb-6 leading-relaxed">
                  Enter the email address associated with your account. We will send a secure 6-digit verification code.
                </p>
                <label className="block text-[10px] font-bold text-carbon uppercase tracking-wider mb-2">Registered Email</label>
                <Input name="recoveryEmail" type="email" required placeholder="client@company.com" className="bg-frost border-chrome focus:border-midnight" />
              </div>
              <Button type="submit" disabled={forgotLoading} className="w-full py-6 text-xs font-black uppercase tracking-widest rounded-xl transition-all bg-midnight text-white hover:bg-black disabled:opacity-50">
                {forgotLoading ? "Transmitting..." : "Send Verification Code"}
              </Button>
            </form>
          )}

          {forgotStep === 2 && (
            <form onSubmit={handleForgotSubmit} className="space-y-6 animate-in fade-in slide-in-from-right-4">
              <div>
                <p className="text-xs text-nickel font-medium mb-6 leading-relaxed">
                  Please enter the 6-digit verification code sent to your email.
                </p>
                <label className="block text-[10px] font-bold text-carbon uppercase tracking-wider mb-2">Secure OTP</label>
                <Input name="otp" maxLength={6} required placeholder="000000" className="text-2xl font-mono font-black text-center tracking-[0.5em] bg-frost border-chrome focus:border-midnight py-6" />
              </div>
              <Button type="submit" disabled={forgotLoading} className="w-full py-6 text-xs font-black uppercase tracking-widest rounded-xl transition-all bg-midnight text-white hover:bg-black disabled:opacity-50">
                {forgotLoading ? "Verifying..." : "Verify Code"}
              </Button>
            </form>
          )}

          {forgotStep === 3 && (
            <form onSubmit={handleForgotSubmit} className="space-y-5 animate-in fade-in slide-in-from-right-4">
              <div>
                <p className="text-xs text-nickel font-medium mb-6 leading-relaxed">
                  Verification successful. Please create a new strong password.
                </p>
                <label className="block text-[10px] font-bold text-carbon uppercase tracking-wider mb-2">New Password</label>
                <Input name="newPassword" type="password" required placeholder="••••••••" className="bg-frost border-chrome focus:border-midnight mb-4" />
                <label className="block text-[10px] font-bold text-carbon uppercase tracking-wider mb-2">Confirm New Password</label>
                <Input name="confirmNewPassword" type="password" required placeholder="••••••••" className="bg-frost border-chrome focus:border-midnight" />
              </div>
              <Button type="submit" disabled={forgotLoading} className="w-full py-6 mt-2 text-xs font-black uppercase tracking-widest rounded-xl transition-all bg-midnight text-white hover:bg-black disabled:opacity-50">
                {forgotLoading ? "Updating..." : "Reset Password"}
              </Button>
            </form>
          )}

          {forgotStep === 4 && (
            <div className="text-center py-6 animate-in zoom-in-95 duration-500">
              <div className="w-16 h-16 bg-emerald/10 text-emerald rounded-full flex items-center justify-center mx-auto mb-4 border border-emerald/20">
                {Icons.CheckCircle}
              </div>
              <h3 className="text-2xl font-black text-midnight mb-2">Password Reset</h3>
              <p className="text-xs text-nickel font-medium mb-8 leading-relaxed">
                Your password has been updated successfully. You can now sign in with your new credentials.
              </p>
              <Button onClick={handleClose} className="w-full py-6 text-xs font-black uppercase tracking-widest rounded-xl transition-all bg-midnight text-white hover:bg-black">
                Return to Sign In
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}