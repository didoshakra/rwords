// app/actions/blogActions.js
"use server"

import { sql } from "@/lib/dbConfig"
import { requireUser } from "@/lib/requireUser"

const canEdit = (user, ownerId) => user.role === "admin" || Number(user.id) === Number(ownerId)

// Пост: змінювати може тільки власник або адмін
async function requirePostOwner(id) {
  const user = await requireUser()
  const [post] = await sql`SELECT user_id FROM posts WHERE id = ${id}`
  if (!post) throw new Error("Пост не знайдено")
  if (!canEdit(user, post.user_id)) throw new Error("Недостатньо прав")
}

// Коментар: змінювати може тільки власник або адмін
async function requireCommentOwner(id) {
  const user = await requireUser()
  const [comment] = await sql`SELECT user_id FROM comments WHERE id = ${id}`
  if (!comment) throw new Error("Коментар не знайдено")
  if (!canEdit(user, comment.user_id)) throw new Error("Недостатньо прав")
}

export async function getPosts() {
  return await sql`
    SELECT posts.*, users.name AS user_name
    FROM posts
    LEFT JOIN users ON posts.user_id = users.id
    ORDER BY posts.created_at DESC
  `
}

export async function getPost(id) {
  const post = await sql`
    SELECT posts.*, users.name AS user_name
    FROM posts
    LEFT JOIN users ON posts.user_id = users.id
    WHERE posts.id = ${id}
    LIMIT 1
  `
  const comments = await sql`
    SELECT comments.*, users.name AS user_name
    FROM comments
    LEFT JOIN users ON comments.user_id = users.id
    WHERE comments.post_id = ${id}
    ORDER BY comments.created_at ASC
  `
  return { post: post[0], comments }
}

// Перший параметр лишено, щоб не змінювати сторінки; автор береться із сесії
export async function createPost(_userId, title, content) {
  const user = await requireUser()
  await sql`
    INSERT INTO posts (user_id, title, content)
    VALUES (${Number(user.id)}, ${title}, ${content})
  `
}

export async function getPostById(id) {
  const result = await sql`
    SELECT posts.*, users.name
    FROM posts
    LEFT JOIN users ON posts.user_id = users.id
    WHERE posts.id = ${id}
  `
  return result[0]
}

export async function getCommentsByPostId(postId) {
  return await sql`
    SELECT
      comments.id,
      comments.content,
      comments.created_at,
      users.name AS user_name
    FROM comments
    LEFT JOIN users ON comments.user_id = users.id
    WHERE comments.post_id = ${postId}
    ORDER BY comments.created_at ASC
  `
}

export async function addComment(post_id, _userId, content) {
  const user = await requireUser()
  await sql`
    INSERT INTO comments (post_id, user_id, content)
    VALUES (${post_id}, ${Number(user.id)}, ${content})
  `
}

export async function deletePost(id) {
  await requirePostOwner(id)
  await sql`DELETE FROM posts WHERE id = ${id}`
}

export async function updatePost(id, title, content) {
  await requirePostOwner(id)
  await sql`
    UPDATE posts
    SET title = ${title}, content = ${content}
    WHERE id = ${id}
  `
}

export async function updateComment(id, content) {
  await requireCommentOwner(id)
  await sql`
    UPDATE comments
    SET content = ${content}
    WHERE id = ${id}
  `
}

export async function deleteComment(id) {
  await requireCommentOwner(id)
  await sql`DELETE FROM comments WHERE id = ${id}`
}
