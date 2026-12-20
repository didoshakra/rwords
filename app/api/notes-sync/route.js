// app/api/notes-sync/route.js
import { getServerSession } from "next-auth"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"
import { sql } from "@/lib/dbConfig"

const MAX_ITEMS = 5000
const str = (v, max) => String(v ?? "").slice(0, max)
const isUuid = (v) => typeof v === "string" && v.length >= 8 && v.length <= 64

async function currentUserId() {
  const session = await getServerSession(authOptions)
  return session?.user?.id ? Number(session.user.id) : null
}

async function getSectionId(uid, name) {
  const [row] = await sql`
    INSERT INTO note_section (user_id, name, pn)
    VALUES (
      ${uid}, ${name},
      (SELECT COALESCE(MAX(pn), 0) + 1 FROM note_section WHERE user_id = ${uid})
    )
    ON CONFLICT (user_id, name) DO UPDATE SET name = EXCLUDED.name
    RETURNING id
  `
  return row.id
}

// Застосунок -> сайт. Приймає лише записи з origin 'app'; власник береться із сесії.
export async function POST(req) {
  const uid = await currentUserId()
  if (!uid) return Response.json({ error: "Unauthorized" }, { status: 401 })

  let body
  try {
    body = await req.json()
  } catch {
    return Response.json({ error: "Bad JSON" }, { status: 400 })
  }
  const themes = Array.isArray(body.themes) ? body.themes : []
  const notes = Array.isArray(body.notes) ? body.notes : []
  if (themes.length + notes.length > MAX_ITEMS) {
    return Response.json({ error: "Забагато записів за раз" }, { status: 413 })
  }

  const done = { themes: [], notes: [] }
  let rejected = 0

  try {
    for (const t of themes) {
      if (!isUuid(t.uuid)) {
        rejected++
        continue
      }
      const [ex] = await sql`SELECT id, user_id, origin, updated_at FROM note_themes WHERE uuid = ${t.uuid}`
      if (ex && (Number(ex.user_id) !== uid || ex.origin !== "app")) {
        rejected++
        continue
      }
      const upd = Number(t.updated_at) || 0

      if (t.deleted_at) {
        if (ex) await sql`DELETE FROM note_themes WHERE id = ${ex.id}`
        done.themes.push(t.uuid)
        continue
      }

      const secName = str(t.section_name, 100).trim()
      if (!secName) {
        rejected++
        continue
      }
      if (!ex) {
        const sid = await getSectionId(uid, secName)
        await sql`
          INSERT INTO note_themes (user_id, section_id, name, comment, flag, pn, uuid, origin, updated_at)
          VALUES (${uid}, ${sid}, ${str(t.name, 300)}, ${str(t.comment, 2000)}, ${!!t.flag},
                  ${Number(t.pn) || 0}, ${t.uuid}, 'app', ${upd})
        `
      } else if (upd > Number(ex.updated_at || 0)) {
        const sid = await getSectionId(uid, secName)
        await sql`
          UPDATE note_themes
          SET section_id = ${sid}, name = ${str(t.name, 300)}, comment = ${str(t.comment, 2000)},
              flag = ${!!t.flag}, updated_at = ${upd}
          WHERE id = ${ex.id}
        `
      }
      done.themes.push(t.uuid)
    }

    for (const n of notes) {
      if (!isUuid(n.uuid)) {
        rejected++
        continue
      }
      const [ex] = await sql`SELECT id, user_id, origin, updated_at FROM notes WHERE uuid = ${n.uuid}`
      if (ex && (Number(ex.user_id) !== uid || ex.origin !== "app")) {
        rejected++
        continue
      }
      const upd = Number(n.updated_at) || 0

      if (n.deleted_at) {
        if (ex) await sql`DELETE FROM notes WHERE id = ${ex.id}`
        done.notes.push(n.uuid)
        continue
      }

      if (!ex) {
        const [th] = await sql`
          SELECT id FROM note_themes WHERE uuid = ${String(n.theme_uuid || "")} AND user_id = ${uid} AND origin = 'app'
        `
        if (!th) {
          rejected++
          continue
        }
        await sql`
          INSERT INTO notes (user_id, theme_id, text, done, pn, uuid, origin, updated_at)
          VALUES (${uid}, ${th.id}, ${str(n.text, 20000)}, ${!!n.done}, ${Number(n.pn) || 0}, ${n.uuid}, 'app', ${upd})
        `
      } else if (upd > Number(ex.updated_at || 0)) {
        await sql`
          UPDATE notes SET text = ${str(n.text, 20000)}, done = ${!!n.done}, updated_at = ${upd}
          WHERE id = ${ex.id}
        `
      }
      done.notes.push(n.uuid)
    }

    return Response.json({ ok: true, done, rejected })
  } catch (err) {
    console.error("notes-sync POST:", err.message, err.stack)
    return Response.json({ error: "Server error" }, { status: 500 })
  }
}

// Сайт -> застосунок. Віддає записи з origin 'site' поточного користувача.
export async function GET() {
  const uid = await currentUserId()
  if (!uid) return Response.json({ error: "Unauthorized" }, { status: 401 })
  try {
    const themes = await sql`
      SELECT t.uuid, t.name, t.comment, t.flag, t.pn, t.updated_at, s.name AS section_name
      FROM note_themes t JOIN note_section s ON s.id = t.section_id
      WHERE t.user_id = ${uid} AND t.origin = 'site' AND t.deleted_at IS NULL
    `
    const notes = await sql`
      SELECT n.uuid, n.text, n.done, n.pn, n.updated_at, t.uuid AS theme_uuid
      FROM notes n JOIN note_themes t ON t.id = n.theme_id
      WHERE n.user_id = ${uid} AND n.origin = 'site' AND n.deleted_at IS NULL AND t.deleted_at IS NULL
    `
    return Response.json(
      {
        themes: themes.map((t) => ({ ...t, flag: !!t.flag, updated_at: Number(t.updated_at) })),
        notes: notes.map((n) => ({ ...n, done: !!n.done, updated_at: Number(n.updated_at) })),
      },
      { headers: { "cache-control": "no-store" } },
    )
  } catch (err) {
    console.error("notes-sync GET:", err.message, err.stack)
    return Response.json({ error: "Server error" }, { status: 500 })
  }
}
