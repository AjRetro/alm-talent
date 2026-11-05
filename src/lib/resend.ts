// src/lib/resend.ts
import { Resend } from "resend"

export const resend = new Resend(process.env.RESEND_API_KEY)

export async function sendOTPEmail(email: string, otpCode: string, firstName: string) {
  try {
    const { data, error } = await resend.emails.send({
      from: "ALM Agency <onboarding@resend.dev>",
      to: [email],
      subject: `${otpCode} is your ALM Portal verification code`,
      html: `
        <div style="font-family: sans-serif; max-width: 500px; margin: 0 auto; padding: 20px; border: 1px solid #D8C7AE; border-radius: 16px;">
          <h2 style="color: #1F2A44; font-size: 24px; font-weight: 900; margin-bottom: 4px;">ALM AGENCY</h2>
          <p style="color: #64748b; font-size: 14px; margin-top: 0;">Securing your premium gateway.</p>
          <hr style="border: 0; border-top: 1px solid #D8C7AE; margin: 20px 0;" />
          <p style="font-size: 16px; color: #1F2A44; font-weight: 500;">Hello ${firstName},</p>
          <p style="font-size: 14px; color: #475569; line-height: 1.6;">
            Thank you for creating a client account. To finalize your registration security gate and unlock access to premium talent scheduling, please use the 6-digit code below:
          </p>
          <div style="background-color: #F4EFE6; border: 1px solid #cbd5e1; border-radius: 12px; padding: 16px; text-align: center; margin: 24px 0;">
            <span style="font-size: 32px; font-weight: 900; color: #1F2A44; letter-spacing: 4px;">${otpCode}</span>
          </div>
          <p style="font-size: 12px; color: #94a3b8; line-height: 1.5;">
            This code will automatically expire in 10 minutes.
          </p>
        </div>
      `,
    })

    if (error) return { success: false, error }
    return { success: true, data }
  } catch (err) {
    return { success: false, error: err }
  }
}

export async function sendPasswordResetEmail(email: string, otpCode: string, firstName: string) {
  try {
    const { data, error } = await resend.emails.send({
      from: "ALM Agency <onboarding@resend.dev>", 
      to: [email],
      subject: "Reset your ALM Portal password",
      html: `
        <div style="font-family: sans-serif; max-width: 500px; margin: 0 auto; padding: 20px; border: 1px solid #D8C7AE; border-radius: 16px;">
          <h2 style="color: #1F2A44; font-size: 24px; font-weight: 900; margin-bottom: 4px;">ALM AGENCY</h2>
          <p style="color: #64748b; font-size: 14px; margin-top: 0;">Security Alert.</p>
          <hr style="border: 0; border-top: 1px solid #D8C7AE; margin: 20px 0;" />
          <p style="font-size: 16px; color: #1F2A44; font-weight: 500;">Hello ${firstName},</p>
          <p style="font-size: 14px; color: #475569; line-height: 1.6;">
            We received a request to reset the password for your ALM Agency portal account. Please use the 6-digit authorization code below to create a new password:
          </p>
          <div style="background-color: #fcf8f8; border: 1px solid #fecdd3; border-radius: 12px; padding: 16px; text-align: center; margin: 24px 0;">
            <span style="font-size: 32px; font-weight: 900; color: #e11d48; letter-spacing: 4px;">${otpCode}</span>
          </div>
          <p style="font-size: 12px; color: #94a3b8; line-height: 1.5;">
            This code expires in 10 minutes. If you did not request a password reset, please ignore this email.
          </p>
        </div>
      `,
    })
    if (error) return { success: false, error }
    return { success: true, data }
  } catch (err) {
    return { success: false, error: err }
  }
}