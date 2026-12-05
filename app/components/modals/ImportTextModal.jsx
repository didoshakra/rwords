// components/modals/ImportTextModal.jsx

"use client"

import { useState, useTransition } from "react"
import { importCSV, importBatch } from "@/app/actions/words/wordActions"
import { splitSentences } from "@/lib/splitSentences"

// Формат імпорту: **Секція, *Тема, заголовок колонки, далі записи.
// Усе в лапках, щоб ; і переноси всередині не ламали рядок.
// column: "word" (колонка «Слова») або "translation" (колонка «Переклад»).
function buildCSVText(sectionName, topicName, items, column) {
  const q = (s) => `"${s.replace(/\s+/g, " ").trim().replace(/"/g, '""')}"`
  return [`**${q(sectionName)}`, `*${q(topicName)}`, `#${column}`, ...items.map(q)].join("\n")
}

const TARGETS = {
  word: { label: "Текст → Слово", hint: "Текст піде в колонку «Слова»" },
  translation: { label: "Текст → Переклад", hint: "Текст піде в колонку «Переклад»" },
}

export default function ImportTextModal({ open, onClose, sections = [], onSuccess }) {
  const [sectionId, setSectionId] = useState("")
  const [topicName, setTopicName] = useState("")
  const [text, setText] = useState("")
  const [target, setTarget] = useState("word") // разовий перемикач: куди писати текст
  const [split, setSplit] = useState(true) // розбивати на речення чи імпортувати одним записом
  const [sentences, setSentences] = useState(null)
  const [message, setMessage] = useState("")
  const [isPending, startTransition] = useTransition()

  if (!open) return null

  const selectedSection = sections.find((s) => s.id?.toString() === sectionId)

  const validate = () => {
    if (!sectionId) return "❌ Оберіть секцію"
    if (!topicName.trim()) return "❌ Введіть назву теми"
    if (!text.trim()) return "❌ Вставте текст"
    return ""
  }

  const handleSplit = () => {
    setMessage("")
    const err = validate()
    if (err) return setMessage(err)

    const result = splitSentences(text, { minLength: 16 })
    if (!result.length) {
      setMessage("❌ Не вдалося розбити на речення")
      return
    }

    setSentences(result)
    setMessage(`✅ Розбито на ${result.length} речень`)
  }

  const handleRemove = (idx) => {
    setSentences((prev) => prev.filter((_, i) => i !== idx))
  }

  const toggleSplit = (v) => {
    setSplit(v)
    setSentences(null)
    setMessage("")
  }

  const handleImport = () => {
    const err = validate()
    if (err) return setMessage(err)

    // З розбивкою: речення з перегляду. Без розбивки: увесь текст одним записом.
    const items = split ? sentences : [text]
    if (!items?.length) return
    if (!selectedSection) return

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
    setSentences(null)
    setMessage("")
    onClose()
  }

  const targetCol = target === "word" ? "Слова" : "Переклад"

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
          <input type="checkbox" checked={split} onChange={(e) => toggleSplit(e.target.checked)} disabled={isPending} />
          Розбивати на речення
          <span style={{ fontSize: 12, color: "#6b7280" }}>
            {split ? "(кожне речення окремим записом)" : "(увесь текст одним записом)"}
          </span>
        </label>

        {/* Секція — випадаючий список */}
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

        {/* Textarea тексту */}
        <div>
          <label style={lbl}>Текст</label>
          <textarea
            style={{ ...inp, minHeight: 140, resize: "vertical" }}
            value={text}
            onChange={(e) => {
              setText(e.target.value)
              setSentences(null)
            }}
            placeholder="Вставте текст тут..."
          />
        </div>

        {/* Кнопка розбивки (лише з розбивкою) */}
        {split && (
          <button style={{ ...btn, background: "#3b82f6", color: "#fff" }} onClick={handleSplit} disabled={isPending}>
            ✂️ Розбити на речення
          </button>
        )}

        {/* Повідомлення */}
        {message && <p style={{ fontSize: 13, color: "#374151", margin: 0 }}>{message}</p>}

        {/* Preview речень (лише з розбивкою) */}
        {split && sentences && (
          <>
            <p style={{ fontSize: 13, fontWeight: 600, margin: 0 }}>Буде імпортовано в колонку «{targetCol}»:</p>
            <div
              style={{
                border: "1px solid #e5e7eb",
                borderRadius: 10,
                maxHeight: 280,
                overflowY: "auto",
                padding: 8,
                display: "flex",
                flexDirection: "column",
                gap: 4,
              }}
            >
              {sentences.map((sentence, idx) => (
                <div
                  key={idx}
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    gap: 6,
                    padding: "5px 6px",
                    borderRadius: 6,
                    backgroundColor: "#f9fafb",
                  }}
                >
                  <span style={{ fontSize: 11, color: "#9ca3af", minWidth: 22, paddingTop: 2 }}>{idx + 1}</span>
                  <span style={{ flex: 1, fontSize: 13, lineHeight: 1.5, color: "#111827" }}>{sentence}</span>
                  <button
                    onClick={() => handleRemove(idx)}
                    style={{
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      color: "#ef4444",
                      fontSize: 13,
                      padding: "2px 4px",
                      flexShrink: 0,
                    }}
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          </>
        )}

        {/* Кнопки дій */}
        <div style={{ display: "flex", gap: 10 }}>
          {(!split || sentences) && (
            <button
              style={{ ...btn, background: "#22c55e", color: "#fff", flex: 1 }}
              onClick={handleImport}
              disabled={isPending || (split && !sentences?.length)}
            >
              {isPending
                ? "⏳ Імпортую..."
                : split
                  ? `⬇ Імпортувати (${sentences.length})`
                  : `⬇ Імпортувати як один запис в «${targetCol}»`}
            </button>
          )}
          <button
            style={{ ...btn, background: "#e5e7eb", color: "#374151", flex: split && !sentences ? 1 : undefined }}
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
