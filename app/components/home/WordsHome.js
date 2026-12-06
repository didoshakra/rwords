//WordsHome.js
import Link from "next/link"
import { BookOpen, Headphones, Volume2, Languages } from "lucide-react"


const WordsHome = () => {
  return (
    <section className="relative overflow-hidden bg-pBg dark:bg-pBgD">
      {/* Декоративні елементи */}
      <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-hTapeBg/40 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -left-32 h-80 w-80 rounded-full bg-hTapeBg/30 blur-3xl" />

      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 py-16 md:grid-cols-2 md:py-24">
        {/* Ліва частина */}
        <div className="text-center md:text-left">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-kBor dark:border-hBorderD bg-kBg dark:bg-pBg1D px-4 py-2 text-sm font-semibold text-kOn dark:text-pOn1D">
            <Languages size={18} />
            Вивчай мови по-своєму
          </div>

          <h1 className="mb-6 text-4xl font-extrabold leading-tight tracking-tight text-h3On dark:text-h3OnD sm:text-5xl lg:text-6xl">
            Нові слова —<span className="block text-h1On">нові можливості!</span>
          </h1>

          <p className="mx-auto mb-8 max-w-xl text-lg leading-relaxed text-pOn dark:text-pOnD md:mx-0">
            Створюй власні словники, об'єднуй слова за темами, слухай, повторюй та перевіряй свої знання разом із
            RWords.
          </p>

          <div className="flex flex-wrap justify-center gap-3 md:justify-start">
            <Link
              href="/download"
              className="inline-flex items-center gap-2 rounded-xl bg-bt1Bg px-7 py-3.5 font-semibold text-bt1On shadow-lg transition hover:-translate-y-1 hover:bg-bt1BgHov"
            >
              <BookOpen size={20} />
              Завантажити RWords
            </Link>

            <Link
              href="/about_rwords"
              className="rounded-xl border border-kBor dark:border-hBorderD bg-kBg dark:bg-pBg1D px-7 py-3.5 font-semibold text-kOn dark:text-pOn1D transition hover:border-h1On hover:text-h1On"
            >
              Дізнатися більше →
            </Link>
          </div>

          <p className="mt-6 text-sm text-pOn dark:text-pOnD opacity-75">Для Android · Твої слова · Твій темп</p>
        </div>

        {/* Права частина — імітація застосунку */}
        <div className="relative mx-auto w-full max-w-md">
          <div className="absolute -right-3 top-10 h-32 w-32 rounded-full bg-hTapeBg/50 blur-2xl" />

          <div className="relative rotate-1 rounded-3xl border border-kBor dark:border-hBorderD bg-kBg dark:bg-pBg1D p-5 shadow-2xl">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <p className="text-sm text-kOn dark:text-pOn1D opacity-75">Мій словник</p>
                <h2 className="text-xl font-bold text-h3On dark:text-h3OnD">Англійська</h2>
              </div>

              <div className="rounded-xl bg-hTapeBg p-3 text-hTapeOn">
                <BookOpen size={28} />
              </div>
            </div>

            <div className="space-y-3">
              {[
                ["Travel", "Подорож"],
                ["Knowledge", "Знання"],
                ["Adventure", "Пригода"],
              ].map(([word, translation]) => (
                <div
                  key={word}
                  className="flex items-center justify-between rounded-2xl border border-kBor dark:border-hBorderD bg-pBg dark:bg-pBg1D p-4"
                >
                  <div>
                    <p className="font-bold text-h3On dark:text-h3OnD">{word}</p>
                    <p className="text-sm text-pOn dark:text-pOn1D">{translation}</p>
                  </div>

                  <button
                    type="button"
                    aria-label={`Прослухати ${word}`}
                    className="rounded-xl bg-bt1Bg p-3 text-bt1On transition hover:bg-bt1BgHov"
                  >
                    <Volume2 size={22} />
                  </button>
                </div>
              ))}
            </div>

            <div className="mt-5 rounded-2xl bg-hTapeBg p-4">
              <div className="mb-2 flex justify-between text-sm">
                <span className="font-semibold text-hTapeOn">Мій прогрес</span>
                <span className="font-bold text-hTapeOn">75%</span>
              </div>

              <div className="h-2 overflow-hidden rounded-full bg-pBg dark:bg-pBg1D">
                <div className="h-full w-3/4 rounded-full bg-bt1Bg" />
              </div>
            </div>
          </div>

          {/* Декоративна картка */}
          <div className="absolute -bottom-7 -left-5 rotate-[-5deg] rounded-2xl border border-kBor dark:border-hBorderD bg-kBg dark:bg-pBg1D px-5 py-3 shadow-xl">
            <span className="inline-flex items-center gap-2 text-sm font-semibold text-kOn dark:text-pOn1D">
              <Headphones size={19} className="text-h1On" />
              Слухай та повторюй
            </span>
          </div>
        </div>
      </div>
    </section>
  )
}

export default WordsHome
