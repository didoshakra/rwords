// app/actions/words/topicActions.js
"use server"

import { sql } from "@/lib/dbConfig"
import { requireUser } from "@/lib/requireUser"

const canEdit = (user, ownerId) => user.role === "admin" || Number(user.id) === Number(ownerId)

export async function getTopics() {
  const result = await sql`
    SELECT topics.*, users.name AS user_name
    FROM topics
    LEFT JOIN users ON topics.user_id = users.id
    ORDER BY topics.pn, topics.id
  `
  return result
}

export async function createTopic(form) {
  const user = await requireUser()

  const { name, link = "", section_id = 1 } = form

  const maxPnRes = await sql`SELECT MAX(pn) AS maxpn FROM topics WHERE section_id = ${section_id}`
  const pn = (maxPnRes[0].maxpn || 0) + 1

  const result = await sql`
    INSERT INTO topics (name, link, pn, section_id, user_id)
    VALUES (${name}, ${link}, ${pn}, ${section_id}, ${Number(user.id)})
    RETURNING *
  `
  return result[0]
}

export async function updateTopic(id, form) {
  const user = await requireUser()

  const result = await sql`SELECT user_id, section_id FROM topics WHERE id = ${id}`
  const topic = result[0]
  if (!topic) throw new Error("Топік не знайдено")
  if (!canEdit(user, topic.user_id)) throw new Error("Недостатньо прав для редагування")

  const { name, link = "", section_id = 1 } = form

  // pn міняємо лише якщо тема перейшла в інший розділ
  let pn = null
  if (Number(section_id) !== Number(topic.section_id)) {
    const maxPnRes = await sql`SELECT MAX(pn) AS maxpn FROM topics WHERE section_id = ${section_id}`
    pn = (maxPnRes[0].maxpn || 0) + 1
  }

  await sql`
    UPDATE topics
    SET name = ${name}, link = ${link}, section_id = ${section_id}
    ${pn !== null ? sql`, pn = ${pn}` : sql``}
    WHERE id = ${id}
  `
}

export async function deleteTopic(id) {
  const user = await requireUser()

  const result = await sql`SELECT user_id FROM topics WHERE id = ${id}`
  const topic = result[0]
  if (!topic) throw new Error("Топік не знайдено")
  if (!canEdit(user, topic.user_id)) throw new Error("Недостатньо прав для видалення")

  await sql`DELETE FROM topics WHERE id = ${id}`
}

// Видалити кілька тем: адмін усі, інші лише свої
export async function deleteTopics(ids) {
  const user = await requireUser()
  if (!Array.isArray(ids) || ids.length === 0) return

  if (user.role === "admin") {
    await sql`DELETE FROM topics WHERE id = ANY(${ids})`
  } else {
    await sql`DELETE FROM topics WHERE id = ANY(${ids}) AND user_id = ${Number(user.id)}`
  }
}

export async function checkTopicRelations(ids) {
  const result = await sql`
    SELECT DISTINCT topic_id
    FROM words
    WHERE topic_id = ANY(${ids})
  `
  return result.map((r) => r.topic_id) // список id, які мають зв'язки
}

// Перерахунок pn тем після переміщення (усі, хто увійшов, як і для правил)
export async function updateTopicsPn(topics) {
  await requireUser()
  if (!topics || topics.length === 0) return

  const ids = topics.map((t) => t.id)
  const pns = topics.map((t) => t.pn)

  await sql`
    UPDATE topics AS t
    SET pn = v.pn
    FROM unnest(${ids}::int[], ${pns}::int[]) AS v(id, pn)
    WHERE t.id = v.id
  `
}
