import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "Topkapı Liv Hospital Hastane Afet ve Acil Durum Planı - Psikososyal Risk Analizi",
  description: "Hastane Afet ve Acil Durum Planı Psikososyal Risk Analizi Sistemi",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="tr">
      <body className={inter.className}>{children}</body>
    </html>
  )
}
