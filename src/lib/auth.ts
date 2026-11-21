// src/lib/auth.ts
import NextAuth from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"
import { PrismaAdapter } from "@auth/prisma-adapter"
import prisma from "@/lib/prisma"
import { normalizeEmail, verifyPassword, isBcryptHash, hashPassword } from "@/lib/auth-utils"

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),
  session: { strategy: "jwt" },
  pages: {
    signIn: "/client/auth",   // our custom login page
  },
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null

        const cleanEmail = normalizeEmail(credentials.email as string)

        // Case-insensitive user lookup to ensure all usernames/emails match reliably
        const user = await prisma.user.findFirst({
          where: {
            email: {
              equals: cleanEmail,
              mode: "insensitive",
            },
          },
        })

        if (!user || !user.passwordHash) return null

        const isValid = await verifyPassword(credentials.password as string, user.passwordHash)
        if (!isValid) return null

        // Auto-heal legacy plaintext password to secure bcrypt hash
        if (!isBcryptHash(user.passwordHash)) {
          try {
            const upgradedHash = await hashPassword(credentials.password as string)
            await prisma.user.update({
              where: { id: user.id },
              data: { passwordHash: upgradedHash },
            })
          } catch (e) {
            console.error("Failed to upgrade legacy password hash:", e)
          }
        }

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id
        token.role = (user as any).role
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string
        ;(session.user as any).role = token.role

        // Re-fetch latest name from DB so updateSession() reflects name changes
        try {
          const freshUser = await prisma.user.findUnique({
            where: { id: token.id as string },
            select: { name: true },
          })
          if (freshUser?.name) session.user.name = freshUser.name
        } catch {}
      }
      return session
    },
  },
})
