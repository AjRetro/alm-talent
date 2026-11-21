// src/actions/register.ts
"use server";

import prisma from "@/lib/prisma";
import { sendOTPEmail } from "@/lib/resend";
import { normalizeEmail, verifyPassword, isBcryptHash, hashPassword } from "@/lib/auth-utils";

/**
 * PHASE 3A: INITIAL REGISTRATION GATE
 */
export async function registerUser(formData: FormData) {
  try {
    const firstName = formData.get("firstName") as string;
    const middleName = formData.get("middleName") as string;
    const lastName = formData.get("lastName") as string;
    const email = normalizeEmail(formData.get("email") as string);
    const password = formData.get("password") as string;
    const organization = formData.get("organization") as string;
    const birthdate = formData.get("birthdate") as string;
    const address = formData.get("address") as string;
    const agreementAccepted = formData.get("agreementAccepted");

    if (!agreementAccepted || (agreementAccepted !== "on" && agreementAccepted !== "true")) {
      return { error: "You must review and accept the Terms of Service, Privacy Policy, and Booking Disclosure to create an account." };
    }

    if (!email) {
      return { error: "A valid email address is required." };
    }

    if (!password || password.trim().length < 6) {
      return { error: "Password must be at least 6 characters long." };
    }

    const existingUser = await prisma.user.findFirst({
      where: {
        email: {
          equals: email,
          mode: "insensitive",
        },
      },
    });

    if (existingUser) {
      return { error: "An account with this email already exists." };
    }

    const passwordHash = await hashPassword(password);
    let formattedMiddle = middleName ? middleName.trim() : "";
    if (formattedMiddle && !formattedMiddle.endsWith(".")) {
      formattedMiddle += ".";
    }
    const combinedName = `${firstName}${formattedMiddle ? ` ${formattedMiddle}` : ""} ${lastName}`.trim();
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await prisma.$transaction([
      prisma.user.create({
        data: {
          name: combinedName,
          firstName,
          lastName,
          middleName: formattedMiddle,
          email,
          passwordHash,
          role: "CLIENT",
          isVerified: false,
          organization,
          birthdate,
          address,
        },
      }),
      prisma.verificationCode.create({
        data: { email, code: otpCode, expiresAt },
      }),
    ]);

    const emailResult = await sendOTPEmail(email, otpCode, firstName);
    if (!emailResult.success) {
      return { error: "Account created, but the email failed to send. Please ensure the email address is valid and try logging in to trigger a new code." };
    }

    return { success: true, email };
  } catch (error) {
    console.error("CRITICAL REGISTER FAILURE:", error);
    return { error: "An unexpected error occurred during setup. Please try again." };
  }
}

/**
 * PHASE 3B: OTP VALIDATION LOCK EXTENSION
 */
export async function verifyOTP(email: string, enteredCode: string) {
  try {
    const cleanEmail = normalizeEmail(email);
    const record = await prisma.verificationCode.findFirst({
      where: { email: cleanEmail, code: enteredCode },
      orderBy: { createdAt: "desc" },
    });

    if (!record) return { error: "Invalid verification code. Please double check your inbox." };
    if (new Date() > record.expiresAt) return { error: "This verification code has expired. Please log in again to receive a fresh token." };

    await prisma.$transaction([
      prisma.user.update({ where: { email: cleanEmail }, data: { isVerified: true } }),
      prisma.verificationCode.deleteMany({ where: { email: cleanEmail } }),
    ]);

    return { success: true };
  } catch (error) {
    return { error: "Failed to confirm credentials setup. Please try again." };
  }
}

/**
 * PHASE 5: PRE-FLIGHT LOGIN INTERCEPTOR
 */
export async function verifyLoginAttempt(email: string, pass: string) {
  try {
    const cleanEmail = normalizeEmail(email);
    const user = await prisma.user.findFirst({
      where: {
        email: {
          equals: cleanEmail,
          mode: "insensitive",
        },
      },
    });

    if (!user || !user.passwordHash) return { error: "Invalid email or password." };
    const isValid = await verifyPassword(pass, user.passwordHash);
    if (!isValid) return { error: "Invalid email or password." };

    // Auto-heal legacy plaintext password to secure bcrypt hash
    if (!isBcryptHash(user.passwordHash)) {
      try {
        const upgradedHash = await hashPassword(pass);
        await prisma.user.update({
          where: { id: user.id },
          data: { passwordHash: upgradedHash },
        });
      } catch (e) {
        console.error("Failed to upgrade legacy password hash:", e);
      }
    }

    if (user.isVerified) return { success: true, isVerified: true, role: user.role };

    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await prisma.verificationCode.create({
      data: { email: cleanEmail, code: otpCode, expiresAt },
    });

    const firstName = user.name.split(" ")[0];
    const emailResult = await sendOTPEmail(cleanEmail, otpCode, firstName);

    if (!emailResult.success) {
      return { error: "Your account is unverified, and we failed to send a new code. Please check your email address." };
    }

    return { success: true, requiresOTP: true };
  } catch (error) {
    return { error: "An error occurred while checking your account. Please try again." };
  }
}

/**
 * PHASE 6: RESEND OTP
 */
export async function resendVerificationOTP(email: string) {
  try {
    const cleanEmail = normalizeEmail(email);
    const user = await prisma.user.findFirst({
      where: {
        email: {
          equals: cleanEmail,
          mode: "insensitive",
        },
      },
    });

    if (!user) return { error: "Account not found." };
    if (user.isVerified) return { error: "Account is already verified." };

    await prisma.verificationCode.deleteMany({ where: { email: cleanEmail } });

    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await prisma.verificationCode.create({
      data: { email: cleanEmail, code: otpCode, expiresAt },
    });

    const firstName = user.name.split(" ")[0];
    const emailResult = await sendOTPEmail(cleanEmail, otpCode, firstName);

    if (!emailResult.success) {
      return { error: "Failed to resend the email. Please try again later." };
    }

    return { success: true };
  } catch (error) {
    return { error: "Failed to resend verification token." };
  }
}
