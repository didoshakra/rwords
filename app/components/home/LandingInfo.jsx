// LandingInfo.jsx

import Image from "next/image"
import { BookOpen, Layers, Headphones, FileSpreadsheet, Languages, Brain } from "lucide-react"

const features = [
  {
    id: "dictionaries",
    title: "Власні словники",
    desc: "Створюй списки слів і виразів, зберігай їх та керуй своїм навчальним матеріалом.",
    icon: BookOpen,
  },
  {
    id: "topics",
    title: "Теми та групи",
    desc: "Об'єднуй слова за темами, розподіляй їх на групи та створюй власну структуру.",
    icon: Layers,
  },
  {
    id: "audio",
    title: "Слухай та повторюй",
    desc: "Прослуховуй слова в циклічному режимі та тренуй вимову.",
    icon: Headphones,
  },
  {
    id: "import",
    title: "Імпорт CSV",
    desc: "Додавай слова та вирази до словників без ручного введення.",
    icon: FileSpreadsheet,
  },
  {
    id: "translation",
    title: "Автоматичний переклад",
    desc: "Перекладай слова на потрібну мову та поповнюй свої словники.",
    icon: Languages,
  },
  {
    id: "learning",
    title: "Оцінка знань",
    desc: "Перевіряй, наскільки добре ти знаєш слова, та працюй над результатом.",
    icon: Brain,
  },
]

const LandingInfo = () => {
  return (
    <section className="relative isolate overflow-hidden bg-pBg px-4 py-16 text-pOn dark:bg-pBgD dark:text-pOnD sm:py-20">
      {/* Фон секції */}
      <div className="pointer-events-none absolute inset-0 -z-20">
        {/* <Image src="/images/home/GeFon2.jpeg" alt="" fill sizes="100vw" className="object-cover opacity-50" /> */}
        {/* <Image src="/images/home/GeFon1.jpeg" alt="" fill sizes="100vw" className="object-cover opacity-50" /> */}
        <Image src="/images/home/GemСontinentsFon.png" alt="" fill sizes="100vw" className="object-cover opacity-50" />
      </div>

      <div className="pointer-events-none absolute inset-0 -z-10 bg-pBg/80 dark:bg-pBgD/90" />

      <div className="mx-auto max-w-6xl">
        {/* Заголовок секції */}
        <div className="mx-auto mb-12 max-w-2xl rounded-2xl border border-kBor bg-pPanelSoftBg px-6 py-7 text-center shadow-sm dark:border-hBorderD dark:bg-pPanelSoftBgD">
          <span className="mb-4 inline-block rounded-full border border-kBor bg-pPanelBg px-4 py-2 text-sm font-semibold text-h1On dark:border-hBorderD dark:bg-pPanelBgD dark:text-h1OnD">
            МОЖЛИВОСТІ RWORDS
          </span>

          <h2 className="mb-4 text-3xl font-extrabold tracking-tight text-h1On dark:text-h1OnD sm:text-4xl">
            Усе для твого словника
          </h2>

          <p className="text-base leading-relaxed sm:text-lg">
            Створюй, організовуй та вивчай слова у власному темпі. RWords допоможе зробити навчання зручним і цікавим.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((item) => {
            const Icon = item.icon

            return (
              <div
                key={item.id}
                className="group rounded-2xl border border-kBor bg-pPanelBg p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg dark:border-hBorderD dark:bg-pPanelBgD"
              >
                <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-bt1Bg text-bt1On transition-all duration-300 group-hover:bg-bt1BgHov">
                  <Icon size={30} strokeWidth={1.8} />
                </div>

                <h3 className="mb-3 text-lg font-bold text-h3On dark:text-h3OnD">{item.title}</h3>

                <p className="text-sm leading-relaxed sm:text-base">{item.desc}</p>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

export default LandingInfo
