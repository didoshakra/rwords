import Image from "next/image"
import Link from "next/link"
import { Languages } from "lucide-react"


export default function WordsHome() {
  return (
    <section
      className="relative isolate overflow-hidden
        bg-pBg dark:bg-pBgD
        text-pOn dark:text-pOnD"
    >
      {/* Фон на всю секцію */}
      {/* Фонове зображення для мобільних */}
      <Image
        src="/images/home/GemHome1_9-16.jpeg"
        alt=""
        fill
        priority
        sizes="100vw"
        className="absolute inset-0 -z-20 object-cover md:hidden"
      />
      {/* Фонове зображення для комп'ютерів */}
      <Image
        src="/images/home/GemHome1.jpeg"
        alt=""
        fill
        priority
        sizes="100vw"
        className="absolute inset-0 -z-20 hidden object-cover object-center md:block"
      />
      {/* Загальне приглушення фону */}
      <div
        className="absolute inset-0 -z-10
          bg-pBg/45 dark:bg-pBgD/60"
      />
      {/* Легше читати текст у лівій частині */}
      <div
        className="absolute inset-y-0 left-0 -z-10 w-full md:w-3/4
          bg-gradient-to-r
          from-pBg/75 via-pBg/40 to-transparent
          dark:from-pBgD/85 dark:via-pBgD/55 dark:to-transparent"
      />
      <div className="relative mx-auto max-w-7xl px-4 py-20 md:py-28">
        <div className="max-w-2xl">
          <div
            className="mb-6 inline-flex items-center gap-2
              rounded-full bg-hTapeBg px-2 py-2
              text-hTapeOn shadow-sm"
          >
            <Languages size={18} />
            Вивчай мови — відкривай світ
          </div>

          <h1
            className="text-centertext-4xl font-bold leading-tight
              md:text-6xl
              text-h1On dark:text-h1OnD
              drop-shadow-sm"
          >
            Вчіть слова, щоб подорожувати
          </h1>

          {/* Підкладка під описом */}
          <div
            className="mt-7 max-w-xl rounded-2xl border border-kBor p-5 shadow-lg  dark:border-hBorderD dark:bg-pPanelBgD dark:text-h1OnD"
            // style={{
            //   backgroundColor: "color-mix(in srgb, var(--color-pCol1) 50%, transparent)",
            // }}
          >
            <p className="text-base leading-relaxed md:text-lg font-medium text-pOn dark:text-pOnD">
              Подорожуючи, вчити легше. Створюйте власні словники, слухайте слова та повторюйте їх у зручному темпі.
            </p>
          </div>

          {/* Кнопки */}
          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              href="/download"
              className="rounded-xl bg-bt1Bg px-6 py-3
                font-semibold text-bt1On shadow-md
                transition hover:bg-bt1BgHov"
            >
              Завантажити RWords
            </Link>

            <Link
              href="/about_rwords"
              className="rounded-xl
                border border-kBor dark:border-hBorderD
                bg-kBg dark:bg-pBg1D
                px-6 py-3 font-semibold
                text-pOn dark:text-pOnD
                shadow-md transition
                hover:brightness-95"
            >
              Про RWords
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
