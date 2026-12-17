//blog/BlogPage.jsx
"use client"

import React, { useEffect, useState, useTransition } from "react"
import { getPosts, createPost, deletePost, updatePost } from "@/app/actions/blogActions"
import Link from "next/link"
import { useSession } from "next-auth/react"


function Modal({ open, onClose, children }) {
  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center
        bg-black/40 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg rounded-2xl border
          border-kBor dark:border-kBorD
          bg-pBg dark:bg-pBgD p-5 sm:p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute right-4 top-3 text-2xl
            text-pOn dark:text-pOnD opacity-60 hover:opacity-100"
          aria-label="Закрити"
          type="button"
        >
          ×
        </button>
        {children}
      </div>
    </div>
  )
}

export default function BlogPage() {
  const { data: session } = useSession()
  const user = session?.user

  const [posts, setPosts] = useState([])
  const [message, setMessage] = useState("")
  const [isPending, startTransition] = useTransition()
  const [modal, setModal] = useState(null)

  const [title, setTitle] = useState("")
  const [content, setContent] = useState("")

  const loadPosts = () => {
    getPosts()
      .then(setPosts)
      .catch((err) => setMessage("Помилка при завантаженні постів: " + err.message))
  }

  useEffect(() => {
    loadPosts()
  }, [])

  const openAddModal = () => {
    setTitle("")
    setContent("")
    setMessage("")
    setModal("add")
  }

  const openEditModal = (post) => {
    setTitle(post.title)
    setContent(post.content)
    setMessage("")
    setModal({ type: "edit", post })
  }

  const closeModal = () => {
    setModal(null)
    setTitle("")
    setContent("")
    setMessage("")
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    if (!title.trim() || !content.trim()) {
      setMessage("Заповніть заголовок та текст посту")
      return
    }

    setMessage("")

    startTransition(async () => {
      try {
        if (modal?.type === "edit") {
          await updatePost(modal.post.id, title, content)
          setMessage("Пост оновлено!")
        } else {
          await createPost(user.id, title, content)
          setMessage("Пост успішно додано!")
        }

        closeModal()
        loadPosts()
      } catch (err) {
        setMessage("Помилка: " + err.message)
      }
    })
  }

  const handleDelete = (id) => {
    if (!confirm("Ви впевнені, що хочете видалити цей пост?")) return

    startTransition(async () => {
      try {
        await deletePost(id)
        setMessage("Пост видалено!")
        loadPosts()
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

  const isModalOpen = modal === "add" || (modal && modal.type === "edit")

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
            Блог
          </h1>
          <p className="mt-2 text-sm opacity-70">Новини, думки та корисні матеріали</p>
        </div>

        {/* Панель постів */}
        <div className="flex items-center justify-between gap-3 mb-5">
          <h2 className="text-lg font-semibold">
            Публікації
            <span className="ml-2 text-sm font-normal opacity-60">({posts.length})</span>
          </h2>

          {user && (
            <button
              onClick={openAddModal}
              className="shrink-0 rounded-xl px-4 py-2.5
                bg-bt1Bg dark:bg-bt1BgD
                text-bt1On dark:text-bt1OnD
                font-medium text-sm
                hover:opacity-80 transition"
            >
              + Додати пост
            </button>
          )}
        </div>

        {/* Повідомлення */}
        {message && (
          <div
            className="mb-5 rounded-xl px-4 py-3
            bg-kBg dark:bg-pBgD
            border border-kBor dark:border-kBor
            text-sm"
          >
            {message}
          </div>
        )}

        {/* Порожній список */}
        {posts.length === 0 && (
          <div
            className="rounded-2xl border border-kBor dark:border-kBor
            bg-kBg dark:bg-pBgD p-8 text-center"
          >
            <p className="font-medium">Поки що немає публікацій</p>
            <p className="mt-2 text-sm opacity-60">Тут з'являтимуться нові записи блогу.</p>
          </div>
        )}

        {/* Список постів */}
        <ul className="space-y-3">
          {posts.map((post) => (
            <li
              key={post.id}
              className="rounded-2xl border border-kBor dark:border-kBor
                bg-kBg dark:bg-pBgD
                p-4 sm:p-5
                hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between gap-3">
                <Link href={`/blog/${post.id}`} className="min-w-0 flex-1 group">
                  <h3
                    className="font-semibold text-lg
                    text-hOn dark:text-hOnD
                    group-hover:text-hOnHov dark:group-hover:text-hOnHovD
                    transition-colors break-words"
                  >
                    {post.title}
                  </h3>
                  <p className="mt-2 text-xs opacity-50">Переглянути публікацію →</p>
                </Link>

                {user && (user.id === post.user_id || user.role === "admin") && (
                  <div className="flex shrink-0 items-center gap-3">
                    <button
                      onClick={() => openEditModal(post)}
                      className="text-sm text-linkOn dark:text-linkOnD
                        hover:underline"
                      type="button"
                    >
                      Редагувати
                    </button>

                    <button
                      onClick={() => handleDelete(post.id)}
                      className="text-sm text-errorMsg dark:text-errorMsgD
                        hover:underline"
                      type="button"
                    >
                      Видалити
                    </button>
                  </div>
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>

      {/* Модальне вікно */}
      <Modal open={isModalOpen} onClose={closeModal}>
        <h2
          className="text-xl sm:text-2xl font-bold
          text-h2On dark:text-h2OnD mb-5 pr-7"
        >
          {modal?.type === "edit" ? "Редагувати пост" : "Новий пост"}
        </h2>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="block text-sm font-medium mb-2">Заголовок</label>
            <input
              type="text"
              placeholder="Введіть заголовок"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={inputClass}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Текст публікації</label>
            <textarea
              placeholder="Напишіть текст..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className={`${inputClass} resize-y`}
              rows={7}
              required
            />
          </div>

          <div className="flex flex-col-reverse sm:flex-row gap-3 pt-2">
            <button
              type="button"
              onClick={closeModal}
              className="flex-1 rounded-xl border border-kBor dark:border-kBor
                bg-k1Bg dark:bg-k1Bg
                text-k1On dark:text-k1On
                px-4 py-3 font-medium hover:opacity-80 transition"
            >
              Відмінити
            </button>

            <button
              type="submit"
              disabled={isPending}
              className="flex-1 rounded-xl
                bg-bt1Bg dark:bg-bt1BgD
                text-bt1On dark:text-bt1OnD
                px-4 py-3 font-medium
                hover:opacity-80 disabled:opacity-50 transition"
            >
              {isPending ? "Зберігаємо..." : modal?.type === "edit" ? "Зберегти зміни" : "Опублікувати"}
            </button>
          </div>
        </form>
      </Modal>
    </main>
  )
}
