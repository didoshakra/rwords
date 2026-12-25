// app/notes/page.js
"use client"

import React, { useEffect, useState, useTransition } from "react"
import { useSession } from "next-auth/react"
import { X } from "lucide-react"
import TableView from "@/app/components/tables/TableView"
import {
  getNotesData,
  createNote,
  updateNote,
  deleteNotes,
  createTheme,
  updateTheme,
  deleteThemes,
  deleteSections,
  updateThemesPn,
  updateNotesPn,
  toggleThemeFlag,
  toggleNoteDone,
} from "@/app/actions/notes/noteActions"

const modalSurface = "bg-pBg dark:bg-pBgD text-pOn dark:text-pOnD border border-kBor dark:border-hBorderD"
const inputSurface =
  "bg-fBg dark:bg-fBgD text-fOn dark:text-fOnD border border-fBor dark:border-fBorD focus:border-fBorFocus dark:focus:border-fBorFocusD"
const primaryButton =
  "inline-flex items-center gap-1.5 bg-bt1Bg dark:bg-bt1BgD hover:bg-bt1BgHov text-bt1On dark:text-bt1OnD px-3 py-2 rounded-lg font-medium shadow-sm transition-colors"
const secondaryButton =
  "inline-flex items-center gap-1.5 bg-btBg dark:bg-btBgD hover:bg-btBgHov text-btOn dark:text-btOnD px-3 py-2 rounded-lg font-medium transition-colors"

const todayKey = () => {
  const d = new Date()
  const p = (n) => String(n).padStart(2, "0")
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

function Modal({ open, title, onClose, children }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div
        className={`${modalSurface} rounded-2xl shadow-2xl p-5 w-full max-w-lg max-h-[90vh] overflow-y-auto`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-hOn dark:text-hOnD">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрити"
            className="p-1 rounded hover:bg-hBgHov dark:hover:bg-hBgHovD"
          >
            <X size={19} />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

export default function NotesPage() {
  const { data: session, status } = useSession()
  const user = session?.user

  const [notes, setNotes] = useState([])
  const [themes, setThemes] = useState([])
  const [sections, setSections] = useState([])
  const [message, setMessage] = useState("")
  const [actionsOk, setActionsOk] = useState(false)
  const [isPending, startTransition] = useTransition()

  // Модалка нотатки
  const [noteModal, setNoteModal] = useState(null) // null | {mode: "add"|"edit", id?}
  const [date, setDate] = useState("")
  const [themeChoice, setThemeChoice] = useState("new") // "new" або id теми
  const [newThemeName, setNewThemeName] = useState("")
  const [text, setText] = useState("")

  // Модалка теми
  const [themeModal, setThemeModal] = useState(null) // null | {mode: "add"|"edit", id?}
  const [themeName, setThemeName] = useState("")
  const [themeDate, setThemeDate] = useState("")

  const [formError, setFormError] = useState("")
  const [themeComment, setThemeComment] = useState("")
  const [currentThemeId, setCurrentThemeId] = useState(null)

  const load = async () => {
    try {
      const d = await getNotesData()
      setSections(d.sections)
      setThemes(d.themes)
      setNotes(d.notes)
    } catch (err) {
      setMessage("Помилка: " + err.message)
    }
  }

  const handleToggleDone = async (n) => {
    try {
      await toggleNoteDone(n.id)
      await load()
    } catch (err) {
      setMessage("Помилка: " + err.message)
    }
  }

  const columns = [
    { label: "✓", accessor: "done", type: "done", width: 50, onCellClick: handleToggleDone },
    { label: "Текст нотатки", accessor: "text", type: "text", width: 900 },
  ]

  useEffect(() => {
    if (user?.id) load()
  }, [user?.id])

  const sectionName = (sectionId) => sections.find((s) => s.id === sectionId)?.name || ""
  const themesOfDay = (d) => themes.filter((t) => sectionName(t.section_id) === d && t.origin !== "app")
  const defaultThemeFor = (d) => {
    const list = themesOfDay(d)
    return list.length ? String(list[list.length - 1].id) : "new"
  }

  // ── Нотатки ──
  const openAddNote = () => {
    const own = themes.filter((t) => t.origin !== "app")
    const theme =
      own.find((t) => t.id === currentThemeId) || own.reduce((last, t) => (!last || t.id > last.id ? t : last), null)
    setDate(theme ? sectionName(theme.section_id) : todayKey())
    setThemeChoice(theme ? String(theme.id) : "new")
    setNewThemeName("")
    setText("")
    setFormError("")
    setNoteModal({ mode: "add" })
  }

  const openEditNote = (n) => {
    setText(n.text || "")
    setFormError("")
    setNoteModal({ mode: "edit", id: n.id })
  }

  const closeNoteModal = () => {
    setNoteModal(null)
    setFormError("")
  }

  const submitNote = (e) => {
    e.preventDefault()
    if (!text.trim()) return setFormError("Введіть текст нотатки")
    const isNew = themeChoice === "new"
    if (noteModal.mode === "add" && isNew && !newThemeName.trim()) return setFormError("Введіть назву теми")
    startTransition(async () => {
      try {
        if (noteModal.mode === "edit") {
          await updateNote(noteModal.id, text)
          setMessage("Нотатку оновлено")
        } else {
          await createNote({
            date,
            theme_id: isNew ? null : Number(themeChoice),
            theme_name: newThemeName,
            text,
          })
          setMessage("Нотатку додано")
        }
        closeNoteModal()
        await load()
      } catch (err) {
        setFormError(err.message)
      }
    })
  }

  const handleDelete = (list) => {
    const ids = list.map((n) => n.id)
    if (!confirm(`Видалити нотаток: ${ids.length}?`)) return
    startTransition(async () => {
      try {
        await deleteNotes(ids)
        setMessage(`🗑️ Видалено нотаток: ${ids.length}`)
        setActionsOk(true)
        await load()
      } catch (err) {
        setMessage("Помилка: " + err.message)
      }
    })
  }

  // ── Теми ──
  // TableView передає в onAddTopic id теми замість id дня, тому аргумент ігноруємо
  const openAddTopic = () => {
    setThemeName("")
    setThemeComment("")
    setThemeDate(todayKey())
    setFormError("")
    setThemeModal({ mode: "add" })
  }

  const openEditTopic = (t) => {
    setThemeName(t.name || "")
    setThemeComment(t.comment || "")
    setThemeDate(sectionName(t.section_id) || todayKey())
    setFormError("")
    setThemeModal({ mode: "edit", id: t.id })
  }

  const closeThemeModal = () => {
    setThemeModal(null)
    setFormError("")
  }

  const submitTheme = (e) => {
    e.preventDefault()
    if (!themeName.trim()) return setFormError("Введіть назву теми")
    startTransition(async () => {
      try {
        if (themeModal.mode === "edit") {
          await updateTheme(themeModal.id, { date: themeDate, name: themeName, comment: themeComment })
          setMessage("Тему оновлено")
        } else {
          await createTheme({ date: themeDate, name: themeName, comment: themeComment })
          setMessage("Тему створено")
        }
        closeThemeModal()
        await load()
      } catch (err) {
        setFormError(err.message)
      }
    })
  }

  const handleDeleteTopics = (list) => {
    const ids = list.map((t) => t.id)
    const count = notes.filter((n) => ids.includes(n.theme_id)).length
    const msg =
      count > 0
        ? `Видалити тем: ${ids.length}? Разом із ними буде видалено нотаток: ${count}.`
        : `Видалити тем: ${ids.length}?`
    if (!confirm(msg)) return
    startTransition(async () => {
      try {
        await deleteThemes(ids)
        setMessage(`🗑️ Видалено тем: ${ids.length}`)
        setActionsOk(true)
        await load()
      } catch (err) {
        setMessage("Помилка: " + err.message)
      }
    })
  }

  const handleDeleteSections = (list) => {
    const ids = list.map((s) => s.id)
    const themeIds = themes.filter((t) => ids.includes(t.section_id)).map((t) => t.id)
    const count = notes.filter((n) => themeIds.includes(n.theme_id)).length
    const msg = `Видалити днів: ${ids.length}? Разом із ними буде видалено тем: ${themeIds.length}, нотаток: ${count}.`
    if (!confirm(msg)) return
    startTransition(async () => {
      try {
        await deleteSections(ids)
        setMessage(`🗑️ Видалено днів: ${ids.length}`)
        setActionsOk(true)
        await load()
      } catch (err) {
        setMessage("Помилка: " + err.message)
      }
    })
  }

  // ── Порядок (TableView сам оновлює стан і показує помилку) ──
  const handleSavePn = async (changed) => {
    await updateNotesPn(changed.map((n) => ({ id: n.id, pn: n.pn })))
  }

  const handleMoveTopic = async (reordered) => {
    await updateThemesPn(reordered)
    await load()
  }

  const handleToggleFlag = async (theme) => {
    try {
      await toggleThemeFlag(theme.id)
      await load()
    } catch (err) {
      setMessage("Помилка: " + err.message)
    }
  }

  if (status === "loading") return null
  if (!user) {
    return <p className="p-4 text-center text-pOn dark:text-pOnD">Увійдіть, щоб бачити свої нотатки.</p>
  }

  const dayThemes = themesOfDay(date)

  return (
    <>
      <TableView
        data={notes}
        dataLevel1={themes}
        dataLevel2={sections}
        level1Id="theme_id"
        level2Id="section_id"
        level1Head="Тема"
        level2Head="День"
        columns={columns}
        title="Нотатки"
        helpUrl="/help/notes"                                                                                                                                                                           
        notesMode
        onAdd={openAddNote}
        onEdit={openEditNote}
        onDelete={handleDelete}
        onAddTopic={openAddTopic}
        onEditTopic={openEditTopic}
        onDeleteTopics={handleDeleteTopics}
        onMoveTopic={handleMoveTopic}
        onToggleFlag={handleToggleFlag}
        onTopicClick={(t) => setCurrentThemeId(t.id)}
        onDeleteSections={handleDeleteSections}
        onSavePn={handleSavePn}
        isPending={isPending}
        message={message}
        setMessage={setMessage}
        actionsOk={actionsOk}
        setActionsOk={setActionsOk}
      />

      {/* ── Модалка нотатки ── */}
      <Modal
        open={!!noteModal}
        title={noteModal?.mode === "edit" ? "Редагувати нотатку" : "Додати нотатку"}
        onClose={closeNoteModal}
      >
        <form onSubmit={submitNote} className="flex flex-col gap-3">
          {noteModal?.mode === "add" && (
            <>
              <div>
                <label className="block font-medium mb-1">День</label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => {
                    setDate(e.target.value)
                    setThemeChoice(defaultThemeFor(e.target.value))
                  }}
                  required
                  className={`${inputSurface} p-2 rounded w-full`}
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Тема</label>
                <select
                  value={themeChoice}
                  onChange={(e) => setThemeChoice(e.target.value)}
                  className={`${inputSurface} p-2 rounded w-full`}
                >
                  <option value="new">+ Нова тема</option>
                  {dayThemes.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>
              {themeChoice === "new" && (
                <div>
                  <label className="block font-medium mb-1">Назва нової теми</label>
                  <input
                    type="text"
                    value={newThemeName}
                    onChange={(e) => setNewThemeName(e.target.value)}
                    placeholder="Назва"
                    className={`${inputSurface} p-2 rounded w-full`}
                  />
                </div>
              )}
            </>
          )}
          <div>
            <label className="block font-medium mb-1">Текст</label>
            <textarea
              rows={6}
              value={text}
              onChange={(e) => setText(e.target.value)}
              autoFocus
              className={`${inputSurface} p-2 rounded w-full resize-y text-sm`}
            />
          </div>
          {formError && <p className="text-sm text-errorMsg dark:text-errorMsgD">{formError}</p>}
          <div className="flex gap-3 mt-1">
            <button type="submit" disabled={isPending} className={primaryButton}>
              {noteModal?.mode === "edit" ? "Зберегти" : "Додати"}
            </button>
            <button type="button" onClick={closeNoteModal} className={secondaryButton}>
              Відмінити
            </button>
          </div>
        </form>
      </Modal>

      {/* ── Модалка теми ── */}
      <Modal
        open={!!themeModal}
        title={themeModal?.mode === "edit" ? "Редагувати тему" : "Додати тему"}
        onClose={closeThemeModal}
      >
        <form onSubmit={submitTheme} className="flex flex-col gap-3">
          <div>
            <label className="block font-medium mb-1">Назва теми</label>
            <input
              type="text"
              value={themeName}
              onChange={(e) => setThemeName(e.target.value)}
              autoFocus
              className={`${inputSurface} p-2 rounded w-full`}
            />
          </div>
          <div>
            <label className="block font-medium mb-1">День</label>
            <input
              type="date"
              value={themeDate}
              onChange={(e) => setThemeDate(e.target.value)}
              required
              className={`${inputSurface} p-2 rounded w-full`}
            />
          </div>
          <div>
            <label className="block font-medium mb-1">Коментар</label>
            <textarea
              rows={3}
              value={themeComment}
              onChange={(e) => setThemeComment(e.target.value)}
              placeholder="Необов'язково"
              className={`${inputSurface} p-2 rounded w-full resize-y text-sm`}
            />
          </div>
          {formError && <p className="text-sm text-errorMsg dark:text-errorMsgD">{formError}</p>}
          <div className="flex gap-3 mt-1">
            <button type="submit" disabled={isPending} className={primaryButton}>
              {themeModal?.mode === "edit" ? "Зберегти" : "Додати"}
            </button>
            <button type="button" onClick={closeThemeModal} className={secondaryButton}>
              Відмінити
            </button>
          </div>
        </form>
      </Modal>
    </>
  )
}
