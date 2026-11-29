// /app/api/export/route.js
// Експорт у застосунок: теми зі словами (?ids=), правила (?rules=), уроки (?lessons=).
// schemaVersion 2. Статус уроку береться із серверної сесії (гість = planned).
import { sql } from "@/lib/dbConfig"
import { getOptionalUser } from "@/lib/requireUser"
import { normalizeRuleContent } from "@/lib/ruleTable"

const parseIds = (value) =>
  [...new Set((value || "").split(",").map((s) => parseInt(s, 10)))].filter((n) => Number.isInteger(n) && n > 0)

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url)
    const topicIdSet = new Set(parseIds(searchParams.get("ids")))
    const ruleIdSet = new Set(parseIds(searchParams.get("rules")))
    const lessonIds = parseIds(searchParams.get("lessons"))

    if (topicIdSet.size === 0 && ruleIdSet.size === 0 && lessonIds.length === 0) {
      return new Response(JSON.stringify({ error: "Provide ?ids=, ?rules= or ?lessons=" }), { status: 400 })
    }

    // 1) Уроки, їхній склад і персональний статус
    let lessons = []
    let lessonTopics = []
    let lessonRules = []
    if (lessonIds.length) {
      const user = await getOptionalUser()
      const uid = user ? Number(user.id) : 0
      lessons = await sql`
        SELECT l.id, l.pn, l.title, l.description,
          COALESCE(p.status, 'planned') AS status
        FROM lessons l
        LEFT JOIN lesson_progress p ON p.lesson_id = l.id AND p.user_id = ${uid}
        WHERE l.id = ANY(${lessonIds}::int[])
        ORDER BY l.pn, l.id
      `
      lessonTopics = await sql`
        SELECT lesson_id, topic_id, pn
        FROM lesson_topics
        WHERE lesson_id = ANY(${lessonIds}::int[])
        ORDER BY lesson_id, pn
      `
      lessonRules = await sql`
        SELECT lesson_id, rule_id, pn
        FROM lesson_rules
        WHERE lesson_id = ANY(${lessonIds}::int[])
        ORDER BY lesson_id, pn
      `
      lessonTopics.forEach((x) => topicIdSet.add(x.topic_id))
      lessonRules.forEach((x) => ruleIdSet.add(x.rule_id))
    }

    // 2) Теми
    const topicIds = [...topicIdSet]
    const topics = topicIds.length
      ? await sql`
          SELECT id, section_id, name, link, pn
          FROM topics
          WHERE id = ANY(${topicIds}::int[])
          ORDER BY pn, id
        `
      : []

    // 3) Відповідні секції
    const sectionIds = Array.from(new Set(topics.map((t) => t.section_id).filter((n) => n != null)))
    const sections = sectionIds.length
      ? await sql`
          SELECT id, name, pn, link
          FROM sections
          WHERE id = ANY(${sectionIds}::int[])
          ORDER BY pn, id
        `
      : []

    // 4) Слова обраних тем
    const words = topicIds.length
      ? await sql`
          SELECT id, topic_id, word, translation, img, pn, group_key, type
          FROM words
          WHERE topic_id = ANY(${topicIds}::int[])
          ORDER BY pn, id
        `
      : []

    // 5) Правила (content_json віддаємо текстом JSON, як у застосунку)
    const ruleIds = [...ruleIdSet]
    const rulesRaw = ruleIds.length
      ? await sql`
          SELECT id, pn, title, priority, content_json
          FROM rules
          WHERE id = ANY(${ruleIds}::int[])
          ORDER BY pn, id
        `
      : []
    // content_json у БД може бути об'єктом або JSON-рядком; у застосунок віддаємо один раз закодований текст
    const rules = rulesRaw
      .map((r) => {
        const content = normalizeRuleContent(r.content_json)
        return content ? { ...r, content_json: JSON.stringify(content) } : null
      })
      .filter(Boolean)
      
    const payload = {
      schemaVersion: 2,
      exportedAt: new Date().toISOString(),
      sections,
      topics,
      words,
      rules,
      lessons,
      lesson_topics: lessonTopics,
      lesson_rules: lessonRules,
    }

    return new Response(JSON.stringify(payload), {
      status: 200,
      headers: {
        "content-type": "application/json",
        "cache-control": "no-store",
      },
    })
  } catch (err) {
    console.error(err)
    return new Response(JSON.stringify({ error: err.message || "Unknown error" }), { status: 500 })
  }
}
