// app/actions/words/wordActions.js
"use server"

import { sql } from "@/lib/dbConfig"
import { parseImportText } from "@/lib/importParser"
import { requireUser } from "@/lib/requireUser"
import * as core from "@/lib/wordsCore"

const canEdit = (user, ownerId) => user.role === "admin" || Number(user.id) === Number(ownerId)

export async function getWords() {
  const result = await sql`
    SELECT words.*, users.name AS user_name
    FROM words
    LEFT JOIN users ON words.user_id = users.id
    ORDER BY words.pn, words.id
  `
  return result
}

export async function createWord(form) {
  const user = await requireUser()

  const { word, translation = "", topic_id = 1, know = false, img = "", group_key = "", type = "word" } = form

  if (!String(word || "").trim() && !String(translation || "").trim()) {
    throw new Error("Потрібне слово або переклад")
  }

  const maxPnRes = await sql`
    SELECT MAX(pn) AS maxpn FROM words WHERE topic_id = ${topic_id}
  `
  const pn = (maxPnRes[0].maxpn || 0) + 1

  const result = await sql`
    INSERT INTO words (word, translation, topic_id, pn, know, img, group_key, type, user_id)
    VALUES (${word}, ${translation}, ${topic_id}, ${pn}, ${know}, ${img}, ${group_key}, ${type}, ${Number(user.id)})
    RETURNING *
  `
  return result[0]
}

export async function updateWord(id, form) {
  const user = await requireUser()

  const result = await sql`SELECT user_id, topic_id FROM words WHERE id = ${id}`
  const existing = result[0]
  if (!existing) throw new Error("Слово не знайдено")
  if (!canEdit(user, existing.user_id)) throw new Error("Недостатньо прав для редагування")

  const { word: w, translation = "", topic_id, know = false, img = "", group_key = "", type = "word" } = form

  if (!String(w || "").trim() && !String(translation || "").trim()) {
    throw new Error("Потрібне слово або переклад")
  }

  // Якщо тема змінилась — беремо новий pn
  let pn = null
  if (Number(topic_id) !== Number(existing.topic_id)) {
    const maxPnRes = await sql`
      SELECT MAX(pn) AS maxpn FROM words WHERE topic_id = ${topic_id}
    `
    pn = (maxPnRes[0].maxpn || 0) + 1
  }

  await sql`
    UPDATE words
    SET word = ${w},
        translation = ${translation},
        topic_id = ${topic_id},
        know = ${know},
        img = ${img},
        group_key = ${group_key},
        type = ${type}
        ${pn !== null ? sql`, pn = ${pn}` : sql``}
    WHERE id = ${id}
  `
}

// Видалення: адмін усі, інші лише свої
export async function deleteWords(ids) {
  const user = await requireUser()
  if (!Array.isArray(ids) || ids.length === 0) return

  if (user.role === "admin") {
    await sql`DELETE FROM words WHERE id = ANY(${ids})`
  } else {
    await sql`DELETE FROM words WHERE id = ANY(${ids}) AND user_id = ${Number(user.id)}`
  }
}

export async function updateWordPn(id, pn) {
  const user = await requireUser()

  const [word] = await sql`SELECT user_id FROM words WHERE id = ${id}`
  if (!word) throw new Error("Слово не знайдено")
  if (!canEdit(user, word.user_id)) throw new Error("Недостатньо прав")

  await sql`UPDATE words SET pn = ${pn} WHERE id = ${id}`
}

// для розбивки на куски importCSV
export async function importBatch(sections) {
  const user = await requireUser()
  const userId = Number(user.id)

  let importedWordsCount = 0
  let skippedWordsCount = 0
  let importedTopicsCount = 0
  let importedSectionsCount = 0
  let skippedTopicsCount = 0
  let skippedSectionsCount = 0

  for (const section of sections) {
    const sectionRes = await sql`SELECT id FROM sections WHERE name = ${section.name}`
    let sectionId

    if (sectionRes.length > 0) {
      sectionId = sectionRes[0].id
      skippedSectionsCount++
    } else {
      const maxPnRes = await sql`SELECT MAX(pn) AS maxPn FROM sections`
      const maxPn = maxPnRes[0].maxPn || 0
      const insertSectionRes = await sql`
        INSERT INTO sections (name, link, pn, user_id)
        VALUES (${section.name}, ${section.link || ""}, ${maxPn + 1}, ${userId})
        RETURNING id
      `
      sectionId = insertSectionRes[0].id
      importedSectionsCount++
    }

    for (const topic of section.topics) {
      const topicRes = await sql`
        SELECT id FROM topics WHERE name = ${topic.name} AND section_id = ${sectionId}
      `
      let topicId

      if (topicRes.length > 0) {
        topicId = topicRes[0].id
        skippedTopicsCount++
      } else {
        const maxPnTopicRes = await sql`
          SELECT MAX(pn) AS maxPn FROM topics WHERE section_id = ${sectionId}
        `
        const maxPnTopic = maxPnTopicRes[0].maxPn || 0
        const insertTopicRes = await sql`
          INSERT INTO topics (name, link, section_id, pn, user_id)
          VALUES (${topic.name}, ${topic.link || ""}, ${sectionId}, ${maxPnTopic + 1}, ${userId})
          RETURNING id
        `
        topicId = insertTopicRes[0].id
        importedTopicsCount++
      }

      const maxPnWordRes = await sql`
        SELECT MAX(pn) AS maxPn FROM words WHERE topic_id = ${topicId}
      `
      let pn = maxPnWordRes[0].maxPn || 0

      for (const { word, group_key, type, translation, img } of topic.words) {
        // Дублікат: збіг за всіма заповненими полями (слово і/або переклад) у цій темі
        const wordExistRes = await sql`
          SELECT id FROM words
          WHERE topic_id = ${topicId}
          ${word ? sql`AND word = ${word}` : sql``}
          ${translation ? sql`AND translation = ${translation}` : sql``}
        `
        if (wordExistRes.length === 0) {
          pn++
          await sql`
            INSERT INTO words (word, group_key, type, translation, img, topic_id, pn, user_id)
            VALUES (${word}, ${group_key}, ${type}, ${translation}, ${img}, ${topicId}, ${pn}, ${userId})
          `
          importedWordsCount++
        } else {
          skippedWordsCount++
        }
      }
    }
  }

  return {
    importedWordsCount,
    skippedWordsCount,
    importedTopicsCount,
    importedSectionsCount,
    skippedTopicsCount,
    skippedSectionsCount,
  }
}

export async function importCSV(fileContent) {
  await requireUser()
  try {
    return parseImportText(fileContent)
  } catch (error) {
    console.error("Помилка в importCSV:", error)
    throw new Error("Серверна помилка імпорту: " + error.message)
  }
}

// Переклад слова з записом у БД (deepl.com): лише власник або адмін
export async function translateWord(id, textToTranslate, fromLanguage, toLanguage, reversTranslate = false) {
  const user = await requireUser()

  const [row] = await sql`SELECT user_id FROM words WHERE id = ${id}`
  if (!row) throw new Error("Слово не знайдено")
  if (!canEdit(user, row.user_id)) throw new Error("Недостатньо прав")

  const cleaned = await core.translateText(textToTranslate, fromLanguage, toLanguage)
  const trimmed = cleaned.replace(/(^-+)|(-+$)/g, "").trim()

  if (reversTranslate) {
    await sql`UPDATE words SET word = ${trimmed} WHERE id = ${id}`
  } else {
    await sql`UPDATE words SET translation = ${trimmed} WHERE id = ${id}`
  }

  return trimmed
}

// Перерахунок pn після переміщення рядків (усі, хто увійшов, як і для правил)
export async function updateWordsPn(words) {
  await requireUser()
  if (!words || words.length === 0) return

  const ids = words.map((w) => w.id)
  const pns = words.map((w) => w.pn)

  await sql`
    UPDATE words AS w
    SET pn = v.pn
    FROM unnest(${ids}::int[], ${pns}::int[]) AS v(id, pn)
    WHERE w.id = v.id
  `
}

// Обгортки для читача на сайті: користувач із сесії
export async function getOrCreateInboxTopic(textTitle) {
  const user = await requireUser()
  return core.getOrCreateInboxTopic(Number(user.id), user.name, textTitle)
}

export async function addWordFromReader(
  selectedText,
  otherText,
  topicId,
  force = false,
  forcedType = null,
  column = "translation",
) {
  const user = await requireUser()
  return core.addWordFromReader(selectedText, otherText, topicId, Number(user.id), force, forcedType, column)
}

export async function getUserWordsSet(column = "translation") {
  const user = await requireUser().catch(() => null)
  if (!user) return []
  return core.getUserWordsSet(Number(user.id), column)
}
