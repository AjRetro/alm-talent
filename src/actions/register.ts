// src/actions/register.ts
"use server"

import prisma from "@/lib/prisma" 
import { sendOTPEmail } from "@/lib/resend"
import bcrypt from "bcryptjs"

/**
 * PHASE 3A: INITIAL REGISTRATION GATE
 */
export async function registerUser(formData: FormData) {
  try {
    const firstName = formData.get("firstName") as string
    const middleName = formData.get("middleName") as string
    const lastName = formData.get("lastName") as string
    const email = (formData.get("email") as string).toLowerCase().trim()
    const password = formData.get("password") as string

    const existingUser = await prisma.user.findUnique({ where: { email } })
    if (existingUser) {
      return { error: "An account with this email already exists." }
    }

    const passwordHash = await bcrypt.hash(password, 12)
    const combinedName = `${firstName}${middleName ? ` ${middleName}` : ""} ${lastName}`
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString()
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000) 

    await prisma.$transaction([
      prisma.user.create({
        data: { name: combinedName, email, passwordHash, role: "CLIENT", isVerified: false },
      }),
      prisma.verificationCode.create({
        data: { email, code: otpCode, expiresAt },
      }),
    ])

    // ERROR CATCHER: Check if Resend successfully dispatched the email
    const emailResult = await sendOTPEmail(email, otpCode, firstName)
    if (!emailResult.success) {
      return { error: "Account created, but the email failed to send. Please ensure the email address is valid and try logging in to trigger a new code." }
    }

    return { success: true, email }
  } catch (error) {
    console.error("CRITICAL REGISTER FAILURE:", error)
    return { error: "An unexpected error occurred during setup. Please try again." }
  }
}

/**
 * PHASE 3B: OTP VALIDATION LOCK EXTENSION
 */
export async function verifyOTP(email: string, enteredCode: string) {
  try {
    const cleanEmail = email.toLowerCase().trim()
    const record = await prisma.verificationCode.findFirst({
      where: { email: cleanEmail, code: enteredCode },
      orderBy: { createdAt: "desc" },
    })

    if (!record) return { error: "Invalid verification code. Please double check your inbox." }
    if (new Date() > record.expiresAt) return { error: "This verification code has expired. Please log in again to receive a fresh token." }

    await prisma.$transaction([
      prisma.user.update({ where: { email: cleanEmail }, data: { isVerified: true } }),
      prisma.verificationCode.deleteMany({ where: { email: cleanEmail } }),
    ])

    return { success: true }
  } catch (error) {
    return { error: "Failed to confirm credentials setup. Please try again." }
  }
}

/**
 * PHASE 5: PRE-FLIGHT LOGIN INTERCEPTOR
 * Checks credentials BEFORE Next-Auth. If unverified, sends a new OTP.
 */
export async function verifyLoginAttempt(email: string, pass: string) {
  try {
    const cleanEmail = email.toLowerCase().trim()
    const user = await prisma.user.findUnique({ where: { email: cleanEmail } })

    // 1. Standard Invalid Checks
    if (!user || !user.passwordHash) return { error: "Invalid email or password." }
    const isValid = await bcrypt.compare(pass, user.passwordHash)
    if (!isValid) return { error: "Invalid email or password." }

    // 2. If they are already verified, give the green light to Next-Auth!
    if (user.isVerified) return { success: true, isVerified: true }

    // 3. IF UNVERIFIED: Generate a fresh OTP
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString()
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000)

    await prisma.verificationCode.create({
      data: { email: cleanEmail, code: otpCode, expiresAt }
    })

    // Dispatch fresh email with Error Catcher
    const firstName = user.name.split(" ")[0] // Extract first name from combined string
    const emailResult = await sendOTPEmail(cleanEmail, otpCode, firstName)
    
    if (!emailResult.success) {
      return { error: "Your account is unverified, and we failed to send a new code. Please check your email address." }
    }

    return { success: true, requiresOTP: true }
  } catch (error) {
    console.error("LOGIN INTERCEPT FAILURE:", error)
    return { error: "An error occurred while checking your account. Please try again." }
  }
}

/**
 * PHASE 6: RESEND OTP
 * Deletes old tokens, generates a new one, and sends a fresh email.
 */
export async function resendVerificationOTP(email: string) {
  try {
    const cleanEmail = email.toLowerCase().trim()
    const user = await prisma.user.findUnique({ where: { email: cleanEmail } })

    if (!user) return { error: "Account not found." }
    if (user.isVerified) return { error: "Account is already verified." }

    // 1. Clear any existing codes to prevent conflicts
    await prisma.verificationCode.deleteMany({ where: { email: cleanEmail } })

    // 2. Generate fresh token
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString()
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000)

    // 3. Save to database
    await prisma.verificationCode.create({
      data: { email: cleanEmail, code: otpCode, expiresAt }
    })

    // 4. Dispatch the new email
    const firstName = user.name.split(" ")[0]
    const emailResult = await sendOTPEmail(cleanEmail, otpCode, firstName)
    
    if (!emailResult.success) {
      return { error: "Failed to resend the email. Please try again later." }
    }

    return { success: true }
  } catch (error) {
    console.error("RESEND OTP FAILURE:", error)
    return { error: "Failed to resend verification token." }
  }
}