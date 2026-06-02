"use server"

import prisma from "@/lib/prisma"
import bcrypt from "bcryptjs"

export async function registerUser(formData: FormData) {
  const firstName = formData.get("firstName") as string
  const middleName = formData.get("middleName") as string
  const lastName = formData.get("lastName") as string
  const email = formData.get("email") as string
  const password = formData.get("password") as string
  const birthdate = formData.get("birthdate") as string
  const organization = formData.get("organization") as string
  const address = formData.get("address") as string

  // Basic validation
  if (!firstName || !lastName || !email || !password) {
    return { error: "Required fields missing." }
  }

  // Check if user already exists
  const existing = await prisma.user.findUnique({ where: { email } })
  if (existing) {
    return { error: "An account with this email already exists." }
  }

  const passwordHash = await bcrypt.hash(password, 10)

  await prisma.user.create({
    data: {
      name: `${firstName} ${middleName ? middleName + " " : ""}${lastName}`.trim(),
      email,
      passwordHash,
      role: "CLIENT",
      // You can store extra fields in a related model or metadata later
    },
  })

  return { success: true }
}