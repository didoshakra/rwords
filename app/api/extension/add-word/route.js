//app / api / extension / add - word / route.js
import { NextResponse } from "next/server"
import { getUserFromToken, getBearerToken } from "@/lib/apiToken"
import { getOrCreateInboxTopic, addWordFromReader } from "@/lib/wordsCore"
import { allow } from "@/lib/rateLimit"
import { sql } from "@/lib/dbConfig"

export async function POST(request) {
  try {
    const token = getBearerToken(request)
    const auth = await getUserFromToken(token)

    if (!auth) {
      return NextResponse.json({ error: "Невалідний або відсутній токен" }, { status: 401 })
    }

    if (!(await allow("extAdd", auth.userId))) {
      return NextResponse.json({ error: "Забагато запитів, спробуйте за хвилину" }, { status: 429 })
    }
    const { word, translation, pageTitle, force, sentences, link } = await request.json()

    // Пакетний імпорт речень із відео
    if (Array.isArray(sentences)) {
      const valid =
        sentences.length > 0 &&
        sentences.length <= 20 &&
        sentences.every((s) => s?.word?.trim?.() && s?.translation?.trim?.())
      if (!valid) return NextResponse.json({ error: "Некоректний список речень" }, { status: 400 })

      const title = pageTitle?.trim() || "Без назви"
      const { topicId } = await getOrCreateInboxTopic(auth.userId, auth.userName, title, "youtube")
      // Записуємо лише посилання YouTube і лише в порожнє поле
      if (typeof link === "string" && link.startsWith("https://www.youtube.com/watch?v=")) {
        await sql`
          UPDATE topics SET link = ${link}
          WHERE id = ${topicId} AND (link IS NULL OR link = '')
        `
      }

      let added = 0
      let duplicates = 0
      for (const s of sentences) {
        // Дубль лише тоді, коли речення вже є в темі цього відео
        const [exists] = await sql`
          SELECT 1 FROM words
          WHERE topic_id = ${topicId}
            AND LOWER(translation) = ${s.word.trim().toLowerCase()}
          LIMIT 1
        `
        if (exists) {
          duplicates++
          continue
        }
        // force = true: пропускаємо перевірку по всіх словах
        await addWordFromReader(s.word, s.translation, topicId, auth.userId, true, "sentence")
        added++
      }
      return NextResponse.json({ added, duplicates })
    }

    if (!word || !translation) {
      return NextResponse.json({ error: "Потрібні word і translation" }, { status: 400 })
    }

    const topicTitle = pageTitle?.trim() || "Без назви"

    // Речення: від 5 слів і закінчується на . ! ? … (можливо з лапкою). Решту вважаємо словом чи фразою.
    const raw = word.trim()
    const wordCount = raw.split(/\s+/).length
    const looksLikeSentence = wordCount >= 5 && /[.!?…]["'”’)\]]*$/.test(raw)

    // Для слів і фраз прибираємо пунктуацію по краях ("word," → "word"); для речень лишаємо як є
    const foreign = looksLikeSentence ? raw : raw.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "")
    if (!foreign) {
      return NextResponse.json({ error: "Потрібні word і translation" }, { status: 400 })
    }

    // getOrCreateInboxTopic повертає { topicId, sectionName, topicName }
    const { topicId } = await getOrCreateInboxTopic(auth.userId, auth.userName, topicTitle, "site")

    // addWordFromReader(foreignText, nativeTranslation, topicId, userId, force)
    // тобто: word = іноземне слово (з виділення на сторінці), translation = переклад рідною
    const result = await addWordFromReader(
      foreign,
      translation,
      topicId,
      auth.userId,
      force,
      looksLikeSentence ? "sentence" : null,
    )

    return NextResponse.json(result)
  } catch (err) {
    console.error("Extension add-word error:", err)
    return NextResponse.json({ error: "Помилка сервера" }, { status: 500 })
  }
}
