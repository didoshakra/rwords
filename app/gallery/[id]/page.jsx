// app/gallery/[id]/page.jsx
import React from "react"
import { getPictureById } from "@/app/actions/pictures/picturesActions"
import PictureView from "./PictureView"

export default async function PicturePage({ params, searchParams }) {
  const { id } = await params
  const query = await searchParams

  if (!id) throw new Error("ID картинки не передано")

  const picture = await getPictureById(id)

  const pictureIds = (query?.ids || "").split(",").filter(Boolean)

  return <PictureView picture={picture} pictureIds={pictureIds} />
}
