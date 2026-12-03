// app/actions/pictures/picturesSectionActions.js
"use server"

import { sql } from "@/lib/dbConfig"
import { requireUser } from "@/lib/requireUser"

const canEdit = (user, ownerId) => user.role === "admin" || Number(user.id) === Number(ownerId)

// Отримати всі секції (усі бачать)
export async function getSections() {
  const result = await sql`
    SELECT pictures_sections.*, users.name AS user_name
    FROM pictures_sections
    LEFT JOIN users ON pictures_sections.user_id = users.id
    ORDER BY pictures_sections.pn, pictures_sections.id
  `
  return result
}

// Створити секцію (тільки зареєстровані користувачі)
export async function createSection(form) {
  const user = await requireUser()

  const { name } = form

  const maxPnRes = await sql`SELECT MAX(pn) AS maxpn FROM pictures_sections`
  const pn = (maxPnRes[0].maxpn || 0) + 1

  const result = await sql`
    INSERT INTO pictures_sections (name, pn, user_id)
    VALUES (${name}, ${pn}, ${Number(user.id)})
    RETURNING *
  `
  return result[0]
}

// Оновити секцію (тільки власник або адмін)
export async function updateSection(id, form) {
  const user = await requireUser()

  const result = await sql`SELECT user_id FROM pictures_sections WHERE id = ${id}`
  const section = result[0]
  if (!section) throw new Error("Секція не знайдена")
  if (!canEdit(user, section.user_id)) throw new Error("Недостатньо прав для редагування")

  const { name } = form

  await sql`
    UPDATE pictures_sections
    SET name = ${name}
    WHERE id = ${id}
  `
}

// Видалити секцію (тільки власник або адмін)
export async function deleteSection(id) {
  const user = await requireUser()

  const result = await sql`SELECT user_id FROM pictures_sections WHERE id = ${id}`
  const section = result[0]
  if (!section) throw new Error("Секція не знайдена")
  if (!canEdit(user, section.user_id)) throw new Error("Недостатньо прав для видалення")

  await sql`DELETE FROM pictures_sections WHERE id = ${id}`
}

// Видалити кілька секцій: адмін усі, інші лише свої
export async function deleteSections(ids) {
  const user = await requireUser()
  if (!Array.isArray(ids) || ids.length === 0) return

  if (user.role === "admin") {
    await sql`DELETE FROM pictures_sections WHERE id = ANY(${ids})`
  } else {
    await sql`DELETE FROM pictures_sections WHERE id = ANY(${ids}) AND user_id = ${Number(user.id)}`
  }
}
