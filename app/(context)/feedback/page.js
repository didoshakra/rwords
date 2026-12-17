// app/feedback/page.js
"use client"

import React, { useEffect, useState, useTransition } from "react"
import { getFeedback, createFeedback } from "@/app/actions/feedbackActions"
import { useSession } from "next-auth/react"

export default function FeedbackPage() {
  const { data: session } = useSession()
  const user = session?.user

  const [items, setItems] = useState([])
  const [message, setMessage] = useState("")
  const [isPending, startTransition] = useTransition()

  const [type, setType] = useState("Пропозиція")
  const [title, setTitle] = useState("")
  const [content, setContent] = useState("")

  const loadFeedback = () => {
    getFeedback()
      .then(setItems)
      .catch((err) => setMessage("Помилка при завантаженні: " + err.message))
  }

  useEffect(() => {
    loadFeedback()
  }, [])

  const handleSubmit = (e) => {
    e.preventDefault()

    if (!title.trim() || !content.trim()) {
      setMessage("Заповніть тему та опис")
      return
    }

    setMessage("")

    startTransition(async () => {
      try {
        await createFeedback(user?.id || null, type, title, content)
        setMessage("Відгук надіслано!")
        setTitle("")
        setContent("")
        loadFeedback()
      } catch (err) {
        setMessage("Помилка: " + err.message)
      }
    })
  }

  const inputClass = `
    w-full rounded-xl border border-fBor dark:border-fBorD
    bg-fBg dark:bg-fBgD text-fOn dark:text-fOnD
    placeholder:text-pOn dark:placeholder:text-pOnD
    px-4 py-3 outline-none
    focus:border-fBorFocus dark:focus:border-fBorFocusD
    transition-colors
  `

  const typeStyle = {
    Пропозиція: "text-levelHover",
    Помилка: "text-errorMsg dark:text-errorMsgD",
    Інше: "text-infoMsg dark:text-infoMsgD",
  }

  return (
    <main
      className="min-h-screen bg-pBg dark:bg-pBgD
      text-pOn dark:text-pOnD"
    >
      <div className="max-w-3xl mx-auto px-4 py-8 sm:px-6 sm:py-10">
        {/* Заголовок */}
        <div className="mb-8">
          <h1
            className="text-3xl sm:text-4xl font-bold
            text-h1On dark:text-h1OnD"
          >
            Зворотний зв’язок
          </h1>
          <p className="mt-2 text-sm opacity-70">
            Допоможіть зробити RWords кращим. Буду радий вашим пропозиціям та зауваженням.
          </p>
        </div>

        {/* Форма */}
        {user ? (
          <section
            className="mb-10 rounded-2xl border
            border-kBor dark:border-kBor
            bg-kBg dark:bg-pBgD p-4 sm:p-6"
          >
            <h2 className="text-xl font-semibold mb-5">Написати відгук</h2>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Тип повідомлення</label>
                <select value={type} onChange={(e) => setType(e.target.value)} className={inputClass}>
                  <option>Пропозиція</option>
                  <option>Помилка</option>
                  <option>Інше</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Тема</label>
                <input
                  type="text"
                  placeholder="Коротко про що йдеться"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Опис</label>
                <textarea
                  placeholder="Опишіть свою пропозицію або проблему..."
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className={`${inputClass} resize-y`}
                  rows={5}
                  required
                />
              </div>

              <button
                type="submit"
                disabled={isPending}
                className="self-start rounded-xl px-6 py-3
                  bg-bt1Bg dark:bg-bt1BgD
                  text-bt1On dark:text-bt1OnD
                  font-medium hover:opacity-80
                  disabled:opacity-50 transition"
              >
                {isPending ? "Надсилаємо..." : "Надіслати відгук"}
              </button>
            </form>
          </section>
        ) : (
          <div
            className="mb-10 rounded-2xl border
            border-kBor dark:border-kBor
            bg-kBg dark:bg-pBgD p-5"
          >
            <p className="font-medium">Щоб залишити відгук, увійдіть у свій акаунт.</p>
          </div>
        )}

        {/* Повідомлення */}
        {message && (
          <div
            className="mb-6 rounded-xl border
            border-kBor dark:border-kBor
            bg-kBg dark:bg-pBgD px-4 py-3 text-sm"
          >
            {message}
          </div>
        )}

        {/* Список відгуків */}
        <section>
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-xl font-semibold">Відгуки користувачів</h2>
            <span className="text-sm opacity-60">{items.length}</span>
          </div>

          {items.length === 0 && (
            <div
              className="rounded-2xl border
              border-kBor dark:border-kBor
              bg-kBg dark:bg-pBgD p-6 text-center"
            >
              <p className="font-medium">Поки що немає відгуків</p>
              <p className="mt-2 text-sm opacity-60">Будьте першим, хто поділиться своєю думкою.</p>
            </div>
          )}

          <ul className="space-y-3">
            {items.map((fb) => (
              <li
                key={fb.id}
                className="rounded-2xl border
                  border-kBor dark:border-kBor
                  bg-kBg dark:bg-pBgD p-4 sm:p-5"
              >
                <div
                  className="flex flex-wrap items-center
                  justify-between gap-2 mb-3"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    {fb.user_name && <span className="text-sm font-semibold">{fb.user_name}</span>}

                    <span
                      className={`text-xs font-semibold
                      ${typeStyle[fb.type] || "opacity-70"}`}
                    >
                      {fb.type}
                    </span>
                  </div>

                  <time className="text-xs opacity-50">{new Date(fb.created_at).toLocaleString()}</time>
                </div>

                <h3
                  className="font-semibold text-base mb-2
                  text-hOn dark:text-hOnD break-words"
                >
                  {fb.title}
                </h3>

                <p
                  className="text-sm leading-relaxed whitespace-pre-wrap
                  break-words opacity-90"
                >
                  {fb.message}
                </p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  )
}
