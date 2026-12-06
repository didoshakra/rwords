"use client"
// app/components/settings/LangBar.js
// Смуга мов: «Оригінал: Українська → Переклад: Англійська (Британська)». Тап відкриває /settings.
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
        "inline-flex flex-wrap items-center gap-1 rounded-full border border-amber-400 bg-amber-50 px-3 py-1 text-xs text-gray-800 hover:opacity-80 " +
        className
      }
    >
      <span>
        Оригінал: <b>{langName(settings.fromLang)}</b>
      </span>
      <span aria-hidden>→</span>
      <span>
        Переклад: <b>{langName(settings.toLang)}</b>
      </span>
      <span aria-hidden>⚙</span>
    </Link>
  )
}
