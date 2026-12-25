// app/download/page.js — Завантаження застосунку RWords
"use client"

import { useState, useRef } from "react"
import { incrementAppDownloads } from "@/app/actions/statsActions"
import { useSession } from "next-auth/react"
import Image from "next/image"

export default function DownloadButton() {
  const { data: session } = useSession()
  const userId = session?.user?.id
  const [downloading, setDownloading] = useState(false)
  const timerRef = useRef(null)

  const closeOverlay = (handler) => {
    setDownloading(false)
    document.removeEventListener("visibilitychange", handler)
    if (timerRef.current) clearTimeout(timerRef.current)
  }

  const handleClick = (e) => {
    e.preventDefault()
    setDownloading(true)

    window.location.href = "https://github.com/didoshakra/rwords/releases/latest/download/rwords.apk"

    // Коли браузер показав діалог "встановити" — сторінка йде у фон,
    // а коли користувач повертається — прибираємо оверлей
    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        closeOverlay(handleVisibility)
      }
    }
    document.addEventListener("visibilitychange", handleVisibility)

    // Запасний варіант: прибрати через 3 хв якщо нічого не сталось
    timerRef.current = setTimeout(() => closeOverlay(handleVisibility), 2 * 60 * 1000)

    incrementAppDownloads(userId).catch((err) => {
      console.error("Помилка при збільшенні статистики:", err)
    })
  }

  return (
    <main className="flex flex-col text-pOn dark:text-pOnD max-w-3xl items-center mx-auto p-6 bg-pBg dark:bg-pBgD min-h-screen">
      <h1 className="flex flex-col items-center text-lg sm:text-2xl lg:text-3xl font-bold mb-4 gap-2">
        <Image src="/images/home/RW_know_64.png" alt="RWords" width={64} height={64} priority={true} />
      </h1>

      <a
        href="https://github.com/didoshakra/rwords/releases/latest/download/rwords.apk"
        onClick={handleClick}
        className="inline-block mt-5 px-6 py-3 rounded-lg font-medium bg-bt1Bg dark:bg-bt1BgD hover:bg-bt1BgHov text-bt1On dark:text-bt1OnD transition-colors"
        style={{
          marginTop: "20px",
          padding: "12px 24px",
          backgroundColor: "#0070f3",
          color: "#fff",
          border: "none",
          borderRadius: "6px",
          textDecoration: "none",
          fontSize: "16px",
        }}
      >
        ⬇️ Завантажити RWords.apk
      </a>

      <div className="mt-4 p-4 rounded border border-kBor dark:border-hBorderD border-l-4 border-l-levelHover dark:border-l-levelHover text-pOn dark:text-pOnD text-sm sm:text-base">
        <p className="text-h1On dark:text-h1OnD font-semibold">📥 Після завантаження APK:</p>
        <ol className="list-decimal list-inside mt-2 space-y-1">
          <li>🔔 Подивіться у шторці повідомлень та натисніть «Відкрити».</li>
          <li>
            📂 Якщо не бачите повідомлення — знайдіть файл <strong>RWords.apk</strong> у папці «Завантаження».
          </li>
          <li>✅ Підтвердьте дозвіл на встановлення з цього джерела, якщо Android попросить.</li>
          <li>🚀 Насолоджуйтесь використанням застосунку RWords!</li>
        </ol>
        <p className="mt-2 italic text-h2On dark:text-h2OnD">
          Порада: ця інструкція допоможе уникнути плутанини при встановленні з браузера.
        </p>
      </div>

      {/* Оверлей під час завантаження */}
      {downloading && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50">
          <div className="flex flex-col items-center gap-4 max-w-xs mx-4 p-8 rounded-2xl text-center shadow-2xl bg-pBg dark:bg-pBgD text-pOn dark:text-pOnD border border-kBor dark:border-hBorderD">
            <div className="w-12 h-12 rounded-full animate-spin border-4 border-kBor dark:border-hBorderD border-t-levelHover dark:border-t-levelHover" />
            <p className="font-semibold text-base">⬇️ Завантаження RWords...</p>
            <p className="text-sm opacity-70">
              Може тривати до 2 хвилин
              <br />
              Не закривайте сторінку
            </p>
          </div>
        </div>
      )}
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </main>
  )
}
