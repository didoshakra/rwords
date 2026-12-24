// app/components/ScrollTopButton.js
"use client"

import { useEffect, useState } from "react"
import { ArrowUp } from "lucide-react"

export default function ScrollTopButton() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 400)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  if (!visible) return null

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      title="Нагору"
      aria-label="Нагору"
      className="fixed bottom-4 right-4 z-40 w-11 h-11 rounded-full flex items-center justify-center shadow-lg bg-bt1Bg dark:bg-bt1BgD hover:bg-bt1BgHov text-bt1On dark:text-bt1OnD transition-colors"
    >
      <ArrowUp size={22} />
    </button>
  )
}
