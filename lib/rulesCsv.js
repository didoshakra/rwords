// lib/rulesCsv.js
// CSV для правил. Заголовок: title;priority;content. Розділювач ";".
// Підтримка лапок ("" усередині лапок = одна лапка) і \; як літерала ";".
// Поле content: таблиця з "|" (перший рядок заголовки), у лапках, з переносами рядків.

import { parseRuleTableText, stringifyRuleTableText } from "./ruleTable"

const HEADER = ["title", "priority", "content"]

// Розбір тексту на записи (кожен запис = масив комірок + номер рядка початку)
export function parseRecords(text) {
  const src = String(text || "").replace(/^\uFEFF/, "")
  const records = []
  let rec = []
  let cell = ""
  let inQ = false
  let line = 1
  let recLine = 1

  const endCell = () => {
    rec.push(cell)
    cell = ""
  }
  const endRecord = () => {
    endCell()
    if (!(rec.length === 1 && rec[0].trim() === "")) records.push({ cells: rec, line: recLine })
    rec = []
  }

  for (let i = 0; i < src.length; i++) {
    const ch = src[i]
    if (inQ) {
      if (ch === '"') {
        if (src[i + 1] === '"') {
          cell += '"'
          i++
        } else inQ = false
      } else {
        if (ch === "\n") line++
        cell += ch
      }
      continue
    }
    if (ch === '"' && cell === "") inQ = true
    else if (ch === "\\" && src[i + 1] === ";") {
      cell += ";"
      i++
    } else if (ch === ";") endCell()
    else if (ch === "\r") continue
    else if (ch === "\n") {
      endRecord()
      line++
      recLine = line
    } else cell += ch
  }
  if (inQ) return { records, unclosedLine: recLine }
  if (cell !== "" || rec.length > 0) endRecord()
  return { records, unclosedLine: null }
}

// Повертає { items: [{ line, title, priority, content_json }], errors: [string] }
export function parseRulesCsv(text) {
  const items = []
  const errors = []
  const { records, unclosedLine } = parseRecords(text)

  if (unclosedLine) errors.push(`Рядок ${unclosedLine}: не закрито лапки`)
  if (records.length === 0) {
    errors.push("Файл порожній")
    return { items, errors }
  }

  const head = records[0].cells.map((c) => c.trim().toLowerCase())
  if (head.length !== 3 || HEADER.some((h, i) => head[i] !== h)) {
    errors.push("Перший рядок має бути заголовком: title;priority;content")
    return { items, errors }
  }

  for (let k = 1; k < records.length; k++) {
    const { cells, line } = records[k]
    if (cells.length !== 3) {
      errors.push(`Рядок ${line}: очікується 3 поля, знайдено ${cells.length}`)
      continue
    }
    const title = cells[0].trim()
    if (!title) {
      errors.push(`Рядок ${line}: порожня назва`)
      continue
    }
    const prRaw = cells[1].trim()
    const priority = prRaw === "" ? 0 : Number(prRaw)
    if (!Number.isFinite(priority)) {
      errors.push(`Рядок ${line}: пріоритет «${prRaw}» не є числом`)
      continue
    }
    try {
      items.push({ line, title, priority, content_json: parseRuleTableText(cells[2]) })
    } catch (err) {
      errors.push(`Рядок ${line} («${title}»), таблиця: ${err.message}`)
    }
  }
  return { items, errors }
}

const esc = (v) => {
  const s = String(v ?? "")
  return /[;"\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

// rules: масив { title, priority, content_json }
export function rulesToCsv(rules) {
  const lines = [HEADER.join(";")]
  for (const r of rules) {
    lines.push([esc(r.title), esc(r.priority ?? 0), esc(stringifyRuleTableText(r.content_json))].join(";"))
  }
  return lines.join("\n")
}
