// app/actions/pictures/picturesTopicActions.js
"use server"

import { sql } from "@/lib/dbConfig"
import { requireUser } from "@/lib/requireUser"

const canEdit = (user, ownerId) => user.role === "admin" || Number(user.id) === Number(ownerId)

export async function getTopics() {
  const result = await sql`
    SELECT pictures_topics.*, users.name AS user_name
    FROM pictures_topics
    LEFT JOIN users ON pictures_topics.user_id = users.id
    ORDER BY pictures_topics.pn, pictures_topics.id
  `
  return result
}

export async function createTopic(form) {
  const user = await requireUser()

  const { name, section_id = 1 } = form

  const maxPnRes = await sql`SELECT MAX(pn) AS maxpn FROM pictures_topics WHERE pictures_sections_id = ${section_id}`
  const pn = (maxPnRes[0].maxpn || 0) + 1

  const result = await sql`
    INSERT INTO pictures_topics (name, pn, pictures_sections_id, user_id)
    VALUES (${name}, ${pn}, ${section_id}, ${Number(user.id)})
    RETURNING *
  `
  return result[0]
}

export async function updateTopic(id, form) {
  const user = await requireUser()

  const result = await sql`SELECT user_id, pictures_sections_id FROM pictures_topics WHERE id = ${id}`
  const topic = result[0]
  if (!topic) throw new Error("Топік не знайдено")
  if (!canEdit(user, topic.user_id)) throw new Error("Недостатньо прав для редагування")

  const { name, section_id = 1 } = form

  let pn = null
  if (Number(section_id) !== Number(topic.pictures_sections_id)) {
    const maxPnRes = await sql`SELECT MAX(pn) AS maxpn FROM pictures_topics WHERE pictures_sections_id = ${section_id}`
    pn = (maxPnRes[0].maxpn || 0) + 1
  }

  await sql`
    UPDATE pictures_topics
    SET name = ${name}, pictures_sections_id = ${section_id}
    ${pn !== null ? sql`, pn = ${pn}` : sql``}
    WHERE id = ${id}
  `
}

export async function deleteTopic(id) {
  const user = await requireUser()

  const result = await sql`SELECT user_id FROM pictures_topics WHERE id = ${id}`
  const topic = result[0]
  if (!topic) throw new Error("Топік не знайдено")
  if (!canEdit(user, topic.user_id)) throw new Error("Недостатньо прав для видалення")

  await sql`DELETE FROM pictures_topics WHERE id = ${id}`
}

// Видалити кілька тем: адмін усі, інші лише свої
export async function deleteTopics(ids) {
  const user = await requireUser()
  if (!Array.isArray(ids) || ids.length === 0) return

  if (user.role === "admin") {
    await sql`DELETE FROM pictures_topics WHERE id = ANY(${ids})`
  } else {
    await sql`DELETE FROM pictures_topics WHERE id = ANY(${ids}) AND user_id = ${Number(user.id)}`
  }
}

export async function checkTopicRelations(ids) {
  const result = await sql`
    SELECT DISTINCT topic_id
    FROM pictures
    WHERE topic_id = ANY(${ids})
  `
  return result.map((r) => r.topic_id)
}
