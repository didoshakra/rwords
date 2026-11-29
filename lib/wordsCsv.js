// lib/wordsCsv.js
// Експорт слів у текст у форматі імпорту (lib/importParser.js):
//   // коментар
//   **Секція[;посилання]
//   *Тема[;посилання]
//   #слово;переклад;група;тип;img   <- лише колонки, у яких є дані
//   рядки слів (порожні клітинки в кінці рядка відкидаються)
// Поля БД: word = слово рідною, translation = іноземний текст, img = посилання. Розділювач ";".

const cell = (v) => {
  const s = String(v ?? "")
    .replace(/[\r\n\t]+/g, " ")
    .trim()
  // у лапки, якщо є ; або ", а також якщо рядок інакше прочитався б як секція, тема, заголовок чи коментар
  return /[;"]/.test(s) || /^(#|\*|\/\/)/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

const byPn = (a, b) => (a.pn ?? 0) - (b.pn ?? 0) || a.id - b.id

// Усі можливі колонки: ключ поля, назва в заголовку
const ALL_COLUMNS = [
  { key: "word", label: "слово" },
  { key: "translation", label: "переклад" },
  { key: "group_key", label: "група" },
  { key: "type", label: "тип" },
  { key: "img", label: "img" },
]

// words: вибрані слова; topics, sections: усі наявні (для порядку й назв)
export function buildWordsExportText({ words, topics, sections }) {
  const wordsByTopic = new Map()
  for (const w of words) {
    if (!wordsByTopic.has(w.topic_id)) wordsByTopic.set(w.topic_id, [])
    wordsByTopic.get(w.topic_id).push(w)
  }

  const topicsBySection = new Map()
  for (const t of [...topics].sort(byPn)) {
    if (!wordsByTopic.has(t.id)) continue
    const key = sections.some((s) => s.id === t.section_id) ? t.section_id : "none"
    if (!topicsBySection.has(key)) topicsBySection.set(key, [])
    topicsBySection.get(key).push(t)
  }

  const secList = [...sections].sort(byPn).filter((s) => topicsBySection.has(s.id))
  if (topicsBySection.has("none")) secList.push({ id: "none", name: "Без секції", link: "" })

  // У заголовок йдуть лише колонки, де є дані (слово чи переклад хоча б одна з двох)
  const hasData = (key) => words.some((w) => String(w[key] ?? "").trim() !== "")
  let cols = ALL_COLUMNS.filter((c) => hasData(c.key))
  if (!cols.some((c) => c.key === "word" || c.key === "translation")) cols = [ALL_COLUMNS[0], ALL_COLUMNS[1], ...cols]

  const out = []
  let nTopics = 0
  let nWords = 0
  out.push(`// Експорт RWords: ${words.length} слів, ${new Date().toISOString().slice(0, 10)}`)
  out.push("// Можливі поля: " + ALL_COLUMNS.map((c) => c.label).join(";"))
  out.push("#" + cols.map((c) => c.label).join(";"))

  for (const s of secList) {
    out.push("**" + cell(s.name) + (s.link ? ";" + cell(s.link) : ""))
    for (const t of topicsBySection.get(s.id)) {
      out.push("*" + cell(t.name) + (t.link ? ";" + cell(t.link) : ""))
      nTopics++
      for (const w of [...wordsByTopic.get(t.id)].sort(byPn)) {
        const cells = cols.map((c) => cell(w[c.key]))
        while (cells.length > 0 && cells[cells.length - 1] === "") cells.pop() // порожні в кінці не пишемо
        if (cells.length === 0) continue
        out.push(cells.join(";"))
        nWords++
      }
    }
  }

  return { text: out.join("\n"), counts: { sections: secList.length, topics: nTopics, words: nWords } }
}
