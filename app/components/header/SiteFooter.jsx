"use client"

import Image from "next/image"

const SiteFooter = () => {
  const year = new Date().getFullYear()

 const panelStyle = "rounded-2xl border border-kBor dark:border-hBorderD p-6 shadow-sm"

  const linkStyle = "text-hOn dark:text-hOnD transition-colors hover:text-h1On dark:hover:text-h1OnD"

  return (
    <footer className="relative isolate mt-10 overflow-hidden border-t border-kBor dark:border-hBorderD text-pOn dark:text-pOnD">
      {/* Фонове зображення */}
      <div className="pointer-events-none absolute inset-0 -z-20">
        <Image src="/images/home/GemHome1.jpeg" alt="" fill sizes="100vw" className="object-cover object-center" />
        {/* <Image
          src="/images/home/GemAerostatsFon.png"
          alt=""
          fill
          sizes="100vw"
          className="object-cover object-center"
        /> */}
      </div>

      {/* Основні блоки */}
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-5 px-4 py-10 md:grid-cols-3">
        {/* Logo / Brand */}
        <div
          className={panelStyle}
          style={{
            backgroundColor: "color-mix(in srgb, var(--color-pCol1) 90%, transparent)",
          }}
        >
          <h2 className="mb-3 text-2xl font-bold text-h1On dark:text-h1OnD">RWords</h2>
          <p className="max-w-xs text-sm leading-relaxed">
            Застосунок для вивчення слів з голосовим керуванням, персональними словниками і оцінкою знань.
          </p>
        </div>

        {/* Контакти */}
        <div
          className={panelStyle}
          style={{
            backgroundColor: "color-mix(in srgb, var(--color-pCol1) 90%, transparent)",
          }}
        >
          <h3 className="mb-4 text-lg font-semibold text-h3On dark:text-h3OnD">Контакти</h3>

          <ul className="space-y-3 text-sm">
            <li>📍 вул. Гулака, Калуш, Україна</li>
            <li>
              📞{" "}
              <a href="tel:+380503739048" className={linkStyle}>
                +38 (050) 373 90 48
              </a>
            </li>
            <li>
              ✉️{" "}
              <a href="mailto:ra@gmail.com" className={linkStyle}>
                ra@gmail.com
              </a>
            </li>
          </ul>
        </div>

        {/* Соцмережі */}
        <div
          className={panelStyle}
          style={{
            backgroundColor: "color-mix(in srgb, var(--color-pCol1) 90%, transparent)",
          }}
        >
          <h3 className="mb-5 text-lg font-semibold text-h3On dark:text-h3OnD">Я в соцмережах</h3>

          <ul className="flex items-center gap-5">
            <li>
              <a href="https://github.com/didoshakra?tab=repositories" title="GitHub" className={linkStyle}>
                <svg
                  className="h-6 w-6"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
                </svg>
              </a>
            </li>

            <li>
              <a
                href="https://www.facebook.com/profile.php?id=100004339204236"
                target="_blank"
                rel="noopener noreferrer"
                className={linkStyle}
                title="Facebook"
              >
                <svg
                  className="h-6 w-6"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                </svg>
              </a>
            </li>

            <li>
              <a href="https://www.instagram.com/didoshakr/" title="Instagram" className={linkStyle}>
                <svg
                  className="h-6 w-6"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                </svg>
              </a>
            </li>

            <li>
              <a href="https://x.com/RDidosak" title="Х/Twitter" className={linkStyle}>
                <svg className="h-5 w-5" viewBox="0 0 1200 1227" fill="currentColor">
                  <path d="M714.175 541.805 1182.5 0H1074.63L659.345 474.098 328.172 0H0l491.765 704.608L0 1227h107.872l436.93-493.422L888.979 1227H1217.15L714.175 541.805Zm-154.755 174.6-50.686-72.424L147.333 88.27h134.202l275.493 393.501 50.685 72.424 388.598 555.189H861.715L559.42 716.405Z" />
                </svg>
              </a>
            </li>
          </ul>
        </div>
      </div>

      {/* Нижній рядок */}
      <div
        className="mx-auto mb-5 flex max-w-6xl flex-wrap items-center justify-center gap-1 rounded-2xl border border-kBor bg-pBg/50 px-4 py-4 text-center text-sm shadow-sm dark:border-hBorderD dark:bg-pBgD/50"
        style={{
          backgroundColor: "color-mix(in srgb, var(--color-pCol1) 80%, transparent)",
        }}
      >
        <span>© {year} RWords. Усі права захищено.</span>

        <span className="inline-flex items-center gap-1 px-1">
          <Image src="/images/home/trident.png" alt="Тризуб" width={12} height={12} />
          <Image src="/images/home/ua.png" alt="Прапор України" width={20} height={14} />
          Все буде Україна! ❤️
        </span>
      </div>
    </footer>
  )
}

export default SiteFooter
