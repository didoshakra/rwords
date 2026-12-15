// app/gallery/[id]/PictureView.jsx
"use client"

import React, { useEffect, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"

export default function PictureView({ picture, pictureIds = [] }) {
  const router = useRouter()

  if (!picture) {
    return (
      <main className="fixed inset-0 z-[9999] bg-black flex items-center justify-center text-white">
        <div className="text-center">
          <p className="mb-4">Картинку не знайдено</p>
          <Link href="/gallery" className="underline">
            Повернутися в галерею
          </Link>
        </div>
      </main>
    )
  }

  return <GalleryViewer picture={picture} pictureIds={pictureIds} router={router} />
}

function GalleryViewer({ picture, pictureIds, router }) {
  const [zoom, setZoom] = useState(false)

  const currentIndex = pictureIds.indexOf(String(picture.id))
  const hasNavigation = currentIndex !== -1

  const goToPicture = (index) => {
    if (index < 0 || index >= pictureIds.length) return

    router.push(`/gallery/${pictureIds[index]}?ids=${pictureIds.join(",")}`)
  }

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === "Escape") router.push("/gallery")
      if (e.key === "ArrowLeft") goToPicture(currentIndex - 1)
      if (e.key === "ArrowRight") goToPicture(currentIndex + 1)
    }

    window.addEventListener("keydown", handleKey)

    const oldOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"

    return () => {
      window.removeEventListener("keydown", handleKey)
      document.body.style.overflow = oldOverflow
    }
  }, [router, currentIndex, pictureIds])

  return (
    <main className="fixed inset-0 z-[9999] bg-black text-white flex flex-col overflow-hidden">
      {/* Верхня панель */}
      <header className="shrink-0 h-14 flex items-center justify-between px-4 bg-black/90 border-b border-white/20">
        <Link href="/gallery" className="px-3 py-2 rounded hover:bg-white/20">
          ‹ Назад
        </Link>

        <h2 className="text-sm md:text-lg font-medium text-center truncate px-2">{picture.pictures_name}</h2>

        <button
          onClick={() => router.push("/gallery")}
          className="text-2xl px-3 hover:text-gray-300"
          aria-label="Закрити"
        >
          ×
        </button>
      </header>

      {/* Область перегляду */}
      <div className="flex-1 min-h-0 overflow-auto flex items-center justify-center p-2 md:p-4">
        {picture.media_type === "video" ? (
          <video src={picture.url} className="max-w-full max-h-full object-contain" controls autoPlay playsInline />
        ) : (
          <div
            className={`relative shrink-0 ${zoom ? "w-auto h-auto" : "w-full h-full"}`}
            onDoubleClick={() => setZoom(!zoom)}
          >
            <Image
              src={picture.url}
              alt={picture.pictures_name || "Picture"}
              width={1600}
              height={1200}
              className={zoom ? "w-auto h-auto max-w-none" : "w-full h-full object-contain"}
              sizes="100vw"
              priority
              unoptimized
            />
          </div>
        )}
      </div>

      {/* Нижня панель */}
      <footer className="shrink-0 min-h-12 flex items-center justify-between gap-2 px-3 bg-black/90 border-t border-white/20">
        <button
          onClick={() => goToPicture(currentIndex - 1)}
          disabled={!hasNavigation || currentIndex <= 0}
          className="px-3 py-2 rounded hover:bg-white/20 disabled:opacity-30 disabled:cursor-not-allowed"
        >
          ‹ Попередня
        </button>

        <span className="text-xs text-gray-400">
          {hasNavigation ? `${currentIndex + 1} / ${pictureIds.length}` : ""}
        </span>

        <button
          onClick={() => goToPicture(currentIndex + 1)}
          disabled={!hasNavigation || currentIndex >= pictureIds.length - 1}
          className="px-3 py-2 rounded hover:bg-white/20 disabled:opacity-30 disabled:cursor-not-allowed"
        >
          Наступна ›
        </button>
      </footer>
    </main>
  )
}
