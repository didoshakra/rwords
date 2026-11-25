// lib/wordsCsv.js
// Експорт слів у текст у форматі імпорту (lib/importParser.js):
//   // коментар
//   **Секція[;посилання]
//   *Тема[;посилання]
//   #слово;переклад;група;тип;посилання
//   рядки слів
// Поля БД: word = слово рідною, translation = іноземний текст. Розділювач ";".

const cell = (v) => {
  const s = String(v ?? "")
    .replace(/[\r\n\t]+/g, " ")
    .trim()
  // у лапки, якщо є ; або ", а також якщо рядок інакше прочитався б як секція, тема, заголовок чи коментар
  return /[;"]/.test(s) || /^(#|\*|\/\/)/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

const byPn = (a, b) => (a.pn ?? 0) - (b.pn ?? 0) || a.id - b.id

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

  const out = []
  let nTopics = 0
  let nWords = 0
  out.push(`// Експорт RWords: ${words.length} слів, ${new Date().toISOString().slice(0, 10)}`)
  out.push("#слово;переклад;група;тип;посилання")

  for (const s of secList) {
    out.push("**" + cell(s.name) + (s.link ? ";" + cell(s.link) : ""))
    for (const t of topicsBySection.get(s.id)) {
      out.push("*" + cell(t.name) + (t.link ? ";" + cell(t.link) : ""))
      nTopics++
      for (const w of [...wordsByTopic.get(t.id)].sort(byPn)) {
        out.push([cell(w.word), cell(w.translation), cell(w.group_key), cell(w.type), cell(w.img)].join(";"))
        nWords++
      }
    }
  }

  return { text: out.join("\n"), counts: { sections: secList.length, topics: nTopics, words: nWords } }
}
