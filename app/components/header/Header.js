// Header.js
"use client"

import HeaderLogo from "./HeaderLogo"
import HeaderMenu from "./HeaderMenu"
import HeaderMenuRight from "./HeaderMenuRight"
import DrawerSwitcher from "./drawer/DrawerSwitcher"

export default function Header() {
  return (
    <header className="flex h-14 w-full items-center justify-between bg-hBg dark:bg-hBgD px-2">
      {/* Ліва частина */}
      <div className="flex h-full items-center justify-start gap-2">
        <DrawerSwitcher />
        <HeaderLogo />
      </div>

      {/* Центральне меню */}
      <HeaderMenu />

      {/* Права частина */}
      <div className="flex h-full items-center justify-end">
        <HeaderMenuRight />
      </div>
    </header>
  )
}
