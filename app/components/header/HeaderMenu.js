// HeaderMenu.js//MultiLevelMenu-погано узгодити кольори ????
"use client"

import { headMenu, menuAdmin } from "../../data/dataMenu"
import MultiLevelMenu from "../MultiLevelMenu"

const headerMenuStyle = {
  top: {
    item: " text-hOn dark:text-hOnD px-3 py-1 font-semibold hover:font-bold", // верхні пункти в хедері
    itemHover: "hover:text-hOnHov hover:bg-hBgHov dark:hover:bg-hBgHovD dark:hover:text-hOnHovD",
  },
}
const HeaderMenu = () => {
  return (
    // <div className="flex-1 min-w-0 justify-center hidden md:flex">
    <div className="flex-1 min-w-0 justify-center hidden lg:flex">
      <MultiLevelMenu items={headMenu} isRowFirst={true} menuStyle={headerMenuStyle} />
    </div>
  )
}

export default HeaderMenu
