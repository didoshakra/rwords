//HeaderMenuRight.js  /Верхнє меню
"use client"

// import ThemeSwitcher from "./ThemeSwitcher"
import UserSwitcher from "./user/UserSwitcher.js"
import HeaderMobileDroopMenu from "./HeaderMobileDroopMenu.js"
import HeaderThemesDroopMenu from "./theme/HeaderThemesMenuButton.js"

const HeaderMenuRight = () => {
  return (
    <div className=" flex items-center justify-end  h-full">
      {/* Іконки головного меню Seting */}
      {/* <div className="hidden md:flex  h-full"> */}
      <div className="hidden lg:flex  h-full">
        {/* User */}
        <UserSwitcher />
        {/*Всі теми */}
        <HeaderThemesDroopMenu />
      </div>
      {/* Випадаюче меню Seting(мобільне) */}
      <div className="flex items-center lg:hidden">
        <HeaderMobileDroopMenu />
      </div>
    </div>
  )
}

export default HeaderMenuRight
