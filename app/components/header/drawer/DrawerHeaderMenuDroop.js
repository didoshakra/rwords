// components/header/drawer/DrawerHeaderMenuDroop.js
"use client"

import { useState } from "react"
import MultiLevelMenu from "@/app/components/MultiLevelMenu"
import { headMenu } from "@/app/data/dataMenu"

const drawerMenuStyle = {
  top: {
    item: "text-hOn dark:text-hOnD font-medium",
    itemHover: "hover:text-hOnHov hover:bg-hBgHov dark:hover:bg-hBgHovD dark:hover:text-hOnHovD",
  },
}

export default function DrawerHeaderMenuDroop({ setDrawerOpen }) {
  const [isOpen, setIsOpen] = useState(true)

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
        <span>Головне меню</span>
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
        <div className="px-2 pb-2">
          <MultiLevelMenu
            items={headMenu}
            setDrawerOpen={setDrawerOpen}
            isRowFirst={false}
            menuStyle={drawerMenuStyle}
          />
        </div>
      )}
    </section>
  )
}
