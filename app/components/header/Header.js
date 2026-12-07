
// Header.js
"use client"

import HeaderLogo from "./HeaderLogo"
import HeaderMenu from "./HeaderMenu"
import HeaderMenuRight from "./HeaderMenuRight"
import DrawerSwitcher from "./drawer/DrawerSwitcher"

export default function Header() {
  return (
    <header className="flex h-14 w-full items-center justify-between gap-2 bg-hBg px-2 dark:bg-hBgD">
      {/* Ліва частина */}
      <div className="flex h-full shrink-0 items-center gap-2">
        <DrawerSwitcher />
        <HeaderLogo />
      </div>

      {/* Центральне меню */}
      <HeaderMenu />

      {/* Права частина */}
      <HeaderMenuRight />
    </header>
  )
}
