// src/lib/resend.ts
import { Resend } from "resend"

// Initialize the Resend instance with your secure environment variable
export const resend = new Resend(process.env.RESEND_API_KEY)

/**
 * Utility helper to transmit a secure 6-digit authentication token
 */
export async function sendOTPEmail(email: string, otpCode: string, firstName: string) {
  try {
    const { data, error } = await resend.emails.send({
      from: "ALM Agency <onboarding@resend.dev>",
      to: [email],
      subject: `${otpCode} is your ALM Portal verification code`,
      html: `
        <div style="font-family: sans-serif; max-width: 500px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; rounded-xl: 16px;">
          <h2 style="color: #0b1121; font-size: 24px; font-weight: 900; margin-bottom: 4px; tracking: -0.05em;">ALM AGENCY</h2>
          <p style="color: #64748b; font-size: 14px; margin-top: 0;">Securing your premium gateway.</p>
          <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
          <p style="font-size: 16px; color: #0b1121; font-weight: 500;">Hello ${firstName},</p>
          <p style="font-size: 14px; color: #475569; line-height: 1.6;">
            Thank you for creating a client account. To finalize your registration security gate and unlock access to premium talent scheduling, please use the 6-digit code below:
          </p>
          <div style="background-color: #f8fafc; border: 1px solid #cbd5e1; border-radius: 12px; padding: 16px; text-align: center; margin: 24px 0;">
            <span style="font-size: 32px; font-weight: 900; tracking: 0.25em; color: #0b1121; letter-spacing: 4px;">${otpCode}</span>
          </div>
          <p style="font-size: 12px; color: #94a3b8; line-height: 1.5;">
            This code will automatically expire in 10 minutes. If you did not make this request or closed out of the portal, simply try logging in again with your credentials to trigger a fresh security token.
          </p>
        </div>
      `,
    })

    if (error) {
      console.error("Resend Dispatch Error:", error)
      return { success: false, error }
    }

    return { success: true, data }
  } catch (err) {
    console.error("Internal Email Handler Failure:", err)
    return { success: false, error: err }
  }
}