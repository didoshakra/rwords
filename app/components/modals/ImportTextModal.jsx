// components/modals/ImportTextModal.jsx

"use client"

import { useState, useTransition } from "react"
import { importCSV, importBatch } from "@/app/actions/words/wordActions"
import { splitSentences } from "@/lib/splitSentences"
import { useSettings } from "@/lib/settings"
import LangBar from "@/app/components/settings/LangBar"

// Формат імпорту: **Секція, *Тема, заголовок колонки, далі записи.
// Усе в лапках, щоб ; і переноси всередині не ламали рядок.
// column: "word" (колонка «Оригінал») або "translation" (колонка «Переклад»).
function buildCSVText(sectionName, topicName, items, column) {
  const q = (s) => `"${s.replace(/\s+/g, " ").trim().replace(/"/g, '""')}"`
  return [`**${q(sectionName)}`, `*${q(topicName)}`, `#${column}`, ...items.map(q)].join("\n")
}

export default function ImportTextModal({ open, onClose, sections = [], onSuccess }) {
  const { from, to } = useSettings() // коди мов з налаштувань, напр. "uk" і "en"
  const [sectionId, setSectionId] = useState("")
  const [topicName, setTopicName] = useState("")
  const [text, setText] = useState("")
  const [target, setTarget] = useState("word") // разовий перемикач: куди писати текст
  const [split, setSplit] = useState(true) // розбивати на речення чи імпортувати одним записом
  const [message, setMessage] = useState("")
  const [isPending, startTransition] = useTransition()

  if (!open) return null

  const TARGETS = {
    word: { label: `Текст → Оригінал (${from})`, hint: `Текст піде в колонку «Оригінал» (мова: ${from})` },
    translation: { label: `Текст → Переклад (${to})`, hint: `Текст піде в колонку «Переклад» (мова: ${to})` },
  }

  const selectedSection = sections.find((s) => s.id?.toString() === sectionId)

  const validate = () => {
    if (!sectionId) return "❌ Оберіть секцію"
    if (!topicName.trim()) return "❌ Введіть назву теми"
    if (!text.trim()) return "❌ Вставте текст"
    return ""
  }

  const handleImport = () => {
    const err = validate()
    if (err) return setMessage(err)
    if (!selectedSection) return

    // З розбивкою: текст ділиться на речення. Без розбивки: увесь текст одним записом.
    let items
    if (split) {
      items = splitSentences(text, { minLength: 16 })
      if (!items.length) return setMessage("❌ Не вдалося розбити на речення")
    } else {
      items = [text]
    }

    const csvText = buildCSVText(selectedSection.name, topicName, items, target)

    startTransition(async () => {
      try {
        const parsed = await importCSV(csvText)
        let imported = 0
        let skipped = 0
        const BATCH_SIZE = 50

        for (const section of parsed) {
          for (const topic of section.topics) {
            for (let i = 0; i < topic.words.length; i += BATCH_SIZE) {
              const batchWords = topic.words.slice(i, i + BATCH_SIZE)
              const result = await importBatch([{ ...section, topics: [{ ...topic, words: batchWords }] }])
              imported += result.importedWordsCount
              skipped += result.skippedWordsCount
              setMessage(`⏳ Оброблено ${imported + skipped} з ${items.length}...`)
            }
          }
        }

        setMessage(`✅ Імпортовано: ${imported} записів, пропущено дублікатів: ${skipped}`)
        onSuccess?.()
        setTimeout(() => {
          handleClose()
        }, 1500)
      } catch (e) {
        setMessage("❌ " + (e.message || "Помилка імпорту"))
      }
    })
  }

  const handleClose = () => {
    setSectionId("")
    setTopicName("")
    setText("")
    setTarget("word")
    setSplit(true)
    setMessage("")
    onClose()
  }

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 50,
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "center",
        backgroundColor: "rgba(0,0,0,0.5)",
      }}
      onClick={handleClose}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 680,
          maxHeight: "92vh",
          overflowY: "auto",
          background: "white",
          borderRadius: "16px 16px 0 0",
          padding: 20,
          display: "flex",
          flexDirection: "column",
          gap: 12,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Заголовок */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h2 style={{ fontSize: 18, fontWeight: 700, margin: 0 }}>📋 Імпорт тексту</h2>
          <button
            onClick={handleClose}
            style={{ fontSize: 22, background: "none", border: "none", cursor: "pointer", color: "#888" }}
          >
            ✕
          </button>
        </div>

        {/* Мови з налаштувань (тап відкриває /settings) */}
        <div>
          <LangBar />
        </div>

        {/* Куди писати текст (разовий перемикач) */}
        <div>
          <label style={lbl}>Куди імпортувати</label>
          <div style={{ display: "flex", gap: 8 }}>
            {Object.entries(TARGETS).map(([key, t]) => {
              const active = target === key
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setTarget(key)}
                  disabled={isPending}
                  style={{
                    ...btn,
                    flex: 1,
                    background: active ? "#3b82f6" : "#e5e7eb",
                    color: active ? "#fff" : "#374151",
                  }}
                >
                  {t.label}
                </button>
              )
            })}
          </div>
          <p style={{ fontSize: 12, color: "#6b7280", margin: "4px 0 0" }}>{TARGETS[target].hint}</p>
        </div>

        {/* Розбивати на речення */}
        <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 14, cursor: "pointer" }}>
          <input type="checkbox" checked={split} onChange={(e) => setSplit(e.target.checked)} disabled={isPending} />
          Розбивати на речення
          <span style={{ fontSize: 12, color: "#6b7280" }}>
            {split ? "(кожне речення окремим записом)" : "(увесь текст одним записом)"}
          </span>
        </label>

        {/* Секція */}
        <div>
          <label style={lbl}>Секція</label>
          <select value={sectionId} onChange={(e) => setSectionId(e.target.value)} style={inp}>
            <option value="">— Оберіть секцію —</option>
            {sections.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        {/* Тема — нова назва */}
        <div>
          <label style={lbl}>Тема (нова назва)</label>
          <input
            style={inp}
            value={topicName}
            onChange={(e) => setTopicName(e.target.value)}
            placeholder="Наприклад: BBC News 23.05.2026"
          />
        </div>

        {/* Текст */}
        <div>
          <label style={lbl}>Текст</label>
          <textarea
            style={{ ...inp, minHeight: 140, resize: "vertical" }}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Вставте текст тут..."
          />
        </div>

        {/* Повідомлення */}
        {message && <p style={{ fontSize: 13, color: "#374151", margin: 0 }}>{message}</p>}

        {/* Кнопки дій: «Імпортувати» завжди видима */}
        <div style={{ display: "flex", gap: 10 }}>
          <button
            style={{ ...btn, background: "#22c55e", color: "#fff", flex: 1 }}
            onClick={handleImport}
            disabled={isPending}
          >
            {isPending ? "⏳ Імпортую..." : `⬇ Імпортувати (${split ? "з розбивкою" : "без розбивки"})`}
          </button>
          <button
            style={{ ...btn, background: "#e5e7eb", color: "#374151" }}
            onClick={handleClose}
            disabled={isPending}
          >
            Відмінити
          </button>
        </div>
      </div>
    </div>
  )
}

const lbl = { display: "block", fontSize: 13, color: "#6b7280", marginBottom: 4 }
const inp = {
  width: "100%",
  padding: "10px 12px",
  fontSize: 14,
  borderRadius: 8,
  border: "1px solid #ccc",
  boxSizing: "border-box",
  outline: "none",
}
const btn = { padding: "11px 16px", fontSize: 14, borderRadius: 8, border: "none", cursor: "pointer", fontWeight: 600 }
