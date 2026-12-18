// app/actions/words/sectionActions.js
"use server"

import { sql } from "@/lib/dbConfig" 
import { requireUser, getOptionalUser } from "@/lib/requireUser"

const canEdit = (user, ownerId) => user.role === "admin" || Number(user.id) === Number(ownerId)

// Отримати секції: гості бачать публічні, користувач ще й свої, адмін усі
export async function getSections() {
  const user = await getOptionalUser()
  const isAdmin = user?.role === "admin"
  const userId = user ? Number(user.id) : null

  const filter = isAdmin
    ? sql``
    : userId
      ? sql`WHERE sections.is_private = false OR sections.user_id = ${userId}`
      : sql`WHERE sections.is_private = false`

  return await sql`
    SELECT sections.*, users.name AS user_name
    FROM sections
    LEFT JOIN users ON sections.user_id = users.id
    ${filter}
    ORDER BY sections.pn, sections.id
  `
}

// Створити секцію (тільки зареєстровані користувачі)
export async function createSection(form) {
  const user = await requireUser()

  const { name, link = "", is_private = false } = form

  const maxPnRes = await sql`SELECT MAX(pn) AS maxpn FROM sections`
  const pn = (maxPnRes[0].maxpn || 0) + 1

  const result = await sql`
    INSERT INTO sections (name, link, pn, user_id, is_private)
    VALUES (${name}, ${link}, ${pn}, ${Number(user.id)}, ${is_private})
    RETURNING *
  `
  return result[0]
}

// Оновити секцію (тільки власник або адмін)
export async function updateSection(id, form) {
  const user = await requireUser()

  const result = await sql`SELECT user_id FROM sections WHERE id = ${id}`
  const section = result[0]
  if (!section) throw new Error("Секція не знайдена")
  if (!canEdit(user, section.user_id)) throw new Error("Недостатньо прав для редагування")

  const { name, link = "", is_private = false } = form

  await sql`
    UPDATE sections
    SET name = ${name}, link = ${link}, is_private = ${is_private}
    WHERE id = ${id}
  `
}

// Видалити секцію (тільки власник або адмін)
export async function deleteSection(id) {
  const user = await requireUser()

  const result = await sql`SELECT user_id FROM sections WHERE id = ${id}`
  const section = result[0]
  if (!section) throw new Error("Секція не знайдена")
  if (!canEdit(user, section.user_id)) throw new Error("Недостатньо прав для видалення")

  await sql`DELETE FROM sections WHERE id = ${id}`
}

// Видалити кілька секцій: адмін усі, інші лише свої
export async function deleteSections(ids) {
  const user = await requireUser()
  if (!Array.isArray(ids) || ids.length === 0) return

  if (user.role === "admin") {
    await sql`DELETE FROM sections WHERE id = ANY(${ids})`
  } else {
    await sql`DELETE FROM sections WHERE id = ANY(${ids}) AND user_id = ${Number(user.id)}`
  }
}

// Перерахунок pn секцій після переміщення (усі, хто увійшов, як і для правил)
export async function updateSectionsPn(sections) {
  await requireUser()
  if (!sections || sections.length === 0) return

  const ids = sections.map((s) => s.id)
  const pns = sections.map((s) => s.pn)

  await sql`
    UPDATE sections AS s
    SET pn = v.pn
    FROM unnest(${ids}::int[], ${pns}::int[]) AS v(id, pn)
    WHERE s.id = v.id
  `
}
