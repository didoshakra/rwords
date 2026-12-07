"use client"
// app/components/settings/LangBar.js
// Смуга мов: «⚙ Оригінал: Українська → Переклад: Англійська · Змінити». Тап відкриває /settings.
// Слова = ОРИГІНАЛ, переклад = ПЕРЕКЛАД.
import Link from "next/link"
import { useSettings, langName } from "@/lib/settings"

export default function LangBar({ className = "" }) {
  const { settings } = useSettings()
  return (
    <Link
      href="/settings"
      title="Змінити мови в налаштуваннях"
      className={
        "inline-flex cursor-pointer flex-wrap items-center gap-2 rounded-lg border-2 border-amber-500 bg-amber-100 px-3 py-1.5 text-sm text-gray-900 shadow-sm transition hover:bg-amber-200 hover:shadow " +
        className
      }
    >
      <span className="text-base" aria-hidden>
        ⚙
      </span>
      <span>
        Оригінал: <b>{langName(settings.fromLang)}</b>
      </span>
      <span aria-hidden>→</span>
      <span>
        Переклад: <b>{langName(settings.toLang)}</b>
      </span>
      <span className="rounded bg-amber-500 px-2 py-0.5 text-xs font-semibold text-white">Змінити</span>
    </Link>
  )
}
