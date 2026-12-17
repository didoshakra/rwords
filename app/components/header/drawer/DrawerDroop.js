// components/header/drawer/DrawerDroop.js
import Image from "next/image"
import Link from "next/link"
import DrawerHeaderMenuDroop from "./DrawerHeaderMenuDroop"
import DrawerSocialMenuDroop from "./DrawerSocialMenuDroop"
import DrawerExtendedMenuDroop from "./DrawerExtendedMenuDroop"

export default function DrawerDroop({ drawerOpen, setDrawerOpen }) {
  const closeDrawer = () => setDrawerOpen(false)

  return (
    <aside
      className={`
        fixed inset-y-0 left-0 z-20
        flex h-dvh w-[min(88vw,380px)] flex-col
        overflow-y-auto overscroll-contain
        border-r border-drawDropHr
        bg-drawDropMenuBg text-hOn shadow-2xl
        dark:border-drawDropHrD dark:bg-drawDropMenuBgD dark:text-hOnD
        transition-transform duration-300 ease-in-out
        ${drawerOpen ? "translate-x-0" : "-translate-x-full"}
      `}
      aria-hidden={!drawerOpen}
    >
      {/* Шапка */}
      <div className="flex h-20 shrink-0 items-center justify-between px-4">
        <Link href="/" onClick={closeDrawer} className="flex items-center gap-3">
          <Image
            title="RWords"
            width={52}
            height={52}
            src="/images/home/sun_man_mount-380-RA-Algerian.png"
            alt="RWords"
          />
          <span className="text-2xl font-bold italic text-hOn dark:text-hOnD">RWords</span>
        </Link>

        <button
          type="button"
          onClick={closeDrawer}
          className="flex h-10 w-10 items-center justify-center rounded-full
                     transition-colors hover:bg-hBgHov dark:hover:bg-hBgHovD"
          aria-label="Закрити меню"
        >
          <svg
            className="h-6 w-6 text-hOn dark:text-hOnD"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div className="mx-4 border-t border-drawDropHr dark:border-drawDropHrD" />

      {/* Головне меню */}
      <DrawerHeaderMenuDroop setDrawerOpen={setDrawerOpen} />

      <div className="mx-4 border-t border-drawDropHr dark:border-drawDropHrD" />

      {/* Розширене меню */}
      <DrawerExtendedMenuDroop setDrawerOpen={setDrawerOpen} />

      <div className="mx-4 border-t border-drawDropHr dark:border-drawDropHrD" />

      {/* Контакти */}
      <DrawerSocialMenuDroop />
    </aside>
  )
}
