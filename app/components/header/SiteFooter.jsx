        // SiteFooter.jsx
        "use client"
        import Image from "next/image"

        const SiteFooter = () => {
        const year = new Date().getFullYear()

        return (
          <footer className="bg-pBg dark:bg-pBgD text-pOn dark:text-pOnD border-t border-kBor dark:border-hBorderD mt-10">
            <div className="max-w-6xl mx-auto px-4 py-10 flex flex-col md:flex-row justify-between gap-8">
              {/* Logo / Brand */}
              <div>
                <h1 className="text-2xl font-bold text-h1On mb-2">RWords</h1>
                <p className="text-sm max-w-xs">
                  Застосунок для вивчення слів з голосовим керуванням, персональними словниками і оцінкою знань.
                </p>
              </div>

              {/* Контакти */}
              <div>
                <h3 className="text-h3On dark:text-h3OnD text-lg font-semibold mb-2">Контакти</h3>
                <ul className="space-y-1 text-sm">
                  <li>📍 вул. Гулака, Калуш, Україна</li>
                  <li>
                    📞 <a href="tel:+380503739048">+38 (050) 373 90 48</a>
                  </li>
                  {/* <li>
                    📞 <a href="tel:+380680000000">+38 (068) 000 00 00</a>
                    </li> */}
                  <li>
                    ✉️ <a href="mailto:ra@gmail.com">ra@gmail.com</a>
                  </li>
                </ul>
              </div>

              {/* Соцмережі */}
              <div>
                <h3 className="text-h3On dark:text-h3OnD text-lg sm:text-xl lg:text-2xl font-semibold mb-2">
                  Я в соцмережах
                </h3>
                <ul className="flex space-x-4 items-center">
                  <li>
                    {/* GitHub */}
                    <a
                      //   className="m-1 space-x-2 flex list-none flex-nowrap  items-center text-base font-normal text-hOn  hover:bg-hBgHov  hover:text-hOnHov dark:text-hOnD dark:hover:bg-hBgHovD dark:hover:text-hOnHovD"
                      href="https://github.com/didoshakra?tab=repositories"
                      title="GitHub"
                      className="text-hOn dark:text-hOnD hover:text-h1On dark:hover:text-h1OnD transition-colors"
                    >
                      <svg
                        className="h-6 w-6  dark:hover:text-hOnHovD"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        {" "}
                        <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
                      </svg>
                      {/* <p>GitHub</p> */}
                    </a>
                  </li>
                  <li>
                    <a
                      href="https://www.facebook.com/profile.php?id=100004339204236"
                      target="_blank"
                      rel="noopener noreferrer"
                      //   className="hover:text-hOnHov dark:hover:text-hOnHovD"
                      className="text-hOn dark:text-hOnD hover:text-h1On dark:hover:text-h1OnD transition-colors"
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
                    {/* IconInstagram */}
                    <a
                      //   className="flex items-center justify-start space-x-1 text-sm"
                      href="https://www.instagram.com/didoshakr/"
                      title="Instagram"
                      className="text-hOn dark:text-hOnD hover:text-h1On dark:hover:text-h1OnD transition-colors"
                    >
                      <svg
                        className="h-6 w-6  dark:hover:text-hOnHovD dark:group-hover:text-hOnHovD"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        {" "}
                        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />{" "}
                        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />{" "}
                        <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                      </svg>
                    </a>
                  </li>
                  <li>
                    <a
                      //   className="flex items-center justify-start space-x-1 text-sm"
                      href="https://x.com/RDidosak"
                      title="Х/Twitter"
                      className="text-hOn dark:text-hOnD hover:text-h1On dark:hover:text-h1OnD transition-colors"
                    >
                      <svg
                        className="h-5 w-5 dark:hover:text-hOnHovD dark:group-hover:text-hOnHovD"
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 1200 1227"
                        fill="currentColor"
                      >
                        <path d="M714.175 541.805 1182.5 0H1074.63L659.345 474.098 328.172 0H0l491.765 704.608L0 1227h107.872l436.93-493.422L888.979 1227H1217.15L714.175 541.805Zm-154.755 174.6-50.686-72.424L147.333 88.27h134.202l275.493 393.501 50.685 72.424 388.598 555.189H861.715L559.42 716.405Z" />
                      </svg>
                    </a>
                  </li>
                  {/* Додати інші соцмережі при потребі */}
                </ul>
              </div>
            </div>

            <div className="text-center py-4 border-t border-kBor dark:border-hBorderD text-sm flex flex-wrap justify-center items-center gap-1">
              <span>© {year} RWords. Усі права захищено.</span>
              <span className="inline-flex items-center gap-1 px-1">
                <Image src="/images/home/trident.png" alt="Тризуб" width={12} height={12} />
                <Image src="/images/home/ua.png" alt="Прапор України" width={20} height={14} /> Все буде Україна! ❤️
              </span>
            </div>
          </footer>
        )
        }

        export default SiteFooter
