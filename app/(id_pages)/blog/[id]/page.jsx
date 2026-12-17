// app/blog/[id]/page.jsx
"use client"

import { useEffect, useState, useTransition } from "react"
import { useParams } from "next/navigation"
import { getPost, addComment, updateComment, deleteComment } from "@/app/actions/blogActions"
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
          border-kBor dark:border-kBor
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

export default function BlogPostPage() {
  const { data: session } = useSession()
  const user = session?.user
  const { id } = useParams()

  const [post, setPost] = useState(null)
  const [comments, setComments] = useState([])
  const [content, setContent] = useState("")
  const [isPending, startTransition] = useTransition()
  const [message, setMessage] = useState("")

  const [editModal, setEditModal] = useState(null)
  const [editContent, setEditContent] = useState("")

  // Завантаження поста та коментарів
  const loadPost = async () => {
    const result = await getPost(id)
    setPost(result.post)
    setComments(result.comments)
  }

  useEffect(() => {
    loadPost().catch((err) => setMessage("Помилка завантаження: " + err.message))
  }, [id])

  // Додавання коментаря
  const handleSubmit = (e) => {
    e.preventDefault()

    if (!content.trim()) return

    if (!user) {
      setMessage("Щоб додати коментар, увійдіть у свій акаунт.")
      return
    }

    setMessage("")

    startTransition(async () => {
      try {
        await addComment(id, user.id, content)
        setContent("")
        await loadPost()
        setMessage("Коментар додано!")
      } catch (err) {
        setMessage("Помилка: " + err.message)
      }
    })
  }

  // Редагування коментаря
  const openEditModal = (comment) => {
    setEditModal({ id: comment.id })
    setEditContent(comment.content)
  }

  const closeEditModal = () => {
    setEditModal(null)
    setEditContent("")
  }

  const handleEditComment = (e) => {
    e.preventDefault()

    if (!editContent.trim()) return

    setMessage("")

    startTransition(async () => {
      try {
        await updateComment(editModal.id, editContent)
        closeEditModal()
        await loadPost()
        setMessage("Коментар оновлено!")
      } catch (err) {
        setMessage("Помилка: " + err.message)
      }
    })
  }

  // Видалення коментаря
  const handleDeleteComment = (commentId) => {
    if (!confirm("Видалити цей коментар?")) return

    startTransition(async () => {
      try {
        await deleteComment(commentId)
        await loadPost()
        setMessage("Коментар видалено!")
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

  if (!post) {
    return (
      <main
        className="min-h-screen bg-pBg dark:bg-pBgD
        text-pOn dark:text-pOnD p-6"
      >
        <div className="max-w-3xl mx-auto py-10 text-center opacity-70">Завантаження...</div>
      </main>
    )
  }

  return (
    <main
      className="min-h-screen bg-pBg dark:bg-pBgD
      text-pOn dark:text-pOnD"
    >
      <div className="max-w-3xl mx-auto px-4 py-8 sm:px-6 sm:py-10">
        {/* Пост */}
        <article className="mb-10">
          <h1
            className="text-2xl sm:text-3xl font-bold
            text-pOn dark:text-pOnD mb-3 break-words"
          >
            {post.title}
          </h1>

          <p className="text-sm opacity-60 mb-6">Автор: {post.user_name || "Невідомо"}</p>

          <div
            className="rounded-2xl border
            border-kBor dark:border-kBor
            bg-kBg dark:bg-pBgD
            p-4 sm:p-6"
          >
            <div
              className="whitespace-pre-wrap break-words
              leading-relaxed text-base"
            >
              {post.content}
            </div>
          </div>
        </article>

        {/* Коментарі */}
        <section>
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-xl font-semibold text-pOn dark:text-pOnD">Коментарі</h2>
            <span className="text-sm opacity-60">{comments.length}</span>
          </div>

          {comments.length === 0 && (
            <div
              className="rounded-2xl border
              border-kBor dark:border-kBor
              bg-kBg dark:bg-pBgD p-5 text-center"
            >
              <p className="font-medium">Поки що немає коментарів</p>
              <p className="mt-2 text-sm opacity-60">Будьте першим, хто залишить коментар.</p>
            </div>
          )}

          <ul className="space-y-3 mb-8">
            {comments.map((comment) => {
              const canEdit = user && (user.id === comment.user_id || user.role === "admin")

              return (
                <li
                  key={comment.id}
                  className="rounded-2xl border
                    border-kBor dark:border-kBor
                    bg-kBg dark:bg-pBgD p-4 sm:p-5"
                >
                  <p
                    className="whitespace-pre-wrap break-words
                    leading-relaxed mb-3"
                  >
                    {comment.content}
                  </p>

                  <div
                    className="flex flex-wrap items-center
                    justify-between gap-2"
                  >
                    <p className="text-xs opacity-60">
                      {comment.user_name || "Гість"}
                      {" · "}
                      {new Date(comment.created_at).toLocaleString("uk-UA")}
                    </p>

                    {canEdit && (
                      <div className="flex gap-3">
                        <button
                          className="text-sm text-linkOn dark:text-linkOnD
                            hover:underline"
                          onClick={() => openEditModal(comment)}
                          type="button"
                        >
                          Редагувати
                        </button>

                        <button
                          className="text-sm text-errorMsg dark:text-errorMsgD
                            hover:underline"
                          onClick={() => handleDeleteComment(comment.id)}
                          type="button"
                        >
                          Видалити
                        </button>
                      </div>
                    )}
                  </div>
                </li>
              )
            })}
          </ul>

          {/* Форма коментаря */}
          <div
            className="rounded-2xl border
            border-kBor dark:border-kBor
            bg-kBg dark:bg-pBgD p-4 sm:p-6"
          >
            <h3 className="font-semibold text-lg mb-4">Залишити коментар</h3>

            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Напишіть свій коментар..."
                className={`${inputClass} resize-y`}
                rows={4}
                disabled={!user || isPending}
              />

              <button
                type="submit"
                disabled={isPending || !user}
                className="self-start rounded-xl px-5 py-3
                  bg-bt1Bg dark:bg-bt1BgD
                  text-bt1On dark:text-bt1OnD
                  font-medium hover:opacity-80
                  disabled:opacity-50 transition"
              >
                {isPending ? "Надсилаємо..." : "Додати коментар"}
              </button>
            </form>

            {!user && <p className="mt-3 text-sm opacity-70">Щоб залишити коментар, увійдіть у свій акаунт.</p>}
          </div>

          {message && (
            <div
              className="mt-4 rounded-xl border
              border-kBor dark:border-kBor
              bg-kBg dark:bg-pBgD px-4 py-3 text-sm"
            >
              {message}
            </div>
          )}
        </section>
      </div>

      {/* Модальне вікно редагування */}
      <Modal open={!!editModal} onClose={closeEditModal}>
        <h2 className="text-xl font-bold mb-5 pr-7 text-pOn dark:text-pOnD">Редагувати коментар</h2>

        <form onSubmit={handleEditComment} className="flex flex-col gap-4">
          <textarea
            value={editContent}
            onChange={(e) => setEditContent(e.target.value)}
            className={`${inputClass} resize-y`}
            rows={4}
            required
          />

          <div className="flex flex-col-reverse sm:flex-row gap-3">
            <button
              type="button"
              onClick={closeEditModal}
              className="flex-1 rounded-xl border
                border-kBor dark:border-kBor
                bg-k1Bg dark:bg-pBgD
                text-k1On dark:text-pOnD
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
              {isPending ? "Оновлюємо..." : "Зберегти"}
            </button>
          </div>
        </form>
      </Modal>
    </main>
  )
}
