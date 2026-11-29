// app/help/rules/page.js
// Довідка по сторінці «Правила» (маршрут /help/rules). Статична серверна сторінка.
import Link from "next/link"

export const metadata = {
  title: "Довідка: правила",
  description: "Граматичні правила у вигляді таблиць: перегляд, додавання, імпорт, експорт.",
}

function Section({ title, children }) {
  return (
    <section className="mb-8">
      <h2 className="mb-3 text-xl font-semibold text-h1On">{title}</h2>
      {children}
    </section>
  )
}

export default function RulesHelpPage() {
  return (
    <main className="mx-auto max-w-3xl p-6 text-pOn dark:text-pOnD">
      <h1 className="mb-6 text-center text-2xl font-bold text-h1On">Правила: довідка</h1>

      <Section title="Що це">
        <p>
          Граматичні правила у вигляді таблиць. Переглядати їх можуть усі, зокрема гості. Додавати й змінювати можна
          після входу.
        </p>
      </Section>

      <Section title="Список">
        <ul className="list-disc space-y-2 pl-6">
          <li>У рядку: ⭐ (важливе), номер, назва й кнопка 📖.</li>
          <li>📖 відкриває таблицю правила у вікні з прокруткою.</li>
          <li>Клік по ⭐ позначає правило важливим або знімає позначку (лише власник або адмін).</li>
          <li>Порядок правил можна змінювати кнопкою «🔀 Перемістити» (після виділення одного правила).</li>
        </ul>
      </Section>

      <Section title="Додавання й редагування">
        <ul className="list-disc space-y-2 pl-6">
          <li>Поля: назва, таблиця й прапорець «⭐ Важливе».</li>
          <li>
            Таблицю вводять текстом: перший рядок містить заголовки, комірки розділяють символом <b>|</b>. У кожному
            рядку має бути стільки комірок, скільки заголовків.
          </li>
          <li>Редагувати й видаляти можна лише власні правила (адмін може всі).</li>
          <li>Якщо правило входить в уроки, перед видаленням програма попередить, у скількох.</li>
        </ul>
        <pre className="mt-3 overflow-x-auto rounded border border-gray-300 p-3 text-sm dark:border-gray-600">
          {`Час | Формула | Приклад
Present Simple | Підмет + дієслово | I work.`}
        </pre>
      </Section>

      <Section title="Імпорт і експорт CSV">
        <ul className="list-disc space-y-2 pl-6">
          <li>
            «📂 Імпорт CSV»: файл із заголовком <b>title;priority;content</b>, розділювач <b>;</b>. Поле content беруть
            у лапки, воно містить таблицю з <b>|</b> та переносами рядків.
          </li>
          <li>
            Правила з назвою, яка вже є, пропускаються. У кінці показується звіт із номерами рядків, де були помилки.
          </li>
          <li>«📤 Експорт CSV»: виділіть правила галочками, і вони збережуться у файл у тому самому форматі.</li>
          <li>
            «📲 Експорт у застосунок» з'являється лише коли сайт відкрито в застосунку RWords. Передає виділені правила
            разом із позначкою ⭐.
          </li>{" "}
        </ul>
      </Section>

      <Section title="Див. також">
        <p>
          Правила входять до уроків:{" "}
          <Link href="/help/lessons" className="text-blue-600 underline">
            довідка по урокам
          </Link>
          . Усі довідки сайту:{" "}
          <Link href="/help/about" className="text-blue-600 underline">
            «Довідки по сайту»
          </Link>
          .
        </p>
      </Section>
    </main>
  )
}
