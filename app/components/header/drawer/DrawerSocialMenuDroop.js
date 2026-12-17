// components/header/drawer/DrawerSocialMenuDroop.js
"use client"

import { useState } from "react"
import SocialLinks from "../../SocialLinks"

export default function DrawerSocialMenuDroop() {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <section className="py-2">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex w-full items-center justify-between px-4 py-3
                   text-left text-lg font-semibold italic
                   text-hOn transition-colors hover:bg-hBgHov
                   dark:text-hOnD dark:hover:bg-hBgHovD"
        aria-expanded={isOpen}
      >
        <span>Контакти</span>
        <svg
          className={`h-5 w-5 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      {isOpen && (
        <div className="px-5 py-3">
          <SocialLinks size="lg" className="flex flex-wrap gap-4" />
        </div>
      )}
    </section>
  )
}
