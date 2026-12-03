import type { Metadata } from "next";
import "./globals.css";

const title = "Рождественское торжество в Тимашевске";
const description = "24 декабря в 18:00 • Тимашевск, ул. Шияна, 54. Рождественская история, викторина и подарки для всех детей.";
const cover = {
  url: "/story/invitation26.jpg",
  width: 1024,
  height: 1536,
  alt: "Открытка-приглашение на рождественское торжество в Тимашевске",
  type: "image/jpeg",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://rozhdestvo-timashevsk-2026.kropsoft-corp.chatgpt.site"),
  title,
  description,
  alternates: { canonical: "/" },
  robots: { index: false, follow: true, noimageindex: true },
  openGraph: { title, description, locale: "ru_RU", type: "website", url: "/", images: [cover] },
  twitter: { card: "summary_large_image", title, description, images: [cover] },
  icons: { icon: "/favicon.svg" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}
