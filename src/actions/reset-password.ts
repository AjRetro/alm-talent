"use server";

import prisma from "@/lib/prisma";
import { sendPasswordResetEmail } from "@/lib/resend";
import { normalizeEmail, hashPassword } from "@/lib/auth-utils";

// 1. Request the Reset OTP
export async function requestPasswordReset(email: string) {
  try {
    const cleanEmail = normalizeEmail(email);
    const user = await prisma.user.findFirst({
      where: {
        email: { equals: cleanEmail, mode: "insensitive" },
      },
    });

    if (!user) {
      // Security best practice: Don't reveal if an email exists to prevent fishing.
      // Just pretend it worked even if the account doesn't exist.
      return { success: true };
    }

    // Clear old tokens & generate new one
    await prisma.verificationCode.deleteMany({ where: { email: cleanEmail } });
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await prisma.verificationCode.create({
      data: { email: cleanEmail, code: otpCode, expiresAt },
    });

    const firstName = user.name.split(" ")[0];
    await sendPasswordResetEmail(cleanEmail, otpCode, firstName);

    return { success: true };
  } catch (error) {
    return { error: "Failed to process request." };
  }
}

// 2. Verify OTP and Update Password
export async function executePasswordReset(email: string, otpCode: string, newPassword: string) {
  try {
    const cleanEmail = normalizeEmail(email);
    
    // Check if the OTP is valid and active
    const record = await prisma.verificationCode.findFirst({
      where: { email: cleanEmail, code: otpCode },
      orderBy: { createdAt: "desc" },
    });

    if (!record) return { error: "Invalid verification code." };
    if (new Date() > record.expiresAt) return { error: "This code has expired. Please request a new one." };

    // Hash the new password with standardized helper
    const passwordHash = await hashPassword(newPassword);

    // Update the user and delete the used OTP in one transaction
    await prisma.$transaction([
      prisma.user.update({
        where: { email: cleanEmail },
        data: { passwordHash: passwordHash },
      }),
      prisma.verificationCode.deleteMany({
        where: { email: cleanEmail },
      }),
    ]);

    return { success: true };
  } catch (error) {
    return { error: "Failed to reset password. Please try again." };
  }
}
