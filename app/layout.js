// app/layout.jsx

import "@/styles/themes/tSlateTeal.css"
import "@/styles/themes/tNavy.css"
import "@/styles/themes/tGraphite.css"
import "@/styles/themes/tOlive.css"
import "@/styles/themes/tIndigo.css"
import "@/styles/themes/tAmber.css"
import "@/styles/themes/tRed.css"
import "@/styles/themes/tEmerald.css"
import "@/styles/themes/tTeal.css"
import "@/styles/themes/tCyan.css"
import "@/styles/themes/tBlue.css"
import "@/styles/themes/tViolet.css"
import "@/styles/themes/tFuchsia.css"
import "@/styles/themes/tRose.css"
import "@/styles/themes/tZinc.css"

import "./globals.css"
import { Inter } from "next/font/google"
import { headers } from "next/headers"
import { Providers } from "./providers"
import Header from "@/app/components/header/Header"
import SiteFooter from "./components/header/SiteFooter"
import HeaderTape from "./components/header/HeaderTape"
import ScrollTopButton from "./components/ScrollTopButton"
import { getStats } from "@/app/actions/statsActions"
import { defaultMetadata } from "@/lib/seoConfig"

export const metadata = defaultMetadata

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
})

export default async function RootLayout({ children }) {
  const headersList = await headers()
  const userAgent = headersList.get("user-agent") || ""
  const isFromApp = userAgent.includes("RWords/1.0.0 (ReactNative)")
  const stats = await getStats()

  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning className={`${inter.className} bg-pBg dark:bg-pBgD min-h-screen flex flex-col`}>
        <Providers isFromApp={isFromApp}>
          <HeaderTape stats={stats} />
          <Header />

          {/* Основний вміст розтягується на вільний простір */}
          <div className="flex-1">{children}</div>

          <SiteFooter />
          <ScrollTopButton />
        </Providers>
      </body>
    </html>
  )
}
