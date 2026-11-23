// lib/ruleTable.js
// Перетворення тексту з "|" у { columns, rows } і назад.
// Формат: перший рядок = заголовки, далі рядки таблиці, комірки через "|".

// content_json може прийти об'єктом або JSON-рядком (також подвійно закодованим).
// Повертає { columns, rows } або null, якщо розібрати не вдалося.
export function normalizeRuleContent(content) {
  let c = content
  for (let i = 0; i < 2 && typeof c === "string"; i++) {
    try {
      c = JSON.parse(c)
    } catch {
      return null
    }
  }
  if (!c || !Array.isArray(c.columns)) return null
  return { columns: c.columns, rows: Array.isArray(c.rows) ? c.rows : [] }
}

export function parseRuleTableText(text) {
  const lines = String(text || "")
    .split(/\r?\n/)
    .map((l, i) => ({ line: l, n: i + 1 }))
    .filter((x) => x.line.trim() !== "")

  if (lines.length === 0) throw new Error("Порожній текст таблиці")

  const split = (s) => s.split("|").map((c) => c.trim())
  const columns = split(lines[0].line)
  if (columns.length < 1 || columns.every((c) => c === "")) {
    throw new Error("Перший рядок має містити заголовки")
  }

  const rows = []
  for (let i = 1; i < lines.length; i++) {
    const cells = split(lines[i].line)
    if (cells.length !== columns.length) {
      throw new Error(`Рядок ${lines[i].n}: ${cells.length} комірок, а заголовків ${columns.length}`)
    }
    rows.push(cells)
  }
  return { columns, rows }
}

export function stringifyRuleTableText(content) {
  const c = normalizeRuleContent(content)
  if (!c) return ""
  const out = [c.columns.join(" | ")]
  for (const row of c.rows) {
    out.push((Array.isArray(row) ? row : []).join(" | "))
  }
  return out.join("\n")
}
