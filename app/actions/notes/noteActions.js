// app/actions/notes/noteActions.js
"use server"

import { randomUUID } from "crypto"
import { sql } from "@/lib/dbConfig"
import { requireUser } from "@/lib/requireUser"

// Нотатки особисті: кожен (і адмін теж) бачить і править лише свої.
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/
const now = () => Date.now()

async function getOrCreateSection(uid, date) {
  if (!DATE_RE.test(String(date || ""))) throw new Error("Дата має бути у форматі РРРР-ММ-ДД")
  const [row] = await sql`
    INSERT INTO note_section (user_id, name, pn)
    VALUES (
      ${uid}, ${date},
      (SELECT COALESCE(MAX(pn), 0) + 1 FROM note_section WHERE user_id = ${uid})
    )
    ON CONFLICT (user_id, name) DO UPDATE SET name = EXCLUDED.name
    RETURNING id
  `
  return row.id
}

async function createThemeInternal(uid, date, name, comment = "") {
  const sectionId = await getOrCreateSection(uid, date)
  const [row] = await sql`
    INSERT INTO note_themes (user_id, section_id, name, comment, pn, uuid, origin, updated_at)
    VALUES (
      ${uid}, ${sectionId}, ${name}, ${comment},
      (SELECT COALESCE(MAX(pn), 0) + 1 FROM note_themes WHERE section_id = ${sectionId}),
      ${randomUUID()}, 'site', ${now()}
    )
    RETURNING id
  `
  return row.id
}

export async function getNotesData() {
  const user = await requireUser()
  const uid = Number(user.id)
  const sections = await sql`
    SELECT id, name, pn, user_id FROM note_section
    WHERE user_id = ${uid} ORDER BY name DESC
  `
  const themes = await sql`
    SELECT id, section_id, name, comment, flag, pn, user_id, origin, updated_at FROM note_themes
    WHERE user_id = ${uid} AND deleted_at IS NULL ORDER BY pn, id
  `
  const notes = await sql`
    SELECT id, theme_id, text, done, pn, user_id, origin, updated_at FROM notes
    WHERE user_id = ${uid} AND deleted_at IS NULL ORDER BY pn, id
  `
  return { sections, themes, notes }
}

// Нова нотатка. theme_id = існуюча тема; інакше створюється тема theme_name у дні date.
export async function createNote({ date, theme_id, theme_name, text }) {
  const user = await requireUser()
  const uid = Number(user.id)
  const clean = String(text || "").trim()
  if (!clean) throw new Error("Введіть текст нотатки")

  let themeId
  if (theme_id) {
    const [t] = await sql`
      SELECT id FROM note_themes
      WHERE id = ${Number(theme_id)} AND user_id = ${uid} AND deleted_at IS NULL AND origin = 'site'
    `
    if (!t) throw new Error("Тему не знайдено або її створено в застосунку (лише для читання)")
    themeId = t.id
  } else {
    const name = String(theme_name || "").trim()
    if (!name) throw new Error("Введіть назву теми")
    themeId = await createThemeInternal(uid, date, name)
  }

  await sql`
    INSERT INTO notes (user_id, theme_id, text, pn, uuid, origin, updated_at)
    VALUES (
      ${uid}, ${themeId}, ${clean},
      (SELECT COALESCE(MAX(pn), 0) + 1 FROM notes WHERE theme_id = ${themeId}),
      ${randomUUID()}, 'site', ${now()}
    )
  `
}

export async function updateNote(id, text) {
  const user = await requireUser()
  const clean = String(text || "").trim()
  if (!clean) throw new Error("Введіть текст нотатки")
  const rows = await sql`
    UPDATE notes SET text = ${clean}, updated_at = ${now()}
    WHERE id = ${Number(id)} AND user_id = ${Number(user.id)} AND deleted_at IS NULL AND origin = 'site'
    RETURNING id
  `
  if (rows.length === 0)
    if (rows.length === 0) throw new Error("Нотатку не знайдено або її створено в застосунку (лише для читання)")
}

export async function deleteNotes(ids) {
  const user = await requireUser()
  if (!Array.isArray(ids) || ids.length === 0) return
    await sql`DELETE FROM notes WHERE id = ANY(${ids}::int[]) AND user_id = ${Number(user.id)} AND origin = 'site'`
}

export async function createTheme({ date, name, comment }) {
  const user = await requireUser()
  const clean = String(name || "").trim()
  if (!clean) throw new Error("Введіть назву теми")
  return await createThemeInternal(Number(user.id), date, clean, String(comment || "").trim())
}

export async function updateTheme(id, { date, name, comment }) {
  const user = await requireUser()
  const uid = Number(user.id)
  const clean = String(name || "").trim()
  const cmt = String(comment || "").trim()
  if (!clean) throw new Error("Введіть назву теми")

  const [existing] = await sql`
    SELECT id, section_id FROM note_themes
    WHERE id = ${Number(id)} AND user_id = ${uid} AND deleted_at IS NULL AND origin = 'site'
  `
  if (!existing) throw new Error("Тему не знайдено або її створено в застосунку (лише для читання)")

  const sectionId = await getOrCreateSection(uid, date)
  if (sectionId !== existing.section_id) {
    await sql`
      UPDATE note_themes
      SET name = ${clean}, comment = ${cmt}, section_id = ${sectionId}, updated_at = ${now()},
          pn = (SELECT COALESCE(MAX(pn), 0) + 1 FROM note_themes WHERE section_id = ${sectionId})
      WHERE id = ${existing.id}
    `
  } else {
    await sql`
      UPDATE note_themes SET name = ${clean}, comment = ${cmt}, updated_at = ${now()}
      WHERE id = ${existing.id}
    `
  }
}

// Каскадом видаляє й нотатки тем
export async function deleteThemes(ids) {
  const user = await requireUser()
  if (!Array.isArray(ids) || ids.length === 0) return
    await sql`DELETE FROM note_themes WHERE id = ANY(${ids}::int[]) AND user_id = ${Number(user.id)} AND origin = 'site'`
}

// Каскадом видаляє теми й нотатки дня
export async function deleteSections(ids) {
  const user = await requireUser()
  if (!Array.isArray(ids) || ids.length === 0) return
    await sql`
    DELETE FROM note_section
    WHERE id = ANY(${ids}::int[]) AND user_id = ${Number(user.id)}
      AND NOT EXISTS (SELECT 1 FROM note_themes t WHERE t.section_id = note_section.id AND t.origin = 'app')
  `
}

// Порядок локальний: updated_at не змінюємо
export async function updateThemesPn(items) {
  const user = await requireUser()
  if (!items || items.length === 0) return
  const ids = items.map((t) => t.id)
  const pns = items.map((t) => t.pn)
  await sql`
    UPDATE note_themes AS t SET pn = v.pn
    FROM unnest(${ids}::int[], ${pns}::int[]) AS v(id, pn)
    WHERE t.id = v.id AND t.user_id = ${Number(user.id)}
  `
}

export async function updateNotesPn(items) {
  const user = await requireUser()
  if (!items || items.length === 0) return
  const ids = items.map((n) => n.id)
  const pns = items.map((n) => n.pn)
  await sql`
    UPDATE notes AS n SET pn = v.pn
    FROM unnest(${ids}::int[], ${pns}::int[]) AS v(id, pn)
    WHERE n.id = v.id AND n.user_id = ${Number(user.id)}
  `
}

// Перемикає зірку теми. Оновлює updated_at, щоб зміна дійшла до застосунку.
export async function toggleThemeFlag(id) {
  const user = await requireUser()
  const rows = await sql`
    UPDATE note_themes
    SET flag = NOT COALESCE(flag, false), updated_at = ${now()}
    WHERE id = ${Number(id)} AND user_id = ${Number(user.id)} AND deleted_at IS NULL AND origin = 'site'
    RETURNING flag
  `
  if (rows.length === 0) throw new Error("Тему не знайдено або її створено в застосунку (лише для читання)")
  return rows[0].flag
}

export async function toggleNoteDone(id) {
  const user = await requireUser()
  const rows = await sql`
    UPDATE notes
    SET done = NOT COALESCE(done, false), updated_at = ${now()}
    WHERE id = ${Number(id)} AND user_id = ${Number(user.id)} AND deleted_at IS NULL AND origin = 'site'
    RETURNING done
  `
  if (rows.length === 0)
    if (rows.length === 0) throw new Error("Нотатку не знайдено або її створено в застосунку (лише для читання)")
  return rows[0].done
}
