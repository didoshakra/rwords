// app/help/reader/page.js
// Довідка по читачу текстів (маршрут /help/reader). Статична серверна сторінка.
import Link from "next/link"

export const metadata = {
  title: "Довідка: читач текстів",
  description: "Читання тексту, переклад слів, додавання в словник, озвучка.",
}

const buttons = [
  ["◀ / ▶", "Попереднє / наступне речення"],
  ["▶ / ⏸", "Грати / пауза"],
  ["🌐", "Озвучка перекладу після кожного речення (увімкнено, коли кнопка підсвічена)"],
  ["⇄", "Спочатку текст чи спочатку переклад, лише на поточний сеанс (активна, коли ввімкнено 🌐)"],
  ["➕", "Додати поточне речення в словник як тип «речення» (потрібен вхід і запущена озвучка)"],
  ["🔁", "Циклічний повтор тексту"],
  ["⚙", "Налаштування (спільні з плеєром слів)"],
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
            <th className="w-32 py-2 pr-4">{head[0]}</th>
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

export default function ReaderHelpPage() {
  return (
    <main className="mx-auto max-w-3xl p-6 text-pOn dark:text-pOnD">
      <h1 className="mb-6 text-center text-2xl font-bold text-h1On">Читач текстів: довідка</h1>

      <Section title="Що це">
        <p>
          Вставте текст мовою перекладу або оригіналу і читайте його. Виділіть слово чи фразу, і програма покаже
          переклад, який можна виправити та додати в словник. Читач можна використовувати і як інструмент наповнення
          словника.
        </p>
      </Section>

      <Section title="Початок">
        <ul className="list-disc space-y-2 pl-6">
          <li>
            Перемикач «Мова тексту»: «Переклад (мова)» (за замовчуванням) або «Оригінал (мова)». Реальні мови беруться з{" "}
            <Link href="/settings" className="text-blue-600 underline">
              налаштувань
            </Link>
            , тому читач працює для будь-якої пари мов. Перемикач разовий.
          </li>
          <li>
            Назва тексту необов'язкова. Вона стане назвою теми у вашій особистій секції, з датою на початку (наприклад
            «20261205-Назва»). Якщо назви немає, її запитають при першому додаванні слова.
          </li>
          <li>Вставте текст і натисніть «Читати →». «← Змінити текст» повертає до вводу.</li>
          <li>Додавати слова можна лише після входу.</li>
        </ul>
      </Section>

      <Section title="Додавання слів">
        <ul className="list-disc space-y-2 pl-6">
          <li>Виділіть слово чи фразу: з'явиться вікно з автоматичним перекладом. Переклад можна виправити.</li>
          <li>
            <b>Текст мовою перекладу:</b> виділене йде в колонку «Переклад», автоматичний переклад (мовою оригіналу) в
            «Оригінал».
          </li>
          <li>
            <b>Текст мовою оригіналу:</b> виділене йде в «Оригінал», переклад (мовою перекладу) в «Переклад».
          </li>
          <li>
            Кнопка «Без перекладу» у вікні (за замовчуванням вимкнена) не викликає переклад і лишає другу колонку
            порожньою. Діє лише для цього слова.
          </li>
          <li>«Додати в словник» зберігає слово в тему з назвою тексту.</li>
          <li>Якщо слово вже є, програма покаже, де саме, а кнопка «Все одно додати» додасть його ще раз.</li>
          <li>Угорі видно лічильник «+N додано».</li>
          <li>Зміна мови тексту під час читання зупиняє озвучку й скидає позначки «додано щойно».</li>
        </ul>
      </Section>

      <Section title="Підсвітка">
        <ul className="list-disc space-y-2 pl-6">
          <li>
            <span className="rounded bg-emerald-200 px-1 font-semibold text-emerald-900">Зелене тло</span>: слово вже є
            у вашому словнику (береться з колонки, що відповідає мові тексту).
          </li>
          <li>
            <span className="rounded bg-sky-300 px-1 font-semibold text-sky-950 underline decoration-2 underline-offset-2">
              Блакитне тло з підкресленням
            </span>
            : слово додано щойно.
          </li>
          <li>
            <span className="rounded bg-amber-200 px-1 text-gray-900">Жовтий</span>: речення, що зараз звучить.
          </li>
          <li>Фрази й речення в тексті не підсвічуються.</li>
        </ul>
      </Section>

      <Section title="Озвучка">
        <ul className="list-disc space-y-2 pl-6">
          <li>Текст ділиться на речення. Клік по реченню запускає озвучку з нього (якщо нічого не виділено).</li>
          <li>Клавіші: пробіл (пауза/продовження), ← → (попереднє/наступне речення).</li>
          <li>Для тексту мовою оригіналу озвучується оригінал, потім переклад (порядок змінює ⇄).</li>
        </ul>
        <div className="mt-3">
          <Table rows={buttons} head={["Кнопка", "Дія"]} />
        </div>
        <p className="mt-3 text-sm opacity-80">
          Голоси та їхні налаштування описані в{" "}
          <Link href="/help/player" className="text-blue-600 underline">
            довідці по плеєру
          </Link>
          . Для української найкраще Edge.
        </p>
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
