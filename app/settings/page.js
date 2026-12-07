"use client"
// app/settings/page.js
// Налаштування сайту (персональні, зберігаються в localStorage цього браузера).
import { useState, useEffect } from "react"
import Link from "next/link"
import { useSettings, LANGUAGES, DEFAULT_SETTINGS } from "@/lib/settings"

const field =
  "w-full rounded border border-gray-400 bg-white p-2 text-gray-900 dark:border-gray-500 dark:bg-gray-800 dark:text-gray-100"

export default function SettingsPage() {
  const { settings, update } = useSettings()
  const [fromLang, setFromLang] = useState(settings.fromLang)
  const [toLang, setToLang] = useState(settings.toLang)
  const [saved, setSaved] = useState(false)

  // Підтягуємо значення, коли хук прочитав localStorage
  useEffect(() => {
    setFromLang(settings.fromLang)
    setToLang(settings.toLang)
  }, [settings.fromLang, settings.toLang])

  const save = () => {
    update({ fromLang, toLang })
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const reset = () => {
    setFromLang(DEFAULT_SETTINGS.fromLang)
    setToLang(DEFAULT_SETTINGS.toLang)
  }

  return (
    <main className="mx-auto max-w-xl p-6 text-pOn dark:text-pOnD">
      <h1 className="mb-2 text-center text-2xl font-bold text-h1On">Налаштування</h1>
      <p className="mb-6 text-center text-sm opacity-80">
        Зберігаються в цьому браузері. Слова це <b>оригінал</b>, переклад це <b>переклад</b>.
      </p>

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold text-h1On">Мови</h2>
        <label className="flex flex-col gap-1 text-sm">
          Мова оригіналу (колонка «Оригінал»)
          <select className={field} value={fromLang} onChange={(e) => setFromLang(e.target.value)}>
            {LANGUAGES.map(([code, name]) => (
              <option key={code} value={code}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Мова перекладу (колонка «Переклад»)
          <select className={field} value={toLang} onChange={(e) => setToLang(e.target.value)}>
            {LANGUAGES.map(([code, name]) => (
              <option key={code} value={code}>
                {name}
              </option>
            ))}
          </select>
        </label>
        {fromLang === toLang && <p className="text-xs text-red-600">Мови збігаються: переклад не матиме сенсу.</p>}
        <p className="text-xs opacity-70">
          Ці мови використовують сторінка слів (переклад), імпорт тексту, читач і плеєр. Паузи, швидкість і голоси
          налаштовуються в самому плеєрі (⚙).
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={save}
            disabled={fromLang === toLang}
            className="min-h-[44px] rounded-full bg-btBg px-5 font-medium text-white hover:opacity-70 disabled:opacity-40"
          >
            Зберегти
          </button>
          <button type="button" onClick={reset} className="text-sm underline">
            Скинути до типових
          </button>
          {saved && <span className="text-sm text-emerald-600">✓ Збережено</span>}
        </div>
      </section>

      <section className="mt-10">
        <h2 className="mb-2 text-lg font-semibold text-h1On">Ліміти запитів (для адміністратора)</h2>
        <p className="mb-2 text-sm opacity-80">
          Значення задаються в коді, у <code>lib/rateLimit.js</code> (об'єкт <code>LIMITS</code>). Лічильники лежать у
          таблиці <code>rate_limits</code> у Neon.
        </p>
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-gray-400">
              <th className="py-1 pr-3">Ключ</th>
              <th className="py-1 pr-3">Де діє</th>
              <th className="py-1 pr-3">Ліміт</th>
              <th className="py-1">Рахується за</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-gray-200">
              <td className="py-1 pr-3 font-mono">translate</td>
              <td className="py-1 pr-3">/api/translator/translate (читач, перекладач застосунку)</td>
              <td className="py-1 pr-3">60 / хв</td>
              <td className="py-1">IP</td>
            </tr>
            <tr className="border-b border-gray-200">
              <td className="py-1 pr-3 font-mono">extAdd</td>
              <td className="py-1 pr-3">Розширення: додати слово</td>
              <td className="py-1 pr-3">60 / хв</td>
              <td className="py-1">користувач</td>
            </tr>
            <tr>
              <td className="py-1 pr-3 font-mono">extTranslate</td>
              <td className="py-1 pr-3">Розширення: переклад</td>
              <td className="py-1 pr-3">120 / хв</td>
              <td className="py-1">користувач</td>
            </tr>
          </tbody>
        </table>
        <p className="mt-2 text-xs opacity-70">
          Переклад слів на сторінці «Слова» поки без ліміту (користується лише власник).
        </p>
      </section>

      <p className="mt-8 text-center text-sm">
        <Link href="/help/about" className="text-blue-600 underline">
          «Довідки по сайту»
        </Link>
      </p>
    </main>
  )
}
