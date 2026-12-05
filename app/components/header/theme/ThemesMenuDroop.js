//ThemesMenuDroop.js//НЕ чіпаємо
//Саме випадаюче меню вибору палітри тем

import { useRef, useEffect } from "react"
import { changeTheme } from "@/utils/helper"

const ThemesMenuDroop = ({
  setSetingMenuOpen, //0-рівень
  setThemesMenuOpen, //1-рівень
  setSetingThemesMenuOpen, //2-рівень
}) => {
  // console.log(
  //   "ThemesMenuDroop/document.querySelector(html)?.=",
  //   document.querySelector("html".data-theme)
  // );

  //   //*************Для клацання поза обєктом
  const ref_ThemesMenuDroop = useRef(null)

  useEffect(() => {
    const handleOutSideClick = (event) => {
      if (!ref_ThemesMenuDroop.current?.contains(event.target)) {
        // alert("Outside Clicked.");
        // console.log("Outside Clicked. ");
        // setSetingMenuOpen(false);
        setSetingThemesMenuOpen(false)
        setThemesMenuOpen(false)
      }
    }

    window.addEventListener("mousedown", handleOutSideClick)

    return () => {
      window.removeEventListener("mousedown", handleOutSideClick)
    }
  }, [ref_ThemesMenuDroop, setSetingThemesMenuOpen, setThemesMenuOpen])

  const togleTheme = (theme) => {
    // const theme = theme1.trim()
    // console.log("ThemesMenuDroop.js/togleTheme/theme=:", theme + ":")
    changeTheme(theme)
    setSetingThemesMenuOpen(false)
    setThemesMenuOpen(false)
    if (setSetingMenuOpen) setSetingMenuOpen(false)
  }

  const themes = [
    // GPT
    { title: "tSlateTeal", name: "SlateTeal", bg: "#CBD5E1" },
    { title: "tNavy", name: "Navy", bg: "#6686a7" },
    { title: "tGraphite", name: "tGraphite", bg: "#8993a0" },
    { title: "tOlive", name: "Olive", bg: "#a9ae68" },
    // //Tailwind палітри
    // Теплі кольори
    { title: "tRed", name: "Red", bg: "#ef4444" },
    { title: "tRose", name: "Rose", bg: "#fb7185" },
    { title: "tAmber", name: "Amber", bg: "#fbbf24" },

    // Зелені
    { title: "tEmerald", name: "Emerald", bg: "#34d399" },
    { title: "tTeal", name: "Teal", bg: "#2dd4bf" },
    { title: "tCyan", name: "Cyan", bg: "#22d3ee" },

    // Сині та фіолетові
    { title: "tBlue", name: "Blue", bg: "#60a5fa" },
    { title: "tIndigo", name: "Indigo", bg: "#818cf8" },
    { title: "tViolet", name: "Violet", bg: "#a78bfa" },
    { title: "tFuchsia", name: "Fuchsia", bg: "#e879f9" },
    { title: "tFuchsia", name: "Fuchsia", bg: "#e879f9" },
    { title: "tZinc", name: "Zinc", bg: "#a1a1aa" },
    // { title: "tGray", name: "Gray", bg: "#d1d5db" },
    // { title: "tSlate", name: "Slate", bg: "#cbd5e1" },
    // { title: "tNeutral", name: "Neutral", bg: "#d4d4d4" },
    // { title: "tOrange", name: "Orange", bg: "#fdba74" },
    // { title: "tYellow", name: "Yellow", bg: "#fde047" },
    // { title: "tLime", name: "Lime", bg: "#bef264" },
    // { title: "tGreen", name: "Green", bg: "#86efac" },
    // { title: "tSky", name: "Sky", bg: "#7dd3fc" },
    // { title: "tPurple", name: "Purple", bg: "#d8b4fe" },
    // { title: "tPink", name: "Pink", bg: "#f9a8d4" },
  ]

  //випадаюче меню Налаштувань
  const renderMenu = () => {
    return themes.map((item, index) => {
      return (
        <button
          key={index}
          className="w-full bg-[--bg]  py-1 text-base text-lime-900 hover:text-itemHover"
          style={{ "--bg": item.bg }}
          onClick={() => togleTheme(item.title)}
        >
          {item.name}
        </button>
      )
    })
  }
  return (
    <div ref={ref_ThemesMenuDroop} className="absolute right-0 z-10 m-0 p-0 max-h-64 w-full overflow-auto">
      <div className="grid place-items-center rounded-lg border border-hBorder bg-hBg drop-shadow-md dark:border-hBorderD dark:bg-hBgD">
        <div>
          <div>{renderMenu()}</div>
        </div>
      </div>
    </div>
  )
}

export default ThemesMenuDroop
