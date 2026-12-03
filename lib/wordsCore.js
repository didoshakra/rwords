// lib/wordsCore.js
// Спільна логіка без "use server": її не можна викликати з браузера напряму.
// Використовують: серверні екшени (userId береться із сесії) і маршрути розширення
// (userId береться з перевіреного Bearer-токена).
import { sql } from "@/lib/dbConfig"

// Знаходить або створює персональну секцію юзера + тему по назві тексту
export async function getOrCreateInboxTopic(userId, userName, textTitle) {
  if (!userId) throw new Error("Користувач не авторизований")

  const topicName = textTitle?.trim() || new Date().toLocaleDateString("uk-UA")

  let sectionId
  let sectionName
  const sectionRes = await sql`
    SELECT id, name FROM sections
    WHERE is_private = true
      AND user_id = ${userId}
    LIMIT 1
  `

  if (sectionRes.length > 0) {
    sectionId = sectionRes[0].id
    sectionName = sectionRes[0].name
  } else {
    sectionName = `${userName || "Користувач"}_${userId}`
    const maxPnRes = await sql`SELECT MAX(pn) AS maxpn FROM sections`
    const pn = (maxPnRes[0].maxpn || 0) + 1
    const inserted = await sql`
      INSERT INTO sections (name, pn, user_id, is_private)
      VALUES (${sectionName}, ${pn}, ${userId}, true)
      RETURNING id, name
    `
    sectionId = inserted[0].id
    sectionName = inserted[0].name
  }

  let topicId
  const topicRes = await sql`
    SELECT id FROM topics
    WHERE name = ${topicName}
      AND section_id = ${sectionId}
    LIMIT 1
  `

  if (topicRes.length > 0) {
    topicId = topicRes[0].id
  } else {
    const maxPnRes = await sql`SELECT MAX(pn) AS maxpn FROM topics WHERE section_id = ${sectionId}`
    const pn = (maxPnRes[0].maxpn || 0) + 1
    const inserted = await sql`
      INSERT INTO topics (name, section_id, pn, user_id)
      VALUES (${topicName}, ${sectionId}, ${pn}, ${userId})
      RETURNING id
    `
    topicId = inserted[0].id
  }

  return { topicId, sectionName, topicName }
}

// Додавання слова з читача з перевіркою дублікатів
// word = переклад рідною, translation = іноземний текст з читача
export async function addWordFromReader(
  foreignText,
  nativeTranslation,
  topicId,
  userId,
  force = false,
  forcedType = null,
) {
  if (!userId) throw new Error("Користувач не авторизований")

  const foreignNorm = foreignText.trim().toLowerCase()

  if (!force) {
    const existing = await sql`
      SELECT words.id, words.user_id, topics.name AS topic_name, sections.name AS section_name
      FROM words
      JOIN topics ON words.topic_id = topics.id
      JOIN sections ON topics.section_id = sections.id
      WHERE LOWER(words.translation) = ${foreignNorm}
        AND (sections.is_private = false OR words.user_id = ${userId})
      LIMIT 1
    `

    if (existing.length > 0) {
      const isMine = Number(existing[0].user_id) === Number(userId)
      return {
        status: "duplicate",
        isMine,
        existingIn: `${existing[0].section_name} → ${existing[0].topic_name}`,
      }
    }
  }

  const maxPnRes = await sql`SELECT MAX(pn) AS maxpn FROM words WHERE topic_id = ${topicId}`
  const pn = (maxPnRes[0].maxpn || 0) + 1

  const wordCount = foreignText.trim().split(/\s+/).length
  const autoType = wordCount === 1 ? "word" : "phrase"
  const type = ["word", "phrase", "sentence"].includes(forcedType) ? forcedType : autoType

  const result = await sql`
    INSERT INTO words (word, translation, topic_id, pn, know, img, group_key, type, user_id)
    VALUES (${nativeTranslation.trim()}, ${foreignText.trim()}, ${topicId}, ${pn}, false, '', ${foreignNorm}, ${type}, ${userId})
    RETURNING *
  `
  return { status: "added", word: result[0] }
}

// Усі видимі юзеру іноземні слова для підсвічування в читачі (свої + публічні)
export async function getUserWordsSet(userId) {
  if (!userId) return []
  const result = await sql`
    SELECT DISTINCT LOWER(words.translation) AS word
    FROM words
    JOIN topics ON words.topic_id = topics.id
    JOIN sections ON topics.section_id = sections.id
    WHERE sections.is_private = false OR words.user_id = ${userId}
  `
  return result.map((r) => r.word)
}

// Переклад для читача й розширення (без запису в БД)
export async function translateText(text, fromLanguage, toLanguage) {
  const res = await fetch("https://api-free.deepl.com/v2/translate", {
    method: "POST",
    headers: {
      Authorization: `DeepL-Auth-Key ${process.env.DEEPL_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      text: [text],
      source_lang: fromLanguage.toUpperCase(),
      target_lang: toLanguage.toUpperCase(),
    }),
  })

  if (!res.ok) throw new Error("Не вдалося перекласти")

  const data = await res.json()
  return data?.translations?.[0]?.text ?? ""
}
