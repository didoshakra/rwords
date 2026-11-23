// app/components/lessons/LessonContentModal.js
// Вибір тем АБО правил уроку (kind = "topics" | "rules"): галочки + порядок (⬆️ ⬇️).
// Збереження робить сторінка (onSave отримує масив id у вибраному порядку).
"use client"

import React, { useState } from "react"

export default function LessonContentModal({ kind, topics, sections, rules, ids, onSave, onClose }) {
  const isT = kind === "topics"
  const [q, setQ] = useState("")
  const [sel, setSel] = useState(ids || [])

  const nameOf = isT ? (x) => x.name : (x) => x.title
  const items = isT ? topics : rules
  const byId = new Map(items.map((x) => [x.id, x]))
  const needle = q.trim().toLowerCase()
  const match = (x) =>
    !needle ||
    String(nameOf(x) || "")
      .toLowerCase()
      .includes(needle)

  const toggle = (id) => setSel((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  const remove = (id) => setSel((prev) => prev.filter((x) => x !== id))
  const move = (i, d) =>
    setSel((prev) => {
      const j = i + d
      if (j < 0 || j >= prev.length) return prev
      const a = [...prev]
      ;[a[i], a[j]] = [a[j], a[i]]
      return a
    })

  const groups = isT
    ? [
        ...sections.map((s) => ({
          key: s.id,
          name: s.name,
          items: topics.filter((t) => t.section_id === s.id && match(t)),
        })),
        {
          key: "none",
          name: "Без секції",
          items: topics.filter((t) => !sections.some((s) => s.id === t.section_id) && match(t)),
        },
      ].filter((g) => g.items.length > 0)
    : [{ key: "rules", name: null, items: rules.filter(match) }]

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60" onClick={onClose}>
      <div
        className="bg-white text-gray-900 rounded-xl p-5 w-full max-w-4xl max-h-[92vh] overflow-y-auto shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <h2 className="text-lg font-semibold">{isT ? "Теми уроку" : "Правила уроку"}</h2>
          <input
            type="text"
            placeholder="Пошук"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="border p-1 rounded ml-auto w-48 text-sm"
          />
          <button type="button" onClick={() => onSave(sel)} className="bg-blue-600 text-white px-4 py-1 rounded">
            Готово
          </button>
          <button type="button" onClick={onClose} className="border px-4 py-1 rounded">
            Скасувати
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <p className="text-xs opacity-70 mb-1">Доступні</p>
            <div className="border rounded max-h-[50vh] overflow-y-auto p-2">
              {groups.length === 0 && <p className="text-sm opacity-70">Нічого не знайдено</p>}
              {groups.map((g) => (
                <div key={g.key} className="mb-2">
                  {g.name && <p className="text-xs font-semibold mb-1">{g.name}</p>}
                  {g.items.map((x) => (
                    <label key={x.id} className="flex items-center gap-2 text-sm py-0.5 cursor-pointer">
                      <input type="checkbox" checked={sel.includes(x.id)} onChange={() => toggle(x.id)} />
                      {nameOf(x)}
                    </label>
                  ))}
                </div>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs opacity-70 mb-1">У уроці ({sel.length}), порядок</p>
            <div className="border rounded max-h-[50vh] overflow-y-auto p-2">
              {sel.length === 0 && <p className="text-sm opacity-70">Поки порожньо</p>}
              {sel.map((id, i) => (
                <div key={id} className="flex items-center gap-2 text-sm py-0.5 border-b last:border-b-0">
                  <span className="opacity-60 w-6">{i + 1}</span>
                  <span className="flex-1 truncate">{byId.get(id) ? nameOf(byId.get(id)) : `#${id}`}</span>
                  <button
                    type="button"
                    onClick={() => move(i, -1)}
                    disabled={i === 0}
                    className="px-1 disabled:opacity-30"
                    title="Вище"
                  >
                    ⬆️
                  </button>
                  <button
                    type="button"
                    onClick={() => move(i, 1)}
                    disabled={i === sel.length - 1}
                    className="px-1 disabled:opacity-30"
                    title="Нижче"
                  >
                    ⬇️
                  </button>
                  <button type="button" onClick={() => remove(id)} className="px-1" title="Прибрати">
                    ✕
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
