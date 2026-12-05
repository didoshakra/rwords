// LandingInfo.jsx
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
    <section className="px-4 py-16 sm:py-20 bg-pBg dark:bg-pBgD text-pOn dark:text-pOnD">
      <div className="mx-auto max-w-6xl">
        {/* Заголовок */}
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <span className="mb-4 inline-block rounded-full bg-h2On px-4 py-2 text-sm font-semibold text-h1On">
            МОЖЛИВОСТІ RWORDS
          </span>

          <h2 className="mb-4 text-3xl sm:text-4xl font-extrabold tracking-tight text-h1On">Усе для твого словника</h2>

          <p className="text-base sm:text-lg leading-relaxed">
            Створюй, організовуй та вивчай слова у власному темпі. RWords допоможе зробити навчання зручним і цікавим.
          </p>
        </div>

        {/* Картки */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((item) => {
            const Icon = item.icon

            return (
              <div
                key={item.id}
                className="
                  group rounded-2xl border border-kBor dark:border-hBorderD
                  bg-kBg dark:bg-pBg1D
                  p-6 shadow-sm
                  transition-all duration-300
                  hover:-translate-y-1 hover:shadow-lg
                "
              >
                {/* Іконка */}
                <div
                  className="
                    mb-5 flex h-14 w-14 items-center justify-center
                    rounded-2xl bg-h2On text-h1On
                    transition-all duration-300
                    group-hover:bg-btBg1 group-hover:text-btOn
                  "
                >
                  <Icon size={30} strokeWidth={1.8} />
                </div>

                <h3 className="mb-3 text-lg font-bold text-h3On dark:text-h3OnD">{item.title}</h3>

                <p className="text-sm sm:text-base leading-relaxed">{item.desc}</p>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

export default LandingInfo
