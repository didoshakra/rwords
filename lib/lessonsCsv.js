// lib/lessonsCsv.js
// CSV для уроків. Заголовок: title;description;topic_ids;rule_ids. Розділювач ";".
// topic_ids і rule_ids: числа id через "|" у порядку уроку (можуть бути порожні).
// Розбір записів (лапки, \; , переноси рядків) спільний з правилами.

import { parseRecords } from "./rulesCsv"

const HEADER = ["title", "description", "topic_ids", "rule_ids"]

function parseIds(raw) {
  const parts = String(raw || "")
    .split("|")
    .map((x) => x.trim())
    .filter((x) => x !== "")
  const ids = []
  for (const p of parts) {
    if (!/^\d+$/.test(p) || Number(p) < 1) return null
    ids.push(Number(p))
  }
  return [...new Set(ids)]
}

// Повертає { items: [{ line, title, description, topicIds, ruleIds }], errors: [string] }
export function parseLessonsCsv(text) {
  const items = []
  const errors = []
  const { records, unclosedLine } = parseRecords(text)

  if (unclosedLine) errors.push(`Рядок ${unclosedLine}: не закрито лапки`)
  if (records.length === 0) {
    errors.push("Файл порожній")
    return { items, errors }
  }

  const head = records[0].cells.map((c) => c.trim().toLowerCase())
  if (head.length !== 4 || HEADER.some((h, i) => head[i] !== h)) {
    errors.push("Перший рядок має бути заголовком: title;description;topic_ids;rule_ids")
    return { items, errors }
  }

  for (let k = 1; k < records.length; k++) {
    const { cells, line } = records[k]
    if (cells.length !== 4) {
      errors.push(`Рядок ${line}: очікується 4 поля, знайдено ${cells.length}`)
      continue
    }
    const title = cells[0].trim()
    if (!title) {
      errors.push(`Рядок ${line}: порожня назва`)
      continue
    }
    const topicIds = parseIds(cells[2])
    if (!topicIds) {
      errors.push(`Рядок ${line} («${title}»): topic_ids має бути числами через |`)
      continue
    }
    const ruleIds = parseIds(cells[3])
    if (!ruleIds) {
      errors.push(`Рядок ${line} («${title}»): rule_ids має бути числами через |`)
      continue
    }
    items.push({ line, title, description: cells[1].trim(), topicIds, ruleIds })
  }
  return { items, errors }
}

const esc = (v) => {
  const s = String(v ?? "")
  return /[;"\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

// lessons: масив { title, description, topicIds, ruleIds }
export function lessonsToCsv(lessons) {
  const lines = [HEADER.join(";")]
  for (const l of lessons) {
    lines.push(
      [esc(l.title), esc(l.description || ""), (l.topicIds || []).join("|"), (l.ruleIds || []).join("|")].join(";"),
    )
  }
  return lines.join("\n")
}
