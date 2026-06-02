"use client"

import { useState } from "react"
import { signIn } from "next-auth/react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import { motion } from "framer-motion"
import { format } from "date-fns" // Pulling in format to store standard string dates for the form

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { registerUser } from "@/actions/register"

// Imported Components
import { Icons } from "@/components/atoms/Icons"
import Footer from "@/components/organisms/Footer"
import AuthHeroPanel from "@/components/organisms/AuthHeroPanel"
import ForgotPasswordModal from "@/components/organisms/ForgotPasswordModal"
import DateTimePicker from "@/components/molecules/DateTimePicker" // Your premium date picker

export default function ClientAuthPage() {
  const router = useRouter()
  const [isLogin, setIsLogin] = useState(true)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  
  // States for password visibility and raw birthdate string value
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [birthdateValue, setBirthdateValue] = useState("")

  // Modal state
  const [forgotOpen, setForgotOpen] = useState(false)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    const formData = new FormData(e.currentTarget)

    if (isLogin) {
      const email = formData.get("email") as string
      const password = formData.get("password") as string

      const result = await signIn("credentials", { email, password, redirect: false })
      if (result?.error) {
        setError("Invalid email or password.")
        setLoading(false)
      } else {
        setSuccess(true)
        setTimeout(() => router.push("/roster"), 1500)
      }
    } else {
      const response = await registerUser(formData)
      if (response.error) {
        setError(response.error)
        setLoading(false)
      } else {
        const email = formData.get("email") as string
        const password = formData.get("password") as string
        await signIn("credentials", { email, password, redirect: false })
        setSuccess(true)
        setTimeout(() => router.push("/roster"), 1500)
      }
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-frost font-sans text-midnight overflow-x-hidden">
      <div className="flex-1 flex flex-col lg:flex-row relative">
        
        {/* Abstracted Left Panel */}
        <AuthHeroPanel 
          badgeText="Agency"
          title={
            <>Curate your <br /> next <span className="font-light italic text-transparent bg-clip-text bg-gradient-to-r from-frost via-chrome to-nickel">masterpiece.</span></>
          }
          description="Create a client account to securely book premium talent, manage event timelines, and handle escrow payments in one streamlined portal."
        />

        {/* RIGHT SIDE: AUTH FORM WITH IMMERSIVE 3D GRID */}
        <div className="w-full lg:w-7/12 flex flex-col relative min-h-screen">
          
          {/* --- IMMERSIVE 3D BACKGROUND --- */}
          <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
            <div className="absolute inset-0 flex items-center justify-center opacity-30 [mask-image:radial-gradient(circle_at_center,black_40%,transparent_90%)]">
              <div className="absolute w-[300%] h-[300%] [transform:rotateX(60deg)_rotateZ(-45deg)_translateY(-10%)] origin-center">
                <motion.div 
                  animate={{ backgroundPosition: ["0px 0px", "80px 80px"] }}
                  transition={{ repeat: Infinity, ease: "linear", duration: 8 }}
                  className="w-full h-full bg-[linear-gradient(to_right,#0b1121_2px,transparent_2px),linear-gradient(to_bottom,#0b1121_2px,transparent_2px)] bg-[size:80px_80px]"
                />
              </div>
            </div>

            <motion.div animate={{ x: [0, 50, 0], y: [0, 30, 0] }} transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }} className="absolute top-[10%] right-[10%] w-[500px] h-[500px] bg-white/70 rounded-full blur-[100px] fixed" />
            <motion.div animate={{ x: [0, -50, 0], y: [0, -30, 0] }} transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }} className="absolute bottom-[10%] left-[10%] w-[500px] h-[500px] bg-midnight/5 rounded-full blur-[120px] fixed" />
          </div>

          <div className="flex-1 flex flex-col items-center justify-center p-6 sm:p-12 relative z-10 py-20 lg:py-0">
            
            {/* Mobile Header */}
            <div className="lg:hidden w-full bg-midnight p-8 rounded-3xl mb-8 text-white shadow-2xl relative overflow-hidden z-10">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_#1e3a8a_0%,_transparent_70%)] opacity-50" />
              <div className="relative z-10">
                <div className="flex items-center gap-4 mb-4">
                  <Link href="/" className="inline-flex items-center gap-2">
                    <Image src="/ALM_logo.png" alt="ALM Agency" width={32} height={32} className="w-auto h-8 object-contain" />
                    <span className="text-lg font-black tracking-widest uppercase">Agency</span>
                  </Link>
                </div>
                <p className="text-xs text-pewter max-w-xs leading-relaxed">
                  Book premium talent, manage events, and process escrow payments.
                </p>
              </div>
            </div>

            <div className="w-full max-w-[440px] animate-in slide-in-from-bottom-4 duration-500 relative z-10">
              {success ? (
                <div className="text-center py-12 bg-white/90 backdrop-blur-xl border border-white shadow-[0_30px_60px_-15px_rgba(11,17,33,0.1)] rounded-[2rem]">
                  <div className="w-20 h-20 bg-emerald/10 text-emerald rounded-full flex items-center justify-center mx-auto mb-6 border border-emerald/20">
                    {Icons.CheckCircle}
                  </div>
                  <h3 className="text-3xl font-black text-midnight mb-2 tracking-tight">
                    {isLogin ? "Welcome Back" : "Account Created"}
                  </h3>
                  <p className="text-sm text-nickel font-medium">Redirecting you to the roster...</p>
                </div>
              ) : (
                <div className="bg-white/85 backdrop-blur-2xl border border-white/80 shadow-[0_40px_80px_-20px_rgba(11,17,33,0.12)] rounded-[2rem] overflow-hidden">
                  
                  {/* Toggle Tabs */}
                  <div className="flex border-b border-white/50">
                    <button
                      type="button"
                      onClick={() => setIsLogin(true)}
                      className={`flex-1 py-5 text-xs font-black uppercase tracking-widest transition-all ${
                        isLogin ? "text-midnight bg-white shadow-sm" : "text-nickel bg-frost/50 hover:bg-white/70 hover:text-carbon"
                      }`}
                    >
                      Sign In
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsLogin(false)}
                      className={`flex-1 py-5 text-xs font-black uppercase tracking-widest transition-all ${
                        !isLogin ? "text-midnight bg-white shadow-sm" : "text-nickel bg-frost/50 hover:bg-white/70 hover:text-carbon"
                      }`}
                    >
                      Register
                    </button>
                  </div>

                  <div className="p-10">
                    <div className="mb-8 text-center">
                      <h2 className="text-3xl font-black text-midnight tracking-tight mb-2">
                        {isLogin ? "Client Access" : "Create Account"}
                      </h2>
                      <p className="text-xs font-medium text-nickel">
                        {isLogin ? "Enter your credentials to securely book talent." : "Register to request availability and quotes."}
                      </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5">
                      {!isLogin && (
                        <>
                          <div className="grid grid-cols-12 gap-3">
                            <div className="col-span-5">
                              <label className="block text-[10px] font-bold text-carbon uppercase tracking-wider mb-2">First Name</label>
                              <Input name="firstName" required className="bg-white/80 border-chrome focus:border-midnight focus:bg-white transition-colors" />
                            </div>
                            <div className="col-span-2">
                              <label className="block text-[10px] font-bold text-carbon uppercase tracking-wider mb-2">M.I.</label>
                              <Input name="middleName" maxLength={2} className="bg-white/80 border-chrome focus:border-midnight focus:bg-white transition-colors text-center" />
                            </div>
                            <div className="col-span-5">
                              <label className="block text-[10px] font-bold text-carbon uppercase tracking-wider mb-2">Last Name</label>
                              <Input name="lastName" required className="bg-white/80 border-chrome focus:border-midnight focus:bg-white transition-colors" />
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <label className="block text-[10px] font-bold text-carbon uppercase tracking-wider mb-2">Birthdate</label>
                              {/* THE FIX: Removed showTime={false} and appended variant="birthdate" */}
                              <DateTimePicker 
                                mode="single" 
                                variant="birthdate"
                                placeholder="Select birthdate"
                                onChange={(val) => {
                                  if (val && val instanceof Date) {
                                    setBirthdateValue(format(val, "yyyy-MM-dd"))
                                  } else {
                                    setBirthdateValue("")
                                  }
                                }}
                              />
                              <input type="hidden" name="birthdate" value={birthdateValue} required />
                            </div>
                            
                            <div>
                              <label className="block text-[10px] font-bold text-carbon uppercase tracking-wider mb-2">Org Type</label>
                              <select
                                name="organization"
                                required
                                defaultValue=""
                                className="w-full border border-chrome rounded-xl p-3 outline-none focus:border-midnight focus:ring-1 focus:ring-midnight text-sm font-medium bg-white/80 focus:bg-white transition-colors text-midnight"
                              >
                                <option value="" disabled>Select Type...</option>
                                <option value="Corporate">Corporate</option>
                                <option value="Academic">Academic</option>
                                <option value="Government">Government</option>
                                <option value="Independent">Independent</option>
                              </select>
                            </div>
                          </div>

                          <div>
                            <label className="block text-[10px] font-bold text-carbon uppercase tracking-wider mb-2">Full Address</label>
                            <textarea
                              name="address"
                              rows={2}
                              required
                              className="w-full border border-chrome rounded-xl p-3 outline-none focus:border-midnight focus:ring-1 focus:ring-midnight text-sm font-medium bg-white/80 focus:bg-white transition-colors resize-none text-midnight"
                            />
                          </div>
                        </>
                      )}

                      <div>
                        <label className="block text-[10px] font-bold text-carbon uppercase tracking-wider mb-2">Email Address</label>
                        <Input name="email" type="email" required placeholder="client@company.com" className="bg-white/80 border-chrome focus:border-midnight focus:bg-white transition-colors" />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div className="relative w-full overflow-visible">
                          <div className={isLogin ? "md:col-span-2" : ""}>
                            <label className="block text-[10px] font-bold text-carbon uppercase tracking-wider mb-2">Password</label>
                            <div className="relative">
                              <Input 
                                name="password" 
                                type={showPassword ? "text" : "password"} 
                                required 
                                placeholder="••••••••" 
                                className="bg-white/80 border-chrome focus:border-midnight focus:bg-white transition-colors pr-10 [&::-ms-reveal]:hidden [&::-webkit-reveal]:hidden" 
                              />
                              <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-nickel hover:text-midnight transition-colors focus:outline-none"
                              >
                                {showPassword ? Icons.EyeOff : Icons.Eye}
                              </button>
                            </div>
                          </div>
                        </div>

                        {!isLogin && (
                          <div>
                            <label className="block text-[10px] font-bold text-carbon uppercase tracking-wider mb-2">Confirm</label>
                            <div className="relative">
                              <Input 
                                name="confirmPassword" 
                                type={showConfirmPassword ? "text" : "password"} 
                                required 
                                placeholder="••••••••" 
                                className="bg-white/80 border-chrome focus:border-midnight focus:bg-white transition-colors pr-10 [&::-ms-reveal]:hidden [&::-webkit-reveal]:hidden" 
                              />
                              <button
                                type="button"
                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-nickel hover:text-midnight transition-colors focus:outline-none"
                              >
                                {showConfirmPassword ? Icons.EyeOff : Icons.Eye}
                              </button>
                            </div>
                          </div>
                        )}
                      </div>

                      {isLogin && (
                        <div className="flex justify-end pt-1">
                          <button
                            type="button"
                            onClick={() => setForgotOpen(true)}
                            className="text-[11px] font-bold text-carbon hover:text-midnight hover:underline transition-colors"
                          >
                            Forgot password?
                          </button>
                        </div>
                      )}

                      {error && <p className="text-xs font-bold text-rose text-center bg-rose/10 py-2 rounded-lg">{error}</p>}

                      <div className="pt-6">
                        <Button
                          type="submit"
                          disabled={loading}
                          className={`w-full py-6 text-xs font-black uppercase tracking-widest rounded-xl transition-all flex items-center justify-center gap-3 shadow-xl ${
                            loading ? "bg-carbon text-white cursor-wait" : "bg-midnight text-frost hover:bg-black hover:-translate-y-1 hover:shadow-2xl"
                          }`}
                        >
                          {loading ? "Authenticating..." : isLogin ? `Sign In` : `Create Account`}
                          {!loading && Icons.ArrowRight}
                        </Button>
                      </div>
                    </form>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <Footer />
      
      {/* Abstracted Modal */}
      <ForgotPasswordModal isOpen={forgotOpen} onClose={() => setForgotOpen(false)} />
    </div>
  )
}