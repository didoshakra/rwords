// about_rwords/page.js
import Link from "next/link"
import Image from "next/image"

export const metadata = {
  title: "Про RWords",
  description: "Сайт і Android-застосунок для вивчення іноземних слів і фраз.",
}

const linkClass = "text-levelHover underline"
const cardClass = "rounded-xl border border-kBor dark:border-hBorderD bg-kBg dark:bg-pBg1D text-kOn dark:text-pOn1D p-4"

function Section({ title, children }) {
  return (
    <section className="mb-8">
      <h2 className="text-h2On dark:text-h2OnD text-xl sm:text-2xl font-semibold mb-3">{title}</h2>
      {children}
    </section>
  )
}

function Card({ title, children }) {
  return (
    <div className={cardClass}>
      <h3 className="font-semibold text-hOn dark:text-hOnD mb-1">{title}</h3>
      <p>{children}</p>
    </div>
  )
}

export default function AboutRWordsPage() {
  return (
    <main className="max-w-4xl mx-auto px-3 py-6 text-sm sm:text-base text-pOn dark:text-pOnD">
      <h1 className="text-h1On dark:text-h1OnD text-2xl sm:text-3xl font-bold text-center mb-3">Що таке RWords?</h1>
      <p className="text-center mb-4">
        RWords — безкоштовна платформа для вивчення іноземних слів і фраз без реклами й оплат. Вона складається з цього
        сайту, застосунку для Android і розширення для браузера.
      </p>

      <div className="flex justify-center mb-8">
        <Link href="/download" className={`${cardClass} inline-flex items-center gap-2 font-semibold`}>
          <Image src="/images/home/RW_know_64.png" alt="" width={24} height={24} />
          Завантажити застосунок
        </Link>
      </div>

      <Section title="Сайт і застосунок">
        <div className="grid gap-3 sm:grid-cols-2">
          <Card title="Слова">
            Власні списки з секціями й темами, імпорт із CSV та з тексту, переклад і прослуховування.
          </Card>
          <Card title="Правила й уроки">Граматика з прикладами та плани навчання з темами.</Card>
          <Card title="Нотатки">
            Особисті нотатки, впорядковані за датами й темами, із зіркою, коментарем і позначкою «зроблено».
          </Card>
          <Card title="Обмін">
            Слова, правила й уроки переносяться із сайту в застосунок, а вибрані слова можна відправити назад. Нотатки
            синхронізуються кнопками в обидва боки, змінювати їх можна лише там, де створено.
          </Card>
        </div>
      </Section>

      <Section title="Можливості сайту">
        <ul className="list-disc pl-5 space-y-2">
          <li>
            <Link href="/words/reader" className={linkClass}>
              Читач текстів
            </Link>
            : вставте текст, слухайте його по реченнях, перекладайте виділені слова й фрази та додавайте їх у словник.
          </li>
        </ul>
      </Section>

      <Section title="Можливості застосунку">
        <div className="grid gap-4 md:grid-cols-[1fr_220px] items-start">
          <ul className="list-disc pl-5 space-y-2">
            <li>Прослуховування слів із перекладом та оцінкою «Знаю» / «Не знаю» голосом, кнопками чи жестами.</li>
            <li>Відомі слова можна виключати з відтворення й зосередитися на нових.</li>
            <li>Голосовий перекладач.</li>
            <li>Записник: диктування нотаток голосом.</li>
          </ul>
          <img
            src="/rwords_screens/scr_homeGreen.jpg"
            alt="Головний екран застосунку RWords"
            className="w-48 md:w-full mx-auto rounded-xl border border-kBor dark:border-hBorderD shadow"
          />
        </div>
      </Section>
      <Section title="Розширення для Chrome та Edge">
        <ul className="list-disc pl-5 space-y-2">
          <li>Виділіть слово на сторінці й додайте його у свій словник.</li>
          <li>Дивіться YouTube із субтитрами двома мовами: речення звучить в оригіналі, потім озвучується переклад.</li>
          <li>Повторюйте речення та переходьте між ними кнопками або по таймлайну.</li>
          <li>Зберігайте вибрані речення в RWords разом із посиланням на відео.</li>
        </ul>

        <h3 className="font-semibold mt-4 mb-2">Встановлення (на комп’ютері)</h3>
        <ol className="list-decimal pl-5 space-y-1">
          <li>
            <a href="/extension/rwords-extension.zip" className={linkClass}>
              Завантажте архів
            </a>{" "}
            і розпакуйте його в постійну папку.
          </li>
          <li>Відкрийте chrome://extensions (в Edge: edge://extensions).</li>
          <li>Увімкніть «Режим розробника».</li>
          <li>Натисніть «Завантажити розпаковане» та виберіть папку, де лежить manifest.json.</li>
          <li>Натисніть значок RWords і увійдіть зі своїм акаунтом сайту.</li>
          <li>На YouTube увімкніть субтитри й натисніть значок RWords у кутку відео.</li>
        </ol>
        <p className="mt-3">
          Папку після встановлення не видаляйте й не переміщуйте. Українське озвучення найкраще працює в Edge.
        </p>
      </Section>
      <Section title="Як почати">
        <ol className="list-decimal pl-5 space-y-2">
          <li>Увійдіть на сайті.</li>
          <li>Завантажте та встановіть застосунок.</li>
          <li>Відкрийте сайт у застосунку (кнопка wwwRW) і перенесіть потрібне кнопкою «Експорт у застосунок».</li>
        </ol>
        <p className="mt-3">
          Подробиці про кожен екран застосунку є під кнопкою ❓ у його шапці. Для сайту є{" "}
          <Link href="/help/about" className={linkClass}>
            довідки
          </Link>
          .
        </p>
      </Section>
    </main>
  )
}
