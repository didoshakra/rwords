// app/help/about/page.js
// Покажчик довідок сайту й опис розширення для браузера (маршрут /help/about). Статична серверна сторінка.
import Link from "next/link"

export const metadata = {
  title: "Довідки по сайту",
  description: "Усі довідки сайту RWords та інструкція до розширення для Chrome і Edge.",
}

const helps = [
  ["/help/words", "Слова", "Секції, теми, слова, порядок, переклад, імпорт тексту, експорт"],
  ["/help/import", "Імпорт слів", "Формат CSV, імпорт тексту та імпорт у застосунок"],
  ["/help/rules", "Правила", "Граматичні правила у вигляді таблиць, правила в застосунку"],
  ["/help/lessons", "Уроки", "Теми й правила в заданому порядку, статус, уроки в застосунку"],
  ["/help/reader", "Читач текстів", "Читання EN/UA, переклад слів, додавання в словник"],
  ["/help/player", "Плеєр слів", "Кнопки, клавіші, налаштування, голоси"],
  ["/settings", "Налаштування", "Мови оригіналу й перекладу, ліміти запитів"],
]

function Section({ title, children }) {
  return (
    <section className="mb-8">
      <h2 className="mb-3 text-xl font-semibold text-h1On">{title}</h2>
      {children}
    </section>
  )
}

export default function AboutHelpPage() {
  return (
    <main className="mx-auto max-w-3xl p-6 text-pOn dark:text-pOnD">
      <h1 className="mb-6 text-center text-2xl font-bold text-h1On">Довідки по сайту</h1>

      <Section title="Довідки">
        <ul className="space-y-3">
          {helps.map(([href, title, text]) => (
            <li key={href} className="rounded border border-gray-300 p-3 dark:border-gray-600">
              <Link href={href} className="font-semibold text-blue-600 underline">
                {title}
              </Link>
              <p className="mt-1 text-sm opacity-80">{text}</p>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm opacity-80">
          На сторінках «Слова», «Правила», «Уроки» та «Читач» біля заголовка є кнопка «?», яка відкриває відповідну
          довідку.
        </p>
      </Section>

      <Section title="Про застосунок і сайт">
        <p>
          Опис застосунку RWords для Android і сайту, екрани та інструкції дивіться на сторінці{" "}
          <Link href="/about_rwords" className="text-blue-600 underline">
            «Що таке RWords?»
          </Link>
          .
        </p>
        <p className="mt-3">
          У застосунку над таблицями слів, правил і уроків є рядок «Додатковий контент можна завантажити з сайту». Тап
          відкриває сайт одразу на потрібній сторінці, звідки кнопкою «📲 Експорт у застосунок» передаються слова,
          правила й уроки.
        </p>
      </Section>

      <Section title="Розширення для Chrome і Edge">
        <p className="mb-3">Дозволяє додавати слова в словник прямо зі сторінок інших сайтів.</p>

        <h3 className="mb-2 font-semibold">Як користуватися</h3>
        <ol className="mb-4 list-decimal space-y-2 pl-6">
          <li>Виділіть слово, фразу чи речення на будь-якій сторінці.</li>
          <li>Поруч з'явиться кнопка «+». Натисніть її.</li>
          <li>З'явиться переклад. Натисніть «Додати».</li>
          <li>
            Слово(оригінал) потрапляє у вашу особисту секцію, в тему з назвою сторінки. Перед назвою автоматично додається дата,
            наприклад «20261205-Назва».
          </li>
          <li>Якщо слово вже є у словнику, розширення покаже, де саме. Кнопка «Все одно» додає його ще раз.</li>
        </ol>
        <p className="mb-4">
          Розширення додає лише виділені слова. Для читання цілого тексту з озвучкою користуйтеся{" "}
          <Link href="/words/reader" className="text-blue-600 underline">
            читачем
          </Link>{" "}
          на сайті.
        </p>

        <h3 className="mb-2 font-semibold">Як встановити</h3>
        <ol className="mb-4 list-decimal space-y-2 pl-6">
          <li>
            Завантажте архів{" "}
            <a href="/extension/rwords-extension.zip" className="text-blue-600 underline">
              rwords-extension.zip
            </a>{" "}
            і розпакуйте в окрему папку на диску. Папка з файлом <b>manifest.json</b> має лишитися на місці, її не можна
            видаляти.
          </li>
          <li>
            Відкрийте сторінку розширень браузера: у Chrome <b>chrome://extensions</b>, в Edge <b>edge://extensions</b>.
          </li>
          <li>Увімкніть «Режим розробника» (Developer mode).</li>
          <li>
            Натисніть «Завантажити розпаковане» (Load unpacked) і виберіть папку <b>rwords-extension</b>.
          </li>
          <li>Закріпіть іконку RWords на панелі браузера (значок пазла, потім «Закріпити»).</li>
          <li>
            Натисніть іконку, введіть email і пароль від сайту, натисніть «Увійти». Після входу у вікні з'являться ваше
            ім'я та email.
          </li>
        </ol>

        <h3 className="mb-2 font-semibold">Оновлення й вихід</h3>
        <ul className="mb-4 list-disc space-y-2 pl-6">
          <li>Оновлення: замініть файли в папці й на сторінці розширень натисніть кнопку оновлення біля RWords.</li>
          <li>Вихід: іконка RWords, потім «Вийти».</li>
        </ul>

        <h3 className="mb-2 font-semibold">Обмеження</h3>
        <ul className="list-disc space-y-2 pl-6">
          <li>Працює лише в Chrome та браузерах на його основі (Edge, Brave).</li>
          <li>Без входу в розширенні переклад і додавання не працюють.</li>
          <li>Виділення довше 2000 символів ігнорується.</li>
        </ul>
      </Section>
    </main>
  )
}
