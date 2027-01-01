// lib/rateLimit.js
// Обмеження частоти запитів через таблицю rate_limits (працює на Vercel, де пам'ять між запитами не спільна).
// Помилка бази не блокує запит (fail-open).
import { sql } from "@/lib/dbConfig"

// Усі ліміти в одному місці. Пізніше це місце можна підключити до налаштувань (глобальних, адмінських).
export const LIMITS = {
  stt: { limit: 20, windowSec: 60 }, // /api/translator/stt (за IP)
  translate: { limit: 60, windowSec: 60 }, // /api/translator/translate (за IP)
  extAdd: { limit: 60, windowSec: 60 }, // розширення: додати слово (за користувачем)
  extTranslate: { limit: 120, windowSec: 60 }, // розширення: переклад (за користувачем)
  login: { limit: 10, windowSec: 600 }, // вхід за паролем (за email і за IP)
  register: { limit: 5, windowSec: 3600 }, // реєстрація (за IP)
}

async function checkRateLimit(key, limit, windowSec) {
  try {
    const [row] = await sql`
      INSERT INTO rate_limits (key, window_start, count)
      VALUES (${key}, NOW(), 1)
      ON CONFLICT (key) DO UPDATE SET
        window_start = CASE
          WHEN rate_limits.window_start < NOW() - (${windowSec}::int * interval '1 second') THEN NOW()
          ELSE rate_limits.window_start END,
        count = CASE
          WHEN rate_limits.window_start < NOW() - (${windowSec}::int * interval '1 second') THEN 1
          ELSE rate_limits.count + 1 END
      RETURNING count
    `
    return row.count <= limit
  } catch (err) {
    console.error("rateLimit error:", err)
    return true
  }
}

// true = запит дозволено, false = ліміт вичерпано. name: ключ з LIMITS, id: IP або id користувача
export async function allow(name, id) {
  const cfg = LIMITS[name]
  if (!cfg) return true
  return checkRateLimit(`${name}:${id}`, cfg.limit, cfg.windowSec)
}

// IP клієнта із заголовків проксі
export function getClientIp(request) {
  const xff = request.headers.get("x-forwarded-for") || ""
  return xff.split(",")[0].trim() || request.headers.get("x-real-ip") || "unknown"
}
