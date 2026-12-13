import type { Metadata } from "next";
import "./globals.css"; // 必须是这句

export const metadata: Metadata = {
  title: "甘肃水情与天气",
  description: "全省农业气象决策台",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}