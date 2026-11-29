// app/lessons/page.js // Уроки
"use client"

import React, { useEffect, useState, useTransition } from "react"
import { useSession } from "next-auth/react"
import {
  getLessons,
  getLessonContent,
  createLesson,
  updateLesson,
  deleteLessons,
  updateLessonsPn,
  setLessonContent,
  setLessonStatus,
} from "@/app/actions/lessons/lessonActions"
import { getTopics } from "@/app/actions/words/topicActions"
import { getSections } from "@/app/actions/words/sectionActions"
import { getRules } from "@/app/actions/rule/ruleActions"
import { normalizeRuleContent } from "@/lib/ruleTable"
import { parseLessonsCsv, lessonsToCsv } from "@/lib/lessonsCsv"
import TableView from "@/app/components/tables/TableView"
import { useAuth } from "@/app/context/AuthContext"
import LessonContentModal from "@/app/components/lessons/LessonContentModal"
import LessonTopicsWindow from "@/app/components/lessons/LessonTopicsWindow"

const NEXT_STATUS = { planned: "learning", learning: "done", done: "planned" }

function Modal({ open, onClose, children, wide }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={onClose}>
      <div
        className={`bg-white text-gray-900 rounded-xl p-6 w-full ${wide ? "max-w-5xl" : "max-w-2xl"} max-h-[90vh] overflow-y-auto relative shadow-xl`}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-2 right-2 text-gray-400 hover:text-gray-700 text-xl"
          aria-label="Close modal"
        >
          ×
        </button>
        {children}
      </div>
    </div>
  )
}

export default function LessonsPage() {
  const { data: session } = useSession()
  const user = session?.user
  const { isFromApp } = useAuth() // чи вхід із застосунку (WebView)
  const [lessons, setLessons] = useState([])
  const [topics, setTopics] = useState([])
  const [sections, setSections] = useState([])
  const [rules, setRules] = useState([])
  const [message, setMessage] = useState("")
  const [actionsOk, setActionsOk] = useState(false)
  const [isPending, startTransition] = useTransition()

  // форма уроку
  const [modal, setModal] = useState(null) // null | "add" | "edit"
  const [lessonId, setLessonId] = useState(null)
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [topicIds, setTopicIds] = useState([])
  const [ruleIds, setRuleIds] = useState([])
  const [contentTouched, setContentTouched] = useState(false)
  const [composeKind, setComposeKind] = useState(null) // null | "topics" | "rules" (вибір з форми)

  // вікно списку тем/правил уроку (клік по числу в таблиці)
  const [list, setList] = useState(null) // { lesson, kind, content } | null
  const [picker, setPicker] = useState(false) // вибір з вікна списку
  const [viewRuleTable, setViewRuleTable] = useState(null)

  useEffect(() => {
    loadLessons()
    loadRefs()
  }, [user?.id])

  const loadLessons = () => {
    getLessons()
      .then(setLessons)
      .catch((err) => setMessage("Помилка: " + err.message))
  }

  const loadRefs = () => {
    getTopics()
      .then(setTopics)
      .catch(() => setTopics([]))
    getSections(user?.id, user?.role)
      .then(setSections)
      .catch(() => setSections([]))
    getRules()
      .then(setRules)
      .catch(() => setRules([]))
  }

  const isOwnerOrAdmin = (l) => user && (user.role === "admin" || String(user.id) === String(l.user_id))

  // Клік по статусу: planned -> learning -> done -> planned (персональний)
  const cycleStatus = async (l) => {
    if (!user) return setMessage("Увійдіть, щоб відмічати статус уроку")
    const next = NEXT_STATUS[l.status] || "learning"
    setLessons((prev) => prev.map((x) => (x.id === l.id ? { ...x, status: next } : x)))
    try {
      await setLessonStatus(l.id, next)
    } catch (err) {
      setMessage("Помилка: " + err.message)
      loadLessons()
    }
  }

  // Клік по числу тем або правил: відкриває вікно зі списком
  const openList = async (l, kind) => {
    setList({ lesson: l, kind, content: null })
    try {
      const content = await getLessonContent(l.id)
      setList({ lesson: l, kind, content })
    } catch (err) {
      setMessage("Помилка: " + err.message)
      setList(null)
    }
  }

  const closeList = () => {
    setList(null)
    setPicker(false)
  }

  // Збереження зі вікна списку: змінюється лише один список, другий лишається як був
  const saveList = async (ids) => {
    const c = list.content
    const t = list.kind === "topics" ? ids : c.topics.map((x) => x.id)
    const r = list.kind === "rules" ? ids : c.rules.map((x) => x.id)
    try {
      await setLessonContent(list.lesson.id, t, r)
      const fresh = await getLessonContent(list.lesson.id)
      setList((p) => (p ? { ...p, content: fresh } : p))
      setPicker(false)
      setMessage(list.kind === "topics" ? "Теми уроку збережено" : "Правила уроку збережено")
      loadLessons()
    } catch (err) {
      setMessage("Помилка: " + err.message)
    }
  }

  const columns = [
    { label: "№", accessor: "pn", type: "integer", width: 50, styleCell: { textAlign: "center" } },
    {
      label: "Статус",
      accessor: "status",
      type: "status",
      width: 70,
      styleCell: { textAlign: "center" },
      hint: "Клік: змінити статус (планую, вчу, пройшов)",
      hintCell: (l) =>
        `Статус: ${l.status === "done" ? "✅ пройшов" : l.status === "learning" ? "🔄 вчу" : "⏳ планую"}. Клік: змінити статус (планую, вчу, пройшов)`,
      onCellClick: cycleStatus,
    },
    { label: "Урок", accessor: "title_view", type: "text", width: 500 },
    {
      label: "📖 Тем",
      accessor: "topics_count",
      type: "integer",
      width: 80,
      styleCell: { textAlign: "center" },
      hint: "Клік: показати теми уроку",
      onCellClick: (l) => openList(l, "topics"),
    },
    {
      label: "📖 Правил",
      accessor: "rules_count",
      type: "integer",
      width: 90,
      styleCell: { textAlign: "center" },
      hint: "Клік: показати правила уроку",
      onCellClick: (l) => openList(l, "rules"),
    },
  ]

  const resetForm = () => {
    setLessonId(null)
    setTitle("")
    setDescription("")
    setTopicIds([])
    setRuleIds([])
    setContentTouched(false)
    setComposeKind(null)
  }

  const openAdd = () => {
    resetForm()
    setModal("add")
    setMessage("")
  }

  const openEdit = async (l) => {
    resetForm()
    setMessage("")
    try {
      const c = await getLessonContent(l.id)
      setLessonId(l.id)
      setTitle(l.title || "")
      setDescription(l.description || "")
      setTopicIds(c.topics.map((t) => t.id))
      setRuleIds(c.rules.map((r) => r.id))
      setModal("edit")
    } catch (err) {
      setMessage("Помилка: " + err.message)
    }
  }

  const closeModal = () => {
    setModal(null)
    resetForm()
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!user) return setMessage("Потрібна авторизація")
    if (!title.trim()) return setMessage("Введіть назву уроку")
    const form = { title: title.trim(), description: description.trim() }
    startTransition(async () => {
      try {
        let id = lessonId
        if (modal === "edit") {
          await updateLesson(id, form)
        } else {
          const created = await createLesson(form)
          id = created.id
        }
        if (contentTouched) await setLessonContent(id, topicIds, ruleIds)
        setMessage(modal === "edit" ? "Урок оновлено" : "Урок створено")
        closeModal()
        loadLessons()
      } catch (err) {
        setMessage("Помилка: " + err.message)
      }
    })
  }

  const handleDelete = async (toDelete) => {
    if (!user) return
    const own = toDelete.filter(isOwnerOrAdmin)
    if (own.length === 0) return setMessage("Нема власних уроків для видалення")
    const t = own.reduce((n, l) => n + Number(l.topics_count || 0), 0)
    const r = own.reduce((n, l) => n + Number(l.rules_count || 0), 0)
    const msg =
      own.length === 1
        ? `Склад (${t} тем, ${r} правил) буде видалено з уроку, самі теми й правила залишаться. Видалити урок?`
        : `Видалити ${own.length} уроків? Склад (${t} тем, ${r} правил) буде видалено з уроків, самі теми й правила залишаться.`
    if (!confirm(msg)) return
    try {
      await deleteLessons(own.map((l) => l.id))
      setMessage(`🗑️ Видалено ${own.length} уроків`)
      setActionsOk(true)
      loadLessons()
    } catch (err) {
      setMessage("Помилка: " + err.message)
    }
  }

  // Збереження порядку. Сервер ігнорує чужі уроки, тому для не-адміна
  // дозволяємо зміну лише коли всі змінені рядки належать користувачу.
  const handleSavePn = async (changed) => {
    if (user?.role !== "admin") {
      const foreign = changed.some((c) => {
        const l = lessons.find((x) => x.id === c.id)
        return !l || String(l.user_id) !== String(user?.id)
      })
      if (foreign) throw new Error("Порядок можна змінювати лише між власними уроками")
    }
    await updateLessonsPn(changed.map((l) => ({ id: l.id, pn: l.pn })))
    loadLessons()
  }

  // Імпорт CSV: title;description;topic_ids;rule_ids. Дублі за назвою пропускаються.
  // Відсутні id не є помилкою: урок створюється, а такі id у складі ігноруються.
  const handleFileUpload = async (event) => {
    const file = event.target.files[0]
    event.target.value = null
    if (!file || !user) return
    setMessage("Парсинг файлу...")
    try {
      const { items, errors } = parseLessonsCsv(await file.text())
      const existing = new Set(lessons.map((l) => String(l.title).trim().toLowerCase()))
      const knownT = new Set(topics.map((t) => t.id))
      const knownR = new Set(rules.map((r) => r.id))
      let added = 0
      let skipped = 0
      let missT = 0
      let missR = 0
      const failed = [...errors]
      for (const it of items) {
        const key = it.title.toLowerCase()
        if (existing.has(key)) {
          skipped++
          continue
        }
        try {
          const created = await createLesson({ title: it.title, description: it.description })
          existing.add(key)
          added++
          if (it.topicIds.length > 0 || it.ruleIds.length > 0) {
            await setLessonContent(created.id, it.topicIds, it.ruleIds)
          }
          missT += it.topicIds.filter((id) => !knownT.has(id)).length
          missR += it.ruleIds.filter((id) => !knownR.has(id)).length
          setMessage(`⏳ Імпортовано ${added} з ${items.length}...`)
        } catch (err) {
          failed.push(`Рядок ${it.line} («${it.title}»): ${err.message}`)
        }
      }
      const info =
        missT + missR > 0 ? `. Не знайдено серед доступних id (пропущено): тем ${missT}, правил ${missR}` : ""
      let msg = `✅ Готово! Додано: ${added}, пропущено дублікатів: ${skipped}${info}`
      if (failed.length > 0) {
        msg = `Помилка імпорту. Додано: ${added}, пропущено дублікатів: ${skipped}${info}, помилки: ${failed.slice(0, 5).join("; ")}${failed.length > 5 ? ` (і ще ${failed.length - 5})` : ""}`
      }
      setMessage(msg)
      loadLessons()
    } catch (err) {
      setMessage("Помилка імпорту: " + err.message)
    }
  }

  // Експорт виділених уроків у CSV (той самий формат, що й імпорт)
  const handleExport = async (selected) => {
    if (!selected || selected.length === 0) return setMessage("Нічого не вибрано")
    setMessage("Готую файл...")
    try {
      const out = []
      for (const l of selected) {
        const c = await getLessonContent(l.id)
        out.push({
          title: l.title,
          description: l.description || "",
          topicIds: c.topics.map((t) => t.id),
          ruleIds: c.rules.map((r) => r.id),
        })
      }
      const csv = "\uFEFF" + lessonsToCsv(out)
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8" })
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `lessons_${new Date().toISOString().slice(0, 10).replace(/-/g, "")}.csv`
      document.body.appendChild(a)
      a.click()
      a.remove()
      URL.revokeObjectURL(url)
      setMessage(`⬇️ Експортовано ${out.length} уроків`)
    } catch (err) {
      setMessage("Помилка експорту: " + err.message)
    }
  }

  // Експорт вибраних уроків у застосунок (лише в WebView застосунку).
  // Маршрут сам додає теми, слова й правила уроків та статус користувача.
  const handleThemeDownload = async (selected) => {
    if (!selected || selected.length === 0) return setMessage("Нічого не вибрано (потрібно відмітити уроки).")
    setMessage("Завантаження...")
    try {
      const ids = selected.map((l) => l.id)
      const res = await fetch(`/api/export?lessons=${ids.join(",")}`, { cache: "no-store" })
      if (!res.ok) throw new Error(await res.text())
      const payload = await res.json()

      if (isFromApp && typeof window !== "undefined" && window.ReactNativeWebView) {
        window.ReactNativeWebView.postMessage(JSON.stringify({ type: "rwords-export", payload }))
        setMessage(
          `Відправлено в застосунок: уроків ${payload.lessons.length}, тем ${payload.topics.length}, слів ${payload.words.length}, правил ${payload.rules.length}.`,
        )
        return
      }
      setMessage("Експорт у застосунок можливий лише в застосунку.")
    } catch (err) {
      console.error(err)
      setMessage("Помилка експорту: " + (err?.message || "невідома"))
    }
  }

  // Назва для таблиці: порожні уроки позначаємо
  const rows = lessons.map((l) => ({
    ...l,
    title_view: l.title + (Number(l.topics_count) + Number(l.rules_count) === 0 ? " (порожній)" : ""),
  }))

  const topicName = new Map(topics.map((t) => [t.id, t.name]))
  const ruleName = new Map(rules.map((r) => [r.id, r.title]))
  const namesPreview = (ids, byId) => {
    const n = ids.map((id) => byId.get(id) || `#${id}`)
    return n.length <= 3 ? n.join(", ") : `${n.slice(0, 3).join(", ")} і ще ${n.length - 3}`
  }

  const ruleTable = viewRuleTable ? normalizeRuleContent(viewRuleTable.content_json) : null
  const listItems = list?.content ? (list.kind === "topics" ? list.content.topics : list.content.rules) : null

  return (
    <main className="p-1 max-w-7xl mx-auto">
      <TableView
        data={rows}
        columns={columns}
        title="Уроки"
        helpUrl="/help/lessons"
        onAdd={user ? openAdd : undefined}
        onEdit={user ? openEdit : undefined}
        onDelete={user ? handleDelete : undefined}
        onSavePn={user ? handleSavePn : undefined}
        onClickCsv={user ? () => document.getElementById("lessonsCsvInput").click() : undefined}
        onExport={handleExport}
        onThemeDownload={isFromApp ? handleThemeDownload : undefined}
        isPending={isPending}
        message={message}
        setMessage={setMessage}
        actionsOk={actionsOk}
        setActionsOk={setActionsOk}
      />

      <input
        type="file"
        id="lessonsCsvInput"
        accept=".csv,text/csv"
        style={{ display: "none" }}
        onChange={handleFileUpload}
      />

      {/* Вікно правил уроку */}
      <Modal open={!!list && list.kind === "rules"} onClose={closeList}>
        <div className="flex flex-wrap items-center gap-2 mb-1 pr-6">
          <h2 className="text-lg font-semibold flex-1 min-w-[10rem]">{list?.lesson.title}</h2>
          {list && listItems && isOwnerOrAdmin(list.lesson) && (
            <button
              type="button"
              onClick={() => setPicker(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded font-medium"
            >
              📚 Змінити правила
            </button>
          )}
          <button type="button" onClick={closeList} className="border px-4 py-2 rounded">
            Закрити
          </button>
        </div>
        {list?.lesson.description && (
          <p className="text-sm opacity-80 mb-3 whitespace-pre-wrap">{list.lesson.description}</p>
        )}
        <p className="text-xs opacity-70 mt-2 mb-1">Правила {listItems ? `(${listItems.length})` : ""}</p>
        {!listItems ? (
          <p className="text-sm opacity-70">Завантаження...</p>
        ) : listItems.length === 0 ? (
          <p className="text-sm opacity-70">Поки порожньо</p>
        ) : (
          listItems.map((r, i) => (
            <div key={r.id} className="flex items-center gap-2 text-sm py-1 border-t">
              <span className="opacity-60">{i + 1}</span>
              <span className="flex-1">{r.title}</span>
              <button type="button" onClick={() => setViewRuleTable(r)} className="text-blue-700 hover:underline">
                📖 таблиця
              </button>
            </div>
          ))
        )}
      </Modal>

      {/* Вікно тем уроку (лише читання, зі словами і прослуховуванням) */}
      {list && list.kind === "topics" && list.content && (
        <LessonTopicsWindow
          lesson={list.lesson}
          topics={list.content.topics}
          canEdit={isOwnerOrAdmin(list.lesson)}
          onChangeTopics={() => setPicker(true)}
          onClose={closeList}
        />
      )}

      {/* Вибір з вікна списку */}
      {list && picker && listItems && (
        <LessonContentModal
          kind={list.kind}
          topics={topics}
          sections={sections}
          rules={rules}
          ids={listItems.map((x) => x.id)}
          onClose={() => setPicker(false)}
          onSave={saveList}
        />
      )}

      {/* Таблиця правила */}
      <Modal open={!!viewRuleTable} onClose={() => setViewRuleTable(null)} wide>
        <h2 className="text-lg font-semibold mb-4 pr-6">{viewRuleTable?.title}</h2>
        {ruleTable ? (
          <div className="overflow-auto max-h-[70vh] border rounded">
            <table className="border-collapse text-sm w-full">
              <thead className="sticky top-0">
                <tr>
                  {ruleTable.columns.map((c, i) => (
                    <th key={i} className="border border-gray-300 bg-gray-100 p-2 text-center font-bold">
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ruleTable.rows.map((row, ri) => (
                  <tr key={ri} className={ri % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                    {(Array.isArray(row) ? row : []).map((cell, ci) => (
                      <td key={ci} className={`border border-gray-300 p-2 align-top ${ci === 0 ? "font-bold" : ""}`}>
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-red-600">Помилка: пошкоджений вміст правила</p>
        )}
        <div className="mt-4">
          <button type="button" onClick={() => setViewRuleTable(null)} className="border px-4 py-2 rounded">
            Закрити
          </button>
        </div>
      </Modal>

      {/* Форма уроку */}
      <Modal open={!!modal} onClose={closeModal}>
        <h2 className="text-lg font-semibold mb-4">{modal === "edit" ? "Редагувати урок" : "Додати урок"}</h2>
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <div>
            <label className="block font-medium mb-1">Назва</label>
            <input
              type="text"
              placeholder="Назва"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="border p-2 rounded w-full"
            />
          </div>
          <div>
            <label className="block font-medium mb-1">Опис</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="border p-2 rounded w-full text-sm"
            />
          </div>
          <div className="border-2 border-blue-200 rounded-lg p-3 bg-blue-50">
            <p className="font-semibold mb-2">Склад уроку</p>
            <div className="text-sm mb-3 flex flex-col gap-1">
              <p>
                <span className="font-medium">Теми ({topicIds.length}):</span>{" "}
                {topicIds.length ? namesPreview(topicIds, topicName) : "немає"}
              </p>
              <p>
                <span className="font-medium">Правила ({ruleIds.length}):</span>{" "}
                {ruleIds.length ? namesPreview(ruleIds, ruleName) : "немає"}
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setComposeKind("topics")}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded font-medium"
              >
                📚 Вибрати теми
              </button>
              <button
                type="button"
                onClick={() => setComposeKind("rules")}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded font-medium"
              >
                📚 Вибрати правила
              </button>
            </div>
          </div>
          {message && message.includes("Помилка") && <p className="text-sm text-red-600">{message}</p>}
          <div className="flex gap-4 mt-2">
            <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded" disabled={isPending}>
              {modal === "edit" ? "Зберегти" : "Додати"}
            </button>
            <button type="button" onClick={closeModal} className="border px-4 py-2 rounded">
              Відмінити
            </button>
          </div>
        </form>
      </Modal>

      {composeKind && (
        <LessonContentModal
          kind={composeKind}
          topics={topics}
          sections={sections}
          rules={rules}
          ids={composeKind === "topics" ? topicIds : ruleIds}
          onClose={() => setComposeKind(null)}
          onSave={(ids) => {
            if (composeKind === "topics") setTopicIds(ids)
            else setRuleIds(ids)
            setContentTouched(true)
            setComposeKind(null)
          }}
        />
      )}
    </main>
  )
}
