// app/api/extension/login/route.js — розширення шле сюди email+пароль, отримує токен у відповідь:
//(підтягує мови разом з токеном):
import { NextResponse } from "next/server"
import bcryptjs from "bcryptjs"
import { sql } from "@/lib/dbConfig"
import { createTokenForUser } from "@/lib/apiToken"
import { getUserSettings } from "@/lib/userSettings"
import { allow, getClientIp } from "@/lib/rateLimit"

export async function POST(request) {
  try {
    const { email, password } = await request.json()

    if (!email || !password) {
      return NextResponse.json({ error: "Введіть email і пароль" }, { status: 400 })
    }

    const ipOk = await allow("login", `ip:${getClientIp(request)}`)
    if (!ipOk || !(await allow("login", `email:${String(email).trim().toLowerCase()}`))) {
      return NextResponse.json({ error: "Забагато спроб, зачекайте 10 хвилин" }, { status: 429 })
    }

    const [user] = await sql`SELECT * FROM users WHERE email = ${email}`

    // Одне повідомлення для всіх випадків, щоб не розкривати, які email зареєстровані
    const BAD_LOGIN = { error: "Невірний email або пароль" }

        if (!user || !user.password_hash) {
      return NextResponse.json(BAD_LOGIN, { status: 401 })
    }

    const valid = await bcryptjs.compare(password, user.password_hash)
    if (!valid) {
      return NextResponse.json(BAD_LOGIN, { status: 401 })
    }

    // Вимкнений акаунт не отримує токен (те саме загальне повідомлення)
    if (user.is_active === false) {
      return NextResponse.json(BAD_LOGIN, { status: 401 })
    }

    const token = await createTokenForUser(user.id, "Browser Extension")
    const settings = await getUserSettings(user.id)

    return NextResponse.json({
      token,
      user: { id: user.id, name: user.name, email: user.email },
      settings: { fromLang: settings.from_lang, toLang: settings.to_lang },
    })
  } catch (err) {
    console.error("Extension login error:", err)
    return NextResponse.json({ error: "Помилка сервера" }, { status: 500 })
  }
}
