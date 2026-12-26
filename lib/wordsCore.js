// lib/wordsCore.js
// Спільна логіка без "use server": її не можна викликати з браузера напряму.
// Використовують: серверні екшени (userId береться із сесії) і маршрути розширення
// (userId береться з перевіреного Bearer-токена).
import { sql } from "@/lib/dbConfig"

// Знаходить або створює персональну секцію юзера + тему по назві тексту
export async function getOrCreateInboxTopic(userId, userName, textTitle, source = "reader") {
  if (!userId) throw new Error("Користувач не авторизований")

  // Префікс дати YYYYMMDD- (за київським часом), щоб було видно, коли створено тему.
  // Якщо назва вже починається з такої дати, вдруге не додаємо.
  const ymd = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Kyiv" }).replace(/-/g, "")
  const cleanTitle = textTitle?.trim() || ""
  const topicName = /^\d{8}-/.test(cleanTitle) ? cleanTitle : cleanTitle ? `${ymd}-${cleanTitle}` : ymd

  let sectionId
  let sectionName
  const suffix = `%\\_${source}`
  const sectionRes = await sql`
    SELECT id, name FROM sections
    WHERE is_private = true
      AND user_id = ${userId}
      AND name LIKE ${suffix}
    LIMIT 1
  `

  if (sectionRes.length > 0) {
    sectionId = sectionRes[0].id
    sectionName = sectionRes[0].name
  } else {
    sectionName = `${userName || "Користувач"}_${userId}_${source}`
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

// Додавання слова з читача з перевіркою дублікатів.
// selectedText: виділений текст. otherText: його переклад (може бути порожнім).
// column: "translation" (за замовчуванням: виділене іноземне йде в translation, переклад у word)
//         або "word" (виділене йде в word, переклад у translation).
export async function addWordFromReader(
  selectedText,
  otherText,
  topicId,
  userId,
  force = false,
  forcedType = null,
  column = "translation",
) {
  if (!userId) throw new Error("Користувач не авторизований")

  const col = column === "word" ? "word" : "translation"
  const selected = selectedText.trim()
  const other = (otherText || "").trim()
  const norm = selected.toLowerCase()

  if (!force) {
    const colSql = col === "word" ? sql`LOWER(words.word)` : sql`LOWER(words.translation)`
    const existing = await sql`
      SELECT words.id, words.user_id, topics.name AS topic_name, sections.name AS section_name
      FROM words
      JOIN topics ON words.topic_id = topics.id
      JOIN sections ON topics.section_id = sections.id
      WHERE ${colSql} = ${norm}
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

  const wordCount = selected.split(/\s+/).length
  const autoType = wordCount === 1 ? "word" : "phrase"
  const type = ["word", "phrase", "sentence"].includes(forcedType) ? forcedType : autoType

  const wordVal = col === "word" ? selected : other
  const translationVal = col === "word" ? other : selected

  const result = await sql`
    INSERT INTO words (word, translation, topic_id, pn, know, img, group_key, type, user_id)
    VALUES (${wordVal}, ${translationVal}, ${topicId}, ${pn}, false, '', ${norm}, ${type}, ${userId})
    RETURNING *
  `
  return { status: "added", word: result[0] }
}

// Усі видимі юзеру слова для підсвічування в читачі (свої + публічні).
// column: "translation" (текст читання іноземний) або "word" (текст читання рідною)
export async function getUserWordsSet(userId, column = "translation") {
  if (!userId) return []
  const col = column === "word" ? sql`words.word` : sql`words.translation`
  const result = await sql`
    SELECT DISTINCT LOWER(${col}) AS word
    FROM words
    JOIN topics ON words.topic_id = topics.id
    JOIN sections ON topics.section_id = sections.id
    WHERE sections.is_private = false OR words.user_id = ${userId}
  `
  return result.map((r) => r.word).filter(Boolean)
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

// lib/wordsCore.js
// Пакетний контекстний переклад для YouTube та інших текстів.
export async function translateTexts(texts, fromLanguage, toLanguage, context = "") {
  if (!Array.isArray(texts) || !texts.length) {
    throw new Error("Потрібен масив текстів для перекладу")
  }

  const cleanTexts = texts.map((text) => String(text || "").trim())

  if (cleanTexts.some((text) => !text)) {
    throw new Error("Текст для перекладу не може бути порожнім")
  }

  const res = await fetch("https://api-free.deepl.com/v2/translate", {
    method: "POST",
    headers: {
      Authorization: `DeepL-Auth-Key ${process.env.DEEPL_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      text: cleanTexts,
      source_lang: fromLanguage.toUpperCase(),
      target_lang: toLanguage.toUpperCase(),
      ...(context.trim() ? { context: context.trim() } : {}),
    }),
  })

  if (!res.ok) {
    const error = await res.text()
    console.error("DeepL batch translation error:", error)
    throw new Error("Не вдалося перекласти тексти")
  }

  const data = await res.json()

  return (data?.translations || []).map((item) => item.text || "")
}
