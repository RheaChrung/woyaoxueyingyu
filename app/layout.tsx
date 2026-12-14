import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "我要学英语",
  description: "学习行业专业术语与黑话的多赛道课程。",
  manifest: "/manifest.webmanifest",
  icons: { apple: [{ url: "/app-icons/apple-touch-icon.png", sizes: "180x180" }] },
  appleWebApp: { capable: true, title: "我要学英语", statusBarStyle: "default" },
  other: { "apple-mobile-web-app-capable": "yes" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body className={"min-h-screen bg-brand-paper font-body text-brand-ink antialiased"}>
        {children}
      </body>
    </html>
  );
}
