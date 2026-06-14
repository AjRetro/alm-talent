// src/components/organisms/ForgotPasswordModal.tsx
"use client"

import { useState } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Icons } from "@/components/atoms/Icons"

// --- IMPORT OUR NEW SERVER ACTIONS ---
import { requestPasswordReset, executePasswordReset } from "@/actions/reset-password"

interface ForgotPasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ForgotPasswordModal({ isOpen, onClose }: ForgotPasswordModalProps) {
  const [forgotStep, setForgotStep] = useState(1)
  const [forgotLoading, setForgotLoading] = useState(false)
  const [error, setError] = useState("")
  
  // State to hold data between steps
  const [email, setEmail] = useState("")
  const [otp, setOtp] = useState("")

  // State for the Eye toggles
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  if (!isOpen) return null;

  const handleForgotSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError("")
    setForgotLoading(true)

    const formData = new FormData(e.currentTarget)

    try {
      // --- STEP 1: Request the email ---
      if (forgotStep === 1) {
        const inputEmail = formData.get("recoveryEmail") as string
        const result = await requestPasswordReset(inputEmail)
        
        if (result?.error) {
          setError(result.error)
        } else {
          setEmail(inputEmail) // Save email for the final step
          setForgotStep(2)
        }
      } 
      
      // --- STEP 2: Save the OTP ---
      else if (forgotStep === 2) {
        const inputOtp = formData.get("otp") as string
        if (inputOtp.length !== 6) {
          setError("Please enter a valid 6-digit code.")
        } else {
          setOtp(inputOtp) // Save OTP for the final step
          setForgotStep(3)
        }
      } 
      
      // --- STEP 3: Submit New Password ---
      else if (forgotStep === 3) {
        const newPassword = formData.get("newPassword") as string
        const confirm = formData.get("confirmNewPassword") as string

        if (newPassword !== confirm) {
          setError("Passwords do not match.")
          setForgotLoading(false)
          return
        }

        // Send everything to the database to finalize
        const result = await executePasswordReset(email, otp, newPassword)
        
        if (result?.error) {
          setError(result.error)
        } else {
          setForgotStep(4) // Success Screen!
        }
      }
    } catch (err) {
      setError("An unexpected error occurred. Please try again.")
    }

    setForgotLoading(false)
  }

  const handleClose = () => {
    onClose();
    // Reset all states after the closing animation finishes
    setTimeout(() => {
      setForgotStep(1)
      setEmail("")
      setOtp("")
      setError("")
      setForgotLoading(false)
      setShowNewPassword(false)
      setShowConfirmPassword(false)
    }, 300);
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
          {/* Global Error Display for the modal */}
          {error && (
            <p className="text-xs font-bold text-rose text-center bg-rose/10 py-3 rounded-xl mb-4 animate-in fade-in">
              {error}
            </p>
          )}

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
                  Please enter the 6-digit verification code sent to <span className="font-bold text-midnight">{email}</span>.
                </p>
                <label className="block text-[10px] font-bold text-carbon uppercase tracking-wider mb-2">Secure OTP</label>
                <Input 
                  name="otp" 
                  maxLength={6} 
                  required 
                  autoFocus
                  placeholder="000000" 
                  onChange={(e) => e.target.value = e.target.value.replace(/\D/g, '')} // Strip non-numbers
                  className="text-2xl font-mono font-black text-center tracking-[0.5em] bg-frost border-chrome focus:border-midnight py-6" 
                />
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
                
                <div className="mb-4 relative">
                  <label className="block text-[10px] font-bold text-carbon uppercase tracking-wider mb-2">New Password</label>
                  <div className="relative">
                    <Input name="newPassword" type={showNewPassword ? "text" : "password"} required placeholder="••••••••" className="bg-frost border-chrome focus:border-midnight pr-10 [&::-ms-reveal]:hidden [&::-webkit-reveal]:hidden" />
                    <button type="button" onClick={() => setShowNewPassword(!showNewPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-nickel hover:text-midnight transition-colors focus:outline-none">
                      {showNewPassword ? Icons.EyeOff : Icons.Eye}
                    </button>
                  </div>
                </div>

                <div className="relative">
                  <label className="block text-[10px] font-bold text-carbon uppercase tracking-wider mb-2">Confirm New Password</label>
                  <div className="relative">
                    <Input name="confirmNewPassword" type={showConfirmPassword ? "text" : "password"} required placeholder="••••••••" className="bg-frost border-chrome focus:border-midnight pr-10 [&::-ms-reveal]:hidden [&::-webkit-reveal]:hidden" />
                    <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-nickel hover:text-midnight transition-colors focus:outline-none">
                      {showConfirmPassword ? Icons.EyeOff : Icons.Eye}
                    </button>
                  </div>
                </div>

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