//TravelSection.jsx
import Image from "next/image"
import Link from "next/link"

export default function TravelSection() {
  return (
    <section className="relative w-full overflow-hidden">
      <div className="relative min-h-[300px] md:min-h-[380px]">
        <Image
          src="/images/home/GeBoyGirl.jpeg"
          alt="Пара милується морським краєвидом"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />

        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-pBg/20 dark:to-pBgD/40" />

        <div className="relative z-10 flex min-h-[300px] items-center justify-end px-6 py-10 md:min-h-[380px] md:px-12">
          <div className="w-full max-w-md text-center">
            <h2 className="mb-8 text-3xl font-bold text-hOn dark:text-hOnD md:text-5xl">
              Вчіть мови —
              <br />
              відкривайте світ!
            </h2>

            <Link
              href="/download"
              className="inline-flex items-center gap-3 rounded-full bg-bt1Bg px-7 py-4 font-semibold text-bt1On transition hover:bg-bt1BgHov"
            >
              <span>▣</span>
              Завантажити RWords
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
