// app/api/auth/[...nextauth]/route.js
import NextAuth from "next-auth"
import GoogleProvider from "next-auth/providers/google"
import GitHubProvider from "next-auth/providers/github"
import FacebookProvider from "next-auth/providers/facebook"
import CredentialsProvider from "next-auth/providers/credentials"
import bcryptjs from "bcryptjs"
import { sql } from "@/lib/dbConfig"
import { allow, getClientIp } from "@/lib/rateLimit"

export const authOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      authorization: { params: { scope: "openid email profile" } },
    }),
    GitHubProvider({
      clientId: process.env.GITHUB_CLIENT_ID,
      clientSecret: process.env.GITHUB_CLIENT_SECRET,
    }),
    FacebookProvider({
      clientId: process.env.FACEBOOK_CLIENT_ID,
      clientSecret: process.env.FACEBOOK_CLIENT_SECRET,
    }),
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials, req) {
        const { email, password } = credentials
        const ip = getClientIp({ headers: new Headers(req?.headers || {}) })
        if (!(await allow("login", `ip:${ip}`))) return null
        if (!(await allow("login", `email:${String(email).trim().toLowerCase()}`))) return null
        const users = await sql`SELECT * FROM users WHERE email = ${email}`
        const user = users[0]
        // Одна й та сама відповідь для всіх невдач (немає користувача, вхід через OAuth без пароля, неправильний пароль)
        if (!user || !user.password_hash) return null
        if (user.is_active === false) return null
        const valid = await bcryptjs.compare(password, user.password_hash)
        if (!valid) return null

        // повертаємо всі потрібні поля, включаючи role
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
    async signIn({ user, account, profile }) {
      if (!user.email) return false
      try {
        const [existingUser] = await sql`SELECT * FROM users WHERE email = ${user.email}`
        if (existingUser && existingUser.is_active === false) return false
        if (!existingUser) {
          await sql`
            INSERT INTO users (email, name, avatar, email_verified, provider)
            VALUES (${user.email}, ${user.name}, ${user.image}, true, ${account.provider})
          `
        }
        return true
      } catch (err) {
        console.error("DB error in signIn:", err)
        return false
      }
    },
    async session({ session }) {
      try {
        const [dbUser] = await sql`
          SELECT id, role FROM users WHERE email = ${session.user.email}
        `
        if (dbUser) {
          session.user.id = dbUser.id
          session.user.role = dbUser.role
        }
      } catch (err) {
        console.error("Error enriching session:", err)
      }
      return session
    },
  },
  pages: {
    signIn: "/auth",
  },
}

const handler = NextAuth(authOptions)
export { handler as GET, handler as POST }
