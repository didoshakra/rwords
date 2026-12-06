// app/api/translator/translate/route.js
// Приймає { text, from, to }, повертає { translation }
// Маршрут відкритий (його викликає застосунок без сесії), тому обмежуємо вхідні дані.
import { NextResponse } from "next/server"
import { translateText } from "@/lib/wordsCore"
import { allow, getClientIp } from "@/lib/rateLimit"

const MAX_TEXT_LENGTH = 1000
const LANG_RE = /^[A-Za-z]{2,3}(-[A-Za-z]{2,4})?$/
const LIMIT_TRANSLATE = 60 //Ліміт: 60 запитів на хвилину з одного IP. Читач під час озвучки підвантажує переклади по кілька речень, тож цього має вистачати. Якщо упреться, збільш.

// Прибирає регіон з мовного коду і робить верхній регістр:
// 'en-GB' → 'EN', 'uk-UA' → 'UK'
const baseLang = (code) => code.split("-")[0].toUpperCase()

export async function POST(request) {
  if (!(await allow("translate", getClientIp(request)))) {
    return NextResponse.json({ error: "Забагато запитів, спробуйте за хвилину" }, { status: 429 })
  }
  try {
    const { text, from, to } = await request.json()

    if (typeof text !== "string" || typeof from !== "string" || typeof to !== "string" || !text.trim()) {
      return NextResponse.json({ error: "Потрібні text, from, to" }, { status: 400 })
    }
    if (text.length > MAX_TEXT_LENGTH) {
      return NextResponse.json({ error: `Текст задовгий (максимум ${MAX_TEXT_LENGTH} символів)` }, { status: 400 })
    }
    if (!LANG_RE.test(from) || !LANG_RE.test(to)) {
      return NextResponse.json({ error: "Невірний код мови" }, { status: 400 })
    }

    const translation = await translateText(text, baseLang(from), baseLang(to))

    return NextResponse.json({ translation })
  } catch (err) {
    console.error("translator/translate error:", err)
    return NextResponse.json({ error: err.message || "Помилка перекладу" }, { status: 500 })
  }
}
