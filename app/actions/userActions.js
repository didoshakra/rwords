// app/actions/userActions.js
"use server"

import { getServerSession } from "next-auth"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"
import { sql } from "@/lib/dbConfig"

// Не експортується, тому з браузера її не викликати
async function requireAdmin() {
  const session = await getServerSession(authOptions)
  if (session?.user?.role !== "admin") {
    throw new Error("Доступ заборонено")
  }
}

export async function getUsers() {
  await requireAdmin()
  return await sql`
    SELECT id, name, email, role, created_at FROM users ORDER BY id DESC
  `
}

export async function createUser(name, email) {
  await requireAdmin()
  // Просто зберігаємо тестовий hash або якийсь "пустий"
  const defaultHash = "hashed_password"
  await sql`
    INSERT INTO users (name, email, password_hash)
    VALUES (${name}, ${email}, ${defaultHash})
  `
}

export async function updateUser(id, name, email, role) {
  await requireAdmin()
  await sql`
    UPDATE users
    SET name = ${name}, email = ${email}, role = ${role}, updated_at = NOW()
    WHERE id = ${id}
  `
}

export async function deleteUser(id) {
  await requireAdmin()
  await sql`DELETE FROM users WHERE id = ${id}`
}
