// app/components/MultiLevelMenu.js
"use client"

import { useState } from "react"
import Link from "next/link"
import { useSession } from "next-auth/react"
import { useDatabase } from "@/app/context/DatabaseContext"
import { useAuth } from "@/app/context/AuthContext"

const MenuItem = ({ item, depth = 0, setDrawerOpen, isRowFirst, menuStyle }) => {
  const { isDatabaseReady } = useDatabase()
  const { isFromApp } = useAuth()
  const { data: session } = useSession()
  const [open, setOpen] = useState(false)

  if (item.roles) {
    const user = session?.user
    const hasAccess = isFromApp ? item.roles.includes("user") : user ? item.roles.includes(user.role) : !isDatabaseReady

    if (!hasAccess) return null
  }

  const hasSubmenu = Boolean(item.submenu?.length)
  const isRoot = depth === 0

  const closeDrawer = () => setDrawerOpen?.(false)

  const itemClass = `
    flex min-h-10 w-full items-center justify-between gap-2
    rounded-lg px-3 py-2 text-left transition-colors
    ${
      isRoot
        ? `${menuStyle.top?.item || ""} ${menuStyle.top?.itemHover || ""}`
        : `font-medium text-level${depth % 4} dark:text-hOnD hover:bg-hBgHov hover:text-hOnHov dark:hover:bg-hBgHovD dark:hover:text-hOnHovD`
    }
  `

  const arrow = (
    <svg
      className={`h-5 w-5 shrink-0 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <polyline points="6 9 12 15 18 9" />
    </svg>
  )

  return (
    <li className="relative list-none">
      <div className={itemClass}>
        {item.url ? (
          <Link href={item.url} className="min-w-0 flex-1 no-underline" onClick={closeDrawer}>
            {item.title}
          </Link>
        ) : (
          <button
            type="button"
            className="min-w-0 flex-1 text-left"
            onClick={() => {
              if (hasSubmenu) setOpen((prev) => !prev)
            }}
          >
            {item.title}
          </button>
        )}

        {hasSubmenu && (
          <button
            type="button"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md
                       hover:bg-hBgHov dark:hover:bg-hBgHovD"
            onClick={() => setOpen((prev) => !prev)}
            aria-label={open ? "Згорнути підменю" : "Розгорнути підменю"}
            aria-expanded={open}
          >
            {arrow}
          </button>
        )}
      </div>

      {hasSubmenu && open && (
        // app/components/MultiLevelMenu.js
        <ul
          className={
            isRowFirst
              ? "absolute left-0 top-full z-50 mt-1 min-w-max max-w-[350px] rounded-lg border border-gray-200 bg-levelBg0 p-1 shadow-lg dark:border-hBorderD dark:bg-pBgD"
              : "ml-4 mt-1 space-y-1 border-l-2 border-drawDropHr pl-2 dark:border-drawDropHrD"
          }
        >
          {item.submenu.map((sub) => (
            <MenuItem
              key={`${depth}-${sub.id}-${sub.title}`}
              item={sub}
              depth={depth + 1}
              setDrawerOpen={setDrawerOpen}
              isRowFirst={isRowFirst}
              menuStyle={menuStyle}
            />
          ))}
        </ul>
      )}
    </li>
  )
}

export default function MultiLevelMenu({ items, setDrawerOpen, isRowFirst = false, menuStyle = {} }) {
  return (
    <ul className={isRowFirst ? "flex items-center gap-4" : "flex flex-col gap-1"}>
      {items.map((item) => (
        <MenuItem
          key={`menu-${item.id}-${item.title}`}
          item={item}
          depth={0}
          setDrawerOpen={setDrawerOpen}
          isRowFirst={isRowFirst}
          menuStyle={menuStyle}
        />
      ))}
    </ul>
  )
}
