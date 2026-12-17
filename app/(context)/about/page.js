// app/About.js
import Image from "next/image"

export const item = {
  title: "Сайт RWords",
  image: "/images/about/RomanAvatar.png.png",
}

const About = () => {
  return (
    <section className="max-w-6xl mx-auto px-4 py-8 sm:py-12 text-pOn dark:text-pOnD">
      {/* Заголовок */}
      <div className="mb-8 sm:mb-12 text-center">
        <p className="text-sm font-semibold tracking-widest uppercase text-levelHover mb-2">Автор проєкту</p>

        <h1 className="text-h1On text-3xl sm:text-4xl lg:text-5xl font-bold">Про мене</h1>
      </div>

      {/* Основний блок */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6 lg:gap-10 items-stretch">
        {/* Фото */}
        <div className="md:col-span-2 relative min-h-[320px] sm:min-h-[420px] md:min-h-full rounded-2xl overflow-hidden">
          <Image
            src={item.image}
            alt={item.title}
            fill
            priority
            sizes="(max-width: 768px) 100vw, 40vw"
            className="object-cover"
          />
        </div>

        {/* Текст */}
        <div className="md:col-span-3 flex flex-col justify-center gap-5">
          <div>
            <h2 className="text-h1On text-xl sm:text-2xl font-semibold mb-3">
              Технології, творчість і цікавість до нового
            </h2>

            <p className="text-base sm:text-lg leading-relaxed">
              Я — розробник-ентузіаст старшого покоління. Замість того щоб зупинятися на досягнутому, із задоволенням
              опановую сучасні IT-технології, створення анімацій та інструменти штучного інтелекту. Для мене це
              можливість тримати розум у тонусі, створювати щось нове й ділитися результатами з іншими.
            </p>
          </div>

          <div className="border-t border-kBor dark:border-hBorderD pt-5">
            <h2 className="text-h1On text-xl sm:text-2xl font-semibold mb-3">Як з'явився RWords</h2>

            <p className="text-base sm:text-lg leading-relaxed">
              Щоб зробити вивчення мови зручним та інтерактивним, я розробив мобільний застосунок RWords для Android. У
              ньому є голосове керування, персональні словники та тренажер для закріплення знань.
            </p>

            <p className="text-base sm:text-lg leading-relaxed mt-3">
              Цей сайт став продовженням проєкту — єдиною платформою для синхронізації контенту, обміну навчальними
              матеріалами та спільного розвитку RWords.
            </p>
          </div>

          {/* Завершення */}
          <div className="mt-2 rounded-2xl bg-kBg dark:bg-pBg1D border border-kBor dark:border-hBorderD p-5 sm:p-6">
            <h2 className="text-h1On text-xl font-semibold mb-2">Буду радий вашій участі!</h2>

            <p className="text-base leading-relaxed">
              Запрошую випробувати можливості сайту й застосунку. Буду щиро вдячний за ваші відгуки, ідеї та допомогу у
              вдосконаленні RWords.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

export default About
