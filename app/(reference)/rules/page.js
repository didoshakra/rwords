// app/rules/page.js // Правила
"use client"

import React, { useEffect, useState, useTransition } from "react"
import { useSession } from "next-auth/react"
import {
  getRules,
  createRule,
  updateRule,
  deleteRules,
  checkRuleRelations,
  updateRulesPn,
} from "@/app/actions/rule/ruleActions"
import { parseRuleTableText, stringifyRuleTableText, normalizeRuleContent } from "@/lib/ruleTable"
import { parseRulesCsv, rulesToCsv } from "@/lib/rulesCsv"
import TableView from "@/app/components/tables/TableView"
import { useAuth } from "@/app/context/AuthContext"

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

export default function RulesPage() {
  const { data: session } = useSession()
  const user = session?.user
  const { isFromApp } = useAuth() // чи вхід із застосунку (WebView)
  const [rules, setRules] = useState([])
  const [message, setMessage] = useState("")
  const [actionsOk, setActionsOk] = useState(false)
  const [isPending, startTransition] = useTransition()

  const [modal, setModal] = useState(null) // null | "add" | "edit"
  const [ruleId, setRuleId] = useState(null)
  const [title, setTitle] = useState("")
  const [text, setText] = useState("")
  const [important, setImportant] = useState(false)
  const [viewRule, setViewRule] = useState(null) // правило для перегляду таблиці

  useEffect(() => {
    loadRules()
  }, [user?.id])

  const loadRules = () => {
    getRules()
      .then(setRules)
      .catch((err) => setMessage("Помилка: " + err.message))
  }

  const isOwnerOrAdmin = (r) => user && (user.role === "admin" || String(user.id) === String(r.user_id))

  // Клік по ⭐: перемикає пріоритет (власник або адмін)
  const togglePriority = async (r) => {
    if (!isOwnerOrAdmin(r)) return
    const content = normalizeRuleContent(r.content_json)
    if (!content) return setMessage("Помилка: пошкоджений вміст правила")
    const next = Number(r.priority) > 0 ? 0 : 1
    setRules((prev) => prev.map((x) => (x.id === r.id ? { ...x, priority: next } : x)))
    try {
      await updateRule(r.id, { title: r.title, content_json: content, priority: next })
    } catch (err) {
      setMessage("Помилка: " + err.message)
      loadRules()
    }
  }

  // Колонки всередині компонента: обробники кліку використовують стан сторінки
  const columns = [
    {
      label: "⭐",
      accessor: "priority",
      type: "flag",
      width: 50,
      styleCell: { textAlign: "center" },
      hint: "Клік: позначити важливим або зняти позначку (власник або адмін)",
      hintCell: (r) => `${Number(r.priority) > 0 ? "⭐ важливе" : "☆ не позначено"}. Клік: змінити (власник або адмін)`,
      onCellClick: togglePriority,
    },
    { label: "№", accessor: "pn", type: "integer", width: 50, styleCell: { textAlign: "center" } },
    { label: "Правило", accessor: "title", type: "text", width: 600 },
    {
      label: "📖",
      accessor: "view",
      type: "action",
      icon: "📖",
      width: 60,
      styleCell: { textAlign: "center" },
      onCellClick: (r) => setViewRule(r),
    },
  ]

  const openAdd = () => {
    setRuleId(null)
    setTitle("")
    setText("")
    setImportant(false)
    setModal("add")
    setMessage("")
  }

  const openEdit = (r) => {
    setRuleId(r.id)
    setTitle(r.title || "")
    setText(stringifyRuleTableText(r.content_json))
    setImportant(Number(r.priority) > 0)
    setModal("edit")
    setMessage("")
  }

  const closeModal = () => {
    setModal(null)
    setRuleId(null)
    setTitle("")
    setText("")
    setImportant(false)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!user) return setMessage("Потрібна авторизація")
    if (!title.trim()) return setMessage("Введіть назву правила")
    let content
    try {
      content = parseRuleTableText(text)
    } catch (err) {
      return setMessage("Помилка: " + err.message)
    }
    const form = { title: title.trim(), content_json: content, priority: important ? 1 : 0 }
    startTransition(async () => {
      try {
        if (modal === "edit") {
          await updateRule(ruleId, form)
          setMessage("Правило оновлено")
        } else {
          await createRule(form)
          setMessage("Правило створено")
        }
        closeModal()
        loadRules()
      } catch (err) {
        setMessage("Помилка: " + err.message)
      }
    })
  }

  const handleDelete = async (toDelete) => {
    if (!user) return
    const own = toDelete.filter(isOwnerOrAdmin)
    const ids = own.map((r) => r.id)
    if (ids.length === 0) return setMessage("Нема власних правил для видалення")
    try {
      const rel = await checkRuleRelations(ids)
      const msg =
        rel.length > 0
          ? `Це правило входить у ${rel.reduce((n, x) => n + Number(x.lessons_count || 0), 0)} уроків (правил: ${rel.length} із ${ids.length}), видалити?`
          : `Видалити ${ids.length} правил?`
      if (!confirm(msg)) return
      await deleteRules(ids)
      setMessage(`🗑️ Видалено ${ids.length} правил`)
      setActionsOk(true)
      loadRules()
    } catch (err) {
      setMessage("Помилка: " + err.message)
    }
  }

  // Збереження порядку (лише змінені). Помилку показує TableView
  const handleSavePn = async (changed) => {
    await updateRulesPn(changed.map((r) => ({ id: r.id, pn: r.pn })))
    loadRules()
  }

  // Імпорт CSV: title;priority;content. Дублі за назвою пропускаються
  const handleFileUpload = async (event) => {
    const file = event.target.files[0]
    event.target.value = null
    if (!file || !user) return
    setMessage("Парсинг файлу...")
    try {
      const { items, errors } = parseRulesCsv(await file.text())
      const existing = new Set(rules.map((r) => String(r.title).trim().toLowerCase()))
      let added = 0
      let skipped = 0
      const failed = [...errors]
      for (const it of items) {
        const key = it.title.toLowerCase()
        if (existing.has(key)) {
          skipped++
          continue
        }
        try {
          await createRule({ title: it.title, content_json: it.content_json, priority: it.priority })
          existing.add(key)
          added++
          setMessage(`⏳ Імпортовано ${added} з ${items.length}...`)
        } catch (err) {
          failed.push(`Рядок ${it.line} («${it.title}»): ${err.message}`)
        }
      }
      let msg = `✅ Готово! Додано: ${added}, пропущено дублікатів: ${skipped}`
      if (failed.length > 0) {
        msg = `Помилка імпорту. Додано: ${added}, пропущено дублікатів: ${skipped}, помилки: ${failed.slice(0, 5).join("; ")}${failed.length > 5 ? ` (і ще ${failed.length - 5})` : ""}`
      }
      setMessage(msg)
      loadRules()
    } catch (err) {
      setMessage("Помилка імпорту: " + err.message)
    }
  }

  // Експорт виділених правил у CSV (той самий формат, що й імпорт)
  const handleExport = (selected) => {
    if (!selected || selected.length === 0) return setMessage("Нічого не вибрано")
    const csv = "\uFEFF" + rulesToCsv(selected)
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `rules_${new Date().toISOString().slice(0, 10).replace(/-/g, "")}.csv`
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)
    setMessage(`⬇️ Експортовано ${selected.length} правил`)
  }

  // Експорт вибраних правил у застосунок (лише в WebView застосунку)
  const handleThemeDownload = async (selected) => {
    if (!selected || selected.length === 0) return setMessage("Нічого не вибрано (потрібно відмітити правила).")
    setMessage("Завантаження...")
    try {
      const ids = selected.map((r) => r.id)
      const res = await fetch(`/api/export?rules=${ids.join(",")}`, { cache: "no-store" })
      if (!res.ok) throw new Error(await res.text())
      const payload = await res.json()

      if (isFromApp && typeof window !== "undefined" && window.ReactNativeWebView) {
        window.ReactNativeWebView.postMessage(JSON.stringify({ type: "rwords-export", payload }))
        setMessage(`Відправлено в застосунок: правил ${payload.rules.length}.`)
        return
      }
      setMessage("Експорт у застосунок можливий лише в застосунку.")
    } catch (err) {
      console.error(err)
      setMessage("Помилка експорту: " + (err?.message || "невідома"))
    }
  }

  const viewContent = viewRule ? normalizeRuleContent(viewRule.content_json) : null

  return (
    <main className="p-1 max-w-7xl mx-auto">
      <TableView
        data={rules}
        columns={columns}
        title="Правила"
        helpUrl="/help/rules"
        onAdd={user ? openAdd : undefined}
        onEdit={user ? openEdit : undefined}
        onDelete={user ? handleDelete : undefined}
        onSavePn={user ? handleSavePn : undefined}
        onClickCsv={user ? () => document.getElementById("rulesCsvInput").click() : undefined}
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
        id="rulesCsvInput"
        accept=".csv,text/csv"
        style={{ display: "none" }}
        onChange={handleFileUpload}
      />

      {/* Перегляд таблиці правила */}
      <Modal open={!!viewRule} onClose={() => setViewRule(null)} wide>
        <h2 className="text-lg font-semibold mb-4 pr-6">{viewRule?.title}</h2>
        {viewContent ? (
          <div className="overflow-auto max-h-[70vh] border rounded">
            <table className="border-collapse text-sm w-full">
              <thead className="sticky top-0">
                <tr>
                  {viewContent.columns.map((c, i) => (
                    <th key={i} className="border border-gray-300 bg-gray-100 p-2 text-center font-bold">
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {viewContent.rows.map((row, ri) => (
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
          <button type="button" onClick={() => setViewRule(null)} className="border px-4 py-2 rounded">
            Закрити
          </button>
        </div>
      </Modal>

      {/* Форма додавання/редагування */}
      <Modal open={!!modal} onClose={closeModal}>
        <h2 className="text-lg font-semibold mb-4">{modal === "edit" ? "Редагувати правило" : "Додати правило"}</h2>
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
            <label className="block font-medium mb-1">Таблиця</label>
            <textarea
              rows={10}
              placeholder={"Заголовок 1 | Заголовок 2\nкомірка | комірка"}
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="border p-2 rounded w-full text-sm font-mono"
            />
            <p className="text-xs opacity-70 mt-1">Перший рядок: заголовки. Комірки розділяйте символом |</p>
          </div>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={important} onChange={(e) => setImportant(e.target.checked)} />⭐ Важливе
          </label>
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
    </main>
  )
}
