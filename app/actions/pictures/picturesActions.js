// app/actions/pictures/picturesActions.js
"use server"

import { sql } from "@/lib/dbConfig"
import cloudinary from "@/lib/cloudinary"
import { requireUser } from "@/lib/requireUser"

const canEdit = (user, ownerId) => user.role === "admin" || Number(user.id) === Number(ownerId)

export async function getPictureById(id) {
  if (!id) throw new Error("ID картинки не передано")

  const result = await sql`
    SELECT pictures.*, users.name AS user_name
    FROM pictures
    LEFT JOIN users ON pictures.user_id = users.id
    WHERE pictures.id = ${id}
  `
  return result[0] || null
}

export async function getPictures() {
  const result = await sql`
    SELECT pictures.*, users.name AS user_name
    FROM pictures
    LEFT JOIN users ON pictures.user_id = users.id
    ORDER BY pictures.pn, pictures.id
  `
  return result
}

export async function createPictureFromFile({ file, pictures_name, title, topic_id }) {
  const user = await requireUser()
  if (!file) throw new Error("Файл не переданий")
  const originalBytes = file.size

  const isVideo = file.type.startsWith("video/")
  const media_type = isVideo ? "video" : "image"

  const buffer = Buffer.from(await file.arrayBuffer())
  const uploadResult = await new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream(
        {
          folder: "pictures",
          resource_type: media_type,
          ...(isVideo ? {} : { format: "webp", quality: "auto" }),
        },
        (error, result) => {
          if (error) reject(error)
          else resolve(result)
        },
      )
      .end(buffer)
  })

  const targetTopicId = topic_id || 1
  const maxPnRes = await sql`SELECT MAX(pn) AS maxpn FROM pictures WHERE topic_id = ${targetTopicId}`
  const pn = (maxPnRes[0].maxpn || 0) + 1

  const result = await sql`
    INSERT INTO pictures
      (pictures_name, title, file_name, url, format, width, height, bytes, original_bytes, public_id, topic_id, user_id, pn, media_type)
    VALUES
      (
        ${pictures_name || file.name},
        ${title || pictures_name || file.name},
        ${file.name},
        ${uploadResult.secure_url},
        ${uploadResult.format},
        ${uploadResult.width || null},
        ${uploadResult.height || null},
        ${uploadResult.bytes},
        ${originalBytes},
        ${uploadResult.public_id},
        ${targetTopicId},
        ${Number(user.id)},
        ${pn},
        ${media_type}
      )
    RETURNING *
  `

  return result[0]
}

export async function updatePicture(id, form) {
  const user = await requireUser()

  const result = await sql`SELECT * FROM pictures WHERE id = ${id}`
  const picture = result[0]
  if (!picture) throw new Error("Картину не знайдено")
  if (!canEdit(user, picture.user_id)) throw new Error("Недостатньо прав для редагування")

  const pictures_name = form.pictures_name?.trim() ?? picture.pictures_name
  const title = form.title?.trim() ?? picture.title
  const topic_id = form.topic_id ?? picture.topic_id

  // pn міняємо лише якщо картинка перейшла в іншу тему
  let pn = null
  if (Number(topic_id) !== Number(picture.topic_id)) {
    const maxPnRes = await sql`SELECT MAX(pn) AS maxpn FROM pictures WHERE topic_id = ${topic_id}`
    pn = (maxPnRes[0].maxpn || 0) + 1
  }

  await sql`
    UPDATE pictures
    SET pictures_name = ${pictures_name},
        title = ${title},
        topic_id = ${topic_id}
        ${pn !== null ? sql`, pn = ${pn}` : sql``}
    WHERE id = ${id}
  `
}

// Видалення: адмін усі, інші лише свої (також видаляє з Cloudinary)
export async function deletePictures(ids) {
  const user = await requireUser()
  if (!Array.isArray(ids) || ids.length === 0) return

  const pictures = await sql`
    SELECT id, public_id, user_id
    FROM pictures
    WHERE id = ANY(${ids})
  `

  const allowed = pictures.filter((p) => canEdit(user, p.user_id))
  if (allowed.length === 0) return

  const allowedIds = allowed.map((p) => p.id)
  const publicIds = allowed.map((p) => p.public_id).filter(Boolean)

  if (publicIds.length > 0) {
    await cloudinary.api.delete_resources(publicIds)
  }

  await sql`DELETE FROM pictures WHERE id = ANY(${allowedIds})`
}

export async function updatePicturePn(id, pn) {
  const user = await requireUser()

  const [pictures] = await sql`SELECT user_id FROM pictures WHERE id = ${id}`
  if (!pictures) throw new Error("Картинку не знайдено")
  if (!canEdit(user, pictures.user_id)) throw new Error("Недостатньо прав")

  await sql`UPDATE pictures SET pn = ${pn} WHERE id = ${id}`
}
