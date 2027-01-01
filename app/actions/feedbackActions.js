// app/actions/feedbackActions.js
"use server"

import { sql } from "@/lib/dbConfig"
import { requireUser } from "@/lib/requireUser"
import { requireAdmin } from "@/lib/requireAdmin"

// Всі відгуки з ім'ям користувача (бачать усі)
export async function getFeedback() {
  return await sql`
    SELECT f.*, u.name AS user_name
    FROM feedback f
    LEFT JOIN users u ON f.user_id = u.id
    ORDER BY f.created_at DESC
  `
}

// Додавання відгуку (після входу). Перший параметр лишено, щоб не змінювати сторінку
export async function createFeedback(_userId, type, title, message) {
  const user = await requireUser()
  await sql`
    INSERT INTO feedback (user_id, type, title, message)
    VALUES (${Number(user.id)}, ${type}, ${title}, ${message})
  `
}

// Видалення відгуку (тільки адмін)
export async function deleteFeedback(id) {
  await requireAdmin()
  await sql`DELETE FROM feedback WHERE id = ${id}`
}
