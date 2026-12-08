/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",

  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],

  safelist: [
    "bg-levelBg0",
    "bg-levelBg1",
    "bg-levelBg2",
    "bg-levelBg3",

    "text-levelHover",
    "text-level0",
    "text-level1",
    "text-level2",
    "text-level3",
    "text-level4",
    "text-level5",
  ],

  theme: {
    extend: {
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "gradient-conic": "conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))",
      },

      colors: {
        // Рівні
        levelHover: "var(--color-pCol10)",
        level0: "var(--color-pCol8)",
        level1: "var(--color-pCol8)",
        level2: "var(--color-pCol7)",
        level3: "var(--color-pCol7)",

        levelBg0: "var(--color-pCol4)",
        levelBg1: "var(--color-pCol3)",
        levelBg2: "var(--color-pCol2)",
        levelBg3: "var(--color-pCol1)",

        // Повідомлення
        infoMsg: "#4f46e5",
        infoMsgD: "#8c92f8",
        errorMsg: "#dc2626",
        errorMsgD: "#dc2626",

        eclipseBg: "rgba(36, 12, 12, 0.3)",

        linkOn: "#2563eb",
        linkOnD: "#2563eb",

        // Сторінка
        pBg: "var(--color-pCol1)",
        pBgD: "var(--color-pBgD)",
        pOn: "var(--color-pCol8)",
        pOnD: "var(--color-pCol3)",

        // Напівпрозорий фон панелей
        pPanelBg: "color-mix(in srgb, var(--color-pCol1) 80%, transparent)",
        pPanelBgD: "color-mix(in srgb, var(--color-pBgD) 80%, transparent)",
        pPanelSoftBg: "color-mix(in srgb, var(--color-pCol1) 30%, transparent)",
        pPanelSoftBgD: "color-mix(in srgb, var(--color-pBgD) 30%, transparent)",

        // Сторінка 1
        pBg1: "var(--color-pCol2)",
        pBg1D: "#1e293b",
        pOn1: "var(--color-pCol8)",
        pOn1D: "var(--color-pCol0)",

        // Картка
        kBg: "var(--color-pCol2)",
        kOn: "var(--color-pCol8)",
        kBor: "var(--color-pCol3)",

        // Картка 1
        k1Bg: "var(--color-pCol3)",
        k1On: "var(--color-pCol8)",
        k1Bor: "var(--color-pCol4)",

        // / HeadTape
        hTapeBg: "var(--color-pCol6)",
        hTapeOn: "var(--color-pCol0)",
        hTapeBgD: "#0f172a",
        hTapeOnD: "var(--color-pCol0)",

        // Форми
        fOn: "var(--color-pCol8)",
        fOnD: "var(--color-pCol2)",
        fBg: "var(--color-pCol1)",
        fBgD: "#64748b",

        fBor: "var(--color-pCol4)",
        fBorD: "#64748b",
        fBorHov: "var(--color-pCol10)",
        fBorFocus: "var(--color-pCol10)",
        fBorHovD: "var(--color-pCol10)",
        fBorFocusD: "var(--color-pCol10)",

        // Заголовки
        hOn: "var(--color-pCol8)",
        hOnD: "var(--color-pCol2)",
        hOnHov: "var(--color-pCol7)",
        hOnHovD: "var(--color-pCol3)",

        hBg: "var(--color-pCol3)",
        hBgD: "#1e293b",
        hBgHov: "var(--color-pCol3)",
        hBgHovD: "var(--color-pCol6)",

        hBorder: "var(--color-pCol3)",
        hBorderD: "#64748b",

        h1On: "var(--color-pCol10)",
        h1OnD: "var(--color-pCol10)",

        h2On: "var(--color-pCol12)",
        h2OnD: "var(--color-pCol12)",

        h3On: "var(--color-pCol9)",
        h3OnD: "var(--color-pCol1)",

        // Buttons
        btBg: "var(--color-pCol5)",
        btBgD: "var(--color-pCol5)",
        btBgHov: "color-mix(in srgb, var(--color-pCol5) 85%, black)",
        btBgHovD: "color-mix(in srgb, var(--color-pCol5) 85%, black)",
        btOn: "var(--color-pCol0)",
        btOnD: "var(--color-pCol0)",

        bt1Bg: "var(--color-pCol10)",
        bt1BgD: "var(--color-pCol6)",
        bt1BgHov: "color-mix(in srgb, var(--color-pCol10) 85%, black)",
        bt1BgHovD: "color-mix(in srgb, var(--color-pCol6) 85%, black)",
        bt1On: "#ffffff",
        bt1OnD: "#ffffff",

        // Випадаюче меню
        drawDropMenuBg: "var(--color-pCol1)",
        drawDropMenuBgD: "#1e293b",
        drawDropHr: "var(--color-pCol3)",
        drawDropHrD: "var(--color-pCol3)",

        // Таблиця: заголовок
        tabThOn: "var(--color-pCol10)",
        tabThOnD: "var(--color-pCol10)",
        tabThBg: "var(--color-pCol4)",
        tabThBgD: "#1e293b",
        tabThBorder: "var(--color-pCol5)",
        tabThBorderD: "#64748b",

        // Таблиця: звичайні рядки
        tabTrOn: "var(--color-pCol9)",
        tabTrOnHov: "var(--color-pCol0)",
        tabTrOnD: "#FFFFFF",
        tabTrBg: "#FFFFFF",
        tabTrBgD: "rgb(55 65 81)",
        tabTrBgHov: "var(--color-pCol5)",
        tabTrBgHovD: "var(--color-pCol5)",
        tabTrBgSel: "var(--color-pCol1)",
        tabTrBgSelD: "#475569",
        tabTrBgSelHov: "var(--color-pCol11)",
        tabTrBgSelHovD: "var(--color-pCol11)",

        // Таблиця: рядки рівня 1
        tabTr1On: "var(--color-pCol9)",
        tabTr1OnD: "var(--color-pCol0)",
        tabTr1OnHov: "var(--color-pCol0)",
        tabTr1OnHovD: "var(--color-pCol0)",

        tabTr1Bg: "var(--color-pCol3)",
        tabTr1BgD: "rgb(55 65 81)",
        tabTr1BgHov: "var(--color-pCol5)",
        tabTr1BgHovD: "var(--color-pCol5)",

        tabTr1BgSel: "var(--color-pCol2)",
        tabTr1BgSelD: "#475569",
        tabTr1BgSelHov: "var(--color-pCol11)",
        tabTr1BgSelHovD: "var(--color-pCol11)",

        // Таблиця: рядки рівня 2
        tabTr2On: "var(--color-pCol9)",
        tabTr2OnD: "var(--color-pCol0)",
        tabTr2OnHov: "var(--color-pCol9)",
        tabTr2OnHovD: "var(--color-pCol0)",

        tabTr2Bg: "var(--color-pCol4)",
        tabTr2BgD: "rgb(55 65 81)",
        tabTr2BgHov: "var(--color-pCol5)",
        tabTr2BgHovD: "var(--color-pCol5)",
      },
    },

    keyframes: {
      slideHome: {
        "0%": { opacity: 100 },
        "45%": { opacity: 100 },
        "55%": { opacity: 0 },
        "100%": { opacity: 0 },
      },

      slideHome1: {
        "0%": { opacity: 100 },
        "100%": { opacity: 0 },
      },

      drawerDroop: {
        "0%": {
          transform: "translateХ(0)",
        },
        "100%": {
          transform: "translateY(200px)",
        },
      },
    },
  },

  plugins: [
    function ({ addBase, addUtilities }) {
      // Базові змінні теми
      addBase({
        ":root": {
          "--color-pBgD": "#334155",
        },
      })

      addUtilities(
        {
          ".bg-focus-important": {
            "background-color": "#2563eb !important",
          },
        },
        ["responsive", "hover"],
      )
    },
  ],
}
