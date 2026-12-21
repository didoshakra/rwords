// app/api/extension/translate/route.js
import { NextResponse } from "next/server"
import { getUserFromToken, getBearerToken } from "@/lib/apiToken"
import { translateText, translateTexts } from "@/lib/wordsCore"
import { allow } from "@/lib/rateLimit"

export async function POST(request) {
  try {
    const token = getBearerToken(request)
    const auth = await getUserFromToken(token)

    if (!auth) {
      return NextResponse.json({ error: "Невалідний або відсутній токен" }, { status: 401 })
    }

    if (!(await allow("extTranslate", auth.userId))) {
      return NextResponse.json({ error: "Забагато запитів, спробуйте за хвилину" }, { status: 429 })
    }

    const { text, texts, context = "", fromLanguage, toLanguage } = await request.json()

    if (!fromLanguage || !toLanguage) {
      return NextResponse.json({ error: "Потрібні fromLanguage і toLanguage" }, { status: 400 })
    }

    // Новий режим: пакетний контекстний переклад
    if (Array.isArray(texts)) {
      if (!texts.length || texts.length > 20 || texts.some((item) => typeof item !== "string" || !item.trim())) {
        return NextResponse.json({ error: "Некоректний масив текстів" }, { status: 400 })
      }

      const totalLength = texts.join("").length + (typeof context === "string" ? context.length : 0)

      if (totalLength > 30000) {
        return NextResponse.json({ error: "Занадто великий обсяг тексту" }, { status: 413 })
      }

      if (typeof context !== "string") {
        return NextResponse.json({ error: "Некоректний контекст" }, { status: 400 })
      }

      const translations = await translateTexts(texts, fromLanguage, toLanguage, context)

      return NextResponse.json({ translations })
    }

    // Старий режим: переклад одного тексту
    if (!text || typeof text !== "string") {
      return NextResponse.json({ error: "Потрібен text або texts" }, { status: 400 })
    }

    const translation = await translateText(text, fromLanguage, toLanguage)

    return NextResponse.json({ translation })
  } catch (err) {
    console.error("Extension translate error:", err)

    return NextResponse.json({ error: "Помилка перекладу" }, { status: 500 })
  }
}
