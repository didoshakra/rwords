// app/help/import/page.js
// Довідка по імпорту слів (маршрут /help/import). Статична серверна сторінка.
import Link from "next/link"

export const metadata = {
  title: "Довідка: імпорт слів",
  description: "Формат CSV для імпорту слів і імпорт тексту по реченнях.",
}

const markers = [
  ["//", "Коментар: рядок ігнорується"],
  ["**Назва;посилання", "Секція. Посилання на джерело не обов'язкове"],
  ["*Назва;посилання", "Тема всередині секції. Посилання не обов'язкове"],
  ["#слово;переклад;група;тип;посилання", "Рядок задає порядок полів у файлі"],
]

const columnNames = [
  ["слово", "слово, word, оригінал"],
  ["переклад", "переклад, translation"],
  ["група", "група, group"],
  ["тип", "тип, type"],
  ["посилання", "посилання, link, img"],
]

function Section({ title, children }) {
  return (
    <section className="mb-8">
      <h2 className="mb-3 text-xl font-semibold text-h1On">{title}</h2>
      {children}
    </section>
  )
}

function Table({ rows, head }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-left text-pOn dark:text-pOnD">
        <thead>
          <tr className="border-b border-gray-400">
            <th className="py-2 pr-4">{head[0]}</th>
            <th className="py-2">{head[1]}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([a, b]) => (
            <tr key={a + b} className="border-b border-gray-200 dark:border-gray-700">
              <td className="whitespace-nowrap py-2 pr-4 font-mono">{a}</td>
              <td className="py-2">{b}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default function ImportHelpPage() {
  return (
    <main className="mx-auto max-w-3xl p-6 text-pOn dark:text-pOnD">
      <h1 className="mb-6 text-center text-2xl font-bold text-h1On">Імпорт слів: довідка</h1>

      <Section title="Імпорт CSV">
        <p className="mb-3">
          Кнопка «📂 Імпорт CSV» на сторінці{" "}
          <Link href="/words" className="text-blue-600 underline">
            «Слова»
          </Link>
          . Розділювач полів: <b>;</b>. Якщо в тексті є <b>;</b>, візьміть поле в лапки або напишіть <b>\;</b>. Лапки
          всередині тексту без <b>;</b> можна писати як є.
        </p>
        <Table rows={markers} head={["Початок рядка", "Значення"]} />
      </Section>

      <Section title="Порядок полів">
        <ul className="list-disc space-y-2 pl-6">
          <li>
            Рядок з <b>#</b> задає порядок полів. Порядок довільний, поля можна пропускати.
          </li>
          <li>
            Без рядка <b>#</b> поля йдуть у порядку: слово; група; тип; переклад; посилання.
          </li>
        </ul>
        <p className="mb-2 mt-3">Назви колонок у рядку #:</p>
        <Table rows={columnNames} head={["Поле", "Допустимі назви"]} />
      </Section>

      <Section title="Тип і дублікати">
        <ul className="list-disc space-y-2 pl-6">
          <li>
            Якщо поле «тип» не заповнене, а рядок закінчується на <b>.</b> <b>?</b> <b>!</b> або <b>…</b>, він стає
            реченням.
          </li>
          <li>Дублікат (збіг за всіма заповненими полями в темі) пропускається.</li>
          <li>Файл імпортується частинами. Видно прогрес і підсумок: імпортовано й пропущено дублікатів.</li>
        </ul>
      </Section>

      <Section title="Приклад">
        <pre className="overflow-x-auto rounded border border-gray-300 p-3 text-sm dark:border-gray-600">
          {`// мій файл
**Подорожі
*В аеропорту
#слово;переклад;тип
ticket;квиток;word
Where is the gate?;Де вихід на посадку?;sentence`}
        </pre>
      </Section>

      <Section title="Імпорт тексту">
        <ul className="list-disc space-y-2 pl-6">
          <li>Кнопка «📋 Імпорт тексту»: оберіть секцію, вкажіть назву нової теми й вставте текст.</li>
          <li>
            Текст розбивається на речення (скорочення на кшталт Mr., Dr., e.g. не розривають речення). У перегляді можна
            прибрати зайві речення.
          </li>
          <li>Речення додаються в тему як тип «речення». Повторний імпорт пропускає дублікати.</li>
        </ul>
      </Section>

      <Section title="Див. також">
        <p>
          <Link href="/help/words" className="text-blue-600 underline">
            Довідка по словах
          </Link>
          ,{" "}
          <Link href="/help/about" className="text-blue-600 underline">
            «Довідки по сайту»
          </Link>
          .
        </p>
      </Section>
    </main>
  )
}
