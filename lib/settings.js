"use client"
// lib/settings.js
// Персональні налаштування сайту в localStorage (ключ rwords.settings).
// Поняття: слова = ОРИГІНАЛ (мова fromLang), переклад = ПЕРЕКЛАД (мова toLang).
// Адмінські ліміти тут не зберігаються (див. lib/rateLimit.js, LIMITS).

import { useEffect, useState, useCallback } from "react"

export const SETTINGS_KEY = "rwords.settings"
const PLAYER_KEY = "rwords.player.settings" // старе сховище плеєра: звідти разово підхоплюємо мови
const EVENT = "rwords:settings-changed"

export const DEFAULT_SETTINGS = {
  fromLang: "uk-UA", // мова оригіналу (колонка «Оригінал»)
  toLang: "en-GB", // мова перекладу (колонка «Переклад»)
}

export const LANGUAGES = [
  ["en-US", "Англійська (США)"],
  ["en-GB", "Англійська (Британська)"],
  ["uk-UA", "Українська"],
  ["de-DE", "Німецька"],
  ["fr-FR", "Французька"],
  ["es-ES", "Іспанська"],
  ["it-IT", "Італійська"],
  ["pl-PL", "Польська"],
  ["pt-PT", "Португальська"],
  ["pt-BR", "Португальська (Бразилія)"],
  ["cs-CZ", "Чеська"],
  ["nl-NL", "Голландська (Нідерланди)"],
  ["sv-SE", "Шведська"],
  ["da-DK", "Данська"],
  ["fi-FI", "Фінська"],
  ["nb-NO", "Норвезька"],
]

// "uk-UA" -> "uk" (для DeepL і маршрутів перекладу)
export const baseLang = (code) =>
  String(code || "")
    .split("-")[0]
    .toLowerCase()

// "uk-UA" -> "Українська"
export const langName = (code) => (LANGUAGES.find(([c]) => c === code) || [code, code])[1]

function readRaw(key) {
  try {
    return JSON.parse(localStorage.getItem(key) || "null")
  } catch {
    return null
  }
}

// Читання з підхопленням мов зі старих налаштувань плеєра (лише коли нових ще немає)
export function loadSettings() {
  if (typeof window === "undefined") return { ...DEFAULT_SETTINGS }
  const own = readRaw(SETTINGS_KEY)
  if (own) return { ...DEFAULT_SETTINGS, ...own }
  const player = readRaw(PLAYER_KEY) || {}
  const migrated = {
    fromLang: player.fromLang || DEFAULT_SETTINGS.fromLang,
    toLang: player.toLang || DEFAULT_SETTINGS.toLang,
  }
  return migrated
}

export function saveSettings(patch) {
  const next = { ...loadSettings(), ...patch }
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(next))
  } catch {}
  window.dispatchEvent(new Event(EVENT))
  return next
}

// Хук: усі компоненти бачать зміну одразу (і в інших вкладках)
export function useSettings() {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS)

  useEffect(() => {
    const sync = () => setSettings(loadSettings())
    sync()
    window.addEventListener(EVENT, sync)
    window.addEventListener("storage", sync)
    return () => {
      window.removeEventListener(EVENT, sync)
      window.removeEventListener("storage", sync)
    }
  }, [])

  const update = useCallback((patch) => setSettings(saveSettings(patch)), [])

  return {
    settings,
    update,
    from: baseLang(settings.fromLang), // "uk"
    to: baseLang(settings.toLang), // "en"
  }
}
