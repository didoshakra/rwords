// app/actions/authActions.js
"use server"

import bcrypt from "bcrypt"
import { headers } from "next/headers"
import { sql } from "@/lib/dbConfig"
import { allow, getClientIp } from "@/lib/rateLimit"

// --- Реєстрація ---
export async function registerUser(name, email, password) {
  const ip = getClientIp({ headers: await headers() })
  if (!(await allow("register", ip))) {
    return { error: "Забагато спроб реєстрації, спробуйте пізніше" }
  }
  if (typeof password !== "string" || password.length < 8) {
    return { error: "Пароль має містити щонайменше 8 символів" }
  }

  const existing = await sql`SELECT id FROM users WHERE email = ${email}`
  if (existing.length > 0) {
    return { error: "Користувач з таким email вже існує" }
  }

  const password_hash = await bcrypt.hash(password, 10)
  await sql`
    INSERT INTO users (name, email, password_hash)
    VALUES (${name}, ${email}, ${password_hash})
  `
  return { ok: true }
}
