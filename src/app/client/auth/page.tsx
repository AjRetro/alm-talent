"use client"

import { useState, useEffect, useRef } from "react"
import { signIn, useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import { motion, AnimatePresence } from "framer-motion"
import { format } from "date-fns"
import { ShieldCheck } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

// --- IMPORTED SERVER ACTIONS ---
import { registerUser, verifyOTP, verifyLoginAttempt, resendVerificationOTP } from "@/actions/register" 

// --- IMPORTED COMPONENTS ---
import { Icons } from "@/components/atoms/Icons"
import Footer from "@/components/organisms/Footer"
import AuthHeroPanel from "@/components/organisms/AuthHeroPanel"
import ForgotPasswordModal from "@/components/organisms/ForgotPasswordModal"
import LegalAgreementModal, { type LegalTab } from "@/components/organisms/LegalAgreementModal"
import DateTimePicker from "@/components/molecules/DateTimePicker"
import AnimatedCheckmark from "@/components/atoms/AnimatedCheckmark"
import DispatchingMail from "@/components/molecules/DispatchingMail"
import { useRememberedEmails } from "@/hooks/useRememberedEmails"
import RememberedEmailInput from "@/components/molecules/RememberedEmailInput"
import RememberMeCheckbox from "@/components/atoms/RememberMeCheckbox"

export default function ClientAuthPage() {
  const router = useRouter()
  const { data: session, status, update } = useSession() 
  
  const [isLogin, setIsLogin] = useState(true)
  const [error, setError] = useState("")
  
  // --- REMEMBERED EMAIL & CREDENTIALS STORAGE ---
  const { rememberedAccounts, saveEmail, removeEmail } = useRememberedEmails()
  const [emailValue, setEmailValue] = useState("")
  const [rememberEmail, setRememberEmail] = useState(true)
  const [isAdminPortal, setIsAdminPortal] = useState(false)
  const passwordRef = useRef<HTMLInputElement>(null)

  // Detect if arriving from an internal admin/operations callback route
  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search)
      const callback = params.get("callbackUrl") || ""
      if (callback.startsWith("/admin")) {
        setIsAdminPortal(true)
      }
    }
  }, [])

  // Track if we have already hydrated the remembered email strictly ONCE on initial mount
  const hasHydratedEmailRef = useRef(false)

  // Auto-fill most recently saved email strictly ONCE on initial load if available
  useEffect(() => {
    if (!hasHydratedEmailRef.current && rememberedAccounts.length > 0) {
      setEmailValue(rememberedAccounts[0].email)
      hasHydratedEmailRef.current = true
    }
  }, [rememberedAccounts])
  
  // --- LOADING & ANIMATION STATES ---
  const [loading, setLoading] = useState(false)
  const [isDispatching, setIsDispatching] = useState(false) 
  const [success, setSuccess] = useState(false) 
  
  // --- OTP & MEMORY STATES ---
  const [showOTP, setShowOTP] = useState(false)
  const [pendingEmail, setPendingEmail] = useState("")
  const [pendingPassword, setPendingPassword] = useState("")
  const [otpValue, setOtpValue] = useState("")
  
  // --- RESEND TIMER STATES ---
  const [resendTimer, setResendTimer] = useState(60)
  const [resendMessage, setResendMessage] = useState("")
  
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [birthdateValue, setBirthdateValue] = useState("")
  const [forgotOpen, setForgotOpen] = useState(false)
  const [agreementChecked, setAgreementChecked] = useState(false)
  const [legalModalOpen, setLegalModalOpen] = useState(false)
  const [legalModalTab, setLegalModalTab] = useState<LegalTab>("terms")

  // --- ROLE-BASED REDIRECT ---
  useEffect(() => {
    if (status === "authenticated" && session?.user) {
      const role = (session.user as any).role
      
      if (!role) return // Wait for role to populate in session
      
      const params = typeof window !== "undefined" ? new URLSearchParams(window.location.search) : null
      const callbackUrl = params?.get("callbackUrl")

      if (callbackUrl && callbackUrl.startsWith("/") && !callbackUrl.startsWith("/client/auth")) {
        router.replace(callbackUrl)
        return
      }

      // Admin Routing (Finance, Comms, CEO, Admin all go to Admin Dashboard)
      if (["FINANCE_ADMIN", "COMMS_ADMIN", "CEO", "ADMIN"].includes(role)) {
        router.replace("/admin/dashboard")
      } 
      // Talent Routing
      else if (role === "TALENT") {
        router.replace("/talent/dashboard")
      } 
      // Default Client Routing -> Send to Roster so client can explore & hire talents immediately
      else {
        router.replace("/roster") 
      }
    }
  }, [status, session, router])

  // Controls the 60-second countdown when the OTP screen is active
  useEffect(() => {
    let interval: NodeJS.Timeout
    if (showOTP && resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer((prev) => prev - 1)
      }, 1000)
    }
    return () => clearInterval(interval)
  }, [showOTP, resendTimer])

  // Handles clicking the Resend Button
  const handleResend = async () => {
    if (resendTimer > 0) return 
    
    setLoading(true)
    setResendMessage("")
    setError("")
    
    const result = await resendVerificationOTP(pendingEmail)
    
    if (result?.error) {
      setError(result.error)
    } else {
      setResendMessage("A new code has been sent to your inbox!")
      setResendTimer(60) 
    }
    setLoading(false)
  }

  // Master Form Handler (Login Interceptor & Registration)
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    const formData = new FormData(e.currentTarget)
    const email = (emailValue || (formData.get("email") as string) || "").trim().toLowerCase()
    formData.set("email", email)
    const password = formData.get("password") as string

    if (isLogin) {
      // PHASE 5: Pre-Flight Login Interceptor
      const check = await verifyLoginAttempt(email, password)

      if (check?.error) {
        setError(check.error)
        setLoading(false)
        return
      }

      // If they need an OTP, trigger the dispatch animation!
      if (check?.requiresOTP) {
        setIsDispatching(true) 
        
        setTimeout(() => {
          setPendingEmail(email)
          setPendingPassword(password)
          setIsDispatching(false)
          setShowOTP(true)
          setResendTimer(60)
          setLoading(false)
        }, 1500)
        return
      }

      // Log verified user in directly
      const result = await signIn("credentials", { email, password, redirect: false })
      if (result?.error) {
        setError("Invalid email or password.")
        setLoading(false)
      } else {
        // SECURITY GATE: Only persist email upon successful, verified authentication
        if (rememberEmail) {
          saveEmail(email, check?.role)
        } else {
          removeEmail(email)
        }

        localStorage.setItem("devClientAuth", "true")
        window.dispatchEvent(new Event("auth-change"))
        
        setSuccess(true) 
        setTimeout(async () => {
          await update(); // Refreshes NextAuth session, triggering the useEffect router!
        }, 1500)
      }
      
    } else {
      // Validate passwords match
      const confirmPassword = formData.get("confirmPassword") as string
      if (password !== confirmPassword) {
        setError("Passwords do not match.")
        setLoading(false)
        return
      }

      // Validate agreement acceptance
      const agreementAccepted = formData.get("agreementAccepted")
      if (!agreementAccepted || !agreementChecked) {
        setError("Please review and accept the Terms of Service, Privacy Policy, and Booking Disclosure.")
        setLoading(false)
        return
      }

      // REGISTRATION PATH: Trigger dispatch animation while the server runs
      setIsDispatching(true)
      
      const response = await registerUser(formData)
      if (response?.error) {
        setError(response.error)
        setIsDispatching(false)
        setLoading(false)
      } else {
        setPendingEmail(email)
        setPendingPassword(password)
        setIsDispatching(false)
        setShowOTP(true)
        setResendTimer(60)
        setLoading(false)
      }
    }
  }

  // OTP Validation Handler
  const handleVerifySubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    const response = await verifyOTP(pendingEmail, otpValue)
    
    if (response?.error) {
      setError(response.error)
      setLoading(false)
    } else {
      const result = await signIn("credentials", { email: pendingEmail, password: pendingPassword, redirect: false })
      if (result?.error) {
        setError("Verification successful, but auto-login failed. Please sign in manually.")
        setShowOTP(false)
        setIsLogin(true)
        setLoading(false)
      } else {
        // SECURITY GATE: Only persist email upon successful, verified authentication
        if (rememberEmail) {
          saveEmail(pendingEmail)
        } else {
          removeEmail(pendingEmail)
        }

        localStorage.setItem("devClientAuth", "true")
        window.dispatchEvent(new Event("auth-change"))

        setSuccess(true) 
        setTimeout(async () => {
          await update(); // Refreshes NextAuth session, triggering the useEffect router!
        }, 1500)
      }
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-frost font-sans text-midnight overflow-x-hidden">
      <div className="flex-1 flex flex-col lg:flex-row relative">
        
        <AuthHeroPanel 
          badgeText="ALM Events & Talents Management"
          title={<>Curate your <br /> next <span className="font-light italic text-transparent bg-clip-text bg-gradient-to-r from-frost via-chrome to-nickel">masterpiece.</span></>}
          description="Create a client account to securely book premium talent, manage event timelines, and handle escrow payments in one streamlined portal."
        />

        <div className="w-full lg:w-7/12 flex flex-col relative min-h-screen">
          {/* 1. ZERO-LAG STATIC MOBILE BACKGROUND (Optimized for Mobile Performance) */}
          <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none lg:hidden bg-gradient-to-b from-[#FAFAFA] via-[#F4F4F5] to-[#E4E4E7] dark:from-[#18181B] dark:to-[#18181B]">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(255,255,255,0.85)_0%,transparent_70%)] dark:bg-[radial-gradient(ellipse_at_top,rgba(255,255,255,0.03)_0%,transparent_70%)]" />
          </div>

          {/* 2. IMMERSIVE 3D BACKGROUND (Desktop Only & Reduced Motion Safe - 100% Untouched on Desktop) */}
          <div className="hidden lg:block motion-reduce:hidden absolute inset-0 z-0 overflow-hidden pointer-events-none">
            <div className="absolute inset-0 flex items-center justify-center opacity-20 [mask-image:radial-gradient(circle_at_center,black_40%,transparent_90%)]">
              <div className="absolute w-[300%] h-[300%] [transform:rotateX(60deg)_rotateZ(-45deg)_translateY(-10%)] origin-center">
                <motion.div 
                  animate={{ backgroundPosition: ["0px 0px", "80px 80px"] }}
                  transition={{ repeat: Infinity, ease: "linear", duration: 8 }}
                  className="w-full h-full bg-[linear-gradient(to_right,var(--color-midnight)_2px,transparent_2px),linear-gradient(to_bottom,var(--color-midnight)_2px,transparent_2px)] bg-[size:80px_80px]"
                />
              </div>
            </div>
            <motion.div animate={{ x: [0, 50, 0], y: [0, 30, 0] }} transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }} className="absolute top-[10%] right-[10%] w-[500px] h-[500px] bg-white/70 rounded-full blur-[100px] fixed" />
            <motion.div animate={{ x: [0, -50, 0], y: [0, -30, 0] }} transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }} className="absolute bottom-[10%] left-[10%] w-[500px] h-[500px] bg-midnight/5 rounded-full blur-[120px] fixed" />
          </div>

          <div className="flex-1 flex flex-col items-center justify-center px-4 py-8 sm:px-8 sm:py-12 lg:py-0 relative z-10">
            
            {/* MOBILE COMPACT BRAND HEADER */}
            <div className="lg:hidden w-full max-w-[440px] bg-midnight p-5 sm:p-6 rounded-2xl sm:rounded-3xl mb-5 text-white shadow-xl relative overflow-hidden z-10 border border-white/10">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,var(--color-accent)_0%,transparent_70%)] opacity-20 pointer-events-none" />
              <div className="relative z-10 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Image src="/ALM_logo.png" alt="ALM Agency" width={32} height={32} className="w-auto h-7 object-contain drop-shadow" priority />
                  <div>
                    <span className="text-base font-black tracking-widest uppercase text-white block leading-none">ALM</span>
                    <span className="text-[9px] font-bold text-pewter tracking-[0.2em] uppercase block mt-0.5">Events & Talents</span>
                  </div>
                </div>
                <Link href="/" className="text-[10px] font-black uppercase tracking-wider text-white/80 hover:text-white px-3 py-1.5 rounded-full bg-white/10 border border-white/10 transition-colors shrink-0">
                  Home
                </Link>
              </div>
            </div>

            <div className="w-full max-w-[440px] relative z-10">
              
              <AnimatePresence mode="wait">
                
                {success ? (
                  /* --- 1. SUCCESS SCREEN --- */
                  <motion.div 
                    key="success"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.4 }}
                    className="text-center py-10 px-6 sm:py-12 bg-white/95 lg:bg-white/90 backdrop-blur-none lg:backdrop-blur-xl border border-white shadow-[0_20px_50px_-15px_rgba(20,15,11,0.08)] lg:shadow-[0_30px_60px_-15px_rgba(20,15,11,0.1)] rounded-[1.8rem] sm:rounded-[2rem]"
                  >
                    <div className="w-16 h-16 sm:w-20 sm:h-20 bg-emerald/10 text-emerald rounded-full flex items-center justify-center mx-auto mb-5 sm:mb-6 border border-emerald/20">
                      <AnimatedCheckmark />
                    </div>
                    <h3 className="text-2xl sm:text-3xl font-black text-midnight mb-2 tracking-tight">Access Granted</h3>
                    <p className="text-xs sm:text-sm text-nickel font-medium">Redirecting you securely...</p>
                  </motion.div>

                ) : isDispatching ? (
                  /* --- 2. DISPATCHING EMAIL SCREEN --- */
                  <motion.div 
                    key="dispatching"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.4 }}
                    className="text-center py-12 px-6 sm:py-16 bg-white/95 lg:bg-white/85 backdrop-blur-none lg:backdrop-blur-2xl border border-white/80 shadow-[0_20px_50px_-15px_rgba(20,15,11,0.08)] lg:shadow-[0_40px_80px_-20px_rgba(20,15,11,0.12)] rounded-[1.8rem] sm:rounded-[2rem]"
                  >
                    <DispatchingMail />
                    <h3 className="text-xl sm:text-2xl font-black text-midnight mb-2 tracking-tight">Dispatching Token</h3>
                    <p className="text-xs text-nickel font-medium leading-relaxed max-w-[250px] mx-auto">
                      Communicating with secure servers to generate your unique verification code...
                    </p>
                  </motion.div>

                ) : showOTP ? (
                  /* --- 3. OTP VERIFICATION SCREEN --- */
                  <motion.div 
                    key="otp"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.3 }}
                    className="bg-white/95 lg:bg-white/85 backdrop-blur-none lg:backdrop-blur-2xl border border-white/80 shadow-[0_20px_50px_-15px_rgba(20,15,11,0.08)] lg:shadow-[0_40px_80px_-20px_rgba(20,15,11,0.12)] rounded-[1.8rem] sm:rounded-[2rem] overflow-hidden p-6 sm:p-10"
                  >
                    <div className="mb-6 sm:mb-8 text-center">
                      <div className="w-14 h-14 sm:w-16 sm:h-16 bg-emerald/10 text-emerald rounded-full flex items-center justify-center mx-auto mb-3 sm:mb-4 border border-emerald/20">
                        <ShieldCheck className="w-7 h-7 sm:w-8 sm:h-8 stroke-[1.5]" />
                      </div>
                      <h2 className="text-2xl sm:text-3xl font-black text-midnight tracking-tight mb-2">Security Check</h2>
                      <p className="text-xs font-medium text-nickel leading-relaxed">
                        We sent a 6-digit verification code to<br/>
                        <span className="text-midnight font-bold break-all">{pendingEmail}</span>
                      </p>
                    </div>

                    <form onSubmit={handleVerifySubmit} className="space-y-5 sm:space-y-6">
                      <div>
                        <Input 
                          autoFocus
                          type="text"
                          maxLength={6}
                          value={otpValue}
                          onChange={(e) => setOtpValue(e.target.value.replace(/\D/g, ''))} 
                          className="text-center text-3xl sm:text-4xl font-black tracking-[0.4em] sm:tracking-[0.5em] h-16 sm:h-20 rounded-2xl !bg-white border-chrome focus:border-midnight focus:ring-1 focus:ring-midnight text-midnight transition-all shadow-inner placeholder:opacity-30"
                          placeholder="••••••"
                          required
                        />
                      </div>

                      {error && <p className="text-xs font-bold text-rose text-center bg-rose/10 py-3 rounded-xl">{error}</p>}

                      <div className="pt-2 space-y-4">
                        <Button
                          type="submit"
                          disabled={loading || otpValue.length !== 6}
                          className={`w-full py-5 sm:py-6 text-xs font-black uppercase tracking-widest rounded-xl transition-all flex items-center justify-center gap-3 shadow-xl min-h-[48px] cursor-pointer ${
                            loading || otpValue.length !== 6 ? "bg-carbon text-white cursor-not-allowed opacity-50" : "bg-midnight text-frost hover:bg-black hover:-translate-y-1 hover:shadow-2xl"
                          }`}
                        >
                          {loading ? "Verifying Token..." : "Confirm & Enter"}
                          {!loading && Icons.ArrowRight}
                        </Button>

                        <div className="flex justify-center">
                          <button
                            type="button"
                            onClick={() => {
                              setShowOTP(false)
                              setError("")
                            }}
                            className="text-[11px] font-bold text-carbon hover:text-midnight hover:underline transition-colors py-1.5"
                          >
                            Cancel and return to login
                          </button>
                        </div>

                        <div className="pt-4 flex flex-col items-center gap-2 border-t border-chrome/50">
                          {resendMessage && <p className="text-[10px] font-bold text-emerald uppercase tracking-wider text-center">{resendMessage}</p>}
                          <button
                            type="button"
                            onClick={handleResend}
                            disabled={resendTimer > 0 || loading}
                            className={`text-[11px] font-bold transition-all py-1.5 ${
                              resendTimer > 0 
                                ? "text-nickel cursor-not-allowed" 
                                : "text-midnight hover:underline cursor-pointer"
                            }`}
                          >
                            {resendTimer > 0 
                              ? `Resend code in ${resendTimer}s` 
                              : "Didn't receive a code? Resend now"}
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
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ duration: 0.3 }}
                    className="bg-white/95 lg:bg-white/85 backdrop-blur-none lg:backdrop-blur-2xl border border-white/80 shadow-[0_20px_50px_-15px_rgba(20,15,11,0.08)] lg:shadow-[0_40px_80px_-20px_rgba(20,15,11,0.12)] rounded-[1.8rem] sm:rounded-[2rem] overflow-hidden"
                  >
                    <div className="flex border-b border-chrome/50">
                      <button type="button" onClick={() => { setIsLogin(true); setError(""); }} className={`flex-1 py-4 sm:py-5 text-xs font-black uppercase tracking-widest transition-all min-h-[48px] cursor-pointer ${isLogin ? "text-midnight bg-white shadow-sm" : "text-nickel bg-frost/50 hover:bg-white/70 hover:text-carbon"}`}>Sign In</button>
                      <button type="button" onClick={() => { setIsLogin(false); setError(""); }} className={`flex-1 py-4 sm:py-5 text-xs font-black uppercase tracking-widest transition-all min-h-[48px] cursor-pointer ${!isLogin ? "text-midnight bg-white shadow-sm" : "text-nickel bg-frost/50 hover:bg-white/70 hover:text-carbon"}`}>Register</button>
                    </div>

                    <div className="p-6 sm:p-10">
                      <div className="mb-6 sm:mb-8 text-center">
                        {isLogin && isAdminPortal && (
                          <motion.div
                            initial={{ opacity: 0, y: -4 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#18181B] text-white text-[10px] font-bold border border-[#18181B]/40 tracking-wider uppercase mb-2.5 shadow-sm"
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-brand animate-pulse" />
                            Operations Portal Sign In
                          </motion.div>
                        )}
                        <h2 className="text-2xl sm:text-3xl font-black text-midnight tracking-tight mb-1.5 sm:mb-2">{isLogin ? "Log In" : "Create Account"}</h2>
                        <p className="text-xs font-medium text-nickel">{isLogin ? (isAdminPortal ? "Sign in with your administrative credentials." : "Enter your credentials to securely book talent.") : "Register to request availability and quotes."}</p>
                      </div>

                      <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
                        <AnimatePresence>
                          {!isLogin && (
                            <motion.div 
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              exit={{ opacity: 0, height: 0 }}
                              className="space-y-4 sm:space-y-5 overflow-hidden"
                            >
                              <div className="grid grid-cols-12 gap-2 sm:gap-3">
                                <div className="col-span-5">
                                  <label className="block text-[10px] font-bold text-carbon uppercase tracking-wider mb-1.5">First Name</label>
                                  <Input name="firstName" required className="!bg-white border-chrome focus:border-midnight transition-colors h-11 sm:h-10 text-base sm:text-sm rounded-xl" />
                                </div>
                                <div className="col-span-2">
                                  <label className="block text-[10px] font-bold text-carbon uppercase tracking-wider mb-1.5">M.I.</label>
                                  <Input name="middleName" maxLength={2} className="!bg-white border-chrome focus:border-midnight transition-colors text-center h-11 sm:h-10 text-base sm:text-sm rounded-xl" />
                                </div>
                                <div className="col-span-5">
                                  <label className="block text-[10px] font-bold text-carbon uppercase tracking-wider mb-1.5">Last Name</label>
                                  <Input name="lastName" required className="!bg-white border-chrome focus:border-midnight transition-colors h-11 sm:h-10 text-base sm:text-sm rounded-xl" />
                                </div>
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                  <label className="block text-[10px] font-bold text-carbon uppercase tracking-wider mb-1.5">Birthdate</label>
                                  <DateTimePicker mode="single" variant="birthdate" placeholder="Select birthdate" onChange={(val) => setBirthdateValue(val instanceof Date ? format(val, "yyyy-MM-dd") : "")} />
                                  <input type="hidden" name="birthdate" value={birthdateValue} required />
                                </div>
                                <div>
                                  <label className="block text-[10px] font-bold text-carbon uppercase tracking-wider mb-1.5">Org Type</label>
                                  <select name="organization" required defaultValue="" className="w-full border border-chrome rounded-xl p-3 outline-none focus:border-midnight focus:ring-1 focus:ring-midnight text-base sm:text-sm font-medium !bg-white transition-colors text-midnight min-h-[44px]">
                                    <option value="" disabled>Select Type...</option>
                                    <option value="Corporate">Corporate</option>
                                    <option value="Academic">Academic</option>
                                    <option value="Government">Government</option>
                                    <option value="Independent">Independent</option>
                                    <option value="Not Applicable">Not Applicable</option>
                                  </select>
                                </div>
                              </div>

                              <div>
                                <label className="block text-[10px] font-bold text-carbon uppercase tracking-wider mb-1.5">Full Address</label>
                                <textarea name="address" rows={2} required className="w-full border border-chrome rounded-xl p-3 outline-none focus:border-midnight focus:ring-1 focus:ring-midnight text-base sm:text-sm font-medium !bg-white transition-colors resize-none text-midnight" />
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>

                        <div>
                          <label className="block text-[10px] font-bold text-carbon uppercase tracking-wider mb-1.5">
                            {isLogin ? "Email or Username" : "Email Address"}
                          </label>
                          {isLogin ? (
                            <RememberedEmailInput
                              value={emailValue}
                              onChange={setEmailValue}
                              rememberedAccounts={rememberedAccounts}
                              onSelectAccount={(account) => {
                                setEmailValue(account.email)
                                setRememberEmail(true)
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
                              value={emailValue}
                              onChange={(e) => setEmailValue(e.target.value.toLowerCase())}
                              placeholder="client@company.com" 
                              className="!bg-white border-chrome focus:border-midnight transition-colors h-11 sm:h-10 text-base sm:text-sm rounded-xl lowercase" 
                            />
                          )}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <div className="relative w-full overflow-visible">
                            <div className={isLogin ? "md:col-span-2" : ""}>
                              <label className="block text-[10px] font-bold text-carbon uppercase tracking-wider mb-1.5">Password</label>
                              <div className="relative">
                                <Input ref={passwordRef} name="password" type={showPassword ? "text" : "password"} required placeholder="••••••••" className="!bg-white border-chrome focus:border-midnight transition-colors pr-10 [&::-ms-reveal]:hidden [&::-webkit-reveal]:hidden h-11 sm:h-10 text-base sm:text-sm rounded-xl" />
                                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-nickel hover:text-midnight transition-colors focus:outline-none p-1">{showPassword ? Icons.EyeOff : Icons.Eye}</button>
                              </div>
                            </div>
                          </div>

                          <AnimatePresence>
                            {!isLogin && (
                              <motion.div 
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                              >
                                <label className="block text-[10px] font-bold text-carbon uppercase tracking-wider mb-1.5">Confirm</label>
                                <div className="relative">
                                  <Input name="confirmPassword" type={showConfirmPassword ? "text" : "password"} required placeholder="••••••••" className="!bg-white border-chrome focus:border-midnight transition-colors pr-10 [&::-ms-reveal]:hidden [&::-webkit-reveal]:hidden h-11 sm:h-10 text-base sm:text-sm rounded-xl" />
                                  <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-nickel hover:text-midnight transition-colors focus:outline-none p-1">{showConfirmPassword ? Icons.EyeOff : Icons.Eye}</button>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>

                        {isLogin ? (
                          <div className="flex items-center justify-between gap-2 pt-1">
                            <RememberMeCheckbox
                              id="remember-email-login"
                              checked={rememberEmail}
                              onChange={setRememberEmail}
                              label="Remember my email"
                            />
                            <button type="button" onClick={() => setForgotOpen(true)} className="text-xs sm:text-[11px] font-bold text-carbon hover:text-midnight hover:underline transition-colors py-1 shrink-0">Forgot password?</button>
                          </div>
                        ) : (
                          <div className="pt-2 space-y-3">
                            {/* Disclosure Notice Banner */}
                            <div className="p-3.5 rounded-2xl bg-midnight/5 dark:bg-white/5 border border-black/5 dark:border-white/10 flex items-start gap-3">
                              <div className="w-7 h-7 rounded-xl bg-brand-tint text-brand border border-brand-border flex items-center justify-center shrink-0 mt-0.5">
                                <ShieldCheck size={15} />
                              </div>
                              <div className="text-[11px] leading-relaxed text-carbon dark:text-chrome font-medium">
                                <strong className="text-midnight dark:text-frost block mb-0.5">Agency Booking & Escrow Disclosure</strong>
                                All talent bookings require a 50% deposit held in agency escrow. Review our policies on lead times, rider requirements, and cancellation tiers.
                              </div>
                            </div>

                            {/* Checkbox Agreement */}
                            <div className="pt-1">
                              <label className="flex items-start gap-3 cursor-pointer group select-none">
                                <input
                                  type="checkbox"
                                  name="agreementAccepted"
                                  id="agreementAccepted"
                                  checked={agreementChecked}
                                  onChange={(e) => setAgreementChecked(e.target.checked)}
                                  className="mt-0.5 w-4 h-4 rounded border-chrome dark:border-white/20 text-midnight dark:text-frost focus:ring-brand transition cursor-pointer accent-midnight dark:accent-frost shrink-0"
                                  required
                                />
                                <span className="text-xs text-carbon dark:text-chrome font-medium leading-snug">
                                  I have read and agree to the{" "}
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setLegalModalTab("terms");
                                      setLegalModalOpen(true);
                                    }}
                                    className="font-bold text-midnight dark:text-frost underline hover:text-brand transition-colors"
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
                                    className="font-bold text-midnight dark:text-frost underline hover:text-brand transition-colors"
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
                                    className="font-bold text-midnight dark:text-frost underline hover:text-brand transition-colors"
                                  >
                                    Booking Disclosure
                                  </button>
                                  .
                                </span>
                              </label>
                            </div>
                          </div>
                        )}

                        {error && <p className="text-xs font-bold text-rose text-center bg-rose/10 py-2.5 rounded-xl">{error}</p>}

                        <div className="pt-4 sm:pt-6">
                          <Button type="submit" disabled={loading} className={`w-full py-5 sm:py-6 text-xs font-black uppercase tracking-widest rounded-xl transition-all flex items-center justify-center gap-3 shadow-xl min-h-[48px] cursor-pointer ${loading ? "bg-carbon text-white cursor-wait" : "bg-midnight text-frost hover:bg-midnight/90 hover:-translate-y-1 hover:shadow-2xl"}`}>
                            {loading ? "Authenticating..." : isLogin ? `Sign In` : `Create Account`}
                            {!loading && Icons.ArrowRight}
                          </Button>
                        </div>
                      </form>
                    </div>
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
  )
}