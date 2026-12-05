import Link from "next/link"

const WordsHome = () => {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-slate-50 via-white to-teal-50 dark:from-slate-950 dark:via-slate-900 dark:to-teal-950">
      {/* Декоративні плями */}
      <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-teal-300/20 blur-3xl" />
      <div className="absolute -bottom-32 -left-32 h-80 w-80 rounded-full bg-blue-300/20 blur-3xl" />

      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 py-16 md:grid-cols-2 md:py-24">
        {/* Ліва частина */}
        <div className="text-center md:text-left">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-teal-200 bg-white/70 px-4 py-2 text-sm font-semibold text-teal-700 shadow-sm dark:border-teal-800 dark:bg-slate-800 dark:text-teal-300">
            🌍 Вивчай мови по-своєму
          </div>

          <h1 className="mb-6 text-4xl font-extrabold leading-tight tracking-tight text-slate-800 sm:text-5xl lg:text-6xl dark:text-white">
            Нові слова —<span className="block text-teal-600 dark:text-teal-400">нові можливості!</span>
          </h1>

          <p className="mx-auto mb-8 max-w-xl text-lg leading-relaxed text-slate-600 dark:text-slate-300 md:mx-0">
            Створюй власні словники, об'єднуй слова за темами, слухай, повторюй та перевіряй свої знання разом із
            RWords.
          </p>

          <div className="flex flex-wrap justify-center gap-3 md:justify-start">
            <Link
              href="/download"
              className="rounded-xl bg-teal-600 px-7 py-3.5 font-semibold text-white shadow-lg shadow-teal-600/20 transition hover:-translate-y-1 hover:bg-teal-700"
            >
              📱 Завантажити RWords
            </Link>

            <Link
              href="/about_rwords"
              className="rounded-xl border border-slate-300 bg-white/70 px-7 py-3.5 font-semibold text-slate-700 transition hover:border-teal-500 hover:text-teal-700 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200"
            >
              Дізнатися більше →
            </Link>
          </div>

          <p className="mt-6 text-sm text-slate-500 dark:text-slate-400">Для Android · Твої слова · Твій темп</p>
        </div>

        {/* Права частина — імітація застосунку */}
        <div className="relative mx-auto w-full max-w-md">
          <div className="absolute -right-3 top-10 h-32 w-32 rounded-full bg-teal-300/30 blur-2xl" />

          <div className="relative rotate-1 rounded-3xl border border-white/80 bg-white/90 p-5 shadow-2xl shadow-slate-400/20 dark:border-slate-700 dark:bg-slate-800">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">Мій словник</p>
                <h2 className="text-xl font-bold text-slate-800 dark:text-white">Англійська 🇬🇧</h2>
              </div>
              <div className="rounded-xl bg-teal-100 p-3 text-2xl dark:bg-teal-900/50">📚</div>
            </div>

            <div className="space-y-3">
              {[
                ["Travel", "Подорож", "✈️"],
                ["Knowledge", "Знання", "💡"],
                ["Adventure", "Пригода", "🌍"],
              ].map(([word, translation, icon]) => (
                <div
                  key={word}
                  className="flex items-center justify-between rounded-2xl border border-slate-100 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-700/50"
                >
                  <div>
                    <p className="font-bold text-slate-800 dark:text-white">{word}</p>
                    <p className="text-sm text-slate-500 dark:text-slate-300">{translation}</p>
                  </div>
                  <span className="text-2xl">{icon}</span>
                </div>
              ))}
            </div>

            <div className="mt-5 rounded-2xl bg-teal-50 p-4 dark:bg-teal-900/30">
              <div className="mb-2 flex justify-between text-sm">
                <span className="font-semibold text-teal-800 dark:text-teal-300">Мій прогрес</span>
                <span className="font-bold text-teal-700 dark:text-teal-300">75%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-teal-100 dark:bg-slate-700">
                <div className="h-full w-3/4 rounded-full bg-teal-500" />
              </div>
            </div>
          </div>

          {/* Декоративна картка */}
          <div className="absolute -bottom-7 -left-5 rotate-[-5deg] rounded-2xl border border-white bg-white px-5 py-3 shadow-xl dark:border-slate-700 dark:bg-slate-800">
            <span className="text-sm font-semibold text-slate-700 dark:text-white">🎧 Слухай та повторюй</span>
          </div>
        </div>
      </div>
    </section>
  )
}

export default WordsHome
    